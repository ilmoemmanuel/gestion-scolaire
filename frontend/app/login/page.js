"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { Field, Msg, btn } from "@/components/ui";

export default function Connexion() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setErr("");
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErr("Entrez un courriel valide.");
    if (!pw) return setErr("Entrez votre mot de passe.");
    setBusy(true);
    try {
      const d = await api("/auth/login", { method: "POST", body: { email, password: pw } });
      localStorage.setItem("token", d.access_token);
      router.push("/dashboard");
    } catch (x) { setErr(x.message); } finally { setBusy(false); }
  }

  return (
    <main className="mx-auto mt-16 max-w-sm p-4">
      <h1 className="mb-1 text-2xl font-bold text-blue-900">Collège Horizon</h1>
      <p className="mb-4 text-slate-700">Gestion scolaire – connexion de l’administrateur</p>
      <form onSubmit={submit} noValidate className="space-y-4 rounded-lg border border-slate-300 bg-white p-6">
        <Field label="Courriel" name="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <Field label="Mot de passe" name="password" type="password" autoComplete="current-password" required value={pw} onChange={(e) => setPw(e.target.value)} />
        <Msg error={err} />
        <button className={btn} disabled={busy}>{busy ? "Connexion…" : "Se connecter"}</button>
      </form>
    </main>
  );
}
