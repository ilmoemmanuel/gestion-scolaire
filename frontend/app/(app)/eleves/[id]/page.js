"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { api } from "@/lib/api";
import { Msg, btn, btn2, td, th } from "@/components/ui";

// Fiche élève : relevé de notes par matière et moyenne générale pondérée (sur 100).
export default function FicheEleve() {
  const { id } = useParams();
  const [r, setR] = useState(null);
  const [err, setErr] = useState("");
  useEffect(() => { api(`/eleves/${id}/releve`).then(setR).catch((e) => setErr(e.message)); }, [id]);
  if (!r) return <Msg error={err} />;
  const e = r.eleve;
  return (
    <>
      <h1 className="mb-1 text-2xl font-bold">Relevé de notes</h1>
      <p className="mb-4 text-lg">{e.prenom} {e.nom} — matricule {e.matricule} — {e.classe_nom}</p>
      <div className="overflow-x-auto rounded-lg border border-slate-300 bg-white">
        <table className="w-full">
          <caption className="sr-only">Notes de {e.prenom} {e.nom}</caption>
          <thead><tr>{["Matière", "Coefficient", "Note (/100)", "Note × coefficient", "Date"].map((h) => <th key={h} scope="col" className={th}>{h}</th>)}</tr></thead>
          <tbody>
            {r.lignes.map((l) => (
              <tr key={l.note_id}>
                <td className={td}>{l.matiere}</td><td className={td}>{l.coefficient}</td><td className={td}>{l.valeur}</td>
                <td className={td}>{(l.valeur * l.coefficient).toFixed(2)}</td><td className={td}>{l.date}</td>
              </tr>
            ))}
            {r.lignes.length === 0 && <tr><td className={td} colSpan={5}>Aucune note enregistrée.</td></tr>}
          </tbody>
          <tfoot>
            <tr className="bg-slate-100 font-bold">
              <th scope="row" colSpan={3} className="px-3 py-2 text-left">Moyenne générale pondérée</th>
              <td colSpan={2} className="px-3 py-2">{r.moyenne === null ? "—" : `${r.moyenne.toFixed(2)} / 100`}</td>
            </tr>
          </tfoot>
        </table>
      </div>
      <div className="no-print mt-4 flex flex-wrap gap-2">
        <Link href={`/notes?eleve=${e.id}`} className={btn}>Saisir ou modifier les notes</Link>
        <button className={btn2} onClick={() => window.print()}>Imprimer</button>
        <Link href="/eleves" className={btn2}>Retour à la liste</Link>
      </div>
    </>
  );
}
