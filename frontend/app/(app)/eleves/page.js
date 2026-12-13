"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { api, aujourdhui } from "@/lib/api";
import { Field, Msg, btn, btn2, btnDanger, td, th } from "@/components/ui";

const vide = { matricule: "", nom: "", prenom: "", date_naissance: "", sexe: "", classe_id: "" };

export default function Eleves() {
  const [classes, setClasses] = useState([]);
  const [data, setData] = useState({ items: [], total: 0, page: 1, taille: 10 });
  const [page, setPage] = useState(1);
  const [filtreClasse, setFiltreClasse] = useState("");
  const [saisie, setSaisie] = useState("");
  const [q, setQ] = useState("");
  const [form, setForm] = useState(vide);
  const [editId, setEditId] = useState(null);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");

  useEffect(() => { api("/classes").then(setClasses).catch((e) => setErr(e.message)); }, []);
  const load = useCallback(() => {
    const p = new URLSearchParams({ page, taille: 10 });
    if (filtreClasse) p.set("classe_id", filtreClasse);
    if (q) p.set("q", q);
    api(`/eleves?${p}`).then(setData).catch((e) => setErr(e.message));
  }, [page, filtreClasse, q]);
  useEffect(() => { load(); }, [load]);

  const reset = () => { setForm(vide); setEditId(null); };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setErr(""); setOk("");
    for (const [k, v] of Object.entries(form)) if (!String(v).trim()) return setErr("Tous les champs sont obligatoires.");
    if (form.date_naissance > aujourdhui()) return setErr("La date de naissance ne peut pas être dans le futur.");
    try {
      await api(editId ? `/eleves/${editId}` : "/eleves", { method: editId ? "PUT" : "POST", body: { ...form, classe_id: Number(form.classe_id) } });
      setOk(editId ? "Élève modifié." : "Élève ajouté.");
      reset(); load();
    } catch (x) { setErr(x.message); }
  }

  async function remove(el) {
    if (!confirm(`Supprimer ${el.prenom} ${el.nom} et toutes ses notes ?`)) return;
    setErr(""); setOk("");
    try { await api(`/eleves/${el.id}`, { method: "DELETE" }); setOk("Élève supprimé."); load(); } catch (x) { setErr(x.message); }
  }

  const pages = Math.max(1, Math.ceil(data.total / data.taille));
  const optClasses = classes.map((c) => ({ value: c.id, label: c.nom }));

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Élèves</h1>
      <form onSubmit={submit} className="mb-6 rounded-lg border border-slate-300 bg-white p-4">
        <h2 className="mb-3 font-semibold">{editId ? "Modifier l’élève" : "Ajouter un élève"}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Matricule" name="matricule" required value={form.matricule} onChange={set("matricule")} />
          <Field label="Nom" name="nom" required value={form.nom} onChange={set("nom")} />
          <Field label="Prénom" name="prenom" required value={form.prenom} onChange={set("prenom")} />
          <Field label="Date de naissance" name="date_naissance" type="date" max={aujourdhui()} required value={form.date_naissance} onChange={set("date_naissance")} />
          <Field label="Sexe" name="sexe" required options={[{ value: "F", label: "Féminin" }, { value: "M", label: "Masculin" }]} value={form.sexe} onChange={set("sexe")} />
          <Field label="Classe" name="classe_id" required options={optClasses} value={form.classe_id} onChange={set("classe_id")} />
        </div>
        <Msg error={err} ok={ok} />
        <div className="mt-3 flex gap-2">
          <button className={btn}>{editId ? "Enregistrer" : "Ajouter"}</button>
          {editId && <button type="button" className={btn2} onClick={reset}>Annuler</button>}
        </div>
      </form>

      <form role="search" onSubmit={(e) => { e.preventDefault(); setPage(1); setQ(saisie); }} className="mb-4 flex flex-wrap items-end gap-3">
        <Field label="Filtrer par classe" name="filtre" options={optClasses} value={filtreClasse} onChange={(e) => { setFiltreClasse(e.target.value); setPage(1); }} />
        <Field label="Rechercher (nom, prénom, matricule)" name="q" type="search" value={saisie} onChange={(e) => setSaisie(e.target.value)} />
        <button className={btn}>Rechercher</button>
      </form>

      <div className="overflow-x-auto rounded-lg border border-slate-300 bg-white">
        <table className="w-full">
          <caption className="sr-only">Liste des élèves</caption>
          <thead><tr>{["Matricule", "Nom", "Prénom", "Classe", "Actions"].map((h) => <th key={h} scope="col" className={th}>{h}</th>)}</tr></thead>
          <tbody>
            {data.items.map((el) => (
              <tr key={el.id}>
                <td className={td}>{el.matricule}</td>
                <td className={td}>{el.nom}</td>
                <td className={td}>{el.prenom}</td>
                <td className={td}>{el.classe_nom}</td>
                <td className={`${td} flex flex-wrap gap-2`}>
                  <Link href={`/eleves/${el.id}`} className={btn2}>Relevé</Link>
                  <button className={btn2} onClick={() => { setEditId(el.id); setForm({ matricule: el.matricule, nom: el.nom, prenom: el.prenom, date_naissance: el.date_naissance, sexe: el.sexe, classe_id: String(el.classe_id) }); window.scrollTo(0, 0); }}>Modifier</button>
                  <button className={btnDanger} onClick={() => remove(el)}>Supprimer</button>
                </td>
              </tr>
            ))}
            {data.items.length === 0 && <tr><td className={td} colSpan={5}>Aucun élève trouvé.</td></tr>}
          </tbody>
        </table>
      </div>
      <nav aria-label="Pagination" className="mt-3 flex items-center gap-3">
        <button className={btn2} disabled={page <= 1} onClick={() => setPage(page - 1)}>Précédent</button>
        <span>Page {page} sur {pages} ({data.total} élève{data.total > 1 ? "s" : ""})</span>
        <button className={btn2} disabled={page >= pages} onClick={() => setPage(page + 1)}>Suivant</button>
      </nav>
    </>
  );
}
