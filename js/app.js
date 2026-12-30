import { CONFIG } from "./config.js";
import * as store from "./store.js";
import { DIAS, HORARIOS_PADRAO, PASTORAIS_PADRAO, SANTOS, MISTERIOS, MISTERIO_DO_DIA, ORACOES, LIVROS_AT, LIVROS_NT } from "./data.js";
import { renderEscalasComunidade } from "./escalas.js";

const P = CONFIG.paroquia;
const $ = (s, r = document) => r?.querySelector(s) ?? null;
const $$ = (s, r = document) => (r ? [...r.querySelectorAll(s)] : []);
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export function toast(msg) {
  const t = $("#toast");
  if (!t) return;
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove("show"), 3200);
}

let SITE = {};
const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const pad = n => String(n).padStart(2, "0");
const quando = iso => { const d = new Date(iso); return isNaN(d) ? null : d; };
const fmtDataHora = d => `${DIAS[d.getDay()]}, ${pad(d.getDate())}/${pad(d.getMonth() + 1)} às ${pad(d.getHours())}h${pad(d.getMinutes())}`.replace("h00", "h");
const badge = d => `<div class="date-badge" aria-hidden="true"><b>${pad(d.getDate())}</b><small>${MESES[d.getMonth()]}</small></div>`;
const tel = () => String(P.telefone || "").replace(/\D/g, "");
const linkTel = () => `<a href="tel:+55${tel()}">${esc(P.telefone)}</a>`;

function injetarTemaMisticoGlobal() {
  if (document.getElementById("pdb-tema-mistico-global")) return;
  const st = document.createElement("style");
  st.id = "pdb-tema-mistico-global";
  st.textContent = `
    :root {
      --ouro: #C98F0A;
      --ouro-claro: #F4C44E;
      --noite: #12151C;
      --noite-2: #1c212e;
      --pergaminho: #f7f3e8;
      --pergaminho-card: #fffdf8;
      --tinta: #1f1b14;
      --tinta-suave: #665c49;
    }

    body {
      background:
        radial-gradient(circle at 12% 0%, rgba(201, 143, 10, .09), transparent 42%),
        radial-gradient(circle at 88% 12%, rgba(201, 143, 10, .07), transparent 38%),
        var(--pergaminho) !important;
      color: var(--tinta);
    }

    /* Cabeçalho e Navegação */
    header, .topbar {
      background: rgba(255, 253, 248, .94) !important;
      backdrop-filter: blur(10px);
      border-bottom: 1px solid rgba(201, 143, 10, .28) !important;
    }
    #nav-desk a.on, #tabbar a.on {
      color: #8c6200 !important;
      font-weight: 800;
    }
    #tabbar {
      background: #12151C !important;
      border-top: 1px solid rgba(244, 196, 78, .35) !important;
    }
    #tabbar a, #tabbar button {
      color: #d4cbb8 !important;
    }
    #tabbar a.on {
      color: #F4C44E !important;
    }

    /* Títulos com tipografia sacra */
    .page-title, h1.page-title, h2.sec, .card h2, .card h3 {
      font-family: Georgia, "Times New Roman", serif !important;
      letter-spacing: -.01em;
    }
    .page-title {
      color: #12151C;
    }
    .page-sub {
      color: var(--tinta-suave);
    }
    h2.sec {
      border-bottom: 1px solid rgba(201, 143, 10, .25);
      padding-bottom: .45rem;
      margin-bottom: .85rem;
      color: #12151C;
    }
    h2.sec a {
      font-family: system-ui, -apple-system, sans-serif;
      color: #8c6200;
      font-weight: 700;
    }

    /* Cards em Pergaminho Iluminado */
    .card {
      background: linear-gradient(180deg, #fffdf8 0%, #fbf7ec 100%) !important;
      border: 1px solid rgba(201, 143, 10, .32) !important;
      border-radius: 20px !important;
      box-shadow: 0 14px 34px -22px rgba(92, 64, 8, .32) !important;
    }

    /* Cards Escuros Místicos (Hero, Reze Conosco, Destaques) */
    .card.dark, .next-bar {
      position: relative;
      overflow: hidden;
      background:
        radial-gradient(circle at 88% 18%, rgba(201, 143, 10, .22), transparent 52%),
        linear-gradient(145deg, #12151C 0%, #1c212e 62%, #14171f 100%) !important;
      color: #f8f5ec !important;
      border: 1px solid rgba(201, 143, 10, .48) !important;
      border-radius: 20px !important;
      box-shadow: 0 18px 40px -20px rgba(18, 21, 28, .6) !important;
    }
    .card.dark::after {
      content: "✦";
      position: absolute;
      right: 1.2rem;
      top: .85rem;
      font-size: 1.6rem;
      color: rgba(244, 196, 78, .24);
      pointer-events: none;
    }
    .card.dark p, .next-bar small {
      color: #dcd3c0 !important;
    }
    .countdown-pill {
      background: rgba(244, 196, 78, .18) !important;
      color: #F4C44E !important;
      border: 1px solid rgba(244, 196, 78, .42) !important;
    }

    /* Botões e Pílulas */
    .btn {
      background: linear-gradient(135deg, #d89b12 0%, #b57d05 100%) !important;
      color: #12151C !important;
      font-weight: 800 !important;
      border: 1px solid rgba(244, 196, 78, .5) !important;
      border-radius: 999px !important;
      box-shadow: 0 6px 16px -8px rgba(181, 125, 5, .65);
      transition: transform .16s ease, box-shadow .16s ease !important;
    }
    .btn:hover {
      transform: translateY(-1px);
      box-shadow: 0 10px 22px -8px rgba(181, 125, 5, .75);
    }
    .btn.dark {
      background: #12151C !important;
      color: #F4C44E !important;
      border-color: rgba(244, 196, 78, .45) !important;
    }
    .btn.ghost {
      background: rgba(255, 253, 248, .85) !important;
      color: #3a3220 !important;
      border: 1px solid rgba(201, 143, 10, .42) !important;
      box-shadow: none !important;
    }
    .pill, .pill.dest {
      background: rgba(201, 143, 10, .14) !important;
      color: #7d5600 !important;
      border: 1px solid rgba(201, 143, 10, .35) !important;
      font-weight: 700 !important;
      letter-spacing: .4px;
    }

    /* Atalhos Rápidos da Home */
    .quick a {
      background: linear-gradient(180deg, #fffdf8 0%, #f8f2e2 100%) !important;
      border: 1px solid rgba(201, 143, 10, .34) !important;
      border-radius: 18px !important;
      color: #12151C !important;
      font-weight: 700;
      box-shadow: 0 10px 22px -16px rgba(110, 76, 8, .4);
      transition: transform .18s ease, border-color .18s ease !important;
    }
    .quick a:hover {
      transform: translateY(-2px);
      border-color: #C98F0A !important;
      background: #fff9e6 !important;
    }
    .quick a span {
      display: inline-grid;
      place-items: center;
      width: 42px;
      height: 42px;
      border-radius: 14px;
      background: #12151C;
      color: #F4C44E;
      border: 1px solid rgba(244, 196, 78, .42);
      margin-bottom: .35rem;
    }

    /* Medalhas de Data (Avisos e Agenda) */
    .date-badge {
      background: #12151C !important;
      color: #F4C44E !important;
      border: 1px solid rgba(244, 196, 78, .45) !important;
      border-radius: 14px !important;
    }
    .date-badge small {
      color: #e6d8b5 !important;
    }

    /* Abas (Comunidades, Avisos, Pedidos) */
    .tabs button {
      background: #faf8f2 !important;
      border: 1px solid rgba(18, 21, 28, .15) !important;
      color: #3a3220 !important;
      border-radius: 999px !important;
      font-weight: 700 !important;
    }
    .tabs button.on {
      background: #12151C !important;
      color: #F4C44E !important;
      border-color: #12151C !important;
      box-shadow: 0 4px 12px rgba(18, 21, 28, .22);
    }

    /* Acordeões (Orações e Escalas) */
    details.acc, details.escala-leitores-acc {
      background: linear-gradient(180deg, #fffdf8 0%, #fbf7ec 100%) !important;
      border: 1px solid rgba(201, 143, 10, .32) !important;
      border-radius: 16px !important;
    }
    details.acc summary, details.escala-leitores-acc summary {
      font-family: Georgia, "Times New Roman", serif;
      color: #12151C !important;
    }

    /* Inputs e Formulários */
    input, textarea, select {
      background: #fffdf9 !important;
      border: 1px solid rgba(201, 143, 10, .38) !important;
      border-radius: 12px !important;
    }
    input:focus, textarea:focus, select:focus {
      outline: none;
      border-color: #C98F0A !important;
      box-shadow: 0 0 0 3px rgba(201, 143, 10, .16) !important;
    }

    /* Slider de Divulgações e Foto do Pároco */
    .promo-slider {
      border: 1.5px solid rgba(201, 143, 10, .45) !important;
      border-radius: 22px !important;
      box-shadow: 0 20px 44px -22px rgba(18, 21, 28, .55) !important;
    }
    .card.paroco img {
      border: 3px solid #C98F0A !important;
      box-shadow: 0 0 22px rgba(201, 143, 10, .28);
    }

    /* Rodapé */
    #footer {
      background:
        radial-gradient(circle at 85% 15%, rgba(201, 143, 10, .18), transparent 50%),
        linear-gradient(160deg, #12151C 0%, #191e29 100%) !important;
      color: #e6decb !important;
      border-top: 2px solid rgba(201, 143, 10, .45) !important;
    }
    #footer h4 {
      font-family: Georgia, "Times New Roman", serif;
      color: #F4C44E !important;
    }
    #footer a {
      color: #f4e6c3 !important;
    }
  `;
  document.head.appendChild(st);
}

// Helper para consultas paralelas resilientes
const settledVal = (res, fallback = []) => (res.status === "fulfilled" && res.value !== undefined ? res.value : fallback);

// ---------------------------------------------------------------
//  Notificações do App / Navegador
// ---------------------------------------------------------------
function suportaNotificacao() {
  return "Notification" in window;
}

async function solicitarPermissaoNotificacao(manual = false) {
  if (!suportaNotificacao()) {
    if (manual) toast("Este navegador não suporta notificações.");
    return false;
  }
  if (Notification.permission === "granted") {
    if (manual) toast("As notificações já estão ativadas! 🔔");
    atualizarBotaoNotificacao();
    return true;
  }
  if (Notification.permission === "denied") {
    if (manual) toast("Notificações bloqueadas nas configurações do navegador.");
    return false;
  }
  const perm = await Notification.requestPermission();
  atualizarBotaoNotificacao();
  if (perm === "granted") {
    toast("Notificações ativadas com sucesso! 🔔");
    return true;
  }
  return false;
}

function atualizarBotaoNotificacao() {
  const btn = $("#btn-notificar");
  if (!btn || !suportaNotificacao()) return;
  if (Notification.permission === "granted") {
    btn.textContent = "🔔 Notificações ativadas";
    btn.disabled = true;
    btn.style.opacity = "0.7";
  }
}

async function dispararNotificacao(titulo, corpo, rota = "#/") {
  if (!suportaNotificacao() || Notification.permission !== "granted") return;
  const opcoes = {
    body: corpo,
    icon: "./assets/logo.png",
    badge: "./assets/logo.png",
    tag: "dom-bosco-update",
    renotify: true,
    data: { url: rota }
  };

  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg && reg.showNotification) {
      await reg.showNotification(titulo, opcoes);
      return;
    }
  } catch { }

  const n = new Notification(titulo, opcoes);
  n.onclick = () => {
    window.focus();
    if (rota) location.hash = rota;
    n.close();
  };
}

// Monitora atualizações feitas pelo painel administrativo
async function verificarAtualizacoesSite(silenciosoInicial = false) {
  try {
    const [resAvisos, resAgenda, resDiv, resSite] = await Promise.allSettled([
      store.list("avisos"),
      store.list("agenda"),
      store.list("divulgacoes"),
      store.getSite(true)
    ]);

    const avisos = settledVal(resAvisos, []);
    const agenda = settledVal(resAgenda, []);
    const divulgacoes = settledVal(resDiv, []);
    const siteAtual = settledVal(resSite, SITE);

    const assinaturaAtual = JSON.stringify({
      avisos: avisos.map(a => a.id || a.titulo + a.quando),
      agenda: agenda.map(a => a.id || a.titulo + a.quando),
      divulgacoes: divulgacoes.map(d => d.id || d.titulo + d.img),
      topo: siteAtual?.mensagemTopo || "",
      pix: siteAtual?.pixChave || ""
    });

    const chaveStorage = "pdb-last-snapshot";
    const anteriorRaw = localStorage.getItem(chaveStorage);
    localStorage.setItem(chaveStorage, assinaturaAtual);

    if (!anteriorRaw || silenciosoInicial) return;
    if (anteriorRaw === assinaturaAtual) return;

    const ant = JSON.parse(anteriorRaw);
    const atu = JSON.parse(assinaturaAtual);

    let msgNotif = "Novas informações foram publicadas no aplicativo da Paróquia Dom Bosco.";
    let rotaDestino = "#/";

    if (atu.avisos.length > ant.avisos.length) {
      const novo = avisos[avisos.length - 1];
      msgNotif = novo?.titulo ? `Novo aviso: ${novo.titulo}` : "Um novo aviso foi publicado no mural.";
      rotaDestino = "#/avisos";
    } else if (atu.agenda.length > ant.agenda.length) {
      const novo = agenda[agenda.length - 1];
      msgNotif = novo?.titulo ? `Novo evento na agenda: ${novo.titulo}` : "A agenda paroquial foi atualizada.";
      rotaDestino = "#/avisos?t=agenda";
    } else if (atu.divulgacoes.length > ant.divulgacoes.length) {
      const novo = divulgacoes[divulgacoes.length - 1];
      msgNotif = novo?.titulo ? `Nova divulgação: ${novo.titulo}` : "Novo destaque publicado na página inicial.";
      rotaDestino = "#/";
    } else if (atu.topo !== ant.topo && atu.topo) {
      msgNotif = atu.topo;
      rotaDestino = "#/";
    }

    await dispararNotificacao("Paróquia Dom Bosco — Atualização", msgNotif, rotaDestino);
  } catch { }
}

// ---------------------------------------------------------------
//  Menu / navegação
// ---------------------------------------------------------------
const NAV = [
  ["/", "Início", "🏠"],
  ["/comunidades", "Comunidades", "⛪"],
  ["/horarios", "Horários", "🕐"],
  ["/avisos", "Avisos e Agenda", "📌"],
  ["/liturgia", "Liturgia Diária", "📜"],
  ["/santos", "Santo do Dia", "☀️"],
  ["/oracoes", "Orações", "🙏"],
  ["/pastorais", "Pastorais e Movimentos", "👥"],
  ["/pedidos", "Pedidos e Intenções", "🕯️"],
  ["/galeria", "Galeria", "📷"],
  ["/contato", "Contato", "📍"]
];

const NAV_CURTO = {
  "/": "Início",
  "/comunidades": "Comunidades",
  "/horarios": "Horários",
  "/avisos": "Avisos",
  "/liturgia": "Liturgia",
  "/santos": "Santos",
  "/oracoes": "Orações",
  "/pastorais": "Pastorais",
  "/pedidos": "Pedidos",
  "/galeria": "Galeria",
  "/contato": "Contato"
};

const TABS = [
  ["/", "Início", "🏠"],
  ["/comunidades", "Comunidades", "⛪"],
  ["/horarios", "Horários", "🕐"],
  ["/liturgia", "Liturgia", "📜"]
];

const navHref = h => (h.startsWith("/") ? `#${h}` : h);

function buildNav() {
  $("#nav-desk").innerHTML = NAV.map(([h]) =>
    `<a href="${navHref(h)}" data-nav="${h}">${NAV_CURTO[h]}</a>`
  ).join("");

  $("#tabbar").innerHTML = TABS.map(([h, l, i]) =>
    `<a href="${navHref(h)}" data-nav="${h}"><span>${i}</span>${l}</a>`
  ).join("") + `<button id="tab-menu"><span>☰</span>Menu</button>`;

  $("#drawer-links").innerHTML = NAV.map(([h, l, i]) =>
    `<a href="${navHref(h)}" data-nav="${h}">${i} ${l}</a>`
  ).join("") +
    (suportaNotificacao() ? `<button class="lnk" id="btn-notificar">🔔 Ativar notificações</button>` : "") +
    `<a href="#/admin" data-nav="/admin">🔐 Área administrativa</a>`;

  const open = v => $("#drawer")?.classList.toggle("open", v);
  if ($("#menu-btn")) $("#menu-btn").onclick = () => open(true);
  if ($("#tab-menu")) $("#tab-menu").onclick = () => open(true);
  if ($("#drawer-close")) $("#drawer-close").onclick = () => open(false);
  if ($("#drawer-bg")) $("#drawer-bg").onclick = () => open(false);
  $("#drawer-links")?.addEventListener("click", e => {
    if (e.target.id === "btn-notificar") solicitarPermissaoNotificacao(true);
    if (e.target.closest("a")) open(false);
  });
  atualizarBotaoNotificacao();
}

function marcarNav(rota) { $$("[data-nav]").forEach(a => a.classList.toggle("on", a.dataset.nav === rota)); }

// ---------------------------------------------------------------
//  Pop-up automático de instalação do WebApp ("Dom Bosco")
// ---------------------------------------------------------------
let deferredPrompt = null;

function appJaInstalado() {
  return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
}

function abrirPopupInstalacao(modoIOS = false) {
  if (appJaInstalado() || $("#pwa-modal") || sessionStorage.getItem("psjb-pwa-dispensado")) return;

  const modal = document.createElement("div");
  modal.id = "pwa-modal";
  modal.className = "pwa-overlay";
  modal.innerHTML = `
    <div class="pwa-box" role="dialog" aria-modal="true" aria-labelledby="pwa-titulo">
      <button class="pwa-close" id="pwa-fechar" aria-label="Fechar">✕</button>
      <img src="./assets/logo.png" alt="Logo Dom Bosco" class="pwa-logo" decoding="async">
      <h3 id="pwa-titulo">Instalar aplicativo Dom Bosco</h3>
      ${modoIOS
        ? `<p>Adicione o app da <b>Paróquia Dom Bosco</b> à tela inicial do seu iPhone para acesso rápido aos horários, avisos e liturgia:</p>
           <div class="pwa-ios-steps">
             1. Toque no botão <b>Compartilhar</b> (ícone de quadrado com seta para cima) na barra do navegador.<br>
             2. Role e escolha <b>Adicionar à Tela de Início</b>.
           </div>
           <div class="pwa-actions">
             <button class="btn" id="pwa-ok">Entendi</button>
           </div>`
        : `<p>Instale o aplicativo <b>Dom Bosco</b> na tela inicial do seu dispositivo para acompanhar missas, avisos e liturgia com um toque.</p>
           <div class="pwa-actions">
             <button class="btn" id="pwa-instalar">📲 Instalar agora</button>
             <button class="btn ghost" id="pwa-depois">Agora não</button>
           </div>`
      }
    </div>`;

  document.body.appendChild(modal);

  const fechar = () => {
    sessionStorage.setItem("psjb-pwa-dispensado", "1");
    modal.remove();
    solicitarPermissaoNotificacao(false);
  };

  $("#pwa-fechar", modal).onclick = fechar;
  modal.onclick = e => { if (e.target === modal) fechar(); };
  if ($("#pwa-depois", modal)) $("#pwa-depois", modal).onclick = fechar;
  if ($("#pwa-ok", modal)) $("#pwa-ok", modal).onclick = fechar;

  if ($("#pwa-instalar", modal)) {
    $("#pwa-instalar", modal).onclick = async () => {
      if (!deferredPrompt) return fechar();
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      deferredPrompt = null;
      modal.remove();
      await solicitarPermissaoNotificacao(false);
    };
  }
}

window.addEventListener("beforeinstallprompt", e => {
  e.preventDefault();
  deferredPrompt = e;
  setTimeout(() => abrirPopupInstalacao(false), 1200);
});

window.addEventListener("load", () => {
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  if (isIOS && !appJaInstalado()) {
    setTimeout(() => abrirPopupInstalacao(true), 1500);
  } else if (suportaNotificacao() && Notification.permission === "default") {
    setTimeout(() => solicitarPermissaoNotificacao(false), 4000);
  }
});

// ---------------------------------------------------------------
//  Faixa de notícias do Vaticano
// ---------------------------------------------------------------
async function carregarTicker() {
  const move = $("#ticker-move"), F = CONFIG.fontes;
  if (!move || !F) return;
  if ($("#ticker-label")) $("#ticker-label").href = F.vaticanoSite;
  const fallback = [{ title: "Acompanhe as notícias da Santa Sé no Vatican News", link: F.vaticanoSite }, { title: "Mensagens e catequeses do Papa", link: F.vaticanoSite }];
  let items = null;
  try {
    const c = JSON.parse(sessionStorage.getItem("psjb-vat") || "null");
    if (c && Date.now() - c.t < 30 * 60e3) items = c.items;
  } catch { }
  if (!items) {
    const tentativas = [
      async () => { const r = await fetch("https://api.rss2json.com/v1/api.json?rss_url=" + encodeURIComponent(F.vaticanoRSS)); const j = await r.json(); if (j.status !== "ok") throw 0; return j.items.map(i => ({ title: i.title, link: i.link })); },
      async () => { const r = await fetch("https://api.allorigins.win/raw?url=" + encodeURIComponent(F.vaticanoRSS)); const x = new DOMParser().parseFromString(await r.text(), "text/xml"); const it = [...x.querySelectorAll("item")].map(i => ({ title: i.querySelector("title")?.textContent, link: i.querySelector("link")?.textContent })); if (!it.length) throw 0; return it; }
    ];
    for (const t of tentativas) { try { items = await t(); if (items?.length) break; } catch { } }
    if (items?.length) sessionStorage.setItem("psjb-vat", JSON.stringify({ t: Date.now(), items: items.slice(0, 15) }));
  }
  if (!items?.length) items = fallback;
  const html = items.slice(0, 15).map(i => `<a href="${esc(i.link)}" target="_blank" rel="noopener">${esc(i.title)}</a>`).join("");
  move.innerHTML = html + html;
}

// ---------------------------------------------------------------
//  Utilidades de dados
// ---------------------------------------------------------------
const ativo = iso => { if (!iso) return true; const d = quando(iso); return !d || d.getTime() >= Date.now(); };
async function getHorarios() {
  let h = await store.list("horarios").catch(() => []);
  return h.length ? h : HORARIOS_PADRAO;
}
async function getPastorais() {
  let h = await store.list("pastorais").catch(() => []);
  return h.length ? h.sort((a, b) => a.nome.localeCompare(b.nome)) : PASTORAIS_PADRAO;
}
function proximaMissa(horarios) {
  const agora = new Date(); let melhor = null;
  for (const h of horarios.filter(h => h.tipo === "Missa")) {
    const horas = [...String(h.horarios).matchAll(/(\d{1,2})\s*(?:h|:)\s*(\d{2})?/gi)].map(m => [+m[1], +(m[2] || 0)]);
    for (const dia of h.dias || []) for (const [hh, mm] of horas) {
      const d = new Date(agora); d.setHours(hh, mm, 0, 0);
      let diff = (dia - agora.getDay() + 7) % 7; d.setDate(d.getDate() + diff);
      if (d <= agora) d.setDate(d.getDate() + 7);
      if (!melhor || d < melhor.d) melhor = { d, local: h.local.split("—")[0].trim() };
    }
  }
  return melhor;
}
function rotuloDias(dias) {
  if (!dias?.length) return "";
  const s = [...dias].sort((a, b) => a - b);
  if (s.length > 2 && s.every((d, i) => i === 0 || d === s[i - 1] + 1)) return `${DIAS[s[0]]} a ${DIAS[s[s.length - 1]].toLowerCase()}`;
  return s.map(d => DIAS[d]).join(" e ");
}
const abrevRedes = () => {
  const r = [];
  if (SITE.instagram) r.push(["Instagram", SITE.instagram]); if (SITE.facebook) r.push(["Facebook", SITE.facebook]);
  if (SITE.youtube) r.push(["YouTube", SITE.youtube]);
  if (SITE.whatsapp) r.push(["WhatsApp", "https://wa.me/" + SITE.whatsapp.replace(/\D/g, "")]);
  return r;
};

// ---------------------------------------------------------------
//  Blocos reutilizáveis
// ---------------------------------------------------------------
function blocoAvisos(avisos, limite) {
  const l = avisos.filter(a => ativo(a.quando)).sort((a, b) => (b.fixo ? 1 : 0) - (a.fixo ? 1 : 0) || (a.quando || "9999").localeCompare(b.quando || "9999")).slice(0, limite || 99);
  if (!l.length) return `<p class="muted">Nenhum aviso no momento. 🙏</p>`;
  return l.map(a => { const d = a.quando ? quando(a.quando) : null; return `<div class="item">${d ? badge(d) : `<div class="date-badge" aria-hidden="true"><b>📌</b></div>`}<div><h4>${esc(a.titulo)} ${a.fixo ? '<span class="pill dest">destaque</span>' : ""}</h4>${d ? `<div class="muted">${fmtDataHora(d)}${a.local ? " · " + esc(a.local) : ""}</div>` : a.local ? `<div class="muted">${esc(a.local)}</div>` : ""}${a.texto ? `<p>${esc(a.texto)}</p>` : ""}</div></div>`; }).join("");
}
function blocoAgenda(ev, limite) {
  const l = ev.filter(a => ativo(a.quando)).sort((a, b) => a.quando.localeCompare(b.quando)).slice(0, limite || 99);
  if (!l.length) return `<p class="muted">Nenhum evento agendado por enquanto.</p>`;
  return l.map(a => { const d = quando(a.quando); return `<div class="item">${d ? badge(d) : ""}<div><h4>${esc(a.titulo)}</h4><div class="muted">${d ? fmtDataHora(d) : ""}${a.local ? " · " + esc(a.local) : ""}</div>${a.pastoral ? `<span class="pill">${esc(a.pastoral)}</span>` : ""}${a.desc ? `<p>${esc(a.desc)}</p>` : ""}</div></div>`; }).join("");
}
const santoHoje = () => { const d = new Date(); return SANTOS[`${pad(d.getMonth() + 1)}-${pad(d.getDate())}`] || null; };

async function carregarImagemSanto(nomeSanto, imgId, nomeId = null) {
  const imgEl = document.getElementById(imgId);
  const nomeEl = nomeId ? document.getElementById(nomeId) : null;
  if (!imgEl && !nomeEl) return;

  const hoje = new Date();
  const isoHoje = new Date(hoje.getTime() - hoje.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const mmdd = isoHoje.slice(5, 10);
  const cacheKey = `psjb-vatican-santo-v2-${mmdd}`;
  const nomeFallback = nomeSanto || SANTOS[mmdd] || "Santo do Dia";

  const aplicarNoCard = dados => {
    if (!dados) return;
    if (dados.nome) {
      if (nomeEl) {
        nomeEl.textContent = dados.nome;
      } else if (imgEl) {
        const card = imgEl.closest(".santo-wrap");
        const alvo = card ? card.querySelector("p[style*='font-weight:800']") : null;
        if (alvo) alvo.textContent = dados.nome;
      }
    }
    if (imgEl && dados.foto && dados.foto !== "./assets/logo.png") {
      imgEl.src = dados.foto;
      imgEl.alt = dados.nome || nomeFallback;
    }
  };

  if (nomeEl) nomeEl.textContent = nomeFallback;

  let dados = null;
  try {
    const raw = localStorage.getItem(cacheKey);
    if (raw) dados = JSON.parse(raw);
  } catch { }

  if (!dados || !dados.nome || !dados.foto) {
    try {
      const res = await fetch(`./api/santo.php?data=${encodeURIComponent(isoHoje)}`);
      if (res.ok) {
        const json = await res.json();
        if (json && json.nome && !json.erro && !/(vida cristã|santo do dia|província franciscana)/i.test(json.nome)) {
          dados = json;
        }
      }
    } catch { }

    if (!dados?.foto || dados.foto === "./assets/logo.png") {
      const termo = (dados?.nome || nomeFallback).split(/[,;(]/)[0].trim();
      try {
        const wRes = await fetch(`https://pt.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(termo)}`);
        if (wRes.ok) {
          const wJson = await wRes.json();
          const fotoWiki = wJson.originalimage?.source || wJson.thumbnail?.source || "";
          if (fotoWiki) {
            dados = {
              nome: dados?.nome || nomeFallback,
              foto: fotoWiki,
              historia: dados?.historia?.length ? dados.historia : (wJson.extract ? [wJson.extract] : [])
            };
          }
        }
      } catch { }

      if (!dados?.foto || dados.foto === "./assets/logo.png") {
        try {
          const sRes = await fetch(`https://pt.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(termo)}&gsrlimit=1&prop=pageimages&pithumbsize=400&format=json&origin=*`);
          if (sRes.ok) {
            const sData = await sRes.json();
            const pages = sData.query?.pages ? Object.values(sData.query.pages) : [];
            const fotoSearch = pages[0]?.thumbnail?.source || "";
            if (fotoSearch) {
              dados = {
                nome: dados?.nome || nomeFallback,
                foto: fotoSearch,
                historia: dados?.historia || []
              };
            }
          }
        } catch { }
      }
    }

    if (dados?.nome) {
      try { localStorage.setItem(cacheKey, JSON.stringify(dados)); } catch { }
    }
  }

  aplicarNoCard(dados);
}

// ---------------------------------------------------------------
//  Comunidades
// ---------------------------------------------------------------
const COMUNIDADES = [
  {
    id: "matriz",
    nome: "Igreja Matriz Paróquia Dom Bosco",
    apelido: "Matriz",
    endereco: "Rua Forte de Sepetuba, 21 — São Paulo/SP",
    chaveBusca: ["matriz", "dom bosco", "são joão bosco", "sepetuba"],
    destaque: "Sede Paroquial · Secretaria e Atendimento"
  },
  {
    id: "santa-catarina",
    nome: "Comunidade Santa Catarina de Sena",
    apelido: "Santa Catarina",
    endereco: "Rua Fernando Namora, 140 — Jardim Herplin",
    chaveBusca: ["santa catarina", "catarina", "herplin", "namora"],
    destaque: "Comunidade de Bairro · Jardim Herplin"
  },
  {
    id: "fatima",
    nome: "Comunidade Nossa Senhora de Fátima",
    apelido: "N. Sra. de Fátima",
    endereco: "Rua Canário, 1 — Manacá da Serra",
    chaveBusca: ["fátima", "fatima", "manacá", "canário"],
    destaque: "Comunidade de Bairro · Manacá da Serra"
  }
];

function filtrarPorComunidade(texto, com) {
  const t = String(texto || "").toLowerCase();
  if (com.id === "matriz" && (!t || t.includes("paróquia") || t.includes("paroquia"))) return true;
  return com.chaveBusca.some(k => t.includes(k));
}

function blocoEscalaSantaCatarina() {
  return `<div id="escala-santa-catarina" class="com-block" style="margin-top:.65rem"></div>`;
}

function filtrarEscalaLeitores() {
  const container = $("#escala-santa-catarina");
  if (!container) return;

  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);

  $$(".bloco-mes", container).forEach(bloco => {
    let visiveis = 0;
    $$("tbody tr", bloco).forEach(linha => {
      const dt = linha.getAttribute("data-data");
      if (dt) {
        const dataDomingo = new Date(dt + "T00:00:00");
        if (dataDomingo < hoje) {
          linha.remove();
        } else {
          visiveis++;
        }
      }
    });
    if (visiveis === 0) bloco.remove();
  });

  if (!$$(".bloco-mes", container).length) {
    container.innerHTML = "";
  }
}

function renderCardComunidade(com, horarios, agenda, pastorais, compacto = false) {
  const missas = horarios.filter(h => h.tipo === "Missa" && filtrarPorComunidade(h.local, com));
  const eventos = agenda.filter(a => ativo(a.quando) && filtrarPorComunidade(a.local, com)).sort((a, b) => a.quando.localeCompare(b.quando));
  const movs = pastorais.filter(p => filtrarPorComunidade(`${p.nome} ${p.descricao || ""} ${p.horario || ""}`, com));
  const mapaUrl = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(com.endereco);

  return `
  <div class="card com-card">
    <div class="com-head">
      <span class="pill dest">${esc(com.destaque)}</span>
      <h3>⛪ ${esc(com.nome)}</h3>
      <p class="muted">📍 ${esc(com.endereco)} · <a href="${mapaUrl}" target="_blank" rel="noopener" style="text-decoration:underline">Ver mapa ↗</a></p>
    </div>

    <div class="com-block">
      <h4>🕐 Horários de Missa</h4>
      ${missas.length
        ? missas.map(m => `<div class="com-line"><b>${rotuloDias(m.dias)}:</b> <span class="hs">${esc(m.horarios)}</span>${m.obs ? ` <small class="muted">(${esc(m.obs)})</small>` : ""}</div>`).join("")
        : `<p class="muted">Consulte a secretaria paroquial.</p>`}
    </div>

    <div class="com-block">
      <h4>📅 Eventos Pontuais</h4>
      ${eventos.length
        ? eventos.slice(0, compacto ? 2 : 5).map(ev => {
            const d = quando(ev.quando);
            return `<div class="com-line"><b>${d ? fmtDataHora(d) : ""}:</b> ${esc(ev.titulo)}</div>`;
          }).join("")
        : `<p class="muted">Nenhum evento específico agendado no momento.</p>`}
    </div>

    <div class="com-block">
      <h4>👥 Movimentos e Pastorais</h4>
      ${movs.length
        ? `<div class="com-chips">${movs.map(p => `<span class="chip">${esc(p.icone || "✝️")} ${esc(p.nome)}</span>`).join("")}</div>`
        : `<p class="muted">Pastorais paroquiais integradas (<a href="#/pastorais">ver todas</a>).</p>`}
    </div>

    ${!compacto ? `
    <div class="com-block com-escalas-wrap">
      <h4>📖 Escalas</h4>
      <div class="com-escalas" data-escalas-com="${esc(com.nome)}"></div>
    </div>` : ""}

    ${com.id === "santa-catarina" && !compacto ? blocoEscalaSantaCatarina() : ""}
  </div>`;
}

// ---------------------------------------------------------------
//  Páginas
// ---------------------------------------------------------------
const paginas = {};

paginas["/"] = async () => {
  const [resHor, resAvisos, resAgenda, resDiv] = await Promise.allSettled([
    getHorarios(),
    store.list("avisos"),
    store.list("agenda"),
    store.list("divulgacoes")
  ]);

  const hor = settledVal(resHor, HORARIOS_PADRAO);
  const avisos = settledVal(resAvisos, []);
  const agenda = settledVal(resAgenda, []);
  const divulgacoes = settledVal(resDiv, []);

  const nm = proximaMissa(hor);
  const pixChave = (SITE.pixChave || "").trim();
  const banners = divulgacoes
    .filter(d => ativo(d.ate))
    .sort((a, b) => (b.criadoEm || "").localeCompare(a.criadoEm || ""));

  return `
  ${banners.length ? `
  <section class="promo-slider" id="promo-slider" aria-label="Divulgações da Paróquia" style="margin-top:0">
    <div class="promo-track" id="promo-track">
      ${banners.map((b, idx) => {
        const imgTag = `<img src="${esc(b.img)}" alt="${esc(b.titulo || "Divulgação Paroquial")}" loading="${idx === 0 ? "eager" : "lazy"}" decoding="async">`;
        const caption = b.titulo ? `<div class="promo-caption"><span>${esc(b.titulo)}</span></div>` : "";
        return b.link
          ? `<a class="promo-slide" href="${esc(b.link)}" ${/^https?:/.test(b.link) ? 'target="_blank" rel="noopener"' : ""}>${imgTag}${caption}</a>`
          : `<div class="promo-slide" data-zoom="${esc(b.img)}" data-cap="${esc(b.titulo || "")}">${imgTag}${caption}</div>`;
      }).join("")}
    </div>
    ${banners.length > 1 ? `
      <button class="promo-nav prev" id="promo-prev" aria-label="Anterior">❮</button>
      <button class="promo-nav next" id="promo-next" aria-label="Próxima">❯</button>
      <div class="promo-dots" id="promo-dots">
        ${banners.map((_, i) => `<button class="${i === 0 ? "on" : ""}" data-idx="${i}" aria-label="Slide ${i + 1}"></button>`).join("")}
      </div>
    ` : ""}
  </section>` : ""}

  <div class="next-bar">
    ${nm ? `<div class="next-bar-info">⛪ Próxima missa: <b>${fmtDataHora(nm.d)}</b> <span class="countdown-pill" id="missa-countdown"></span> · <small>${esc(nm.local)}</small></div>` : `<div>⛪ <b>${esc(P.nome)}</b> · ${esc(P.diocese)}</div>`}
    <div class="row">
      <a class="btn small" href="#/horarios">Horários</a>
    </div>
  </div>

  <section style="margin-top:1rem">
    <div class="card dark">
      <h3 style="color:var(--ouro)">🕯️ Reze conosco</h3>
      <p>Deixe seu pedido de oração ou ofereça uma intenção de missa. Nossa comunidade reza por você.</p>
      <div class="row" style="margin-top:.7rem">
        <a class="btn small" href="#/pedidos">Pedido de oração</a>
        <a class="btn small ghost" style="border-color:var(--ouro);color:var(--ouro)" href="#/pedidos?t=intencao">Intenção de missa</a>
      </div>
    </div>
  </section>

  <section><h2 class="sec">📌 Mural de avisos <a href="#/avisos">ver tudo →</a></h2><div class="card">${blocoAvisos(avisos, 4)}</div></section>
  <section><h2 class="sec">📅 Próximos eventos <a href="#/avisos?t=agenda">agenda completa →</a></h2><div class="card">${blocoAgenda(agenda, 4)}</div></section>

  <section style="margin-top:1.1rem"><div class="quick">
    <a href="#/comunidades"><span>⛪</span>Comunidades</a><a href="#/avisos"><span>📌</span>Avisos</a><a href="#/liturgia"><span>📜</span>Liturgia</a><a href="#/santos"><span>☀️</span>Santo do Dia</a><a href="#/pedidos"><span>🕯️</span>Pedidos de oração</a>
    <a href="#/pedidos?t=intencao"><span>✝️</span>Intenção de missa</a><a href="#/oracoes"><span>🙏</span>Orações</a><a href="#/pastorais"><span>👥</span>Pastorais</a>
  </div></section>

  ${pixChave ? `
  <section class="card" id="home-pix-sec">
    <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1rem">
      <div style="flex:1;min-width:220px">
        <span class="pill dest">💛 Dízimo e Ofertas</span>
        <h3 style="margin-top:.45rem">Contribua com a Paróquia via PIX</h3>
        <p class="muted" style="margin-top:.2rem">Sua doação mantém as obras sociais e a evangelização da nossa comunidade.</p>
        <div style="margin-top:.65rem;padding:.6rem .85rem;border-radius:10px;background:rgba(201,143,10,.1);border:1px dashed rgba(201,143,10,.45);font-family:monospace;font-size:.95rem;word-break:break-all">
          <b id="home-pix-chave">${esc(pixChave)}</b>
        </div>
        ${SITE.pixNome ? `<p class="muted" style="font-size:.82rem;margin-top:.3rem">Favorecido: <b>${esc(SITE.pixNome)}</b></p>` : ""}
      </div>
      <div>
        <button class="btn" type="button" id="home-pix-copiar">📋 Copiar chave PIX</button>
      </div>
    </div>
  </section>` : ""}

  <section class="card paroco"><img src="./assets/padre-rubens.jpg" alt="${esc(P.paroco)}, pároco" loading="lazy" decoding="async"><div>
    <span class="pill">Nosso pároco</span><h2 class="page-title" style="margin-top:.4rem">${esc(P.paroco)}</h2>
    <p>Pároco da ${esc(P.nome)}. A secretaria paroquial está à disposição para atendimento, agendamentos e informações.</p>
    <p class="muted" style="margin:.6rem 0">${linkTel()} · <a href="mailto:${esc(P.email)}">${esc(P.email)}</a></p>
    <a class="btn dark small" href="#/contato">Fale conosco</a></div></section>

  <section class="card"><h3>✨ Nosso padroeiro: São João Bosco</h3>
    <p>João Melchior Bosco (1815–1888) foi um sacerdote italiano, fundador da Congregação Salesiana. Dedicou a vida à educação e ao cuidado dos jovens, sobretudo os mais pobres, unindo alegria, oração e amorevolezza (amor que se faz perceber). Sua festa é celebrada em <b>31 de janeiro</b>.</p></section>

  ${formNewsletter()}`;
};

paginas["/"].depois = () => {
  const btnHomePix = $("#home-pix-copiar");
  if (btnHomePix) {
    btnHomePix.onclick = async () => {
      const chave = ($("#home-pix-chave")?.textContent || "").trim();
      if (!chave) return;
      try {
        await navigator.clipboard.writeText(chave);
        toast("Chave PIX copiada! Cole no app do seu banco. 🙏");
        const orig = btnHomePix.textContent;
        btnHomePix.textContent = "✅ Chave copiada!";
        setTimeout(() => { btnHomePix.textContent = orig; }, 2500);
      } catch {
        const r = document.createRange();
        r.selectNodeContents($("#home-pix-chave"));
        getSelection().removeAllRanges();
        getSelection().addRange(r);
        toast("Selecione e copie a chave PIX.");
      }
    };
  }

  const el = $("#missa-countdown");
  if (el) {
    getHorarios().then(hor => {
      const nm = proximaMissa(hor);
      if (!nm) return;
      const tick = () => {
        const diff = nm.d - new Date();
        if (diff <= 0) { el.textContent = "Começando agora"; return; }
        const h = Math.floor(diff / 3600000);
        const m = Math.floor((diff % 3600000) / 60000);
        el.textContent = h > 24 ? `em ${Math.floor(h / 24)}d ${h % 24}h` : h > 0 ? `em ${h}h ${m}min` : `em ${m} min`;
      };
      tick();
      clearInterval(window._missaTimer);
      window._missaTimer = setInterval(tick, 30000);
    });
  }

  const track = $("#promo-track");
  if (!track) return;
  const slides = $$(".promo-slide", track);
  slides.forEach(s => {
    if (s.dataset.zoom) {
      s.style.cursor = "zoom-in";
      s.onclick = () => {
        const lb = $("#lightbox");
        if (!lb) return;
        $("img", lb).src = s.dataset.zoom;
        $("p", lb).textContent = s.dataset.cap || "";
        lb.classList.add("open");
      };
    }
  });

  if (slides.length > 1) {
    let idx = 0;
    const dots = $$("#promo-dots button");
    const ir = n => {
      idx = (n + slides.length) % slides.length;
      track.style.transform = `translateX(-${idx * 100}%)`;
      dots.forEach((d, i) => d.classList.toggle("on", i === idx));
    };
    if ($("#promo-prev")) $("#promo-prev").onclick = () => ir(idx - 1);
    if ($("#promo-next")) $("#promo-next").onclick = () => ir(idx + 1);
    dots.forEach(d => d.onclick = () => ir(+d.dataset.idx));
    clearInterval(window._promoTimer);
    window._promoTimer = setInterval(() => ir(idx + 1), 5500);
  }
};

function formNewsletter() {
  return `<section class="card" id="newsletter"><h3>✉️ Receba as novidades da paróquia</h3>
  <p class="muted">Cadastre seu e-mail para receber avisos, eventos e mensagens.</p>
  <form data-form="newsletter" style="margin-top:.8rem"><div class="row" style="align-items:flex-start">
    <div style="flex:1;min-width:220px"><label class="sr" for="nl-email">E-mail</label><input id="nl-email" type="email" name="email" required placeholder="seu@email.com" autocomplete="email"></div>
    <button class="btn" type="submit">Quero receber</button></div>
    <p class="help">Usamos seu e-mail apenas para comunicações da paróquia. Você pode pedir a remoção a qualquer momento.</p></form></section>`;
}

paginas["/comunidades"] = async () => {
  const [resHor, resAgenda, resPast] = await Promise.allSettled([
    getHorarios(),
    store.list("agenda"),
    getPastorais()
  ]);

  const hor = settledVal(resHor, HORARIOS_PADRAO);
  const agenda = settledVal(resAgenda, []);
  const pastorais = settledVal(resPast, PASTORAIS_PADRAO);

  return `
  <h1 class="page-title">Nossas Comunidades</h1>
  <p class="page-sub">Conheça a Matriz e as capelas da ${esc(P.nome)}: horários de celebração, eventos locais e pastorais.</p>

  <div class="tabs" id="com-tabs">
    <button class="on" data-com-filter="all">Todas (3)</button>
    ${COMUNIDADES.map(c => `<button data-com-filter="${c.id}">${esc(c.apelido)}</button>`).join("")}
  </div>

  <div class="grid g3" id="com-grid">
    ${COMUNIDADES.map(c => `<div data-com-item="${c.id}">${renderCardComunidade(c, hor, agenda, pastorais, false)}</div>`).join("")}
  </div>

  <div class="card" style="margin-top:1.2rem">
    <h3>🤝 Pastoral de Conjunto</h3>
    <p>Além das atividades próprias de cada comunidade, todas as pastorais e movimentos da paróquia caminham em unidade. Confira a lista completa na <a href="#/pastorais"><b>página de Pastorais e Movimentos</b></a>.</p>
  </div>`;
};

paginas["/comunidades"].depois = () => {
  filtrarEscalaLeitores();

  $$(".com-escalas[data-escalas-com]").forEach(container => {
    renderEscalasComunidade(container, container.dataset.escalasCom, esc);
  });

  const tabs = $("#com-tabs");
  if (!tabs) return;
  tabs.onclick = e => {
    const btn = e.target.closest("[data-com-filter]");
    if (!btn) return;
    $$("button", tabs).forEach(b => b.classList.toggle("on", b === btn));
    const alvo = btn.dataset.comFilter;
    $$("[data-com-item]").forEach(el => {
      el.hidden = alvo !== "all" && el.dataset.comItem !== alvo;
    });
  };
};

paginas["/horarios"] = async () => {
  const hor = await getHorarios();
  const tipos = [["Missa", "⛪ Missas"], ["Confissão", "🕊️ Confissões"], ["Adoração ao Santíssimo", "✨ Adoração ao Santíssimo"], ["Secretaria", "🗂️ Secretaria paroquial"]];
  const extra = [...new Set(hor.map(h => h.tipo))].filter(t => !tipos.some(x => x[0] === t)).map(t => [t, t]);
  return `<h1 class="page-title">Horários</h1><p class="page-sub">Celebrações e atendimento da ${esc(P.nome)} e comunidades.</p>
  <div class="grid g2">${[...tipos, ...extra].map(([t, titulo]) => {
    const l = hor.filter(h => h.tipo === t); if (!l.length) return "";
    const locais = [...new Set(l.map(x => x.local))];
    return `<div class="card hor-group"><h3>${titulo}</h3>${locais.map(loc => `<p style="font-weight:800;margin-top:.5rem">${esc(loc)}</p>${l.filter(x => x.local === loc).map(x => `<div class="hor-row"><span class="dias">${rotuloDias(x.dias) || "&nbsp;"}</span><span class="hs">${esc(x.horarios)}</span>${x.obs ? `<span class="muted">${esc(x.obs)}</span>` : ""}</div>`).join("")}`).join("")}</div>`;
  }).join("")}</div>
  <div class="card" style="margin-top:1rem"><h3>📍 Endereços</h3>
    <p><b>Matriz:</b> ${esc(P.endereco)}</p><p><b>Comunidade Santa Catarina de Sena:</b> Rua Fernando Namora, 140 — Jardim Herplin</p><p><b>Comunidade Nossa Senhora de Fátima:</b> Rua Canário, 1 — Manacá da Serra</p>
    <p class="muted" style="margin-top:.5rem">Horários podem mudar em datas especiais. Confira o mural de avisos ou ligue ${linkTel()}.</p></div>`;
};

paginas["/avisos"] = async (q) => {
  const [resAvisos, resAgenda] = await Promise.allSettled([
    store.list("avisos"),
    store.list("agenda")
  ]);
  const avisos = settledVal(resAvisos, []);
  const agenda = settledVal(resAgenda, []);
  const t = q.get("t") === "agenda" ? "agenda" : "avisos";
  return `<h1 class="page-title">Mural e Agenda</h1><p class="page-sub">Avisos e eventos somem automaticamente depois da data e hora marcadas.</p>
  <div class="tabs"><button class="${t === "avisos" ? "on" : ""}" data-tab="avisos">📌 Avisos</button><button class="${t === "agenda" ? "on" : ""}" data-tab="agenda">📅 Agenda</button></div>
  <div class="card" data-pane="avisos" ${t !== "avisos" ? "hidden" : ""}>${blocoAvisos(avisos)}</div>
  <div class="card" data-pane="agenda" ${t !== "agenda" ? "hidden" : ""}>${blocoAgenda(agenda)}</div>`;
};

paginas["/pastorais"] = async () => {
  const l = await getPastorais();
  return `<h1 class="page-title">Pastorais e Movimentos</h1><p class="page-sub">Há um lugar para você servir. Procure a secretaria ou fale com o grupo.</p>
  <div class="grid g3">${l.map(p => `<div class="card"><div style="font-size:2rem">${esc(p.icone || "⛪")}</div><h3>${esc(p.nome)}</h3><p>${esc(p.descricao || "")}</p>${p.horario ? `<p class="muted">🕐 ${esc(p.horario)}</p>` : ""}${p.contato ? `<p class="muted">📞 ${esc(p.contato)}</p>` : ""}</div>`).join("")}</div>`;
};

// ----- Orações -----
paginas["/oracoes"] = async () => {
  const serie = MISTERIO_DO_DIA[new Date().getDay()];
  const extras = (await store.list("oracoes").catch(() => []))
    .sort((a, b) => (a.ordem ?? 99) - (b.ordem ?? 99) || (b.criadoEm || "").localeCompare(a.criadoEm || ""));
  const listaOracoes = [...extras, ...ORACOES];

  return `<h1 class="page-title">Orações do Católico</h1><p class="page-sub">Toque numa oração para abrir.</p>
  ${listaOracoes.map(o => `<details class="acc"><summary>${esc(o.titulo)}</summary><div class="corpo">${esc(o.texto)}</div></details>`).join("")}
  <details class="acc" open><summary>📿 Santo Terço — mistérios de hoje (${serie})</summary><div class="corpo"><b>Como rezar:</b> Sinal da Cruz, Creio, 1 Pai-Nosso, 3 Ave-Marias, Glória. Em cada mistério: anuncie o mistério, reze 1 Pai-Nosso, 10 Ave-Marias e 1 Glória. Ao final, Salve Rainha.\n\n${MISTERIOS[serie].map((m, i) => `${i + 1}º mistério: ${m}`).join("\n")}\n\nSéries: Gozosos (segunda e sábado), Luminosos (quinta), Dolorosos (terça e sexta), Gloriosos (quarta e domingo).</div></details>`;
};

// ----- Bíblia -----
paginas["/biblia"] = async () => {
  const links = CONFIG.fontes.bibliaLinks;
  return `<h1 class="page-title">Bíblia Católica</h1><p class="page-sub">A Bíblia católica tem 73 livros: 46 do Antigo e 27 do Novo Testamento.</p>
  <div class="grid g3">${links.map(l => `<a class="card" style="text-decoration:none" href="${esc(l.url)}" target="_blank" rel="noopener"><h3>${esc(l.nome)} ↗</h3><p class="muted">${esc(l.obs)}</p></a>`).join("")}</div>
  <div class="card" style="margin-top:1rem"><h3>Evangelho de hoje</h3><p>As leituras bíblicas do dia estão na página de <a href="#/liturgia"><b>Liturgia Diária</b></a>.</p></div>
  <div class="grid g2" style="margin-top:1rem"><div class="card"><h3>Antigo Testamento (46)</h3><div>${LIVROS_AT.map(l => `<span class="chip">${esc(l)}</span>`).join("")}</div></div>
  <div class="card"><h3>Novo Testamento (27)</h3><div>${LIVROS_NT.map(l => `<span class="chip">${esc(l)}</span>`).join("")}</div></div></div>`;
};

// ----- Pedidos e intenções -----
paginas["/pedidos"] = async (q) => {
  const t = q.get("t") === "intencao" ? "intencao" : "oracao";
  const hojeISO = new Date().toISOString().slice(0, 10);
  const hor = await getHorarios();
  const missas = hor.filter(h => h.tipo === "Missa");

  const opcoesMissas = [];
  missas.forEach(m => {
    const comObj = COMUNIDADES.find(c => filtrarPorComunidade(m.local, c));
    const comId = comObj ? comObj.id : "matriz";
    const diaStr = rotuloDias(m.dias);
    const rotulo = `${diaStr ? diaStr + " — " : ""}${m.horarios}${m.obs ? ` (${m.obs})` : ""}`;
    opcoesMissas.push({ comId, valor: rotulo });
  });

  window._missasIntencao = opcoesMissas;

  return `<h1 class="page-title">Pedidos e Intenções</h1><p class="page-sub">“Pedi e vos será dado.” (Mt 7,7)</p>
  <div class="tabs"><button class="${t === "oracao" ? "on" : ""}" data-tab="oracao">🙏 Pedido de oração</button><button class="${t === "intencao" ? "on" : ""}" data-tab="intencao">✝️ Intenção de missa</button></div>
  <div class="card" data-pane="oracao" ${t !== "oracao" ? "hidden" : ""}>
    <form data-form="oracao"><div class="field"><label for="po-nome">Seu nome (opcional)</label><input id="po-nome" type="text" name="nome" maxlength="80" autocomplete="name"></div>
    <div class="field"><label for="po-pedido">Seu pedido de oração *</label><textarea id="po-pedido" name="pedido" required maxlength="1500" placeholder="Escreva aqui o seu pedido…"></textarea></div>
    <label class="check"><input type="checkbox" name="anonimo" checked> Não divulgar meu nome</label>
    <p class="help">Seu pedido será lido apenas pela equipe da paróquia e levado em oração.</p>
    <button class="btn" type="submit" style="margin-top:.8rem">Enviar pedido</button></form></div>
  <div class="card" data-pane="intencao" ${t !== "intencao" ? "hidden" : ""}>
    <form data-form="intencao">
      <div class="field"><label for="in-nome">Seu nome *</label><input id="in-nome" type="text" name="nome" required maxlength="80" autocomplete="name"></div>
      <div class="field"><label for="in-tel">Telefone / WhatsApp *</label><input id="in-tel" type="tel" name="telefone" required maxlength="20" autocomplete="tel" placeholder="(11) 90000-0000"></div>
      <div class="field"><label for="in-comunidade">Comunidade onde será rezada *</label>
        <select id="in-comunidade" name="comunidade" required>
          ${COMUNIDADES.map(c => `<option value="${esc(c.nome)}" data-com-id="${c.id}">${esc(c.nome)}</option>`).join("")}
        </select>
      </div>
      <div class="field"><label for="in-missa">Missa / Horário desejado *</label>
        <select id="in-missa" name="missa" required></select>
      </div>
      <div class="field"><label for="in-data">Data da missa *</label><input id="in-data" type="date" name="data" required min="${hojeISO}"></div>
      <div class="field"><label for="in-tipo">Tipo de intenção *</label><select id="in-tipo" name="tipo" required><option>Ação de graças</option><option>Pela saúde</option><option>Por falecido(a) — missa de sufrágio</option><option>Aniversário / intenção familiar</option><option>Outra intenção</option></select></div>
      <div class="field"><label for="in-texto">Intenção *</label><textarea id="in-texto" name="texto" required maxlength="800" placeholder="Ex.: Pela alma de Maria da Silva"></textarea></div>
      <button class="btn" type="submit">Enviar intenção</button>
    </form></div>
  <div id="form-msg"></div>`;
};

paginas["/pedidos"].depois = () => {
  const selCom = $("#in-comunidade");
  const selMissa = $("#in-missa");
  if (!selCom || !selMissa) return;

  const atualizarMissas = () => {
    const opt = selCom.options[selCom.selectedIndex];
    const comId = opt ? opt.dataset.comId : "matriz";
    const lista = (window._missasIntencao || []).filter(m => m.comId === comId);
    if (lista.length) {
      selMissa.innerHTML = lista.map(m => `<option value="${esc(m.valor)}">${esc(m.valor)}</option>`).join("");
    } else {
      selMissa.innerHTML = `<option value="Missa da Comunidade (a confirmar)">Missa da Comunidade (a confirmar)</option>`;
    }
  };

  selCom.onchange = atualizarMissas;
  atualizarMissas();
};

// ----- Doações PIX -----
function crc16(s) { let c = 0xFFFF; for (let i = 0; i < s.length; i++) { c ^= s.charCodeAt(i) << 8; for (let j = 0; j < 8; j++) c = (c & 0x8000) ? ((c << 1) ^ 0x1021) & 0xFFFF : (c << 1) & 0xFFFF; } return c.toString(16).toUpperCase().padStart(4, "0"); }
const semAcento = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9 .,\-]/g, "").trim();
export function pixPayload(chave, nome, cidade, valor) {
  const f = (id, v) => id + String(v.length).padStart(2, "0") + v;
  const conta = f("00", "br.gov.bcb.pix") + f("01", chave);
  let p = f("00", "01") + f("26", conta) + f("52", "0000") + f("53", "986");
  if (valor && valor > 0) p += f("54", valor.toFixed(2));
  p += f("58", "BR") + f("59", semAcento(nome).slice(0, 25).toUpperCase() || "PAROQUIA") + f("60", semAcento(cidade).slice(0, 15).toUpperCase() || "SAO PAULO") + f("62", f("05", "***"));
  p += "6304"; return p + crc16(p);
}
paginas["/doar"] = async () => {
  const chave = (SITE.pixChave || "").trim();
  const valores = String(SITE.pixValores || "").split(",").map(v => parseFloat(v.replace(",", "."))).filter(v => v > 0);
  return `<h1 class="page-title">💛 Contribua com a paróquia</h1><p class="page-sub">Sua doação mantém as obras sociais, a evangelização e a estrutura da nossa comunidade. Deus ama quem dá com alegria.</p>
  ${chave ? `<div class="card pix-box"><h3>Doe via PIX</h3>
    <div class="valores" id="pix-valores"><button class="on" data-v="0">Qualquer valor</button>${valores.map(v => `<button data-v="${v}">R$ ${v.toLocaleString("pt-BR")}</button>`).join("")}</div>
    <div id="qr"></div><p class="muted">Aponte a câmera do app do seu banco ou copie o código abaixo.</p>
    <div class="pix-code" id="pix-code"></div><button class="btn" id="pix-copiar">📋 Copiar código PIX</button>
    <p class="help" style="margin-top:.7rem">Chave PIX: <b>${esc(chave)}</b><br>Recebedor: ${esc(SITE.pixNome)}</p></div>`
      : `<div class="alert info">A chave PIX da paróquia ainda será divulgada. Enquanto isso, procure a secretaria: ${linkTel()}.</div>`}
  <div class="card" style="margin-top:1rem"><h3>Outras formas de contribuir</h3><p>Dízimo e ofertas também podem ser entregues na secretaria ou nas celebrações. Pergunte pelo <b>envelope do dízimo</b>.</p></div>`;
};
paginas["/doar"].depois = async () => {
  const chave = (SITE.pixChave || "").trim(); if (!chave) return;
  let valor = 0;
  const render = () => {
    const code = pixPayload(chave, SITE.pixNome || P.nome, SITE.pixCidade || "SAO PAULO", valor);
    $("#pix-code").textContent = code;
    const qr = $("#qr"); qr.innerHTML = "";
    if (window.QRCode) new QRCode(qr, { text: code, width: 220, height: 220, correctLevel: QRCode.CorrectLevel.M });
  };
  if (!window.QRCode) await new Promise(res => { const s = document.createElement("script"); s.src = "https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"; s.onload = res; s.onerror = res; document.head.appendChild(s); });
  render();
  $("#pix-valores").onclick = e => { const b = e.target.closest("button"); if (!b) return; $$("#pix-valores button").forEach(x => x.classList.remove("on")); b.classList.add("on"); valor = parseFloat(b.dataset.v); render(); };
  $("#pix-copiar").onclick = async () => { try { await navigator.clipboard.writeText($("#pix-code").textContent); toast("Código PIX copiado! Cole no app do seu banco."); } catch { const r = document.createRange(); r.selectNodeContents($("#pix-code")); getSelection().removeAllRanges(); getSelection().addRange(r); toast("Selecione e copie o código."); } };
};

// ----- Galeria -----
paginas["/galeria"] = async () => {
  const fotos = (await store.list("galeria").catch(() => [])).sort((a, b) => (b.criadoEm || "").localeCompare(a.criadoEm || ""));
  return `<h1 class="page-title">Galeria de Fotos</h1><p class="page-sub">Momentos da nossa comunidade.</p>
  ${fotos.length ? `<div class="galeria">${fotos.map(f => `<figure data-full="${esc(f.img)}" data-cap="${esc(f.legenda || "")}"><img src="${esc(f.img)}" alt="${esc(f.legenda || "Foto da paróquia")}" loading="lazy" decoding="async">${f.legenda ? `<figcaption>${esc(f.legenda)}</figcaption>` : ""}</figure>`).join("")}</div>` : `<div class="card"><p>As fotos aparecerão aqui em breve. 📷</p></div>`}`;
};

// ----- Contato -----
paginas["/contato"] = async () => {
  const redes = abrevRedes(); const mapa = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(`${P.endereco}, ${P.cidade}`);
  return `<h1 class="page-title">Contato</h1><p class="page-sub">Estamos de portas abertas para receber você.</p>
  <div class="grid g2"><div class="card"><h3>📍 Endereço</h3><p>${esc(P.nome)}<br>${esc(P.endereco)} — ${esc(P.cidade)}</p><a class="btn small" style="margin-top:.6rem" href="${mapa}" target="_blank" rel="noopener">Abrir no mapa ↗</a>
  <p style="margin-top:.8rem">📞 ${linkTel()}<br>✉️ <a href="mailto:${esc(P.email)}">${esc(P.email)}</a></p>
  ${SITE.whatsapp ? `<a class="btn small dark" style="margin-top:.5rem" href="https://wa.me/${SITE.whatsapp.replace(/\D/g, "")}" target="_blank" rel="noopener">💬 WhatsApp</a>` : ""}</div>
  <div class="card"><h3>🗂️ Secretaria</h3><p>Terça a sexta: 14h30 às 19h<br>Sábado: 8h às 12h e 14h às 18h</p><h3 style="margin-top:1rem">🌐 Redes sociais</h3><div class="social">${redes.map(([n, u]) => `<a style="background:#12151C;color:var(--ouro)" href="${esc(u)}" target="_blank" rel="noopener">${n}</a>`).join("")}</div></div></div>
  <div class="card" style="margin-top:1rem"><h3>Fale com a paróquia</h3><form data-form="contato"><div class="field"><label for="ct-nome">Nome</label><input id="ct-nome" name="nome" type="text" required maxlength="80"></div><div class="field"><label for="ct-msg">Mensagem</label><textarea id="ct-msg" name="msg" required maxlength="1000"></textarea></div><button class="btn" type="submit">Enviar por e-mail</button><p class="help">Abrirá o seu aplicativo de e-mail com a mensagem pronta.</p></form></div>
  ${formNewsletter()}`;
};

// ---------------------------------------------------------------
//  Rodapé
// ---------------------------------------------------------------
function rodape() {
  const foot = $("#footer");
  if (!foot) return;
  const redes = abrevRedes();
  foot.innerHTML = `<div class="foot-in">
    <div><h4>${esc(P.nome)}</h4><p>${esc(P.diocese)}<br>${esc(P.endereco)} — ${esc(P.cidade)}<br>📞 ${linkTel()}<br>✉️ <a href="mailto:${esc(P.email)}">${esc(P.email)}</a></p></div>
    <div><h4>Navegue</h4><p>${NAV.slice(1, 7).map(([h, l]) => `<a href="${navHref(h)}">${l}</a>`).join("<br>")}</p></div>
    <div><h4>Siga-nos</h4><div class="social">${redes.map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${n}</a>`).join("")}</div><p style="margin-top:.8rem"><a href="#/admin">🔐 Área administrativa</a></p></div>
    <div class="copy">© ${new Date().getFullYear()} ${esc(P.nome)} · Diocese de Santo Amaro. Site informativo. As leituras e notícias pertencem às suas respectivas fontes.</div></div>`;
}

// ---------------------------------------------------------------
//  Formulários públicos
// ---------------------------------------------------------------
document.addEventListener("submit", async e => {
  const f = e.target.closest("form[data-form]"); if (!f) return;
  e.preventDefault();
  const tipo = f.dataset.form; const d = Object.fromEntries(new FormData(f));
  const btn = f.querySelector("button[type=submit]"); if (btn) btn.disabled = true;
  try {
    if (tipo === "newsletter") { await store.add("newsletter", { email: d.email.trim().toLowerCase() }); f.reset(); toast("Cadastro feito! Obrigado. 🙏"); }
    else if (tipo === "oracao") { await store.add("pedidos", { nome: d.nome || "", pedido: d.pedido, anonimo: !!d.anonimo }); f.reset(); msg("ok", "Pedido recebido! Nossa comunidade vai rezar por você. 🙏"); }
    else if (tipo === "intencao") {
      await store.add("intencoes", {
        nome: d.nome,
        telefone: d.telefone,
        comunidade: d.comunidade || "Igreja Matriz Paróquia Dom Bosco",
        missa: d.missa || "",
        tipo: d.tipo,
        texto: d.texto,
        data: d.data || "",
        status: "novo"
      });
      f.reset();
      if ($("#in-comunidade")) $("#in-comunidade").dispatchEvent(new Event("change"));
      const m = $("#form-msg");
      if (m) m.innerHTML = "";
      toast("Intenção enviada! 🙏");
    }
    else if (tipo === "contato") { location.href = `mailto:${P.email}?subject=${encodeURIComponent("Contato pelo site — " + d.nome)}&body=${encodeURIComponent(d.msg)}`; }
  } catch (err) { console.error(err); msg("err", "Não foi possível enviar agora. Tente de novo ou ligue " + P.telefone + "."); toast("Erro ao enviar."); }
  if (btn) btn.disabled = false;
});
function msg(tipo, html) { const m = $("#form-msg"); if (m) { m.innerHTML = `<div class="alert ${tipo}">${html}</div>`; m.scrollIntoView({ behavior: "smooth", block: "center" }); } else toast(html.replace(/<[^>]+>/g, "")); }

// Abas, lightbox
document.addEventListener("click", e => {
  const b = e.target.closest("[data-tab]");
  if (b) { const alvo = b.dataset.tab; const cont = b.closest("main"); $$("[data-tab]", cont).forEach(x => x.classList.toggle("on", x === b)); $$("[data-pane]", cont).forEach(p => p.hidden = p.dataset.pane !== alvo); const m = $("#form-msg"); if (m) m.innerHTML = ""; }
  const fig = e.target.closest(".galeria figure");
  if (fig) { const lb = $("#lightbox"); if (lb) { $("img", lb).src = fig.dataset.full; $("p", lb).textContent = fig.dataset.cap; lb.classList.add("open"); } }
  else if (e.target.closest("#lightbox")) $("#lightbox")?.classList.remove("open");
});
document.addEventListener("keydown", e => { if (e.key === "Escape") { $("#lightbox")?.classList.remove("open"); $("#drawer")?.classList.remove("open"); if ($("#pwa-modal")) $("#pwa-modal").remove(); } });

// ---------------------------------------------------------------
//  Roteador (com Dynamic Import sob demanda)
// ---------------------------------------------------------------
async function rotear() {
  const hash = location.hash.replace(/^#/, "") || "/";
  const [rota, qs] = hash.split("?"); const q = new URLSearchParams(qs || "");
  marcarNav(rota); const app = $("#app");
  if (!app) return;
  try {
    if (rota === "/admin") {
      app.innerHTML = `<div class="loading"><span class="spin"></span></div>`;
      const m = await import("./admin.js");
      await m.renderAdmin(app, {
        esc,
        toast,
        DIAS,
        HORARIOS_PADRAO,
        PASTORAIS_PADRAO,
        COMUNIDADES,
        reload: async () => {
          SITE = await store.getSite(true);
          aplicarAvisoTopo();
          rodape();
          await verificarAtualizacoesSite(false);
        }
      });
    } else if (rota === "/liturgia") {
      app.innerHTML = `<div class="loading"><span class="spin"></span></div>`;
      const m = await import("./liturgia.js");
      await m.renderLiturgia(app, { esc, toast, santoHoje, carregarImagemSanto, CONFIG });
    } else if (rota === "/santos") {
      app.innerHTML = `<div class="loading"><span class="spin"></span></div>`;
      const m = await import("./santos.js");
      await m.renderSantos(app, { esc, SANTOS });
    } else {
      const pg = paginas[rota] || paginas["/"];
      app.innerHTML = `<div class="loading"><span class="spin"></span></div>`;
      app.innerHTML = await pg(q);
      $$(".promo-slider, .next-bar, section, .card, .acc", app).forEach((el, idx) => {
        el.classList.add("reveal-up");
        el.style.animationDelay = `${Math.min(idx * 45, 360)}ms`;
      });
      if (pg.depois) pg.depois();
    }
  } catch (err) {
    console.error(err);
    app.innerHTML = `<div class="card"><h3>Ops!</h3><p>Algo deu errado ao carregar esta página. Tente novamente.</p><a class="btn" href="#/">Voltar ao início</a></div>`;
  }
  window.scrollTo({ top: 0 }); app.focus({ preventScroll: true });
}
function aplicarAvisoTopo() {
  const el = $("#aviso-topo");
  if (el) el.innerHTML = SITE.mensagemTopo ? `<div class="aviso-topo">${esc(SITE.mensagemTopo)}</div>` : "";
}

async function iniciar() {
  injetarTemaMisticoGlobal();
  buildNav();
  SITE = await store.getSite().catch(() => ({ ...CONFIG.padrao }));
  aplicarAvisoTopo();
  rodape();
  window.addEventListener("hashchange", rotear);
  await rotear();

  carregarTicker();
  verificarAtualizacoesSite(true);

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("./sw.js").catch(() => { });
  }

  setInterval(() => verificarAtualizacoesSite(false), 2 * 60e3);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) verificarAtualizacoesSite(false);
  });

  setInterval(() => {
    const ae = document.activeElement; const digitando = ae && /INPUT|TEXTAREA|SELECT/.test(ae.tagName);
    if (["", "#/", "#/avisos"].includes(location.hash.split("?")[0]) && !document.hidden && !digitando) rotear();
  }, 5 * 60e3);
}
iniciar();