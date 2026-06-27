from pydantic import BaseModel
from datetime import date
from typing import Optional


# ── Produtos ─────────────────────────────────────────────────────────────────

class ProdutoBase(BaseModel):
    nome: str
    preco_compra: float
    preco_venda: float


class ProdutoCreate(ProdutoBase):
    pass


class ProdutoUpdate(BaseModel):
    nome: Optional[str] = None
    preco_compra: Optional[float] = None
    preco_venda: Optional[float] = None


class ProdutoResponse(ProdutoBase):
    id: int
    estoque: int

    class Config:
        from_attributes = True


# ── Compras ──────────────────────────────────────────────────────────────────

class CompraBase(BaseModel):
    produto_id: int
    quantidade: int
    data: date


class CompraCreate(CompraBase):
    pass


class CompraUpdate(BaseModel):
    produto_id: Optional[int] = None
    quantidade: Optional[int] = None
    data: Optional[date] = None


class CompraResponse(BaseModel):
    id: int
    produto_id: int
    nome_chocolate: str
    quantidade: int
    valor_unitario: float
    total: float
    data: date

    class Config:
        from_attributes = True


# ── Vendas ───────────────────────────────────────────────────────────────────

class VendaBase(BaseModel):
    produto_id: int
    cliente: str
    quantidade: int
    data: date


class VendaCreate(VendaBase):
    pass


class VendaUpdate(BaseModel):
    produto_id: Optional[int] = None
    cliente: Optional[str] = None
    quantidade: Optional[int] = None
    data: Optional[date] = None


class VendaResponse(BaseModel):
    id: int
    produto_id: int
    nome_chocolate: str
    cliente: str
    quantidade: int
    valor_unitario: float
    total: float
    data: date

    class Config:
        from_attributes = True


# ── Dashboard ─────────────────────────────────────────────────────────────────

class DashboardResponse(BaseModel):
    total_produtos: int
    total_compras: int
    total_vendas: int
    valor_total_comprado: float
    valor_total_vendido: float
    lucro_estimado: float
