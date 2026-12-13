"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { Msg } from "@/components/ui";

export default function Dashboard() {
  const [s, setS] = useState(null);
  const [err, setErr] = useState("");
  useEffect(() => { api("/stats").then(setS).catch((e) => setErr(e.message)); }, []);
  const cartes = [["Élèves", "eleves", "/eleves"], ["Classes", "classes", "/classes"], ["Matières", "matieres", "/matieres"]];
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Tableau de bord</h1>
      <Msg error={err} />
      <div className="grid gap-4 sm:grid-cols-3">
        {cartes.map(([nom, cle, href]) => (
          <Link key={cle} href={href} className="rounded-lg border border-slate-300 bg-white p-6 hover:border-blue-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-800">
            <p className="text-slate-700">{nom}</p>
            <p className="text-4xl font-bold text-blue-900">{s ? s[cle] : "…"}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
