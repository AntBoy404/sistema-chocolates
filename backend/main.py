from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
import os

import models
import schemas
import crud
from database import engine, get_db
from routers import compras, vendas, produtos

# Cria as tabelas automaticamente no banco de dados
models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="🍫 Sistema de Chocolates",
    description="API para gerenciamento de produtos, compras e vendas de chocolates",
    version="1.0.0",
)

# Permite requisições do frontend (CORS)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Registra os roteadores
app.include_router(produtos.router)
app.include_router(compras.router)
app.include_router(vendas.router)


@app.get("/", tags=["Root"])
def root():
    return {"message": "API de Chocolates funcionando! Acesse /docs para a documentação."}


@app.get("/dashboard", response_model=schemas.DashboardResponse, tags=["Dashboard"])
def dashboard(db: Session = Depends(get_db)):
    return crud.get_dashboard(db)
