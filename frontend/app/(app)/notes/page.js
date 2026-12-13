"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { api, aujourdhui } from "@/lib/api";
import { Field, Msg, btn, btn2, btnDanger, td, th } from "@/components/ui";

export default function Notes() {
  const [eleves, setEleves] = useState([]);
  const [matieres, setMatieres] = useState([]);
  const [eleveId, setEleveId] = useState("");
  const [notes, setNotes] = useState([]);
  const [form, setForm] = useState({ matiere_id: "", valeur: "", date: aujourdhui() });
  const [editId, setEditId] = useState(null);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");

  useEffect(() => {
    Promise.all([api("/eleves?taille=200"), api("/matieres")])
      .then(([e, m]) => {
        setEleves(e.items); setMatieres(m);
        const pre = new URLSearchParams(window.location.search).get("eleve");
        if (pre) setEleveId(pre);
      })
      .catch((x) => setErr(x.message));
  }, []);

  const load = useCallback(() => {
    if (!eleveId) return setNotes([]);
    api(`/notes?eleve_id=${eleveId}`).then(setNotes).catch((x) => setErr(x.message));
  }, [eleveId]);
  useEffect(() => { load(); }, [load]);

  const reset = () => { setForm({ matiere_id: "", valeur: "", date: aujourdhui() }); setEditId(null); };

  async function submit(e) {
    e.preventDefault();
    setErr(""); setOk("");
    const v = Number(form.valeur);
    if (!eleveId) return setErr("Choisissez un élève.");
    if (!form.matiere_id) return setErr("Choisissez une matière.");
    if (form.valeur === "" || Number.isNaN(v) || v < 0 || v > 100) return setErr("La note doit être un nombre entre 0 et 100.");
    try {
      if (editId) await api(`/notes/${editId}`, { method: "PUT", body: { valeur: v, date: form.date || null } });
      else await api("/notes", { method: "POST", body: { eleve_id: Number(eleveId), matiere_id: Number(form.matiere_id), valeur: v, date: form.date || null } });
      setOk(editId ? "Note modifiée." : "Note enregistrée.");
      reset(); load();
    } catch (x) { setErr(x.message); }
  }

  async function remove(n) {
    if (!confirm(`Supprimer la note de ${n.matiere_nom} ?`)) return;
    setErr(""); setOk("");
    try { await api(`/notes/${n.id}`, { method: "DELETE" }); setOk("Note supprimée."); load(); } catch (x) { setErr(x.message); }
  }

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Saisie des notes</h1>
      <form onSubmit={submit} className="mb-6 rounded-lg border border-slate-300 bg-white p-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Élève" name="eleve" required options={eleves.map((e) => ({ value: e.id, label: `${e.nom} ${e.prenom} (${e.classe_nom})` }))}
            value={eleveId} onChange={(e) => { setEleveId(e.target.value); reset(); }} />
          <Field label="Matière" name="matiere_id" required disabled={!!editId} options={matieres.map((m) => ({ value: m.id, label: `${m.nom} (coef. ${m.coefficient})` }))}
            value={form.matiere_id} onChange={(e) => setForm({ ...form, matiere_id: e.target.value })} />
          <Field label="Note sur 100" name="valeur" type="number" min="0" max="100" step="0.01" required value={form.valeur} onChange={(e) => setForm({ ...form, valeur: e.target.value })} />
          <Field label="Date" name="date" type="date" max={aujourdhui()} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
        </div>
        <Msg error={err} ok={ok} />
        <div className="mt-3 flex gap-2">
          <button className={btn}>{editId ? "Enregistrer la modification" : "Enregistrer la note"}</button>
          {editId && <button type="button" className={btn2} onClick={reset}>Annuler</button>}
        </div>
      </form>

      {eleveId && (
        <div className="overflow-x-auto rounded-lg border border-slate-300 bg-white">
          <table className="w-full">
            <caption className="sr-only">Notes de l’élève sélectionné</caption>
            <thead><tr>{["Matière", "Coefficient", "Note (/100)", "Date", "Actions"].map((h) => <th key={h} scope="col" className={th}>{h}</th>)}</tr></thead>
            <tbody>
              {notes.map((n) => (
                <tr key={n.id}>
                  <td className={td}>{n.matiere_nom}</td><td className={td}>{n.matiere_coefficient}</td><td className={td}>{n.valeur}</td><td className={td}>{n.date}</td>
                  <td className={`${td} flex gap-2`}>
                    <button className={btn2} onClick={() => { setEditId(n.id); setForm({ matiere_id: String(n.matiere_id), valeur: String(n.valeur), date: n.date }); }}>Modifier</button>
                    <button className={btnDanger} onClick={() => remove(n)}>Supprimer</button>
                  </td>
                </tr>
              ))}
              {notes.length === 0 && <tr><td className={td} colSpan={5}>Aucune note pour cet élève.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
      {eleveId && <p className="mt-3"><Link href={`/eleves/${eleveId}`} className="text-blue-900 underline">Voir le relevé de cet élève</Link></p>}
    </>
  );
}
