// ─────────────────────────────────────────────────────────────
//  api.js — Comunicação com o Backend FastAPI
//  Todas as funções retornam dados JSON ou lançam um Error.
// ─────────────────────────────────────────────────────────────

const BASE_URL = "http://localhost:8000";

// Utilitário interno: executa fetch e trata erros HTTP
async function request(path, options = {}) {
  const url = `${BASE_URL}${path}`;
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (res.status === 204) return null; // DELETE sem corpo

  const data = await res.json();

  if (!res.ok) {
    const msg = data?.detail || "Erro desconhecido na API";
    throw new Error(msg);
  }

  return data;
}

// ── Dashboard ─────────────────────────────────────────────────
const api = {
  async getDashboard() {
    return request("/dashboard");
  },

  // ── Compras ─────────────────────────────────────────────────
  async getCompras() {
    return request("/compras/");
  },

  async getCompra(id) {
    return request(`/compras/${id}`);
  },

  async createCompra(body) {
    return request("/compras/", {
      method: "POST",
      body: JSON.stringify(body),
    });
  },

  async updateCompra(id, body) {
    return request(`/compras/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    });
  },

  async deleteCompra(id) {
    return request(`/compras/${id}`, { method: "DELETE" });
  },

  // ── Vendas ───────────────────────────────────────────────────
  async getVendas() {
    return request("/vendas/");
  },

  async getVenda(id) {
    return request(`/vendas/${id}`);
  },

  async createVenda(body) {
    return request("/vendas/", {
      method: "POST",
      body: JSON.stringify(body),
    });
  },

  async updateVenda(id, body) {
    return request(`/vendas/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    });
  },

  async deleteVenda(id) {
    return request(`/vendas/${id}`, { method: "DELETE" });
  },

  // ── Produtos ─────────────────────────────────────────────────
  async getProdutos() {
    return request("/produtos/");
  },

  async getProduto(id) {
    return request(`/produtos/${id}`);
  },

  async createProduto(body) {
    return request("/produtos/", {
      method: "POST",
      body: JSON.stringify(body),
    });
  },

  async updateProduto(id, body) {
    return request(`/produtos/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    });
  },

  async deleteProduto(id) {
    return request(`/produtos/${id}`, { method: "DELETE" });
  },
};

// ── Toast (notificação) ───────────────────────────────────────
function showToast(mensagem, tipo = "sucesso") {
  let container = document.getElementById("toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "toast-container";
    document.body.appendChild(container);
  }

  const icon = tipo === "sucesso" ? "✅" : "❌";
  const toast = document.createElement("div");
  toast.className = `toast ${tipo}`;
  toast.innerHTML = `<span>${icon}</span> ${mensagem}`;
  container.appendChild(toast);

  setTimeout(() => toast.remove(), 3500);
}

// ── Formatação ────────────────────────────────────────────────
function formatBRL(value) {
  return Number(value).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function formatData(isoDate) {
  if (!isoDate) return "—";
  const [y, m, d] = isoDate.split("-");
  return `${d}/${m}/${y}`;
}
