from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from .. import auth, models, schemas
from ..database import get_db
from ..utils import enregistrer, ou_404

router = APIRouter(prefix="/eleves", tags=["Élèves"], dependencies=[Depends(auth.utilisateur_courant)])
DOUBLON = "Ce matricule est déjà utilisé."


@router.get("", response_model=schemas.ElevePage)
def lister(
    classe_id: int | None = None,
    q: str | None = Query(None, description="Recherche par nom, prénom ou matricule"),
    page: int = Query(1, ge=1),
    taille: int = Query(10, ge=1, le=200),
    db: Session = Depends(get_db),
):
    stmt = select(models.Eleve)
    if classe_id:
        stmt = stmt.where(models.Eleve.classe_id == classe_id)
    if q and q.strip():
        motif = f"%{q.strip()}%"
        stmt = stmt.where(or_(models.Eleve.nom.ilike(motif), models.Eleve.prenom.ilike(motif), models.Eleve.matricule.ilike(motif)))
    total = db.scalar(select(func.count()).select_from(stmt.subquery()))
    items = db.scalars(stmt.order_by(models.Eleve.nom, models.Eleve.prenom).offset((page - 1) * taille).limit(taille)).all()
    return {"items": items, "total": total, "page": page, "taille": taille}


@router.post("", response_model=schemas.EleveOut, status_code=201)
def creer(data: schemas.EleveIn, db: Session = Depends(get_db)):
    ou_404(db.get(models.Classe, data.classe_id), "Classe introuvable.")
    eleve = models.Eleve(**data.model_dump())
    db.add(eleve)
    enregistrer(db, DOUBLON)
    db.refresh(eleve)
    return eleve


@router.get("/{eleve_id}", response_model=schemas.EleveOut)
def lire(eleve_id: int, db: Session = Depends(get_db)):
    return ou_404(db.get(models.Eleve, eleve_id), "Élève introuvable.")


@router.put("/{eleve_id}", response_model=schemas.EleveOut)
def modifier(eleve_id: int, data: schemas.EleveIn, db: Session = Depends(get_db)):
    eleve = ou_404(db.get(models.Eleve, eleve_id), "Élève introuvable.")
    ou_404(db.get(models.Classe, data.classe_id), "Classe introuvable.")
    for champ, valeur in data.model_dump().items():
        setattr(eleve, champ, valeur)
    enregistrer(db, DOUBLON)
    return eleve


@router.delete("/{eleve_id}", status_code=204)
def supprimer(eleve_id: int, db: Session = Depends(get_db)):
    eleve = ou_404(db.get(models.Eleve, eleve_id), "Élève introuvable.")
    db.delete(eleve)  # ses notes sont supprimées avec lui
    db.commit()


@router.get("/{eleve_id}/releve", response_model=schemas.Releve)
def releve(eleve_id: int, db: Session = Depends(get_db)):
    """Notes par matière et moyenne pondérée : somme(note × coefficient) ÷ somme(coefficients)."""
    eleve = ou_404(db.get(models.Eleve, eleve_id), "Élève introuvable.")
    lignes, total, poids = [], 0.0, 0.0
    for n in sorted(eleve.notes, key=lambda n: n.matiere.nom):
        lignes.append({"note_id": n.id, "matiere_id": n.matiere_id, "matiere": n.matiere.nom,
                       "coefficient": n.matiere.coefficient, "valeur": n.valeur, "date": n.date})
        total += n.valeur * n.matiere.coefficient
        poids += n.matiere.coefficient
    return {"eleve": eleve, "lignes": lignes, "total_coefficients": poids,
            "moyenne": round(total / poids, 2) if poids else None}
