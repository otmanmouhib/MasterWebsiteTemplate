const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const { mkdtempSync, rmSync } = require("node:fs");
const { tmpdir } = require("node:os");
const path = require("node:path");
const net = require("node:net");
const Module = require("node:module");
const { MongoClient } = require("mongodb");
const { NextRequest } = require("next/server");

let server;
let directory;
let db;
let mongo;
let codeRoute;
let verifyRoute;
let contactRoute;
let contactLib;
let internalClient;
const messages = [];
const failSubjects = new Set();

function request(route, body, cookie) {
  return new NextRequest(`http://localhost/api/contact${route}`, {
    method: "POST",
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    body: JSON.stringify(body),
  });
}

async function begin(email) {
  const response = await codeRoute.POST(request("/code", { email }));
  assert.equal(response.status, 200);
  const cookie = response.headers.get("set-cookie").split(";")[0];
  const mail = messages.at(-1);
  const code = mail.text.match(/\b\d{6}\b/)[0];
  return { cookie, code };
}

before(async () => {
  const port = await new Promise((resolve, reject) => {
    const socket = net.createServer();
    socket.once("error", reject);
    socket.listen(0, "127.0.0.1", () => {
      const port = socket.address().port;
      socket.close(() => resolve(port));
    });
  });
  directory = mkdtempSync(path.join(tmpdir(), "contact-test-"));
  server = spawn("mongod", ["--dbpath", directory, "--port", String(port), "--bind_ip", "127.0.0.1", "--quiet"], { stdio: "ignore" });
  const uri = `mongodb://127.0.0.1:${port}/?serverSelectionTimeoutMS=500`;
  mongo = new MongoClient(uri);
  for (let attempt = 0; ; attempt++) {
    try {
      await mongo.connect();
      break;
    } catch (error) {
      if (attempt === 30 || server.exitCode !== null) throw error;
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
  }
  db = mongo.db("contact_test");
  await db.collection("siteContent").insertOne({
    key: "site", status: "published", content: { name: "Entreprise & Exemple" },
  });
  process.env.MONGODB_URI = uri;
  process.env.MONGODB_DB = "contact_test";
  process.env.GMAIL_USER = "sender@example.test";
  process.env.GMAIL_APP_PASSWORD = "test-only";
  process.env.CONTACT_NOTIFICATION_EMAIL = "staff@example.test";
  require("nodemailer").createTransport = () => ({
    sendMail: async (mail) => {
      messages.push(mail);
      if (failSubjects.has(mail.subject)) throw new Error("simulated SMTP failure");
    },
  });
  require("ts-node").register({ transpileOnly: true, compilerOptions: { module: "CommonJS", moduleResolution: "node" } });
  const resolveFilename = Module._resolveFilename;
  Module._resolveFilename = function (name, ...args) {
    return resolveFilename.call(this, name.startsWith("@/") ? path.join(__dirname, "..", name.slice(2)) : name, ...args);
  };
  codeRoute = require("../app/api/contact/code/route.ts");
  verifyRoute = require("../app/api/contact/verify/route.ts");
  contactRoute = require("../app/api/contact/route.ts");
  contactLib = require("../lib/contact.ts");
  internalClient = await require("../lib/mongodb.ts").default;
  Module._resolveFilename = resolveFilename;
});

after(async () => {
  if (internalClient) await internalClient.close();
  if (mongo) await mongo.close();
  if (server && server.exitCode === null) {
    server.kill("SIGTERM");
    await new Promise((resolve) => server.once("exit", resolve));
  }
  if (directory) rmSync(directory, { recursive: true, force: true });
});

test("verification gates the form, saves all fields, and sends both emails once", async () => {
  const details = { name: "<Test>", phone: "123", projectType: "Projet", message: "Bonjour\n<script>alert(1)</script>" };
  assert.equal((await contactRoute.POST(request("", details))).status, 403);
  const { cookie, code } = await begin("visitor@example.test");
  assert.ok(messages.at(-1).html.includes(code));
  assert.ok(messages.at(-1).html.includes("Entreprise &amp; Exemple"));
  assert.equal((await contactRoute.POST(request("", details, cookie))).status, 403);
  assert.equal((await verifyRoute.POST(request("/verify", { code: code === "000000" ? "000001" : "000000" }, cookie))).status, 400);
  assert.equal((await verifyRoute.POST(request("/verify", { code }, cookie))).status, 200);
  const response = await contactRoute.POST(request("", details, cookie));
  assert.equal(response.status, 200);
  assert.equal((await response.json()).confirmationSent, true);
  const saved = await db.collection("contacts").findOne({ email: "visitor@example.test" });
  assert.equal(saved.projectType, "Projet");
  assert.equal(saved.status, "new");
  assert.equal(saved.confirmationStatus, "sent");
  assert.equal(saved.notificationStatus, "sent");
  assert.equal(messages.at(-1).replyTo, "visitor@example.test");
  const confirmation = messages.at(-2);
  const notification = messages.at(-1);
  assert.ok(confirmation.text.includes(details.name));
  assert.ok(confirmation.html.includes("&lt;Test&gt;"));
  assert.ok(notification.text.includes(details.message));
  assert.ok(notification.html.includes("Bonjour<br>&lt;script&gt;alert(1)&lt;/script&gt;"));
  assert.ok(!notification.html.includes("<script>"));
  const count = messages.length;
  assert.equal((await contactRoute.POST(request("", details, cookie))).status, 409);
  assert.equal(messages.length, count);
});

test("wrong and expired codes cannot be used", async () => {
  const { cookie, code } = await begin("attempts@example.test");
  const wrong = code === "000000" ? "000001" : "000000";
  for (let i = 0; i < 5; i++) {
    assert.equal((await verifyRoute.POST(request("/verify", { code: wrong }, cookie))).status, 400);
  }
  assert.equal((await verifyRoute.POST(request("/verify", { code }, cookie))).status, 400);
  const expired = await begin("expired@example.test");
  const token = expired.cookie.split("=")[1];
  await db.collection("contactVerifications").updateOne({ tokenHash: contactLib.tokenHash(token) }, { $set: { expiresAt: new Date(0) } });
  assert.equal((await verifyRoute.POST(request("/verify", { code: expired.code }, expired.cookie))).status, 400);
});

test("failed confirmation preserves the inquiry for staff follow-up", async () => {
  const { cookie, code } = await begin("failed@example.test");
  assert.equal((await verifyRoute.POST(request("/verify", { code }, cookie))).status, 200);
  failSubjects.add("Confirmation de votre demande");
  try {
    const response = await contactRoute.POST(request("", { name: "Test", message: "Aidez-moi" }, cookie));
    assert.equal(response.status, 200);
    assert.equal((await response.json()).confirmationSent, false);
    const saved = await db.collection("contacts").findOne({ email: "failed@example.test" });
    assert.equal(saved.message, "Aidez-moi");
    assert.equal(saved.status, "pending_confirmation");
    assert.equal(saved.confirmationStatus, "failed");
    assert.equal(saved.notificationStatus, "sent");
  } finally {
    failSubjects.clear();
  }
});

test("code requests are limited per address", async () => {
  for (let i = 0; i < 3; i++) await begin("limit@example.test");
  assert.equal((await codeRoute.POST(request("/code", { email: "limit@example.test" }))).status, 429);
});

test("verification email failure does not unlock the form", async () => {
  failSubjects.add("Votre code de vérification");
  try {
    const response = await codeRoute.POST(request("/code", { email: "undelivered@example.test" }));
    assert.equal(response.status, 503);
    assert.equal(response.headers.get("set-cookie"), null);
    const entry = await db.collection("contactVerifications").findOne({ email: "undelivered@example.test" });
    assert.equal(entry.status, "delivery_failed");
    assert.equal(entry.codeHash, undefined);
  } finally {
    failSubjects.clear();
  }
});

test("failed business notification is recorded without losing the submission", async () => {
  const { cookie, code } = await begin("notification@example.test");
  assert.equal((await verifyRoute.POST(request("/verify", { code }, cookie))).status, 200);
  failSubjects.add("Nouvelle demande de contact");
  try {
    const response = await contactRoute.POST(request("", { name: "Test", message: "Bonjour" }, cookie));
    assert.equal(response.status, 200);
    assert.equal((await response.json()).confirmationSent, true);
    const saved = await db.collection("contacts").findOne({ email: "notification@example.test" });
    assert.equal(saved.confirmationStatus, "sent");
    assert.equal(saved.notificationStatus, "failed");
  } finally {
    failSubjects.clear();
  }
});
