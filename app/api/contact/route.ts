import { MongoServerError } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import { contactDb, contactId, isJson, mailer, readContactJson, tokenHash, validToken, verificationCookie } from "@/lib/contact";
import { confirmationEmail, notificationEmail } from "@/lib/contactEmails";
import { getSiteContent } from "@/lib/db";

export async function POST(request: NextRequest) {
  const token = request.cookies.get(verificationCookie)?.value;
  if (!validToken(token) || !isJson(request)) {
    return NextResponse.json({ error: "Vérifiez d'abord votre adresse email." }, { status: 403 });
  }
  let payload: unknown;
  try {
    payload = await readContactJson(request);
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }
  if (typeof payload !== "object" || payload === null) {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }
  const data = payload as Record<string, unknown>;
  const name = typeof data.name === "string" ? data.name.trim() : "";
  const phone = typeof data.phone === "string" ? data.phone.trim() : "";
  const projectType = typeof data.projectType === "string" ? data.projectType.trim() : "";
  const message = typeof data.message === "string" ? data.message.trim() : "";
  if (!name || name.length > 120 || phone.length > 40 || projectType.length > 120 || !message || message.length > 5000) {
    return NextResponse.json({ error: "Vérifiez les champs du formulaire et leur longueur." }, { status: 400 });
  }

  try {
    const { user, recipient, transport } = mailer();
    const db = await contactDb();
    const verification = await db.collection("contactVerifications").findOne({
      tokenHash: tokenHash(token), status: "verified", expiresAt: { $gt: new Date() },
    });
    if (!verification) return NextResponse.json({ error: "La vérification a expiré. Recommencez." }, { status: 403 });
    const site = await getSiteContent("site");
    const contacts = db.collection("contacts");
    const id = contactId(token);
    try {
      await contacts.insertOne({
        _id: id, name, email: verification.email, phone: phone || null, projectType: projectType || null, message,
        status: "pending_confirmation", confirmationStatus: "pending", notificationStatus: "pending", createdAt: new Date(),
      });
    } catch (error) {
      if (!(error instanceof MongoServerError && error.code === 11000)) throw error;
      return NextResponse.json({ error: "Cette demande a déjà été enregistrée. Ne la renvoyez pas." }, { status: 409 });
    }
    let confirmationSent = false;
    try {
      await transport.sendMail({
        from: user, to: verification.email, ...confirmationEmail(site.name, name),
      });
      confirmationSent = true;
    } catch (error) {
      console.error("Contact confirmation email failed:", id.toString(), error);
    }
    let notificationSent = false;
    try {
      await transport.sendMail({
        from: user, to: recipient, replyTo: verification.email,
        ...notificationEmail(site.name, { name, email: verification.email, phone, projectType, message, confirmationSent }),
      });
      notificationSent = true;
    } catch (error) {
      console.error("Contact notification email failed:", id.toString(), error);
    }
    await contacts.updateOne({ _id: id }, { $set: {
      status: confirmationSent ? "new" : "pending_confirmation",
      confirmationStatus: confirmationSent ? "sent" : "failed",
      notificationStatus: notificationSent ? "sent" : "failed",
    } });
    return NextResponse.json({ success: true, confirmationSent });
  } catch (error) {
    console.error("Contact submission failed:", error);
    return NextResponse.json({ error: "Impossible de traiter votre demande. Contactez-nous directement avant de réessayer." }, { status: 503 });
  }
}
