// compras.js — CRUD de Compras

let comprasCache = [];
let produtosCache = [];
let editandoId = null;

document.addEventListener("DOMContentLoaded", () => {
  carregarProdutos();
  carregarCompras();

  document.getElementById("form-compra").addEventListener("submit", salvarCompra);
  document.getElementById("btn-cancelar").addEventListener("click", limparFormulario);
  document.getElementById("search").addEventListener("input", filtrarTabela);

  document.getElementById("btn-modal-cancelar").addEventListener("click", fecharModal);
  document.getElementById("form-modal").addEventListener("submit", salvarEdicao);
  document.getElementById("modal-overlay").addEventListener("click", (e) => {
    if (e.target.id === "modal-overlay") fecharModal();
  });
});

// ── Carregar produtos ──────────────────────────────────────────
async function carregarProdutos() {
  try {
    produtosCache = await api.getProdutos();
    preencherSelectProdutos(produtosCache, "produto_id");
    preencherSelectProdutos(produtosCache, "m-produto_id");
  } catch (err) {
    showToast("Erro ao carregar produtos: " + err.message, "erro");
  }
}

function preencherSelectProdutos(produtos, selectId) {
  const select = document.getElementById(selectId);
  if (!select) return;
  select.innerHTML = `<option value="">Selecione um produto</option>` +
    produtos
      .map((p) => `<option value="${p.id}">${p.nome} (estoque: ${p.estoque})</option>`)
      .join("");
}

// ── Carregar lista ────────────────────────────────────────────
async function carregarCompras() {
  try {
    comprasCache = await api.getCompras();
    renderTabela(comprasCache);
  } catch (err) {
    showToast("Erro ao carregar compras: " + err.message, "erro");
  }
}

// ── Renderizar tabela ─────────────────────────────────────────
function renderTabela(lista) {
  const tbody = document.getElementById("tbody-compras");

  if (lista.length === 0) {
    tbody.innerHTML = `
      <tr><td colspan="7">
        <div class="empty-state">
          <div class="icon">🍫</div>
          <p>Nenhuma compra registrada. Adicione a primeira acima!</p>
        </div>
      </td></tr>`;
    return;
  }

  tbody.innerHTML = lista
    .map(
      (c) => `
    <tr>
      <td>${c.id}</td>
      <td><strong>${c.nome_chocolate}</strong></td>
      <td>${c.quantidade}</td>
      <td>${formatBRL(c.valor_unitario)}</td>
      <td>${formatData(c.data)}</td>
      <td>${formatBRL(c.total)}</td>
      <td>
        <div class="td-actions">
          <button class="btn btn-edit" onclick="abrirModal(${c.id})">✏️ Editar</button>
          <button class="btn btn-danger" onclick="excluirCompra(${c.id})">🗑️ Excluir</button>
        </div>
      </td>
    </tr>`
    )
    .join("");
}

// ── Salvar nova compra ────────────────────────────────────────
async function salvarCompra(e) {
  e.preventDefault();
  const btn = document.getElementById("btn-salvar");
  btn.disabled = true;
  btn.textContent = "Salvando…";

  const body = {
    produto_id: parseInt(document.getElementById("produto_id").value),
    quantidade: parseInt(document.getElementById("quantidade").value),
    data: document.getElementById("data").value,
  };

  try {
    await api.createCompra(body);
    showToast("Compra registrada com sucesso!");
    limparFormulario();
    carregarCompras();
    carregarProdutos();
  } catch (err) {
    showToast("Erro: " + err.message, "erro");
  } finally {
    btn.disabled = false;
    btn.textContent = "Salvar Compra";
  }
}

// ── Limpar formulário ─────────────────────────────────────────
function limparFormulario() {
  document.getElementById("form-compra").reset();
  document.getElementById("data").value = new Date().toISOString().split("T")[0];
}

// ── Busca / filtro ────────────────────────────────────────────
function filtrarTabela() {
  const termo = document.getElementById("search").value.toLowerCase();
  const filtrado = comprasCache.filter((c) => c.nome_chocolate.toLowerCase().includes(termo));
  renderTabela(filtrado);
}

// ── Excluir ───────────────────────────────────────────────────
async function excluirCompra(id) {
  if (!confirm("Deseja realmente excluir esta compra?")) return;
  try {
    await api.deleteCompra(id);
    showToast("Compra excluída.");
    carregarCompras();
    carregarProdutos();
  } catch (err) {
    showToast("Erro ao excluir: " + err.message, "erro");
  }
}

// ── Modal de edição ───────────────────────────────────────────
async function abrirModal(id) {
  editandoId = id;
  try {
    const c = await api.getCompra(id);
    document.getElementById("m-produto_id").value = c.produto_id;
    document.getElementById("m-quantidade").value = c.quantidade;
    document.getElementById("m-data").value = c.data;
    document.getElementById("modal-overlay").classList.add("open");
  } catch (err) {
    showToast("Erro ao carregar dados: " + err.message, "erro");
  }
}

function fecharModal() {
  document.getElementById("modal-overlay").classList.remove("open");
  editandoId = null;
}

async function salvarEdicao(e) {
  e.preventDefault();
  const btn = document.getElementById("btn-modal-salvar");
  btn.disabled = true;
  btn.textContent = "Salvando…";

  const body = {
    produto_id: parseInt(document.getElementById("m-produto_id").value),
    quantidade: parseInt(document.getElementById("m-quantidade").value),
    data: document.getElementById("m-data").value,
  };

  try {
    await api.updateCompra(editandoId, body);
    showToast("Compra atualizada com sucesso!");
    fecharModal();
    carregarCompras();
    carregarProdutos();
  } catch (err) {
    showToast("Erro ao atualizar: " + err.message, "erro");
  } finally {
    btn.disabled = false;
    btn.textContent = "Salvar Alterações";
  }
}
