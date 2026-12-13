"""Données de démonstration : python -m app.seed"""
import datetime as dt

from sqlalchemy import select

from . import models as m
from .database import Base, SessionLocal, engine


def main():
    Base.metadata.create_all(engine)
    with SessionLocal() as db:
        if db.scalar(select(m.Classe)):
            print("Des données existent déjà : rien à faire.")
            return
        classes = [m.Classe(nom="7e année A", annee_scolaire="2026-2027"), m.Classe(nom="8e année A", annee_scolaire="2026-2027")]
        matieres = [m.Matiere(nom=n, coefficient=c) for n, c in [("Mathématiques", 3), ("Français", 3), ("Sciences", 2), ("Anglais", 2)]]
        db.add_all(classes + matieres)
        db.flush()
        noms = [("Joseph", "Marie"), ("Pierre", "Jean"), ("Louis", "Sophie"), ("Charles", "Anne"), ("Michel", "Luc"), ("Antoine", "Rose")]
        for i, (nom, prenom) in enumerate(noms):
            e = m.Eleve(matricule=f"M{2026000 + i}", nom=nom, prenom=prenom, date_naissance=dt.date(2012, 1 + i, 10),
                        sexe="F" if i % 2 == 0 else "M", classe_id=classes[i % 2].id)
            db.add(e)
            db.flush()
            for j, mat in enumerate(matieres):
                db.add(m.Note(eleve_id=e.id, matiere_id=mat.id, valeur=45 + (i * 9 + j * 13) % 50, date=dt.date.today()))
        db.commit()
        print("Données de démonstration créées.")


if __name__ == "__main__":
    main()
