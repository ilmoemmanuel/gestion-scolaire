from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from .. import auth, models, schemas
from ..database import get_db

router = APIRouter(prefix="/auth", tags=["Authentification"])


@router.post("/login", response_model=schemas.Token)
def login(data: schemas.LoginIn, db: Session = Depends(get_db)):
    user = db.scalar(select(models.Utilisateur).where(models.Utilisateur.email == data.email.lower()))
    if not user or not auth.verifier(data.password, user.mot_de_passe_hache):
        raise HTTPException(401, "Courriel ou mot de passe incorrect.")
    return {"access_token": auth.creer_token(user.id)}
