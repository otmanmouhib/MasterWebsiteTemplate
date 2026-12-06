"use client";

import { FormEvent, useState } from "react";

type ContactFormProps = {
  projectTypes: string[];
};

export default function ContactForm({ projectTypes }: ContactFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [projectType, setProjectType] = useState("");
  const [message, setMessage] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code" | "form" | "done">("email");
  const [confirmationSent, setConfirmationSent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const path = step === "email" ? "/api/contact/code" : step === "code" ? "/api/contact/verify" : "/api/contact";
      const body = step === "email" ? { email } : step === "code" ? { code } : { name, phone, projectType, message };
      const response = await fetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Une erreur est survenue pendant l'envoi. Réessayez.");
        return;
      }

      if (step === "email") setStep("code");
      else if (step === "code") setStep("form");
      else {
        setConfirmationSent(data.confirmationSent === true);
        setStep("done");
      }
    } catch (err) {
      setError("Impossible de contacter le serveur. Vérifiez votre connexion et réessayez.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-5 rounded-3xl border border-slate-200 bg-slate-50 p-5 sm:p-6">
      {step === "done" ? (
        <div className="rounded-2xl bg-accent-100 px-4 py-3 text-sm text-accent-900" aria-live="polite">
          {confirmationSent
            ? "Merci ! Votre demande a été enregistrée et un email de confirmation vous a été envoyé."
            : "Votre demande a été enregistrée, mais l'email de confirmation n'a pas pu être envoyé. Notre équipe pourra vous contacter à l'adresse vérifiée."}
        </div>
      ) : null}

      {error ? (
        <div className="rounded-2xl bg-rose-100 px-4 py-3 text-sm text-rose-900" aria-live="polite">
          {error}
        </div>
      ) : null}

      {step === "email" || step === "code" ? (
        <div className="space-y-4">
          <label className="block space-y-2 text-sm">
            <span className="font-semibold text-slate-800">Adresse email</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              maxLength={254}
              disabled={step === "code"}
              placeholder="nom@example.com"
              className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            />
          </label>
          {step === "code" ? (
            <>
              <p className="text-sm text-slate-600">Saisissez le code à 6 chiffres envoyé à votre adresse. Il est valable 10 minutes.</p>
              <label className="block space-y-2 text-sm">
                <span className="font-semibold text-slate-800">Code de vérification</span>
                <input
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                />
              </label>
            </>
          ) : <p className="text-sm text-slate-600">Vérifiez votre adresse email avant de remplir votre demande.</p>}
        </div>
      ) : null}

      {step === "form" ? <>
      <p className="text-sm text-slate-600">Adresse email vérifiée : {email}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2 text-sm">
          <span className="font-semibold text-slate-800">Nom complet</span>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            maxLength={120}
            placeholder="Ex : Saïd El Idrissi"
            className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          />
        </label>
        <label className="space-y-2 text-sm">
          <span className="font-semibold text-slate-800">Téléphone</span>
          <input
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            maxLength={40}
            className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          />
        </label>
      </div>
      <div>
        <label className="space-y-2 text-sm">
          <span className="font-semibold text-slate-800">Type de projet</span>
          <select
            value={projectType}
            onChange={(event) => setProjectType(event.target.value)}
            className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          >
            <option value="" disabled>
              Sélectionnez un sujet
            </option>
            {projectTypes.map((type) => <option key={type} value={type}>{type}</option>)}
          </select>
        </label>
      </div>

      <div className="space-y-2 text-sm">
        <label className="space-y-2">
          <span className="font-semibold text-slate-800">Votre message</span>
          <textarea
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            required
            maxLength={5000}
            rows={5}
            placeholder="Décrivez rapidement votre besoin."
            className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          />
        </label>
      </div>
      </> : null}

      {step !== "done" ? <>
      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex w-full items-center justify-center rounded-full bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Traitement en cours…" : step === "email" ? "Envoyer le code" : step === "code" ? "Vérifier le code" : "Envoyer ma demande"}
      </button>
      {step === "code" || step === "form" ? (
        <button type="button" disabled={isSubmitting} onClick={() => { setStep("email"); setCode(""); setError(null); }}
          className="w-full text-sm font-semibold text-brand-700 underline">
          Changer d&apos;adresse ou demander un nouveau code
        </button>
      ) : null}
      </> : null}

      <p className="text-center text-sm leading-6 text-slate-500">
        Nous traitons chaque demande avec confidentialité et un suivi personnalisé.
      </p>
    </form>
  );
}
