from fastapi import HTTPException
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session


def enregistrer(db: Session, message_doublon: str):
    """Valide la transaction ; une violation de contrainte devient une erreur 400 claire."""
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(400, message_doublon)


def ou_404(objet, message: str):
    if objet is None:
        raise HTTPException(404, message)
    return objet
