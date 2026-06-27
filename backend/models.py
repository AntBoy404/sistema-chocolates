from sqlalchemy import Column, Integer, String, Float, Date, ForeignKey
from sqlalchemy.orm import relationship
from database import Base


class Produto(Base):
    __tablename__ = "produtos"

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String, nullable=False, unique=True)
    preco_compra = Column(Float, nullable=False)
    preco_venda = Column(Float, nullable=False)
    estoque = Column(Integer, nullable=False, default=0)

    compras = relationship("Compra", back_populates="produto", cascade="all, delete-orphan")
    vendas = relationship("Venda", back_populates="produto", cascade="all, delete-orphan")


class Compra(Base):
    __tablename__ = "compras"

    id = Column(Integer, primary_key=True, index=True)
    produto_id = Column(Integer, ForeignKey("produtos.id"), nullable=False)
    nome_chocolate = Column(String, nullable=False)
    quantidade = Column(Integer, nullable=False)
    valor_unitario = Column(Float, nullable=False)
    data = Column(Date, nullable=False)

    produto = relationship("Produto", back_populates="compras")


class Venda(Base):
    __tablename__ = "vendas"

    id = Column(Integer, primary_key=True, index=True)
    produto_id = Column(Integer, ForeignKey("produtos.id"), nullable=False)
    nome_chocolate = Column(String, nullable=False)
    cliente = Column(String, nullable=False)
    quantidade = Column(Integer, nullable=False)
    valor_unitario = Column(Float, nullable=False)
    data = Column(Date, nullable=False)

    produto = relationship("Produto", back_populates="vendas")
