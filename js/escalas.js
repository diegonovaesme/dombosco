import * as store from "./store.js";

const MESES_EXTENSO = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
];

const esc = s =>
  String(s ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));

function injetarEstilosEscalas() {
  if (document.getElementById("psjb-escalas-css")) return;
  const st = document.createElement("style");
  st.id = "psjb-escalas-css";
  st.textContent = `
    .esc-bloco-mes {
      margin-top: .7rem;
      border: 1px solid rgba(201, 143, 10, .3);
      border-radius: 14px;
      background: #fffdf8;
      overflow: hidden;
    }
    .esc-mes-titulo {
      background: #12151C;
      color: #F4C44E;
      font-family: Georgia, "Times New Roman", serif;
      font-size: .9rem;
      font-weight: 700;
      padding: .48rem .85rem;
      letter-spacing: .03em;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .esc-table-wrap {
      overflow-x: auto;
    }
    .esc-table {
      width: 100%;
      border-collapse: collapse;
      font-size: .84rem;
    }
    .esc-table th {
      background: #f7f3e8;
      color: #3a3220;
      font-weight: 800;
      text-align: left;
      padding: .48rem .6rem;
      border-bottom: 1px solid rgba(201, 143, 10, .28);
      white-space: nowrap;
    }
    .esc-table td {
      padding: .5rem .6rem;
      border-bottom: 1px solid rgba(18, 21, 28, .08);
      vertical-align: top;
      color: #1f1b14;
    }
    .esc-table tr:last-child td {
      border-bottom: 0;
    }
    .esc-cor-dot {
      display: inline-block;
      width: 10px;
      height: 10px;
      border-radius: 50%;
      margin-right: 4px;
      vertical-align: -1px;
      border: 1px solid rgba(0, 0, 0, .25);
    }
    .esc-cor-verde { background: #2e7d32; }
    .esc-cor-branco { background: #fff8e1; }
    .esc-cor-roxo { background: #6a1b9a; }
    .esc-cor-vermelho { background: #c62828; }
    .esc-cor-rosa { background: #ad1457; }
    .esc-vazio {
      font-size: .86rem;
      color: #665c49;
      padding: .35rem 0;
    }
  `;
  document.head.appendChild(st);
}

function normalizarComunidadeId(valor) {
  const t = String(valor || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  if (t.includes("catarina") || t.includes("herplin")) return "santa-catarina";
  if (t.includes("fatima") || t.includes("manaca")) return "fatima";
  return "matriz";
}

function fmtDataCurta(iso) {
  if (!iso) return "";
  const m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[3]}/${m[2]}` : iso;
}

function classeCor(cor) {
  const c = String(cor || "verde")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  if (["verde", "branco", "roxo", "vermelho", "rosa"].includes(c)) return `esc-cor-${c}`;
  return "esc-cor-verde";
}

/**
 * Renderiza a escala litúrgica de uma comunidade dentro do elemento informado.
 * Mantém compatibilidade com o bloco `.com-escalas` do app.js.
 */
export async function renderEscalasComunidade(container, comunidadeNomeOuId) {
  if (!container) return;
  injetarEstilosEscalas();

  const alvoId = normalizarComunidadeId(comunidadeNomeOuId);
  let todas = [];

  try {
    todas = await store.list("escalas");
  } catch {
    todas = [];
  }

  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);

  // Filtra apenas a comunidade correta e datas futuras/hoje
  const filtradas = (Array.isArray(todas) ? todas : [])
    .filter(item => {
      if (!item || !item.data) return false;
      const itemComId = normalizarComunidadeId(item.comunidadeId || item.comunidade || item.local);
      if (itemComId !== alvoId) return false;

      const dt = new Date(`${String(item.data).slice(0, 10)}T00:00:00`);
      return !isNaN(dt) && dt >= hoje;
    })
    .sort((a, b) => String(a.data).localeCompare(String(b.data)));

  if (!filtradas.length) {
    container.innerHTML = `<p class="esc-vazio">Nenhuma escala próxima publicada para esta comunidade.</p>`;
    return;
  }

  // Agrupa por Ano-Mês (ex.: 2027-01)
  const porMes = {};
  filtradas.forEach(item => {
    const chave = String(item.data).slice(0, 7);
    (porMes[chave] ||= []).push(item);
  });

  container.innerHTML = Object.entries(porMes)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([chave, itens]) => {
      const [ano, mesNum] = chave.split("-");
      const nomeMes = MESES_EXTENSO[Number(mesNum) - 1] || mesNum;

      const linhas = itens.map(e => `
        <tr data-data="${esc(String(e.data).slice(0, 10))}">
          <td><b>${esc(fmtDataCurta(e.data))}</b></td>
          <td>
            <span class="esc-cor-dot ${classeCor(e.cor)}" title="${esc(e.cor || "Verde")}"></span>
            ${esc(e.celebracao || "Celebração")}
          </td>
          <td>${esc(e.comentarios || "—")}</td>
          <td>${esc(e.leitura1 || "—")}</td>
          <td>${esc(e.leitura2 || "—")}</td>
        </tr>
      `).join("");

      return `
        <div class="bloco-mes esc-bloco-mes">
          <div class="esc-mes-titulo">
            <span>📅 ${esc(nomeMes)} de ${esc(ano)}</span>
            <span style="font-family:system-ui,sans-serif;font-size:.74rem;opacity:.85">${itens.length} celebração(ões)</span>
          </div>
          <div class="esc-table-wrap">
            <table class="esc-table">
              <thead>
                <tr>
                  <th>Data</th>
                  <th>Celebração</th>
                  <th>Coment.</th>
                  <th>1ª Leitura</th>
                  <th>2ª Leitura</th>
                </tr>
              </thead>
              <tbody>${linhas}</tbody>
            </table>
          </div>
        </div>
      `;
    })
    .join("");
}
import * as store from "./store.js";

const CORES_VALIDAS = new Set(["branco", "verde", "roxo", "vermelho", "rosa", "preto"]);

function normalizarCor(cor) {
  const c = String(cor || "verde").trim().toLowerCase();
  return CORES_VALIDAS.has(c) ? c : "verde";
}

function injetarEstilosEscalas() {
  if (document.getElementById("psjb-escalas-css")) return;
  const st = document.createElement("style");
  st.id = "psjb-escalas-css";
  st.textContent = `
    .esc-wrap { margin-top: 1.25rem; }
    .esc-titulo {
      display: flex; align-items: center; gap: .5rem;
      font-size: 1.15rem; font-weight: 700; color: #12151C; margin-bottom: .75rem;
    }
    .esc-acc {
      border: 1px solid rgba(18,21,28,.1);
      border-radius: 14px;
      background: #fff;
      margin-bottom: .65rem;
      overflow: hidden;
      box-shadow: 0 6px 18px -12px rgba(18,21,28,.12);
    }
    .esc-acc summary {
      list-style: none;
      cursor: pointer;
      padding: .9rem 1.1rem;
      display: flex; align-items: center; justify-content: space-between; gap: .75rem;
      background: linear-gradient(135deg, #fffdf7 0%, #fbf6e8 100%);
      font-weight: 600; color: #12151C;
      user-select: none;
    }
    .esc-acc summary::-webkit-details-marker { display: none; }
    .esc-acc summary::after {
      content: "▾";
      font-size: 1.1rem;
      color: #C98F0A;
      transition: transform .2s ease;
    }
    .esc-acc[open] summary::after { transform: rotate(180deg); }
    .esc-acc[open] summary { border-bottom: 1px solid #ead8a8; }
    .esc-body {
      padding: .85rem 1.1rem 1rem;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
      gap: .65rem;
      background: #fff;
    }
    .esc-role {
      background: #f8f9fb;
      border: 1px solid #eef0f4;
      border-left: 3px solid #C98F0A;
      border-radius: 10px;
      padding: .6rem .8rem;
    }
    .esc-role span {
      display: block;
      font-size: .74rem;
      text-transform: uppercase;
      letter-spacing: .5px;
      color: #8c6200;
      font-weight: 700;
      margin-bottom: .18rem;
    }
    .esc-role strong { font-size: .95rem; color: #12151C; }

    /* Bloco 2: Escalas em tabela/cards responsivos por comunidade */
    .esc-b2-list { display: flex; flex-direction: column; gap: .65rem; }
    .esc-b2-item {
      background: var(--creme, #FAF7F0);
      border: 1px solid var(--linha, rgba(18,21,28,.1));
      border-left: 5px solid #43a047;
      border-radius: 12px;
      padding: .75rem .9rem;
    }
    .esc-b2-item.cor-branco { border-left-color: #d4af37; }
    .esc-b2-item.cor-verde { border-left-color: #43a047; }
    .esc-b2-item.cor-roxo { border-left-color: #7b1fa2; }
    .esc-b2-item.cor-vermelho { border-left-color: #d32f2f; }
    .esc-b2-item.cor-rosa { border-left-color: #ec407a; }
    .esc-b2-item.cor-preto { border-left-color: #12151C; }
    .esc-b2-head {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
      gap: .4rem; margin-bottom: .45rem;
    }
    .esc-b2-data { font-weight: 800; font-size: .94rem; color: var(--preto, #12151C); }
    .esc-b2-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: .35rem .75rem;
      font-size: .88rem;
    }
    .esc-b2-grid span b { color: var(--cinza, #5E6472); font-weight: 700; }
  `;
  document.head.appendChild(st);
}

function formatarDataEscala(iso) {
  const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : (iso || "Data a definir");
}

// Verifica se a data e o horário da missa já passaram
export function escalaAtiva(escala) {
  if (!escala?.data) return true;
  const mData = String(escala.data).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!mData) return true;

  const [, ano, mes, dia] = mData;
  const d = new Date(Number(ano), Number(mes) - 1, Number(dia));

  const mHora = String(escala.missa || "").match(/(\d{1,2})\s*(?:h|:)\s*(\d{2})?/i);
  if (mHora) {
    const hora = Number(mHora[1]);
    const min = Number(mHora[2] || 0);
    d.setHours(hora, min + 90, 0, 0);
  } else {
    d.setHours(23, 59, 59, 999);
  }

  return d.getTime() >= Date.now();
}

// Bloco 2: renderiza a esteira de escalas embutidas (comunidade.escalas) ou array direto
export function renderEsteiraBloco2(escalas = [], esc = s => String(s ?? "")) {
  const ativas = (Array.isArray(escalas) ? escalas : [])
    .filter(escalaAtiva)
    .sort((a, b) => (a.data || "").localeCompare(b.data || "") || (a.missa || "").localeCompare(b.missa || ""));

  if (!ativas.length) {
    return `<p class="muted">Nenhuma escala futura cadastrada.</p>`;
  }

  return `
    <div class="esc-b2-list">
      ${ativas.map(e => {
        const cor = normalizarCor(e.cor);
        const celebracao = e.celebracao ? ` · ${esc(e.celebracao)}` : "";
        const missa = e.missa ? ` · ${esc(e.missa)}` : "";
        const comentarista = e.comentarista ?? e.comentarios ?? "A definir";
        return `
          <div class="esc-b2-item cor-${cor}" data-data="${esc(e.data || "")}">
            <div class="esc-b2-head">
              <span class="esc-b2-data">${esc(formatarDataEscala(e.data))}${celebracao}${missa}</span>
              <span class="badge bg-${cor}">${cor.toUpperCase()}</span>
            </div>
            <div class="esc-b2-grid">
              <span><b>Comentários:</b> ${esc(comentarista)}</span>
              <span><b>1ª Leitura:</b> ${esc(e.leitura1 || "A definir")}</span>
              <span><b>2ª Leitura:</b> ${esc(e.leitura2 || "A definir")}</span>
            </div>
          </div>
        `;
      }).join("")}
    </div>
  `;
}

export async function renderEscalasComunidade(container, nomeComunidade, esc = s => String(s ?? ""), escalasBloco2 = null) {
  if (!container) return;
  injetarEstilosEscalas();

  let escalas = [];
  if (Array.isArray(escalasBloco2)) {
    escalas = escalasBloco2
      .filter(escalaAtiva)
      .sort((a, b) => (a.data || "").localeCompare(b.data || "") || (a.missa || "").localeCompare(b.missa || ""));
  } else {
    try {
      const todas = await store.list("escalas", true);
      escalas = todas
        .filter(e =>
          (e.comunidade || "").trim().toLowerCase() === nomeComunidade.trim().toLowerCase() &&
          escalaAtiva(e)
        )
        .sort((a, b) => (a.data || "").localeCompare(b.data || "") || (a.missa || "").localeCompare(b.missa || ""));
    } catch (err) {
      console.error("Erro ao carregar escalas da comunidade:", err);
    }
  }

  container.innerHTML = `
    <section class="esc-wrap">
      <div class="esc-titulo">📖 Escalas de Liturgia — ${esc(nomeComunidade)}</div>
      ${escalas.length ? escalas.map((e, i) => {
        const comentarista = e.comentarista ?? e.comentarios ?? "A definir";
        return `
          <details class="esc-acc" ${i === 0 ? "open" : ""}>
            <summary>
              <span>📅 ${esc(formatarDataEscala(e.data))} · 🕐 ${esc(e.missa || e.celebracao || "Missa")}</span>
            </summary>
            <div class="esc-body">
              <div class="esc-role">
                <span>Comentarista</span>
                <strong>${esc(comentarista)}</strong>
              </div>
              <div class="esc-role">
                <span>1ª Leitura</span>
                <strong>${esc(e.leitura1 || "A definir")}</strong>
              </div>
              <div class="esc-role">
                <span>2ª Leitura</span>
                <strong>${esc(e.leitura2 || "A definir")}</strong>
              </div>
            </div>
          </details>
        `;
      }).join("") : `<p class="muted">Nenhuma escala publicada para esta comunidade no momento.</p>`}
    </section>
  `;
}
