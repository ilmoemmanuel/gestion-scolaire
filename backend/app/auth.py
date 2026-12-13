import os
from datetime import datetime, timedelta, timezone

import bcrypt
import jwt
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from .database import get_db
from .models import Utilisateur

SECRET_KEY = os.getenv("SECRET_KEY")
if not SECRET_KEY:
    raise RuntimeError("SECRET_KEY manquant : copiez backend/.env.example vers backend/.env et définissez-le.")
ALGORITHME = "HS256"
DUREE_MINUTES = int(os.getenv("TOKEN_MINUTES", "120"))
bearer = HTTPBearer(auto_error=False)  # auto_error=False : on renvoie nous-mêmes un 401 (et non 403)


def hasher(mot_de_passe: str) -> str:
    return bcrypt.hashpw(mot_de_passe.encode(), bcrypt.gensalt()).decode()


def verifier(mot_de_passe: str, hache: str) -> bool:
    try:
        return bcrypt.checkpw(mot_de_passe.encode(), hache.encode())
    except ValueError:  # mot de passe de plus de 72 octets, etc.
        return False


def creer_token(utilisateur_id: int) -> str:
    exp = datetime.now(timezone.utc) + timedelta(minutes=DUREE_MINUTES)
    return jwt.encode({"sub": str(utilisateur_id), "exp": exp}, SECRET_KEY, algorithm=ALGORITHME)


def utilisateur_courant(cred: HTTPAuthorizationCredentials | None = Depends(bearer), db: Session = Depends(get_db)):
    erreur = HTTPException(401, "Authentification requise ou jeton invalide.", headers={"WWW-Authenticate": "Bearer"})
    if not cred:
        raise erreur
    try:
        uid = int(jwt.decode(cred.credentials, SECRET_KEY, algorithms=[ALGORITHME])["sub"])
    except (jwt.PyJWTError, KeyError, ValueError):
        raise erreur
    user = db.get(Utilisateur, uid)
    if not user:
        raise erreur
    return user
