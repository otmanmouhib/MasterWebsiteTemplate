function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]!);
}

function layout(siteName: string, preview: string, content: string) {
  return `<!doctype html>
<html lang="fr">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeHtml(siteName)}</title></head>
<body style="margin:0;padding:0;background-color:#eef6fb;font-family:Arial,Helvetica,sans-serif;color:#1f3146;">
  <div style="display:none;font-size:1px;color:#eef6fb;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;">${escapeHtml(preview)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#eef6fb;">
    <tr><td align="center" style="padding:32px 16px;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;">
        <tr><td style="padding:0 4px 20px;font-size:18px;font-weight:bold;color:#243b55;overflow-wrap:anywhere;">${escapeHtml(siteName)}</td></tr>
        <tr><td style="background-color:#ffffff;border:1px solid #d8eaf7;border-radius:20px;overflow:hidden;">
          <div style="height:6px;background-color:#3f9851;"></div>
          <div style="padding:32px 28px;">${content}</div>
        </td></tr>
        <tr><td style="padding:20px 4px 0;font-size:12px;line-height:20px;color:#64748b;">
          Message automatique envoyé par ${escapeHtml(siteName)}.
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

const eyebrow = "margin:0 0 12px;color:#337a42;font-size:12px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;";
const heading = "margin:0 0 18px;color:#1f3146;font-size:27px;line-height:34px;";
const paragraph = "margin:0 0 20px;color:#475569;font-size:15px;line-height:24px;";

export function verificationEmail(siteName: string, code: string) {
  const content = `
    <p style="${eyebrow}">Vérification de votre adresse</p>
    <h1 style="${heading}">Un code pour commencer</h1>
    <p style="${paragraph}">Bonjour,<br>Pour poursuivre votre demande, saisissez ce code sur notre site :</p>
    <div style="margin:0 0 22px;padding:22px 16px;background-color:#eef6fb;border:1px solid #d8eaf7;border-radius:14px;text-align:center;">
      <div style="margin-bottom:8px;color:#335c87;font-size:12px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;">Votre code de vérification</div>
      <div style="color:#1f3146;font-size:34px;font-weight:bold;letter-spacing:6px;">${escapeHtml(code)}</div>
    </div>
    <p style="${paragraph}">Ce code est valable <strong>10 minutes</strong>. Ne le partagez avec personne.</p>
    <p style="margin:0;color:#64748b;font-size:13px;line-height:21px;">Si vous n'avez pas demandé ce code, vous pouvez ignorer cet email.</p>`;
  return {
    subject: "Votre code de vérification",
    text: `Bonjour,\n\nPour poursuivre votre demande auprès de ${siteName}, saisissez ce code sur notre site : ${code}\n\nCe code est valable 10 minutes. Ne le partagez avec personne.\n\nSi vous n'avez pas demandé ce code, ignorez cet email.`,
    html: layout(siteName, "Votre code de vérification est valable 10 minutes.", content),
  };
}

export function confirmationEmail(siteName: string, name: string) {
  const content = `
    <p style="${eyebrow}">Demande reçue</p>
    <h1 style="${heading}">Merci pour votre message</h1>
    <p style="${paragraph}">Bonjour ${escapeHtml(name)},</p>
    <p style="${paragraph}">Nous avons bien reçu votre demande. Notre équipe en prendra connaissance et reviendra vers vous dès que possible.</p>
    <div style="padding:18px 20px;background-color:#ecf9f1;border-left:4px solid #3f9851;border-radius:8px;color:#27542f;font-size:14px;line-height:22px;">
      Votre demande a bien été enregistrée.
    </div>
    <p style="margin:24px 0 0;color:#475569;font-size:15px;line-height:24px;">À bientôt,<br><strong>L'équipe ${escapeHtml(siteName)}</strong></p>`;
  return {
    subject: "Confirmation de votre demande",
    text: `Bonjour ${name},\n\nNous avons bien reçu votre demande. Notre équipe en prendra connaissance et reviendra vers vous dès que possible.\n\nÀ bientôt,\nL'équipe ${siteName}`,
    html: layout(siteName, "Votre demande a bien été enregistrée.", content),
  };
}

export function notificationEmail(siteName: string, details: {
  name: string;
  email: string;
  phone: string;
  projectType: string;
  message: string;
  confirmationSent: boolean;
}) {
  const fields = [
    ["Nom", details.name],
    ["Email vérifié", details.email],
    ["Téléphone", details.phone || "Non renseigné"],
    ["Type de projet", details.projectType || "Non renseigné"],
  ];
  const rows = fields.map(([label, value]) => `
    <tr><td style="padding:10px 0;border-bottom:1px solid #e2e8f0;color:#64748b;font-size:13px;line-height:20px;">${escapeHtml(label)}</td>
    <td style="padding:10px 0 10px 16px;border-bottom:1px solid #e2e8f0;color:#1f3146;font-size:14px;line-height:20px;overflow-wrap:anywhere;">${escapeHtml(value)}</td></tr>`).join("");
  const confirmation = details.confirmationSent ? "Envoyée" : "Échec — suivi manuel nécessaire";
  const content = `
    <p style="${eyebrow}">Nouvelle demande</p>
    <h1 style="${heading}">Un contact à suivre</h1>
    <p style="${paragraph}">Une nouvelle demande a été enregistrée depuis le formulaire de contact.</p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse:collapse;">${rows}</table>
    <p style="margin:24px 0 8px;color:#64748b;font-size:12px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;">Message</p>
    <div style="padding:18px 20px;background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;color:#334155;font-size:14px;line-height:23px;overflow-wrap:anywhere;">${escapeHtml(details.message).replace(/\r\n|\r|\n/g, "<br>")}</div>
    <p style="margin:22px 0 0;color:#475569;font-size:13px;line-height:21px;"><strong>Confirmation au visiteur :</strong> ${escapeHtml(confirmation)}</p>
    <p style="margin:8px 0 0;color:#64748b;font-size:13px;line-height:21px;">Répondez à cet email pour contacter le visiteur.</p>`;
  return {
    subject: "Nouvelle demande de contact",
    text: `Nom : ${details.name}\nEmail vérifié : ${details.email}\nTéléphone : ${details.phone || "Non renseigné"}\nType de projet : ${details.projectType || "Non renseigné"}\n\nMessage :\n${details.message}\n\nConfirmation visiteur : ${confirmation}\nRépondez à cet email pour contacter le visiteur.`,
    html: layout(siteName, "Une nouvelle demande de contact a été enregistrée.", content),
  };
}
