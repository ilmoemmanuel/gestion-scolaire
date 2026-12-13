from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from .. import auth, models, schemas
from ..database import get_db
from ..utils import enregistrer, ou_404

router = APIRouter(prefix="/classes", tags=["Classes"], dependencies=[Depends(auth.utilisateur_courant)])
DOUBLON = "Une classe porte déjà ce nom."


@router.get("", response_model=list[schemas.ClasseOut])
def lister(db: Session = Depends(get_db)):
    return db.scalars(select(models.Classe).order_by(models.Classe.nom)).all()


@router.post("", response_model=schemas.ClasseOut, status_code=201)
def creer(data: schemas.ClasseIn, db: Session = Depends(get_db)):
    classe = models.Classe(**data.model_dump())
    db.add(classe)
    enregistrer(db, DOUBLON)
    db.refresh(classe)
    return classe


@router.get("/{classe_id}", response_model=schemas.ClasseOut)
def lire(classe_id: int, db: Session = Depends(get_db)):
    return ou_404(db.get(models.Classe, classe_id), "Classe introuvable.")


@router.put("/{classe_id}", response_model=schemas.ClasseOut)
def modifier(classe_id: int, data: schemas.ClasseIn, db: Session = Depends(get_db)):
    classe = ou_404(db.get(models.Classe, classe_id), "Classe introuvable.")
    for champ, valeur in data.model_dump().items():
        setattr(classe, champ, valeur)
    enregistrer(db, DOUBLON)
    return classe


@router.delete("/{classe_id}", status_code=204)
def supprimer(classe_id: int, db: Session = Depends(get_db)):
    classe = ou_404(db.get(models.Classe, classe_id), "Classe introuvable.")
    if classe.eleves:
        raise HTTPException(400, "Impossible de supprimer : cette classe contient des élèves.")
    db.delete(classe)
    db.commit()
