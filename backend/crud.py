from sqlalchemy.orm import Session
from sqlalchemy import func
import models
import schemas


# ── Produtos ─────────────────────────────────────────────────────────────────

def get_produtos(db: Session):
    return db.query(models.Produto).order_by(models.Produto.nome).all()


def get_produto(db: Session, produto_id: int):
    return db.query(models.Produto).filter(models.Produto.id == produto_id).first()


def create_produto(db: Session, produto: schemas.ProdutoCreate):
    db_produto = models.Produto(
        nome=produto.nome.strip(),
        preco_compra=produto.preco_compra,
        preco_venda=produto.preco_venda,
        estoque=0,
    )
    db.add(db_produto)
    db.commit()
    db.refresh(db_produto)
    return db_produto


def update_produto(db: Session, produto_id: int, produto: schemas.ProdutoUpdate):
    db_produto = get_produto(db, produto_id)
    if not db_produto:
        return None
    dados = produto.model_dump(exclude_unset=True)
    for campo, valor in dados.items():
        setattr(db_produto, campo, valor)
    db.commit()
    db.refresh(db_produto)
    return db_produto


def delete_produto(db: Session, produto_id: int):
    db_produto = get_produto(db, produto_id)
    if not db_produto:
        return None
    if db_produto.compras or db_produto.vendas:
        raise ValueError("Não é possível excluir produto com compras ou vendas registradas.")
    db.delete(db_produto)
    db.commit()
    return True


# ── Compras ──────────────────────────────────────────────────────────────────

def get_compras(db: Session):
    return db.query(models.Compra).order_by(models.Compra.data.desc()).all()


def get_compra(db: Session, compra_id: int):
    return db.query(models.Compra).filter(models.Compra.id == compra_id).first()


def create_compra(db: Session, compra: schemas.CompraCreate):
    produto = get_produto(db, compra.produto_id)
    if not produto:
        raise ValueError("Produto não encontrado.")

    db_compra = models.Compra(
        produto_id=produto.id,
        nome_chocolate=produto.nome,
        quantidade=compra.quantidade,
        valor_unitario=produto.preco_compra,
        data=compra.data,
    )
    produto.estoque += compra.quantidade
    db.add(db_compra)
    db.commit()
    db.refresh(db_compra)
    return db_compra


def update_compra(db: Session, compra_id: int, compra: schemas.CompraUpdate):
    db_compra = get_compra(db, compra_id)
    if not db_compra:
        return None

    produto_atual = db_compra.produto
    dados = compra.model_dump(exclude_unset=True)
    novo_produto = produto_atual
    nova_quantidade = dados.get("quantidade", db_compra.quantidade)

    if "produto_id" in dados and dados["produto_id"] != produto_atual.id:
        novo_produto = get_produto(db, dados["produto_id"])
        if not novo_produto:
            raise ValueError("Produto não encontrado.")

    if novo_produto.id == produto_atual.id:
        delta = nova_quantidade - db_compra.quantidade
        if produto_atual.estoque + delta < 0:
            raise ValueError("Estoque insuficiente para atualizar esta compra.")
        produto_atual.estoque += delta
    else:
        if produto_atual.estoque - db_compra.quantidade < 0:
            raise ValueError("Estoque insuficiente para alterar o produto desta compra.")
        produto_atual.estoque -= db_compra.quantidade
        novo_produto.estoque += nova_quantidade
        db_compra.produto_id = novo_produto.id
        db_compra.nome_chocolate = novo_produto.nome
        db_compra.valor_unitario = novo_produto.preco_compra

    for campo, valor in dados.items():
        if campo == "produto_id":
            continue
        setattr(db_compra, campo, valor)

    if novo_produto.id == produto_atual.id and "produto_id" in dados:
        db_compra.nome_chocolate = novo_produto.nome
        db_compra.valor_unitario = novo_produto.preco_compra

    db.commit()
    db.refresh(db_compra)
    return db_compra


def delete_compra(db: Session, compra_id: int):
    db_compra = get_compra(db, compra_id)
    if not db_compra:
        return None
    produto = db_compra.produto
    if produto.estoque - db_compra.quantidade < 0:
        raise ValueError("Não é possível excluir esta compra porque o estoque ficaria negativo.")
    produto.estoque -= db_compra.quantidade
    db.delete(db_compra)
    db.commit()
    return True


# ── Vendas ───────────────────────────────────────────────────────────────────

def get_vendas(db: Session):
    return db.query(models.Venda).order_by(models.Venda.data.desc()).all()


def get_venda(db: Session, venda_id: int):
    return db.query(models.Venda).filter(models.Venda.id == venda_id).first()


def create_venda(db: Session, venda: schemas.VendaCreate):
    produto = get_produto(db, venda.produto_id)
    if not produto:
        raise ValueError("Produto não encontrado.")
    if produto.estoque < venda.quantidade:
        raise ValueError("Estoque insuficiente para esta venda.")

    db_venda = models.Venda(
        produto_id=produto.id,
        nome_chocolate=produto.nome,
        cliente=venda.cliente,
        quantidade=venda.quantidade,
        valor_unitario=produto.preco_venda,
        data=venda.data,
    )
    produto.estoque -= venda.quantidade
    db.add(db_venda)
    db.commit()
    db.refresh(db_venda)
    return db_venda


def update_venda(db: Session, venda_id: int, venda: schemas.VendaUpdate):
    db_venda = get_venda(db, venda_id)
    if not db_venda:
        return None

    produto_atual = db_venda.produto
    dados = venda.model_dump(exclude_unset=True)
    novo_produto = produto_atual
    nova_quantidade = dados.get("quantidade", db_venda.quantidade)

    if "produto_id" in dados and dados["produto_id"] != produto_atual.id:
        novo_produto = get_produto(db, dados["produto_id"])
        if not novo_produto:
            raise ValueError("Produto não encontrado.")

    if novo_produto.id == produto_atual.id:
        delta = nova_quantidade - db_venda.quantidade
        if delta > 0 and produto_atual.estoque < delta:
            raise ValueError("Estoque insuficiente para atualizar esta venda.")
        produto_atual.estoque -= delta
    else:
        produto_atual.estoque += db_venda.quantidade
        if novo_produto.estoque < nova_quantidade:
            raise ValueError("Estoque insuficiente no novo produto selecionado.")
        novo_produto.estoque -= nova_quantidade
        db_venda.produto_id = novo_produto.id
        db_venda.nome_chocolate = novo_produto.nome
        db_venda.valor_unitario = novo_produto.preco_venda

    for campo, valor in dados.items():
        if campo == "produto_id":
            continue
        setattr(db_venda, campo, valor)

    if novo_produto.id == produto_atual.id and "produto_id" in dados:
        db_venda.nome_chocolate = novo_produto.nome
        db_venda.valor_unitario = novo_produto.preco_venda

    db.commit()
    db.refresh(db_venda)
    return db_venda


def delete_venda(db: Session, venda_id: int):
    db_venda = get_venda(db, venda_id)
    if not db_venda:
        return None
    produto = db_venda.produto
    produto.estoque += db_venda.quantidade
    db.delete(db_venda)
    db.commit()
    return True


# ── Dashboard ─────────────────────────────────────────────────────────────────

def get_dashboard(db: Session):
    total_produtos = db.query(func.count(models.Produto.id)).scalar() or 0
    total_compras = db.query(func.count(models.Compra.id)).scalar() or 0
    total_vendas = db.query(func.count(models.Venda.id)).scalar() or 0

    valor_comprado = db.query(
        func.sum(models.Compra.quantidade * models.Compra.valor_unitario)
    ).scalar() or 0.0

    valor_vendido = db.query(
        func.sum(models.Venda.quantidade * models.Venda.valor_unitario)
    ).scalar() or 0.0

    return {
        "total_produtos": total_produtos,
        "total_compras": total_compras,
        "total_vendas": total_vendas,
        "valor_total_comprado": round(valor_comprado, 2),
        "valor_total_vendido": round(valor_vendido, 2),
        "lucro_estimado": round(valor_vendido - valor_comprado, 2),
    }
