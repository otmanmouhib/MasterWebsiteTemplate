const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { MongoClient } = require("mongodb");

const { MONGODB_URI, MONGODB_DB, TEMPLATE_BASE_URL } = process.env;
if (!MONGODB_URI || !MONGODB_DB || !TEMPLATE_BASE_URL) {
  throw new Error("Set MONGODB_URI, MONGODB_DB and TEMPLATE_BASE_URL to run template integration tests.");
}

const client = new MongoClient(MONGODB_URI);
let db;

before(async () => {
  await client.connect();
  db = client.db(MONGODB_DB);
});

after(async () => {
  await client.close();
});

test("page text comes from published database content", async () => {
  for (const [key, path] of [["home", "/"], ["about", "/about"], ["contact", "/contact"], ["services", "/services"], ["products", "/products"], ["boutique", "/boutique"], ["news", "/news"], ["references", "/references"], ["certifications", "/certifications"]]) {
    const document = await db.collection("siteContent").findOne({ key, status: "published" });
    assert.ok(document, `missing published ${key} content`);
    const response = await fetch(new URL(path, TEMPLATE_BASE_URL));
    assert.equal(response.status, 200, path);
    assert.ok((await response.text()).includes(document.content.title), `${path} did not render its database title`);
  }
});

test("draft services are absent from listings and inaccessible directly", async () => {
  const draft = await db.collection("services").findOne({ status: "draft" });
  assert.ok(draft, "the dummy seed should contain a draft service");
  const list = await fetch(new URL("/services", TEMPLATE_BASE_URL));
  assert.equal(list.status, 200);
  assert.ok(!(await list.text()).includes(draft.title));
  const detail = await fetch(new URL(`/services/${encodeURIComponent(draft.slug)}`, TEMPLATE_BASE_URL));
  assert.equal(detail.status, 404);
});
