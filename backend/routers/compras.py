from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import crud
import schemas
from database import get_db

router = APIRouter(prefix="/compras", tags=["Compras"])


@router.get("/", response_model=list[schemas.CompraResponse])
def listar_compras(db: Session = Depends(get_db)):
    compras = crud.get_compras(db)
    return [
        schemas.CompraResponse(
            id=c.id,
            produto_id=c.produto_id,
            nome_chocolate=c.nome_chocolate,
            quantidade=c.quantidade,
            valor_unitario=c.valor_unitario,
            data=c.data,
            total=round(c.quantidade * c.valor_unitario, 2),
        )
        for c in compras
    ]


@router.get("/{compra_id}", response_model=schemas.CompraResponse)
def obter_compra(compra_id: int, db: Session = Depends(get_db)):
    compra = crud.get_compra(db, compra_id)
    if not compra:
        raise HTTPException(status_code=404, detail="Compra não encontrada")
    return schemas.CompraResponse(
        id=compra.id,
        produto_id=compra.produto_id,
        nome_chocolate=compra.nome_chocolate,
        quantidade=compra.quantidade,
        valor_unitario=compra.valor_unitario,
        data=compra.data,
        total=round(compra.quantidade * compra.valor_unitario, 2),
    )


@router.post("/", response_model=schemas.CompraResponse, status_code=201)
def criar_compra(compra: schemas.CompraCreate, db: Session = Depends(get_db)):
    try:
        nova = crud.create_compra(db, compra)
        return schemas.CompraResponse(
            id=nova.id,
            produto_id=nova.produto_id,
            nome_chocolate=nova.nome_chocolate,
            quantidade=nova.quantidade,
            valor_unitario=nova.valor_unitario,
            data=nova.data,
            total=round(nova.quantidade * nova.valor_unitario, 2),
        )
    except ValueError as err:
        raise HTTPException(status_code=400, detail=str(err))


@router.put("/{compra_id}", response_model=schemas.CompraResponse)
def editar_compra(compra_id: int, compra: schemas.CompraUpdate, db: Session = Depends(get_db)):
    try:
        atualizada = crud.update_compra(db, compra_id, compra)
    except ValueError as err:
        raise HTTPException(status_code=400, detail=str(err))
    if not atualizada:
        raise HTTPException(status_code=404, detail="Compra não encontrada")
    return schemas.CompraResponse(
        id=atualizada.id,
        produto_id=atualizada.produto_id,
        nome_chocolate=atualizada.nome_chocolate,
        quantidade=atualizada.quantidade,
        valor_unitario=atualizada.valor_unitario,
        data=atualizada.data,
        total=round(atualizada.quantidade * atualizada.valor_unitario, 2),
    )


@router.delete("/{compra_id}", status_code=204)
def excluir_compra(compra_id: int, db: Session = Depends(get_db)):
    try:
        ok = crud.delete_compra(db, compra_id)
        if not ok:
            raise HTTPException(status_code=404, detail="Compra não encontrada")
    except ValueError as err:
        raise HTTPException(status_code=400, detail=str(err))
