import { timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { codeHash, contactDb, isJson, readContactJson, tokenHash, validToken, verificationCookie, verifiedLifetime } from "@/lib/contact";

export async function POST(request: NextRequest) {
  const token = request.cookies.get(verificationCookie)?.value;
  if (!validToken(token) || !isJson(request)) {
    return NextResponse.json({ error: "Demandez un nouveau code de vérification." }, { status: 400 });
  }
  let payload: unknown;
  try {
    payload = await readContactJson(request);
  } catch {
    return NextResponse.json({ error: "Code invalide." }, { status: 400 });
  }
  const code = typeof payload === "object" && payload !== null && "code" in payload && typeof payload.code === "string" ? payload.code.trim() : "";
  if (!/^\d{6}$/.test(code)) return NextResponse.json({ error: "Le code doit contenir 6 chiffres." }, { status: 400 });
  try {
    const db = await contactDb();
    const verifications = db.collection("contactVerifications");
    const result = await verifications.findOneAndUpdate(
      { tokenHash: tokenHash(token), status: "pending", expiresAt: { $gt: new Date() }, attempts: { $lt: 5 } },
      { $inc: { attempts: 1 } },
      { returnDocument: "after" }
    );
    const entry = result.value;
    const expected = entry?.codeHash;
    const actual = codeHash(token, code);
    if (!entry || typeof expected !== "string" || expected.length !== actual.length ||
        !timingSafeEqual(Buffer.from(expected), Buffer.from(actual))) {
      return NextResponse.json({ error: "Code incorrect ou expiré. Après 5 essais, demandez un nouveau code." }, { status: 400 });
    }
    const updated = await verifications.updateOne(
      { _id: entry._id, status: "pending", expiresAt: { $gt: new Date() } },
      { $set: { status: "verified", verifiedAt: new Date(), expiresAt: new Date(Date.now() + verifiedLifetime) }, $unset: { codeHash: "" } }
    );
    if (!updated.modifiedCount) return NextResponse.json({ error: "Code expiré. Demandez un nouveau code." }, { status: 400 });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Contact verification failed:", error);
    return NextResponse.json({ error: "Impossible de vérifier le code. Réessayez plus tard." }, { status: 503 });
  }
}
