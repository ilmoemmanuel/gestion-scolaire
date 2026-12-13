"use client";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Field, Msg, btn, btn2, btnDanger, td, th } from "@/components/ui";

// Page CRUD générique (classes, matières) : liste + formulaire d'ajout / modification.
export default function CrudPage({ title, singular, path, fields, empty, confirmText }) {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");

  const load = useCallback(() => api(path).then(setItems).catch((e) => setErr(e.message)), [path]);
  useEffect(() => { load(); }, [load]);
  const reset = () => { setForm(empty); setEditId(null); };

  async function submit(e) {
    e.preventDefault();
    setErr(""); setOk("");
    for (const f of fields) {
      if (String(form[f.name]).trim() === "") return setErr(`Le champ « ${f.label} » est obligatoire.`);
    }
    const body = { ...form };
    fields.forEach((f) => { if (f.type === "number") body[f.name] = Number(form[f.name]); });
    try {
      await api(editId ? `${path}/${editId}` : path, { method: editId ? "PUT" : "POST", body });
      setOk(editId ? `${singular} modifié.` : `${singular} ajouté.`);
      reset(); load();
    } catch (x) { setErr(x.message); }
  }

  async function remove(it) {
    if (!confirm(confirmText)) return;
    setErr(""); setOk("");
    try { await api(`${path}/${it.id}`, { method: "DELETE" }); setOk("Suppression effectuée."); load(); }
    catch (x) { setErr(x.message); }
  }

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">{title}</h1>
      <form onSubmit={submit} className="mb-6 rounded-lg border border-slate-300 bg-white p-4">
        <h2 className="mb-3 font-semibold">{editId ? `Modifier ${singular.toLowerCase()}` : `Ajouter ${singular.toLowerCase()}`}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map((f) => (
            <Field key={f.name} label={f.label} name={f.name} type={f.type || "text"} step={f.step} min={f.min}
              required value={form[f.name]} onChange={(e) => setForm({ ...form, [f.name]: e.target.value })} />
          ))}
        </div>
        <Msg error={err} ok={ok} />
        <div className="mt-3 flex gap-2">
          <button className={btn}>{editId ? "Enregistrer" : "Ajouter"}</button>
          {editId && <button type="button" className={btn2} onClick={reset}>Annuler</button>}
        </div>
      </form>
      <div className="overflow-x-auto rounded-lg border border-slate-300 bg-white">
        <table className="w-full">
          <caption className="sr-only">{title}</caption>
          <thead><tr>{fields.map((f) => <th key={f.name} scope="col" className={th}>{f.label}</th>)}<th scope="col" className={th}>Actions</th></tr></thead>
          <tbody>
            {items.map((it) => (
              <tr key={it.id}>
                {fields.map((f) => <td key={f.name} className={td}>{it[f.name]}</td>)}
                <td className={`${td} flex gap-2`}>
                  <button className={btn2} onClick={() => { setEditId(it.id); setForm(Object.fromEntries(fields.map((f) => [f.name, it[f.name]]))); window.scrollTo(0, 0); }}>Modifier</button>
                  <button className={btnDanger} onClick={() => remove(it)}>Supprimer</button>
                </td>
              </tr>
            ))}
            {items.length === 0 && <tr><td className={td} colSpan={fields.length + 1}>Aucun élément pour le moment.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
