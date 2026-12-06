import { createHash, createHmac, randomBytes, randomInt } from "node:crypto";
import { ObjectId } from "mongodb";
import nodemailer from "nodemailer";
import clientPromise from "@/lib/mongodb";

export const verificationCookie = "contact_verification";
export const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const codeLifetime = 10 * 60 * 1000;
export const verifiedLifetime = 30 * 60 * 1000;

export function newToken() {
  return randomBytes(32).toString("hex");
}

export function tokenHash(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function codeHash(token: string, code: string) {
  return createHmac("sha256", token).update(code).digest("hex");
}

export function newCode() {
  return randomInt(0, 1000000).toString().padStart(6, "0");
}

export function contactId(token: string) {
  return new ObjectId(tokenHash(token).slice(0, 24));
}

export async function contactDb() {
  const dbName = process.env.MONGODB_DB;
  if (!dbName) throw new Error("MONGODB_DB is not defined");
  return (await clientPromise).db(dbName);
}

export async function prepareContactIndexes() {
  const db = await contactDb();
  await Promise.all([
    db.collection("contactVerifications").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    db.collection("contactVerifications").createIndex({ tokenHash: 1 }, { unique: true }),
    db.collection("contactRateLimits").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
  ]);
  return db;
}

export async function allowCodeRequest(email: string) {
  const db = await prepareContactIndexes();
  const now = Date.now();
  const hour = Math.floor(now / 3600000);
  const expiresAt = new Date((hour + 2) * 3600000);
  const limits = db.collection<{ _id: string; count: number; expiresAt: Date }>("contactRateLimits");
  for (const [key, maximum] of [
    [`global:${hour}`, 100],
    [`email:${tokenHash(email)}:${hour}`, 3],
  ] as const) {
    const result = await limits.findOneAndUpdate(
      { _id: key },
      { $inc: { count: 1 }, $setOnInsert: { expiresAt } },
      { upsert: true, returnDocument: "after" }
    );
    if (!result.value || result.value.count > maximum) return false;
  }
  return true;
}

export function mailer() {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  const recipient = process.env.CONTACT_NOTIFICATION_EMAIL;
  if (!user || !pass || !recipient) {
    throw new Error("GMAIL_USER, GMAIL_APP_PASSWORD and CONTACT_NOTIFICATION_EMAIL must be configured");
  }
  return {
    user,
    recipient,
    transport: nodemailer.createTransport({
      service: "gmail",
      auth: { user, pass },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 20000,
    }),
  };
}

export function isJson(request: Request) {
  return request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() === "application/json";
}

export async function readContactJson(request: Request): Promise<unknown> {
  if (!request.body) throw new Error("Missing request body");
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let length = 0;
  let text = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > 16384) {
        await reader.cancel();
        throw new Error("Request body too large");
      }
      text += decoder.decode(value, { stream: true });
    }
    return JSON.parse(text + decoder.decode());
  } finally {
    reader.releaseLock();
  }
}

export function validToken(token: string | undefined): token is string {
  return typeof token === "string" && /^[a-f0-9]{64}$/.test(token);
}
