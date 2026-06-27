// vendas.js — CRUD de Vendas

let vendasCache = [];
let produtosCache = [];
let editandoId = null;

document.addEventListener("DOMContentLoaded", () => {
  carregarProdutos();
  carregarVendas();

  document.getElementById("form-venda").addEventListener("submit", salvarVenda);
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
async function carregarVendas() {
  try {
    vendasCache = await api.getVendas();
    renderTabela(vendasCache);
  } catch (err) {
    showToast("Erro ao carregar vendas: " + err.message, "erro");
  }
}

// ── Renderizar tabela ─────────────────────────────────────────
function renderTabela(lista) {
  const tbody = document.getElementById("tbody-vendas");

  if (lista.length === 0) {
    tbody.innerHTML = `
      <tr><td colspan="7">
        <div class="empty-state">
          <div class="icon">🍫</div>
          <p>Nenhuma venda registrada. Registre a primeira acima!</p>
        </div>
      </td></tr>`;
    return;
  }

  tbody.innerHTML = lista
    .map(
      (v) => `
    <tr>
      <td>${v.id}</td>
      <td><strong>${v.nome_chocolate}</strong></td>
      <td>${v.cliente}</td>
      <td>${v.quantidade}</td>
      <td>${formatBRL(v.valor_unitario)}</td>
      <td>${formatData(v.data)}</td>
      <td>${formatBRL(v.total)}</td>
      <td>
        <div class="td-actions">
          <button class="btn btn-edit" onclick="abrirModal(${v.id})">✏️ Editar</button>
          <button class="btn btn-danger" onclick="excluirVenda(${v.id})">🗑️ Excluir</button>
        </div>
      </td>
    </tr>`
    )
    .join("");
}

// ── Salvar nova venda ─────────────────────────────────────────
async function salvarVenda(e) {
  e.preventDefault();
  const btn = document.getElementById("btn-salvar");
  btn.disabled = true;
  btn.textContent = "Salvando…";

  const body = {
    produto_id: parseInt(document.getElementById("produto_id").value),
    cliente: document.getElementById("cliente").value.trim(),
    quantidade: parseInt(document.getElementById("quantidade").value),
    data: document.getElementById("data").value,
  };

  try {
    await api.createVenda(body);
    showToast("Venda registrada com sucesso!");
    limparFormulario();
    carregarVendas();
    carregarProdutos();
  } catch (err) {
    showToast("Erro: " + err.message, "erro");
  } finally {
    btn.disabled = false;
    btn.textContent = "Salvar Venda";
  }
}

// ── Limpar formulário ─────────────────────────────────────────
function limparFormulario() {
  document.getElementById("form-venda").reset();
  document.getElementById("data").value = new Date().toISOString().split("T")[0];
}

// ── Busca / filtro ────────────────────────────────────────────
function filtrarTabela() {
  const termo = document.getElementById("search").value.toLowerCase();
  const filtrado = vendasCache.filter(
    (v) =>
      v.nome_chocolate.toLowerCase().includes(termo) ||
      v.cliente.toLowerCase().includes(termo)
  );
  renderTabela(filtrado);
}

// ── Excluir ───────────────────────────────────────────────────
async function excluirVenda(id) {
  if (!confirm("Deseja realmente excluir esta venda?")) return;
  try {
    await api.deleteVenda(id);
    showToast("Venda excluída.");
    carregarVendas();
    carregarProdutos();
  } catch (err) {
    showToast("Erro ao excluir: " + err.message, "erro");
  }
}

// ── Modal de edição ───────────────────────────────────────────
async function abrirModal(id) {
  editandoId = id;
  try {
    const v = await api.getVenda(id);
    document.getElementById("m-produto_id").value = v.produto_id;
    document.getElementById("m-cliente").value = v.cliente;
    document.getElementById("m-quantidade").value = v.quantidade;
    document.getElementById("m-data").value = v.data;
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
    cliente: document.getElementById("m-cliente").value.trim(),
    quantidade: parseInt(document.getElementById("m-quantidade").value),
    data: document.getElementById("m-data").value,
  };

  try {
    await api.updateVenda(editandoId, body);
    showToast("Venda atualizada com sucesso!");
    fecharModal();
    carregarVendas();
    carregarProdutos();
  } catch (err) {
    showToast("Erro ao atualizar: " + err.message, "erro");
  } finally {
    btn.disabled = false;
    btn.textContent = "Salvar Alterações";
  }
}
