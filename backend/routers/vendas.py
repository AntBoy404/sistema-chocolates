from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import crud
import schemas
from database import get_db

router = APIRouter(prefix="/vendas", tags=["Vendas"])


@router.get("/", response_model=list[schemas.VendaResponse])
def listar_vendas(db: Session = Depends(get_db)):
    vendas = crud.get_vendas(db)
    return [
        schemas.VendaResponse(
            id=v.id,
            produto_id=v.produto_id,
            nome_chocolate=v.nome_chocolate,
            cliente=v.cliente,
            quantidade=v.quantidade,
            valor_unitario=v.valor_unitario,
            data=v.data,
            total=round(v.quantidade * v.valor_unitario, 2),
        )
        for v in vendas
    ]


@router.get("/{venda_id}", response_model=schemas.VendaResponse)
def obter_venda(venda_id: int, db: Session = Depends(get_db)):
    venda = crud.get_venda(db, venda_id)
    if not venda:
        raise HTTPException(status_code=404, detail="Venda não encontrada")
    return schemas.VendaResponse(
        id=venda.id,
        produto_id=venda.produto_id,
        nome_chocolate=venda.nome_chocolate,
        cliente=venda.cliente,
        quantidade=venda.quantidade,
        valor_unitario=venda.valor_unitario,
        data=venda.data,
        total=round(venda.quantidade * venda.valor_unitario, 2),
    )


@router.post("/", response_model=schemas.VendaResponse, status_code=201)
def criar_venda(venda: schemas.VendaCreate, db: Session = Depends(get_db)):
    try:
        nova = crud.create_venda(db, venda)
        return schemas.VendaResponse(
            id=nova.id,
            produto_id=nova.produto_id,
            nome_chocolate=nova.nome_chocolate,
            cliente=nova.cliente,
            quantidade=nova.quantidade,
            valor_unitario=nova.valor_unitario,
            data=nova.data,
            total=round(nova.quantidade * nova.valor_unitario, 2),
        )
    except ValueError as err:
        raise HTTPException(status_code=400, detail=str(err))


@router.put("/{venda_id}", response_model=schemas.VendaResponse)
def editar_venda(venda_id: int, venda: schemas.VendaUpdate, db: Session = Depends(get_db)):
    try:
        atualizada = crud.update_venda(db, venda_id, venda)
    except ValueError as err:
        raise HTTPException(status_code=400, detail=str(err))
    if not atualizada:
        raise HTTPException(status_code=404, detail="Venda não encontrada")
    return schemas.VendaResponse(
        id=atualizada.id,
        produto_id=atualizada.produto_id,
        nome_chocolate=atualizada.nome_chocolate,
        cliente=atualizada.cliente,
        quantidade=atualizada.quantidade,
        valor_unitario=atualizada.valor_unitario,
        data=atualizada.data,
        total=round(atualizada.quantidade * atualizada.valor_unitario, 2),
    )


@router.delete("/{venda_id}", status_code=204)
def excluir_venda(venda_id: int, db: Session = Depends(get_db)):
    ok = crud.delete_venda(db, venda_id)
    if not ok:
        raise HTTPException(status_code=404, detail="Venda não encontrada")
