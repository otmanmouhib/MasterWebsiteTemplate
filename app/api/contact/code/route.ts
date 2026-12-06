import { NextResponse } from "next/server";
import { allowCodeRequest, codeHash, codeLifetime, contactDb, emailPattern, isJson, mailer, newCode, newToken, readContactJson, tokenHash, verificationCookie } from "@/lib/contact";
import { verificationEmail } from "@/lib/contactEmails";
import { getSiteContent } from "@/lib/db";

export async function POST(request: Request) {
  if (!isJson(request)) return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  let payload: unknown;
  try {
    payload = await readContactJson(request);
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }
  const email = typeof payload === "object" && payload !== null && "email" in payload && typeof payload.email === "string"
    ? payload.email.trim().toLowerCase() : "";
  if (email.length > 254 || !emailPattern.test(email)) {
    return NextResponse.json({ error: "Adresse email invalide." }, { status: 400 });
  }
  try {
    const { user, transport } = mailer();
    if (!await allowCodeRequest(email)) {
      return NextResponse.json({ error: "Trop de demandes. Réessayez plus tard." }, { status: 429 });
    }
    const site = await getSiteContent("site");
    const token = newToken();
    const code = newCode();
    const db = await contactDb();
    await db.collection("contactVerifications").insertOne({
      tokenHash: tokenHash(token),
      codeHash: codeHash(token, code),
      email,
      status: "pending",
      attempts: 0,
      expiresAt: new Date(Date.now() + codeLifetime),
      createdAt: new Date(),
    });
    try {
      await transport.sendMail({
        from: user,
        to: email,
        ...verificationEmail(site.name, code),
      });
    } catch (error) {
      await db.collection("contactVerifications").updateOne(
        { tokenHash: tokenHash(token) },
        { $set: { status: "delivery_failed" }, $unset: { codeHash: "" } }
      );
      throw error;
    }
    const response = NextResponse.json({ success: true });
    response.cookies.set(verificationCookie, token, {
      httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production",
      path: "/api/contact", maxAge: 40 * 60,
    });
    return response;
  } catch (error) {
    console.error("Contact verification email failed:", error);
    return NextResponse.json({ error: "Impossible d'envoyer le code. Réessayez plus tard." }, { status: 503 });
  }
}
