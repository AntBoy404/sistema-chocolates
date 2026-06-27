from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import crud
import schemas
from database import get_db

router = APIRouter(prefix="/produtos", tags=["Produtos"])


@router.get("/", response_model=list[schemas.ProdutoResponse])
def listar_produtos(db: Session = Depends(get_db)):
    produtos = crud.get_produtos(db)
    return produtos


@router.get("/{produto_id}", response_model=schemas.ProdutoResponse)
def obter_produto(produto_id: int, db: Session = Depends(get_db)):
    produto = crud.get_produto(db, produto_id)
    if not produto:
        raise HTTPException(status_code=404, detail="Produto não encontrado")
    return produto


@router.post("/", response_model=schemas.ProdutoResponse, status_code=201)
def criar_produto(produto: schemas.ProdutoCreate, db: Session = Depends(get_db)):
    try:
        novo = crud.create_produto(db, produto)
        return novo
    except Exception as err:
        raise HTTPException(status_code=400, detail=str(err))


@router.put("/{produto_id}", response_model=schemas.ProdutoResponse)
def editar_produto(produto_id: int, produto: schemas.ProdutoUpdate, db: Session = Depends(get_db)):
    atualizado = crud.update_produto(db, produto_id, produto)
    if not atualizado:
        raise HTTPException(status_code=404, detail="Produto não encontrado")
    return atualizado


@router.delete("/{produto_id}", status_code=204)
def excluir_produto(produto_id: int, db: Session = Depends(get_db)):
    try:
        ok = crud.delete_produto(db, produto_id)
        if not ok:
            raise HTTPException(status_code=404, detail="Produto não encontrado")
    except ValueError as err:
        raise HTTPException(status_code=400, detail=str(err))
