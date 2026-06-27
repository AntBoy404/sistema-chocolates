// produtos.js — CRUD de Produtos

let produtosCache = [];
let editandoId = null;

document.addEventListener("DOMContentLoaded", () => {
  carregarProdutos();

  document.getElementById("form-produto").addEventListener("submit", salvarProduto);
  document.getElementById("btn-cancelar").addEventListener("click", limparFormulario);
  document.getElementById("search").addEventListener("input", filtrarTabela);
});

async function carregarProdutos() {
  try {
    produtosCache = await api.getProdutos();
    renderTabela(produtosCache);
  } catch (err) {
    showToast("Erro ao carregar produtos: " + err.message, "erro");
  }
}

function renderTabela(lista) {
  const tbody = document.getElementById("tbody-produtos");

  if (lista.length === 0) {
    tbody.innerHTML = `
      <tr><td colspan="6">
        <div class="empty-state">
          <div class="icon">🍫</div>
          <p>Nenhum produto cadastrado. Adicione o primeiro acima!</p>
        </div>
      </td></tr>`;
    return;
  }

  tbody.innerHTML = lista
    .map(
      (p) => `
    <tr>
      <td>${p.id}</td>
      <td><strong>${p.nome}</strong></td>
      <td>${p.estoque}</td>
      <td>${formatBRL(p.preco_compra)}</td>
      <td>${formatBRL(p.preco_venda)}</td>
      <td>
        <div class="td-actions">
          <button class="btn btn-edit" onclick="abrirEdicao(${p.id})">✏️ Editar</button>
          <button class="btn btn-danger" onclick="excluirProduto(${p.id})">🗑️ Excluir</button>
        </div>
      </td>
    </tr>`
    )
    .join("");
}

async function salvarProduto(e) {
  e.preventDefault();
  const btn = document.getElementById("btn-salvar");
  btn.disabled = true;
  btn.textContent = editandoId ? "Salvando…" : "Salvando…";

  const body = {
    nome: document.getElementById("nome").value.trim(),
    preco_compra: parseFloat(document.getElementById("preco_compra").value),
    preco_venda: parseFloat(document.getElementById("preco_venda").value),
  };

  try {
    if (editandoId) {
      await api.updateProduto(editandoId, body);
      showToast("Produto atualizado com sucesso!");
      editandoId = null;
    } else {
      await api.createProduto(body);
      showToast("Produto cadastrado com sucesso!");
    }
    limparFormulario();
    carregarProdutos();
  } catch (err) {
    showToast("Erro: " + err.message, "erro");
  } finally {
    btn.disabled = false;
    btn.textContent = "✅ Salvar Produto";
  }
}

function limparFormulario() {
  document.getElementById("form-produto").reset();
}

function filtrarTabela() {
  const termo = document.getElementById("search").value.toLowerCase();
  const filtrado = produtosCache.filter((p) => p.nome.toLowerCase().includes(termo));
  renderTabela(filtrado);
}

async function excluirProduto(id) {
  if (!confirm("Deseja realmente excluir este produto?")) return;
  try {
    await api.deleteProduto(id);
    showToast("Produto excluído.");
    carregarProdutos();
  } catch (err) {
    showToast("Erro ao excluir: " + err.message, "erro");
  }
}

async function abrirEdicao(id) {
  editandoId = id;
  try {
    const p = await api.getProduto(id);
    document.getElementById("nome").value = p.nome;
    document.getElementById("preco_compra").value = p.preco_compra;
    document.getElementById("preco_venda").value = p.preco_venda;
  } catch (err) {
    showToast("Erro ao carregar produto: " + err.message, "erro");
  }
}
