// dashboard.js — Lógica da página inicial

document.addEventListener("DOMContentLoaded", () => {
  carregarDashboard();
  carregarRecentes();
});

async function carregarDashboard() {
  try {
    const d = await api.getDashboard();

    document.getElementById("total-produtos").textContent = d.total_produtos;
    document.getElementById("total-compras").textContent = d.total_compras;
    document.getElementById("total-vendas").textContent = d.total_vendas;
    document.getElementById("valor-comprado").textContent = formatBRL(d.valor_total_comprado);
    document.getElementById("valor-vendido").textContent = formatBRL(d.valor_total_vendido);

    const lucroEl = document.getElementById("lucro");
    lucroEl.textContent = formatBRL(d.lucro_estimado);
    lucroEl.className = "card-value " + (d.lucro_estimado >= 0 ? "positivo" : "negativo");
  } catch (err) {
    console.error("Erro ao carregar dashboard:", err.message);
  }
}

async function carregarRecentes() {
  await renderRecentes("compras", api.getCompras, "recentes-compras");
  await renderRecentes("vendas", api.getVendas, "recentes-vendas");
}

async function renderRecentes(tipo, apiFn, containerId) {
  const el = document.getElementById(containerId);
  if (!el) return;

  try {
    const lista = await apiFn();
    const recentes = lista.slice(0, 5); // só os 5 mais recentes

    if (recentes.length === 0) {
      el.innerHTML = `<div class="recentes-empty">Nenhum registro ainda.</div>`;
      return;
    }

    const partnerKey = tipo === "vendas" ? "cliente" : null;

    el.innerHTML = recentes
      .map(
        (item) => `
      <div class="recente-item">
        <div>
          <div class="recente-nome">🍫 ${item.nome_chocolate}</div>
          <div class="recente-sub">
            ${partnerKey ? `${item[partnerKey]} · ` : ""}${formatData(item.data)}
          </div>
        </div>
        <div class="recente-valor">${formatBRL(item.total)}</div>
      </div>`
      )
      .join("");
  } catch (err) {
    el.innerHTML = `<div class="recentes-empty">Erro ao carregar.</div>`;
  }
}
