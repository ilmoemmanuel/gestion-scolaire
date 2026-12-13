from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from .. import auth, models, schemas
from ..database import get_db

router = APIRouter(tags=["Tableau de bord"], dependencies=[Depends(auth.utilisateur_courant)])


@router.get("/stats", response_model=schemas.Stats)
def stats(db: Session = Depends(get_db)):
    def n(modele):
        return db.scalar(select(func.count()).select_from(modele))
    return {"eleves": n(models.Eleve), "classes": n(models.Classe), "matieres": n(models.Matiere)}
