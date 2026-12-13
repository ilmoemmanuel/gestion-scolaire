import datetime as dt

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from .. import auth, models, schemas
from ..database import get_db
from ..utils import ou_404

router = APIRouter(prefix="/notes", tags=["Notes"], dependencies=[Depends(auth.utilisateur_courant)])


@router.get("", response_model=list[schemas.NoteOut])
def lister(eleve_id: int | None = None, matiere_id: int | None = None, db: Session = Depends(get_db)):
    stmt = select(models.Note).order_by(models.Note.id)
    if eleve_id:
        stmt = stmt.where(models.Note.eleve_id == eleve_id)
    if matiere_id:
        stmt = stmt.where(models.Note.matiere_id == matiere_id)
    return db.scalars(stmt).all()


@router.post("", response_model=schemas.NoteOut, status_code=201)
def creer(data: schemas.NoteIn, db: Session = Depends(get_db)):
    ou_404(db.get(models.Eleve, data.eleve_id), "Élève introuvable.")
    ou_404(db.get(models.Matiere, data.matiere_id), "Matière introuvable.")
    if db.scalar(select(models.Note).where(models.Note.eleve_id == data.eleve_id, models.Note.matiere_id == data.matiere_id)):
        raise HTTPException(400, "Une note existe déjà pour cet élève dans cette matière : modifiez-la.")
    note = models.Note(eleve_id=data.eleve_id, matiere_id=data.matiere_id, valeur=data.valeur, date=data.date or dt.date.today())
    db.add(note)
    db.commit()
    db.refresh(note)
    return note


@router.put("/{note_id}", response_model=schemas.NoteOut)
def modifier(note_id: int, data: schemas.NoteUpdate, db: Session = Depends(get_db)):
    note = ou_404(db.get(models.Note, note_id), "Note introuvable.")
    note.valeur = data.valeur
    if data.date:
        note.date = data.date
    db.commit()
    return note


@router.delete("/{note_id}", status_code=204)
def supprimer(note_id: int, db: Session = Depends(get_db)):
    note = ou_404(db.get(models.Note, note_id), "Note introuvable.")
    db.delete(note)
    db.commit()
