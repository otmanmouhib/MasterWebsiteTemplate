const { MongoClient } = require("mongodb");
const content = require("../data/template.json");

async function main() {
  const uri = process.env.MONGODB_URI;
  const dbName = process.env.MONGODB_DB;
  if (!uri || !dbName) {
    throw new Error("Set MONGODB_URI and MONGODB_DB explicitly before seeding the template.");
  }
  if (["admin", "config", "local"].includes(dbName)) {
    throw new Error("A MongoDB system database cannot be used for template content.");
  }

  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db(dbName);
    const existing = await db.listCollections({}, { nameOnly: true }).toArray();
    if (existing.length) {
      throw new Error(`Database "${dbName}" is not empty. Refusing to modify existing data.`);
    }

    for (const [name, documents] of Object.entries(content)) {
      await db.collection(name).insertMany(documents);
    }

    await Promise.all([
      db.collection("siteContent").createIndex({ key: 1 }, { unique: true }),
      db.collection("serviceCategories").createIndex({ slug: 1 }, { unique: true }),
      db.collection("productCategories").createIndex({ slug: 1 }, { unique: true }),
      db.collection("services").createIndex({ slug: 1 }, { unique: true }),
      db.collection("products").createIndex({ slug: 1 }, { unique: true }),
      db.collection("boutique").createIndex({ slug: 1 }, { unique: true }),
      db.collection("boutiqueCategories").createIndex({ slug: 1 }, { unique: true }),
      db.collection("newsCategories").createIndex({ id: 1 }, { unique: true }),
      db.collection("news").createIndex({ slug: 1 }, { unique: true }),
    ]);
    console.log(`Dummy template content created in "${dbName}".`);
  } finally {
    await client.close();
  }
}

main().catch((error) => {
  console.error("Template seed failed:", error.message);
  process.exitCode = 1;
});
