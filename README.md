# 🍫 Sistema de Gerenciamento de Compra e Venda de Chocolates

Sistema web completo para gerenciar compras e vendas de chocolates, desenvolvido como projeto de faculdade.

---

## 🧱 Tecnologias Utilizadas

| Camada     | Tecnologia                          |
|------------|-------------------------------------|
| Backend    | Python 3.11+ · FastAPI · Uvicorn    |
| Banco      | SQLite (via SQLAlchemy ORM)         |
| Frontend   | HTML5 · CSS3 · JavaScript puro      |
| Validação  | Pydantic v2                         |

---

## 📁 Estrutura do Projeto

```
projeto/
│
├── backend/
│   ├── main.py              # Inicializa o FastAPI, registra rotas, cria tabelas
│   ├── database.py          # Conexão com SQLite, sessão do banco
│   ├── models.py            # Tabelas: Produto, Compra e Venda (SQLAlchemy)
│   ├── schemas.py           # Validação de entrada/saída (Pydantic)
│   ├── crud.py              # Operações no banco (Create, Read, Update, Delete)
│   ├── requirements.txt     # Dependências Python
│   └── routers/
│       ├── __init__.py
│       ├── compras.py       # Endpoints /compras
│       ├── vendas.py        # Endpoints /vendas
│       └── produtos.py      # Endpoints /produtos
│
├── frontend/
│   ├── index.html           # Dashboard
│   ├── produtos.html        # Página de produtos
│   ├── compras.html         # Página de compras
│   ├── vendas.html          # Página de vendas
│   ├── css/
│   │   └── style.css        # Tema visual com cores de chocolate
│   └── js/
│       ├── api.js           # Comunicação fetch com o backend
│       ├── dashboard.js     # Lógica do dashboard
│       ├── compras.js       # CRUD de compras no frontend
│       ├── produtos.js      # CRUD de produtos no frontend
│       └── vendas.js        # CRUD de vendas no frontend
│
└── README.md
```

---

## ⚙️ Como Executar o Projeto

### Pré-requisitos

- Python 3.11 ou superior instalado
- Git instalado (opcional, para clonar)

---

### 1️⃣ Clonar o repositório (ou baixar o ZIP)

```bash
git clone https://github.com/seu-usuario/sistema-chocolates.git
cd sistema-chocolates
```

---

### 2️⃣ Configurar o Backend

```bash
# Entrar na pasta do backend
cd backend

# Criar ambiente virtual (recomendado)
python -m venv venv

# Ativar o ambiente virtual
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Instalar as dependências
pip install -r requirements.txt
```

---

### 3️⃣ Iniciar o Backend (FastAPI)

```bash
# Ainda dentro da pasta backend/
uvicorn main:app --reload
```

O servidor vai iniciar em: **http://localhost:8000**

O banco de dados `chocolates.db` é criado automaticamente na primeira execução.

---

### 4️⃣ Abrir o Frontend

**Abra o arquivo diretamente no navegador:**

```
frontend/index.html
```

Clique duas vezes no arquivo `index.html` dentro da pasta `frontend/`.

> ⚠️ O backend precisa estar rodando para o frontend funcionar.

---

## 🧪 Como Testar

### Teste via Interface Web

1. Acesse `frontend/index.html` no navegador
2. Cadastre produtos em **Produtos** (nome, preço de compra, preço de venda)
3. Vá em **Compras** → selecione um produto e informe a quantidade para aumentar o estoque
4. Vá em **Vendas** → selecione um produto, informe cliente e quantidade para reduzir o estoque
5. Volte ao **Dashboard** → os totais de produtos, compras, vendas e lucro são atualizados
6. Edite um registro clicando em ✏️ ou exclua clicando em 🗑️

### Teste via Documentação Automática (Swagger UI)

Com o backend rodando, acesse:

```
http://localhost:8000/docs
```

Lá você pode testar todos os endpoints diretamente no navegador.

### Endpoints disponíveis

| Método | Rota              | Descrição                  |
|--------|-------------------|----------------------------|
| GET    | /dashboard        | Retorna totais gerais       |
| GET    | /produtos/        | Lista todos os produtos     |
| GET    | /produtos/{id}    | Busca um produto por ID     |
| POST   | /produtos/        | Cria um novo produto        |
| PUT    | /produtos/{id}    | Atualiza um produto         |
| DELETE | /produtos/{id}    | Remove um produto           |
| GET    | /compras/         | Lista todas as compras      |
| GET    | /compras/{id}     | Busca uma compra por ID     |
| POST   | /compras/         | Cria uma nova compra        |
| PUT    | /compras/{id}     | Atualiza uma compra         |
| DELETE | /compras/{id}     | Remove uma compra           |
| GET    | /vendas/          | Lista todas as vendas       |
| GET    | /vendas/{id}      | Busca uma venda por ID      |
| POST   | /vendas/          | Cria uma nova venda         |
| PUT    | /vendas/{id}      | Atualiza uma venda          |
| DELETE | /vendas/{id}      | Remove uma venda            |

---

## 🚀 Como Subir para o GitHub

```bash
# 1. Inicializar o repositório local
git init

# 2. Adicionar todos os arquivos
git add .

# 3. Fazer o primeiro commit
git commit -m "feat: sistema de gerenciamento de chocolates"

# 4. Criar repositório no GitHub (via site) e conectar
git remote add origin https://github.com/seu-usuario/sistema-chocolates.git

# 5. Enviar para o GitHub
git push -u origin main
```

> Crie um arquivo `.gitignore` para não subir arquivos desnecessários:

```
# .gitignore
backend/venv/
backend/__pycache__/
backend/*.db
backend/routers/__pycache__/
*.pyc
.DS_Store
```

---

## 🎤 Roteiro de Apresentação (~5 minutos)

### [0:00 – 0:30] Introdução
> "Olá, vou apresentar o Sistema de Gerenciamento de Compra e Venda de Chocolates.
> O objetivo do sistema é permitir que uma pequena chocolateria controle suas entradas (compras de estoque) e saídas (vendas para clientes), com um dashboard de resumo."

### [0:30 – 1:30] Tecnologias e Arquitetura
> "O sistema foi desenvolvido com Python e FastAPI no backend, SQLite como banco de dados, e HTML, CSS e JavaScript puro no frontend, sem nenhum framework adicional.
> A comunicação entre frontend e backend é feita via API REST — o JavaScript usa `fetch` para enviar requisições HTTP e receber respostas em JSON.
> O modelo agora inclui cadastro de produtos com controle de estoque, compras que aumentam o estoque e vendas que reduzem o estoque."

### [1:30 – 2:30] Demonstração do Backend
> "Aqui está o servidor rodando em localhost:8000.
> Acesse /docs para ver a documentação automática do Swagger gerada pelo FastAPI.
> O código está organizado em camadas: `models.py` define as tabelas, `schemas.py` valida os dados, `crud.py` faz as operações no banco, e os `routers` expõem os endpoints."

### [2:30 – 4:00] Demonstração do Frontend
> "Agora vou mostrar o sistema funcionando.
> No Dashboard vemos os totais em tempo real: número de produtos, compras, vendas, valor total e lucro estimado.
> Na tela de Produtos, cadastro e edito os produtos que sustentam as compras e vendas.
> Na tela de Compras, seleciono um produto e registro a entrada no estoque.
> Na tela de Vendas, seleciono um produto, informo o cliente e registro a saída do estoque.
> Posso editar qualquer registro clicando no botão de edição, que abre um modal. Também posso excluir um registro."

### [4:00 – 5:00] Conclusão
> "O projeto aplica os conceitos de separação de responsabilidades, API REST, persistência de dados, validação com Pydantic e interface responsiva.
> O banco de dados é criado automaticamente ao iniciar o servidor, tornando o setup simples.
> O código está disponível no GitHub e pode ser executado com apenas dois comandos: instalar as dependências e iniciar o servidor."

---

## 👨‍💻 Autor

Desenvolvido como projeto de faculdade — Gerenciamento de Projetos.
