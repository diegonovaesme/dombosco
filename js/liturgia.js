const ENDPOINTS = [
  "https://liturgia.up.railway.app/v2/",
  "https://liturgia.up.railway.app/"
];

const CORES_MAP = {
  verde: { hex: "#2e7d32", bg: "rgba(46, 125, 50, 0.12)", txt: "#1b5e20" },
  branco: { hex: "#C98F0A", bg: "rgba(201, 143, 10, 0.15)", txt: "#7c5600" },
  vermelho: { hex: "#c62828", bg: "rgba(198, 40, 40, 0.12)", txt: "#8e0000" },
  roxo: { hex: "#6a1b9a", bg: "rgba(106, 27, 154, 0.12)", txt: "#4a148c" },
  rosa: { hex: "#ad1457", bg: "rgba(173, 20, 87, 0.12)", txt: "#78002e" },
  preto: { hex: "#212121", bg: "rgba(33, 33, 33, 0.12)", txt: "#12151C" }
};

function injetarEstilosLiturgia() {
  if (document.getElementById("psjb-liturgia-css")) return;
  const st = document.createElement("style");
  st.id = "psjb-liturgia-css";
  st.textContent = `
    .lit-wrap {
      --lit-cor: #2e7d32;
      --lit-cor-bg: rgba(46, 125, 50, 0.12);
      --lit-cor-txt: #1b5e20;
      --lit-font: 1rem;
    }
    .lit-hero {
      background: linear-gradient(135deg, #12151C 0%, #1d222e 100%);
      color: #fff;
      border-radius: 18px;
      padding: 1.25rem 1.35rem;
      border-bottom: 3px solid var(--ouro, #C98F0A);
      margin-bottom: 1rem;
    }
    .lit-hero-top {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: .6rem;
      margin-bottom: .45rem;
    }
    .lit-cor-badge {
      display: inline-flex;
      align-items: center;
      gap: .4rem;
      padding: .22rem .7rem;
      border-radius: 999px;
      font-size: .76rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: .5px;
      background: rgba(255, 255, 255, .12);
      border: 1px solid rgba(255, 255, 255, .2);
    }
    .lit-cor-dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: var(--lit-cor);
      box-shadow: 0 0 0 2px rgba(255, 255, 255, .7);
    }
    .lit-hero h1 {
      margin: .15rem 0 .3rem;
      font-size: clamp(1.25rem, 3.2vw, 1.75rem);
      line-height: 1.25;
      color: #fff;
    }
    .lit-toolbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: .65rem;
      background: #fff;
      border: 1px solid rgba(18, 21, 28, .08);
      border-radius: 14px;
      padding: .75rem .95rem;
      margin-bottom: 1rem;
    }
    .lit-controls-group {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: .45rem;
    }
    .lit-toolbar input[type="date"] {
      padding: .42rem .65rem;
      border-radius: 10px;
      border: 1px solid rgba(18, 21, 28, .15);
      font-weight: 600;
      font-size: .88rem;
      background: #fafafa;
      color: #12151C;
    }
    .lit-acordeao {
      display: flex;
      flex-direction: column;
      gap: .65rem;
    }
    details.lit-card {
      background: #fff;
      border: 1px solid rgba(18, 21, 28, .08);
      border-left: 5px solid var(--lit-cor);
      border-radius: 15px;
      overflow: hidden;
      box-shadow: 0 6px 20px -14px rgba(18, 21, 28, .16);
    }
    details.lit-card summary {
      list-style: none;
      cursor: pointer;
      padding: .9rem 1.05rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: .75rem;
      user-select: none;
    }
    details.lit-card summary::-webkit-details-marker { display: none; }
    .lit-sum-info {
      display: flex;
      flex-direction: column;
      gap: .12rem;
    }
    .lit-sum-tag {
      font-size: .72rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: .6px;
      color: var(--ouro, #C98F0A);
    }
    .lit-sum-title {
      font-size: 1rem;
      font-weight: 700;
      color: #12151C;
    }
    .lit-chevron {
      width: 26px;
      height: 26px;
      border-radius: 50%;
      background: #f5f6f8;
      display: grid;
      place-items: center;
      font-size: .78rem;
      flex-shrink: 0;
      transition: transform .2s ease;
    }
    details.lit-card[open] .lit-chevron {
      transform: rotate(180deg);
      background: var(--lit-cor-bg);
      color: var(--lit-cor-txt);
    }
    .lit-body {
      padding: .25rem 1.05rem 1.15rem;
      border-top: 1px solid #f0f1f4;
      font-size: var(--lit-font);
      line-height: 1.68;
      color: #1f2430;
    }
    .lit-ref-chip {
      display: inline-block;
      margin: .65rem 0 .35rem;
      padding: .2rem .6rem;
      border-radius: 8px;
      background: var(--lit-cor-bg);
      color: var(--lit-cor-txt);
      font-weight: 700;
      font-size: .84em;
    }
    .lit-sub {
      font-style: italic;
      color: #5a6070;
      margin: .25rem 0 .7rem;
      font-size: .93em;
    }
    .lit-refrao {
      background: #fbfaf7;
      border-left: 3px solid var(--ouro, #C98F0A);
      padding: .6rem .85rem;
      border-radius: 0 10px 10px 0;
      font-weight: 700;
      margin: .6rem 0 .85rem;
    }
    .lit-body p { margin: 0 0 .8rem; }
    .lit-final {
      margin-top: .8rem;
      padding-top: .6rem;
      border-top: 1px dashed #e5e7eb;
      font-weight: 700;
      color: #5a6070;
      font-size: .9em;
    }
    @media (max-width: 600px) {
      .lit-toolbar { flex-direction: column; align-items: stretch; }
      .lit-controls-group { justify-content: space-between; }
    }
  `;
  document.head.appendChild(st);
}

function normalizarLiturgia(raw) {
  const leituras = raw.leituras || {};
  const oracoes = raw.oracoes || {};
  const antifonas = raw.antifonas || {};

  const pegarPrimeiro = v => (Array.isArray(v) ? v[0] : v);
  const primeira = pegarPrimeiro(leituras.primeiraLeitura || raw.primeiraLeitura);
  const salmo = pegarPrimeiro(leituras.salmo || raw.salmo);
  const segunda = pegarPrimeiro(leituras.segundaLeitura || raw.segundaLeitura);
  const evangelho = pegarPrimeiro(leituras.evangelho || raw.evangelho);

  return {
    data: raw.data || "",
    liturgia: raw.liturgia || raw.titulo || "Liturgia do Dia",
    cor: raw.cor || "Verde",
    antifonaEntrada: antifonas.entrada || raw.antifonaEntrada || "",
    oracaoColeta: oracoes.coleta || raw.dia || "",
    primeira,
    salmo,
    segunda: segunda && (segunda.texto || segunda.referencia) ? segunda : null,
    evangelho,
    oracaoOferendas: oracoes.oferendas || raw.oferendas || "",
    antifonaComunhao: antifonas.comunhao || raw.antifonaComunhao || "",
    oracaoPosComunhao: oracoes.comunhao || raw.comunhao || ""
  };
}

export async function renderLiturgia(app, ctx) {
  injetarEstilosLiturgia();
  const { esc, santoHoje, carregarImagemSanto } = ctx;

  const hojeISO = () => {
    const d = new Date();
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  };

  const santo = santoHoje ? santoHoje() : null;
  let fontScale = 1.0;
  let tudoAberto = false;

  app.innerHTML = `
    <div class="lit-wrap" id="lit-wrap">
      <div class="lit-hero">
        <div class="lit-hero-top">
          <span style="font-size:.76rem;font-weight:700;letter-spacing:.9px;text-transform:uppercase;color:#F4C44E">✝ Liturgia da Santa Missa</span>
          <span class="lit-cor-badge">
            <span class="lit-cor-dot"></span>
            <span id="lit-cor-label">Carregando...</span>
          </span>
        </div>
        <h1 id="lit-titulo">Liturgia Diária</h1>
        <div id="lit-subdata" style="font-size:.9rem;color:#e2e6ef">Buscando celebração do dia...</div>
      </div>

      ${santo ? `
      <div class="card gold santo-card" style="margin-bottom:1rem">
        <div class="santo-wrap">
          <img id="lit-santo-img" class="santo-thumb" src="./assets/logo.png" alt="${esc(santo)}" decoding="async" onerror="this.src='./assets/logo.png'">
          <div>
            <span style="font-size:.75rem;font-weight:800;text-transform:uppercase;letter-spacing:.6px;color:#6b4e00">☀️ Santo do dia</span>
            <h3 style="margin:.15rem 0 0;font-size:1.05rem">${esc(santo)}</h3>
          </div>
        </div>
      </div>` : ""}

      <div class="lit-toolbar">
        <div class="lit-controls-group">
          <input type="date" id="lit-data-input" value="${hojeISO()}" aria-label="Escolher data da liturgia">
          <button type="button" class="btn small" id="lit-btn-hoje">Hoje</button>
        </div>
        <div class="lit-controls-group">
          <button type="button" class="btn small ghost" id="lit-btn-expandir">Expandir tudo</button>
          <button type="button" class="btn small ghost" id="lit-btn-fmenos" aria-label="Diminuir fonte">A-</button>
          <button type="button" class="btn small ghost" id="lit-btn-fmais" aria-label="Aumentar fonte">A+</button>
        </div>
      </div>

      <div id="lit-lista-box">
        <div class="loading"><span class="spin"></span></div>
      </div>
    </div>
  `;

  if (santo && carregarImagemSanto) {
    carregarImagemSanto(santo, "lit-santo-img");
  }

  const wrap = app.querySelector("#lit-wrap");
  const box = app.querySelector("#lit-lista-box");
  const elTitulo = app.querySelector("#lit-titulo");
  const elSubdata = app.querySelector("#lit-subdata");
  const elCorLabel = app.querySelector("#lit-cor-label");
  const inpData = app.querySelector("#lit-data-input");
  const btnExpandir = app.querySelector("#lit-btn-expandir");

  const paragrafos = txt => String(txt || "")
    .split(/\n+/)
    .map(p => p.trim())
    .filter(Boolean)
    .map(p => `<p>${esc(p)}</p>`)
    .join("");

  const cardRetratil = ({ tag, titulo, ref, sub, refrao, texto, final, aberto = false }) => {
    if (!texto && !refrao) return "";
    return `
      <details class="lit-card" ${aberto ? "open" : ""}>
        <summary>
          <div class="lit-sum-info">
            <span class="lit-sum-tag">${esc(tag)}</span>
            <span class="lit-sum-title">${esc(titulo)}</span>
          </div>
          <span class="lit-chevron" aria-hidden="true">▾</span>
        </summary>
        <div class="lit-body">
          ${ref ? `<div class="lit-ref-chip">${esc(ref)}</div>` : ""}
          ${sub ? `<div class="lit-sub">${esc(sub)}</div>` : ""}
          ${refrao ? `<div class="lit-refrao">R. ${esc(refrao)}</div>` : ""}
          <div>${paragrafos(texto)}</div>
          ${final ? `<div class="lit-final">${esc(final)}</div>` : ""}
        </div>
      </details>`;
  };

  const renderDados = raw => {
    const d = normalizarLiturgia(raw);
    const corNome = String(d.cor || "Verde").trim();
    const corKey = Object.keys(CORES_MAP).find(k => corNome.toLowerCase().includes(k)) || "verde";
    const tema = CORES_MAP[corKey];

    wrap.style.setProperty("--lit-cor", tema.hex);
    wrap.style.setProperty("--lit-cor-bg", tema.bg);
    wrap.style.setProperty("--lit-cor-txt", tema.txt);

    elCorLabel.textContent = `Cor: ${corNome}`;
    elTitulo.textContent = d.liturgia;
    elSubdata.textContent = d.data ? `📅 ${d.data}` : "";

    const itens = [
      cardRetratil({ tag: "Ritos Iniciais", titulo: "Antífona de Entrada", texto: d.antifonaEntrada }),
      cardRetratil({ tag: "Ritos Iniciais", titulo: "Oração do Dia (Coleta)", texto: d.oracaoColeta }),
      d.primeira ? cardRetratil({
        tag: "Liturgia da Palavra",
        titulo: `1ª Leitura${d.primeira.referencia ? ` · ${d.primeira.referencia}` : ""}`,
        ref: d.primeira.referencia,
        sub: d.primeira.titulo,
        texto: d.primeira.texto,
        final: "— Palavra do Senhor. / — Graças a Deus.",
        aberto: true
      }) : "",
      d.salmo ? cardRetratil({
        tag: "Liturgia da Palavra",
        titulo: `Salmo Responsorial${d.salmo.referencia ? ` · ${d.salmo.referencia}` : ""}`,
        ref: d.salmo.referencia,
        refrao: d.salmo.refrao,
        texto: d.salmo.texto,
        aberto: true
      }) : "",
      d.segunda ? cardRetratil({
        tag: "Liturgia da Palavra",
        titulo: `2ª Leitura${d.segunda.referencia ? ` · ${d.segunda.referencia}` : ""}`,
        ref: d.segunda.referencia,
        sub: d.segunda.titulo,
        texto: d.segunda.texto,
        final: "— Palavra do Senhor. / — Graças a Deus.",
        aberto: true
      }) : "",
      d.evangelho ? cardRetratil({
        tag: "Aclamação e Evangelho",
        titulo: `Evangelho${d.evangelho.referencia ? ` · ${d.evangelho.referencia}` : ""}`,
        ref: d.evangelho.referencia,
        sub: d.evangelho.titulo,
        texto: d.evangelho.texto,
        final: "— Palavra da Salvação. / — Glória a vós, Senhor.",
        aberto: true
      }) : "",
      cardRetratil({ tag: "Liturgia Eucarística", titulo: "Oração sobre as Oferendas", texto: d.oracaoOferendas }),
      cardRetratil({ tag: "Rito da Comunhão", titulo: "Antífona de Comunhão", texto: d.antifonaComunhao }),
      cardRetratil({ tag: "Ritos Finais", titulo: "Oração depois da Comunhão", texto: d.oracaoPosComunhao })
    ].filter(Boolean);

    box.innerHTML = `<div class="lit-acordeao">${itens.join("")}</div>`;
    tudoAberto = false;
    btnExpandir.textContent = "Expandir tudo";
  };

  const buscar = async (dataStr = "") => {
    const chaveData = dataStr || hojeISO();
    const cacheKey = `psjb-liturgia-${chaveData}`;

    // Carregamento instantâneo via cache da sessão
    try {
      const cached = sessionStorage.getItem(cacheKey);
      if (cached) {
        renderDados(JSON.parse(cached));
        return;
      }
    } catch { }

    box.innerHTML = `<div class="loading"><span class="spin"></span></div>`;

    let query = "";
    if (dataStr) {
      const [ano, mes, dia] = dataStr.split("-");
      query = `?dia=${Number(dia)}&mes=${Number(mes)}&ano=${Number(ano)}`;
    }

    for (const base of ENDPOINTS) {
      try {
        const res = await fetch(base + query, { headers: { Accept: "application/json" } });
        if (!res.ok) continue;
        const json = await res.json();
        if (json && (json.leituras || json.evangelho || json.primeiraLeitura)) {
          try { sessionStorage.setItem(cacheKey, JSON.stringify(json)); } catch { }
          renderDados(json);
          return;
        }
      } catch { }
    }

    box.innerHTML = `
      <div class="card" style="text-align:center">
        <h3>Não foi possível carregar a liturgia</h3>
        <p class="muted">Verifique sua conexão com a internet e tente novamente.</p>
        <button type="button" class="btn small" id="lit-retry">Tentar novamente</button>
      </div>`;
    const btnRetry = box.querySelector("#lit-retry");
    if (btnRetry) btnRetry.onclick = () => buscar(dataStr);
  };

  inpData.onchange = () => buscar(inpData.value);
  app.querySelector("#lit-btn-hoje").onclick = () => {
    const h = hojeISO();
    inpData.value = h;
    buscar(h);
  };

  btnExpandir.onclick = () => {
    tudoAberto = !tudoAberto;
    app.querySelectorAll("details.lit-card").forEach(el => { el.open = tudoAberto; });
    btnExpandir.textContent = tudoAberto ? "Recolher tudo" : "Expandir tudo";
  };

  app.querySelector("#lit-btn-fmais").onclick = () => {
    fontScale = Math.min(1.32, +(fontScale + 0.08).toFixed(2));
    wrap.style.setProperty("--lit-font", `${fontScale}rem`);
  };

  app.querySelector("#lit-btn-fmenos").onclick = () => {
    fontScale = Math.max(0.85, +(fontScale - 0.08).toFixed(2));
    wrap.style.setProperty("--lit-font", `${fontScale}rem`);
  };

  await buscar();
}