from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from .. import auth, models, schemas
from ..database import get_db
from ..utils import enregistrer, ou_404

router = APIRouter(prefix="/matieres", tags=["Matières"], dependencies=[Depends(auth.utilisateur_courant)])
DOUBLON = "Une matière porte déjà ce nom."


@router.get("", response_model=list[schemas.MatiereOut])
def lister(db: Session = Depends(get_db)):
    return db.scalars(select(models.Matiere).order_by(models.Matiere.nom)).all()


@router.post("", response_model=schemas.MatiereOut, status_code=201)
def creer(data: schemas.MatiereIn, db: Session = Depends(get_db)):
    matiere = models.Matiere(**data.model_dump())
    db.add(matiere)
    enregistrer(db, DOUBLON)
    db.refresh(matiere)
    return matiere


@router.get("/{matiere_id}", response_model=schemas.MatiereOut)
def lire(matiere_id: int, db: Session = Depends(get_db)):
    return ou_404(db.get(models.Matiere, matiere_id), "Matière introuvable.")


@router.put("/{matiere_id}", response_model=schemas.MatiereOut)
def modifier(matiere_id: int, data: schemas.MatiereIn, db: Session = Depends(get_db)):
    matiere = ou_404(db.get(models.Matiere, matiere_id), "Matière introuvable.")
    for champ, valeur in data.model_dump().items():
        setattr(matiere, champ, valeur)
    enregistrer(db, DOUBLON)
    return matiere


@router.delete("/{matiere_id}", status_code=204)
def supprimer(matiere_id: int, db: Session = Depends(get_db)):
    matiere = ou_404(db.get(models.Matiere, matiere_id), "Matière introuvable.")
    if matiere.notes:
        raise HTTPException(400, "Impossible de supprimer : des notes existent pour cette matière.")
    db.delete(matiere)
    db.commit()
