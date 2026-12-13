"use client";
import CrudPage from "@/components/CrudPage";

export default function Classes() {
  return (
    <CrudPage title="Classes" singular="Classe" path="/classes" empty={{ nom: "", annee_scolaire: "" }}
      confirmText="Supprimer cette classe ? (impossible si elle contient des élèves)"
      fields={[{ name: "nom", label: "Nom (ex. 7e année A)" }, { name: "annee_scolaire", label: "Année scolaire (ex. 2026-2027)" }]} />
  );
}
