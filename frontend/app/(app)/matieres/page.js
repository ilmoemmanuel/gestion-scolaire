"use client";
import CrudPage from "@/components/CrudPage";

export default function Matieres() {
  return (
    <CrudPage title="Matières" singular="Matière" path="/matieres" empty={{ nom: "", coefficient: "" }}
      confirmText="Supprimer cette matière ? (impossible si des notes existent)"
      fields={[{ name: "nom", label: "Nom (ex. Mathématiques)" }, { name: "coefficient", label: "Coefficient", type: "number", step: "0.5", min: "0.5" }]} />
  );
}
