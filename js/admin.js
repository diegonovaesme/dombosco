import * as store from "./store.js";
import { CONFIG } from "./config.js";
import { initializeApp, getApps, deleteApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

const fbApp = getApps().length ? getApps()[0] : initializeApp(CONFIG.firebase);
const auth = getAuth(fbApp);

const ADMIN_EMAILS = [
  "diegolimanovaess@gmail.com",
  "diegolimanovaes@gmail.com"
];

const DOMINIO_INTERNO = "paroquiadombosco.app";
const SESSION_KEY = "psjb-admin-user";

const DIAS_SEMANA = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

const COMUNIDADES_BASE = [
  { id: "matriz", nome: "Igreja Matriz Paróquia Dom Bosco" },
  { id: "santa-catarina", nome: "Comunidade Santa Catarina de Sena" },
  { id: "fatima", nome: "Comunidade Nossa Senhora de Fátima" }
];

const LOCAIS_PRE = [
  "Igreja Matriz — Rua Forte de Sepetuba, 21 — São Paulo/SP",
  "Comunidade Santa Catarina de Sena — Rua Fernando Namora, 140 — Jardim Herplin",
  "Comunidade Nossa Senhora de Fátima — Rua Canário, 1 — Manacá da Serra",
  "Brechó Paroquial — Rua Forte de Sepetuba, 21 — São Paulo/SP"
];

const MODULOS_ADMIN = [
  { id: "divulgacoes", label: "Divulgações (Banners)", icon: "🖼️" },
  { id: "avisos", label: "Mural de Avisos", icon: "📌" },
  { id: "agenda", label: "Agenda Paroquial", icon: "📅" },
  { id: "intencoes", label: "Intenções de Missa", icon: "✝️" },
  { id: "pedidos", label: "Pedidos de Oração", icon: "🕯️" },
  { id: "oracoes", label: "Orações", icon: "🙏" },
  { id: "escalas", label: "Escalas de Leitura", icon: "📖" },
  { id: "horarios", label: "Horários e Missas", icon: "🕐" },
  { id: "pastorais", label: "Pastorais e Movimentos", icon: "👥" },
  { id: "galeria", label: "Galeria de Fotos", icon: "📷" },
  { id: "newsletter", label: "Inscritos (E-mail)", icon: "✉️" },
  { id: "config", label: "Configurações e PIX", icon: "⚙️" },
  { id: "usuarios", label: "Usuários e Permissões", icon: "🔐" }
];

const PERFIS_PRESET = {
  admin: { nome: "Administrador Geral", perms: MODULOS_ADMIN.map(m => m.id) },
  secretaria: {
    nome: "Secretaria Paroquial",
    perms: ["intencoes", "pedidos", "oracoes", "escalas", "avisos", "agenda", "horarios", "pastorais"]
  },
  pascom: {
    nome: "PASCOM / Comunicação",
    perms: ["divulgacoes", "avisos", "agenda", "oracoes", "galeria", "newsletter", "config"]
  },
  custom: { nome: "Personalizado", perms: ["avisos", "agenda"] }
};

function normalizarEmailFirebase(loginInput) {
  const limpo = String(loginInput || "").trim().toLowerCase().replace(/\s+/g, "");
  if (!limpo) return "";
  return limpo.includes("@") ? limpo : `${limpo}@${DOMINIO_INTERNO}`;
}

function setSessao(user) {
  if (user) sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
  else sessionStorage.removeItem(SESSION_KEY);
}

function esperarAuthInicial() {
  if (auth.currentUser) return Promise.resolve(auth.currentUser);
  return new Promise(resolve => {
    let resolvido = false;
    const timer = setTimeout(() => {
      if (!resolvido) {
        resolvido = true;
        resolve(auth.currentUser || null);
      }
    }, 1200);
    const unsub = onAuthStateChanged(auth, user => {
      if (!resolvido) {
        resolvido = true;
        clearTimeout(timer);
        unsub();
        resolve(user);
      }
    });
  });
}

function fmtDataBR(isoDate) {
  if (!isoDate) return "Data não informada";
  const m = String(isoDate).match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : isoDate;
}

function fmtDataHoraBR(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d)) return iso;
  const p = n => String(n).padStart(2, "0");
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} às ${p(d.getHours())}h${p(d.getMinutes())}`.replace("h00", "h");
}

function lerArquivoBase64(inputEl) {
  return new Promise(resolve => {
    const file = inputEl?.files?.[0];
    if (!file) return resolve({ data: null, nome: null });
    const reader = new FileReader();
    reader.onload = () => resolve({ data: reader.result, nome: file.name });
    reader.onerror = () => resolve({ data: null, nome: null });
    reader.readAsDataURL(file);
  });
}

function formatarErroFirebase(err) {
  const code = err?.code || "";
  if (code === "auth/email-already-in-use") return "Este e-mail/usuário já está cadastrado no Firebase Authentication.";
  if (code === "auth/weak-password") return "A senha deve ter no mínimo 6 caracteres.";
  if (code === "auth/invalid-email") return "Formato de e-mail ou usuário inválido.";
  if (code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/user-not-found") {
    return "E-mail/usuário ou senha incorretos.";
  }
  if (code.includes("permission-denied") || String(err?.message || "").includes("permissions")) {
    return "Permissão negada no Firebase. Saia e entre novamente.";
  }
  return err?.message || "Falha de comunicação com o Firebase.";
}

async function criarContaFirebaseAuth(emailAuth, senha, nomeExibicao) {
  const secApp = initializeApp(CONFIG.firebase, "sec-user-creator-" + Date.now());
  const secAuth = getAuth(secApp);
  try {
    const cred = await createUserWithEmailAndPassword(secAuth, emailAuth, senha);
    if (nomeExibicao && cred.user) {
      await updateProfile(cred.user, { displayName: nomeExibicao }).catch(() => {});
    }
    const uid = cred.user.uid;
    await signOut(secAuth).catch(() => {});
    return uid;
  } finally {
    await deleteApp(secApp).catch(() => {});
  }
}

async function listarUsuarios(force = false) {
  try {
    const col = await store.list("usuarios", force);
    return Array.isArray(col) ? col : [];
  } catch {
    return [];
  }
}

async function salvarRegistroFirestore(colecao, id, dados, listaAtual = []) {
  if (typeof store.update === "function") {
    await store.update(colecao, id, dados);
    return;
  }
  if (typeof store.set === "function") {
    const antigo = listaAtual.find(x => x.id === id) || {};
    await store.set(colecao, id, { ...antigo, ...dados });
    return;
  }
  const antigo = listaAtual.find(x => x.id === id) || {};
  const { id: _ignorado, ...resto } = { ...antigo, ...dados };
  await store.add(colecao, resto);
  if (id) await store.remove(colecao, id);
}

async function imprimirTimbrado(titulo, htmlCorpo, esc) {
  const site = await store.getSite(false).catch(() => ({}));
  const nome = site?.nome || "Paróquia São João Bosco";
  const diocese = site?.diocese || "Diocese de Santo Amaro";
  const endereco = site?.endereco || "Rua Forte de Sepetuba, 21 — São Paulo/SP";
  const telefone = site?.telefone || "";
  const email = site?.email || "";
  const logoUrl = `${location.origin}/assets/logo.png`;

  const w = window.open("", "_blank");
  w.document.write(`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>${esc(titulo)}</title>
  <style>
    body { font-family: Georgia, serif; color: #1f1b14; margin: 28px 36px; }
    .hdr { display:flex; align-items:center; gap:16px; border-bottom:3px solid #C98F0A; padding-bottom:14px; margin-bottom:22px; }
    .hdr img { width:68px; height:68px; object-fit:contain; }
    .hdr h1 { margin:0; font-size:20px; color:#12151C; }
    .hdr p { margin:3px 0 0; font-size:12px; color:#555; }
    h2 { font-size:18px; text-align:center; margin-bottom:16px; color:#12151C; }
    table { width:100%; border-collapse:collapse; font-size:13px; }
    th, td { border:1px solid #d4c49a; padding:7px 9px; text-align:left; vertical-align:top; }
    th { background:#f7f3e8; }
    .ftr { margin-top:34px; border-top:1px solid #C98F0A; padding-top:8px; font-size:11px; color:#666; text-align:center; }
  </style></head><body>
    <div class="hdr">
      <img src="${logoUrl}" alt="Logo" onerror="this.style.display='none'">
      <div>
        <h1>${esc(nome)}</h1>
        <p>${esc(diocese)} · ${esc(endereco)}${telefone ? " · Tel: " + esc(telefone) : ""}</p>
      </div>
    </div>
    <h2>${esc(titulo)}</h2>
    ${htmlCorpo}
    <div class="ftr">${esc(nome)}${email ? " · " + esc(email) : ""} · Emitido em ${new Date().toLocaleDateString("pt-BR")}</div>
    <script>window.onload = () => window.print();<\/script>
  </body></html>`);
  w.document.close();
}

function injetarEstilosAdmin() {
  if (document.getElementById("psjb-admin-modern-css")) return;
  const st = document.createElement("style");
  st.id = "psjb-admin-modern-css";
  st.textContent = `
    .adm-wrap { max-width: 1120px; margin: 0 auto; padding-bottom: 2rem; overflow-x: auto; }
    .adm-topbar {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
      gap: 1rem; background: #fff; border: 1px solid rgba(18,21,28,.08);
      border-radius: 18px; padding: 1.1rem 1.35rem; margin-bottom: 1.15rem;
      box-shadow: 0 8px 24px -12px rgba(18,21,28,.12);
    }
    .adm-user-badge {
      display: inline-flex; align-items: center; gap: .45rem;
      background: #f6f7f9; border: 1px solid rgba(18,21,28,.08);
      padding: .35rem .75rem; border-radius: 999px; font-size: .84rem; color: #333;
    }
    .adm-role-pill {
      background: rgba(201,143,10,.15); color: #8c6200; font-weight: 700;
      padding: .15rem .55rem; border-radius: 999px; font-size: .75rem;
    }
    .adm-nav {
      display: flex; flex-wrap: wrap; gap: .45rem; padding: .5rem;
      background: #f3f4f7; border-radius: 14px; margin-bottom: 1.25rem;
    }
    @media (max-width: 640px) {
      .adm-nav { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: thin; }
    }
    .adm-nav button {
      border: 0; background: transparent; color: #4b5563; font-weight: 600;
      font-size: .86rem; padding: .52rem .85rem; border-radius: 10px;
      cursor: pointer; white-space: nowrap; display: inline-flex; align-items: center; gap: .38rem;
    }
    .adm-nav button:hover { background: rgba(255,255,255,.75); color: #111827; }
    .adm-nav button.on { background: #fff; color: #12151C; box-shadow: 0 2px 8px rgba(18,21,28,.1); }
    .adm-card {
      background: #fff; border: 1px solid rgba(18,21,28,.08);
      border-radius: 18px; padding: 1.35rem; margin-bottom: 1.1rem;
      box-shadow: 0 10px 28px -16px rgba(18,21,28,.12);
    }
    .adm-card-head {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
      gap: .6rem; margin-bottom: 1rem; padding-bottom: .75rem; border-bottom: 1px solid #f0f1f4;
    }
    .adm-card-head h3 { margin: 0; font-size: 1.1rem; color: #12151C; }
    .adm-grid-form { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: .85rem; }
    .adm-perm-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: .55rem; margin-top: .5rem; }
    .adm-perm-item {
      display: flex; align-items: center; gap: .55rem; padding: .55rem .75rem;
      border: 1px solid #e5e7eb; border-radius: 11px; background: #fafafa;
      cursor: pointer; font-size: .88rem; font-weight: 500; user-select: none;
    }
    .adm-perm-item:has(input:checked) { background: rgba(201,143,10,.09); border-color: #C98F0A; color: #12151C; font-weight: 600; }
    .adm-perm-item input { width: 16px; height: 16px; accent-color: #C98F0A; margin: 0; }
    .adm-list-row {
      display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between;
      gap: .85rem; padding: .9rem 1rem; border: 1px solid #eef0f4;
      border-radius: 13px; margin-bottom: .65rem; background: #fcfcfd;
    }
    .adm-chip-perm { display: inline-block; font-size: .74rem; padding: .18rem .5rem; border-radius: 6px; background: #eef1f6; color: #374151; margin: .2rem .25rem 0 0; }
    .adm-login-box {
      max-width: 420px; margin: 2rem auto; background: #fff;
      border: 1px solid rgba(18,21,28,.08); border-radius: 20px;
      padding: 2rem 1.75rem; box-shadow: 0 20px 45px -20px rgba(18,21,28,.18);
    }
    .adm-btn-danger { background: #fee2e2; color: #b91c1c; border: 1px solid #fecaca; padding: .42rem .75rem; border-radius: 9px; font-weight: 600; font-size: .82rem; cursor: pointer; }
    .adm-btn-soft { background: #f3f4f6; color: #1f2937; border: 1px solid #e5e7eb; padding: .42rem .75rem; border-radius: 9px; font-weight: 600; font-size: .82rem; cursor: pointer; }
    .adm-dup-box { margin-top: .85rem; padding: .85rem 1rem; border-radius: 12px; background: #fffbeb; border: 1px solid #f59e0b; color: #78350f; font-size: .88rem; }
    .img-hint { display: block; margin-top: .3rem; font-size: .78rem; color: #8c6200; font-weight: 600; }
    .adm-table { width: 100%; border-collapse: collapse; font-size: .88rem; }
    .adm-table th, .adm-table td { border-bottom: 1px solid #eef0f4; padding: .65rem .75rem; text-align: left; vertical-align: middle; }
    .adm-table th { background: #f9fafb; color: #374151; font-weight: 700; }
    .acc { border: 1px solid #eef0f4; border-radius: 12px; margin-bottom: .55rem; background: #fcfcfd; overflow: hidden; }
    .acc summary { padding: .8rem 1rem; cursor: pointer; font-weight: 600; list-style: none; }
    .acc summary::-webkit-details-marker { display: none; }
    .acc .corpo { padding: 0 1rem 1rem; font-size: .9rem; color: #374151; white-space: pre-wrap; border-top: 1px solid #eef0f4; padding-top: .75rem; }
    .checks { display: flex; flex-wrap: wrap; gap: .6rem; margin-top: .35rem; }
    .checks label { display: inline-flex; align-items: center; gap: .3rem; font-size: .85rem; cursor: pointer; }
    .pastoral-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: .9rem; }
    .pastoral-card { display: flex; flex-direction: column; gap: .45rem; padding: 1rem; border: 1px solid #eef0f4; border-radius: 14px; background: #fcfcfd; }
    .pastoral-ico { font-size: 1.8rem; }
    .pastoral-card h4 { margin: 0; font-size: 1rem; }
    .pastoral-aviso { font-size: .8rem; background: #fffbeb; border: 1px solid #fde68a; color: #92400e; padding: .35rem .6rem; border-radius: 8px; }
    .ig-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: .75rem; }
    .ig-card { position: relative; aspect-ratio: 1 / 1; border-radius: 12px; overflow: hidden; border: 1px solid #e5e7eb; background: #111; }
    .ig-card img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .ig-overlay {
      position: absolute; inset: 0; background: linear-gradient(to top, rgba(0,0,0,.85), rgba(0,0,0,.15) 60%, transparent);
      color: #fff; padding: .7rem; display: flex; flex-direction: column; justify-content: flex-end; font-size: .78rem;
    }
    .ig-overlay p { margin: .15rem 0 0; opacity: .9; }
  `;
  document.head.appendChild(st);
}

export async function renderAdmin(app, ctx) {
  injetarEstilosAdmin();
  const { esc, toast, HORARIOS_PADRAO, PASTORAIS_PADRAO, reload } = ctx;

  const fbUser = await esperarAuthInicial();
  let sessao = null;

  if (fbUser?.email) {
    const emailFb = fbUser.email.toLowerCase();
    if (ADMIN_EMAILS.includes(emailFb)) {
      sessao = {
        id: fbUser.uid,
        uid: fbUser.uid,
        nome: fbUser.displayName || "Administrador Geral",
        login: emailFb,
        perfil: "admin",
        permissoes: MODULOS_ADMIN.map(m => m.id),
        firebaseAuth: true
      };
      setSessao(sessao);
    } else {
      const usuarios = await listarUsuarios(false);
      const usr = usuarios.find(u =>
        u.uid === fbUser.uid ||
        normalizarEmailFirebase(u.login) === emailFb ||
        String(u.emailAuth || "").toLowerCase() === emailFb
      );

      if (usr && usr.ativo !== false) {
        if (!usr.uid && usr.id) {
          salvarRegistroFirestore("usuarios", usr.id, { uid: fbUser.uid, emailAuth: emailFb }, usuarios).catch(() => {});
        }
        sessao = {
          id: usr.id,
          uid: fbUser.uid,
          nome: usr.nome || fbUser.displayName || emailFb,
          login: usr.login || emailFb,
          perfil: usr.perfil || "custom",
          permissoes: Array.isArray(usr.permissoes) ? usr.permissoes : [],
          firebaseAuth: true
        };
        setSessao(sessao);
      } else {
        await signOut(auth).catch(() => {});
        setSessao(null);
        toast(usr ? "Este usuário está desativado no painel." : "Conta sem perfil cadastrado em 'usuarios'.");
      }
    }
  } else {
    setSessao(null);
  }

  if (!sessao) {
    app.innerHTML = `
      <div class="adm-login-box">
        <div style="text-align:center;margin-bottom:1.25rem">
          <img src="./assets/logo.png" alt="Logo" style="width:54px;height:54px;border-radius:14px;margin:0 auto .5rem">
          <h2 style="margin:0;font-size:1.35rem">Área Administrativa</h2>
          <p class="muted" style="margin-top:.25rem">Paróquia Dom Bosco · Acesso autenticado</p>
        </div>
        <form id="adm-login-form">
          <div class="field">
            <label for="adm-user">E-mail ou Usuário</label>
            <input id="adm-user" name="login" type="text" required autocomplete="username" placeholder="seuemail@gmail.com">
          </div>
          <div class="field">
            <label for="adm-pass">Senha</label>
            <input id="adm-pass" name="senha" type="password" required autocomplete="current-password" placeholder="••••••••">
          </div>
          <button class="btn" type="submit" id="adm-btn-entrar" style="width:100%;margin-top:.5rem">Entrar no painel</button>
        </form>
        <p style="text-align:center;margin-top:1rem"><a href="#/" class="muted">← Voltar para o site</a></p>
      </div>`;

    app.querySelector("#adm-login-form").onsubmit = async e => {
      e.preventDefault();
      const btn = app.querySelector("#adm-btn-entrar");
      btn.disabled = true;
      try {
        const fd = new FormData(e.target);
        const emailAuth = normalizarEmailFirebase(fd.get("login"));
        const senhaIn = String(fd.get("senha") || "");
        await signInWithEmailAndPassword(auth, emailAuth, senhaIn);
        store.limparCache?.();
        toast("Autenticado com sucesso!");
        return renderAdmin(app, ctx);
      } catch (err) {
        toast(formatarErroFirebase(err));
        btn.disabled = false;
      }
    };
    return;
  }

  const permitidos = MODULOS_ADMIN.filter(m => (sessao.permissoes || []).includes(m.id));
  if (!permitidos.length) {
    app.innerHTML = `
      <div class="adm-card" style="max-width:500px;margin:2rem auto;text-align:center">
        <h3>Sem permissões atribuídas</h3>
        <p class="muted">Seu usuário (${esc(sessao.nome)}) ainda não possui módulos liberados.</p>
        <button class="btn dark" id="adm-sair-vazio">Sair</button>
      </div>`;
    app.querySelector("#adm-sair-vazio").onclick = async () => {
      await signOut(auth).catch(() => {});
      setSessao(null);
      renderAdmin(app, ctx);
    };
    return;
  }

  let abaAtiva = sessionStorage.getItem("psjb-adm-tab");
  if (!permitidos.some(p => p.id === abaAtiva)) abaAtiva = permitidos[0].id;
  let editHorarioId = null;
  const nomePerfil = PERFIS_PRESET[sessao.perfil]?.nome || "Acesso Específico";

  app.innerHTML = `
    <div class="adm-wrap">
      <div class="adm-topbar">
        <div>
          <h1 class="page-title" style="margin:0;font-size:1.45rem">Painel Administrativo</h1>
          <div style="margin-top:.4rem;display:flex;flex-wrap:wrap;align-items:center;gap:.5rem">
            <span class="adm-user-badge">👤 <b>${esc(sessao.nome)}</b> <span class="adm-role-pill">${esc(nomePerfil)}</span></span>
            <span class="adm-role-pill" style="background:#dcfce7;color:#166534">🔒 Firebase Conectado</span>
          </div>
        </div>
        <div class="row">
          <a class="btn small ghost" href="#/">Ver site</a>
          <button class="btn small dark" id="adm-logout">Sair</button>
        </div>
      </div>

      <nav class="adm-nav" id="adm-tabs" aria-label="Seções administrativas">
        ${permitidos.map(m => `
          <button type="button" class="${m.id === abaAtiva ? "on" : ""}" data-adm-tab="${m.id}">
            <span>${m.icon}</span> ${esc(m.label)}
          </button>
        `).join("")}
      </nav>
      <div id="adm-body"><div class="loading"><span class="spin"></span></div></div>
    </div>`;

  app.querySelector("#adm-logout").onclick = async () => {
    await signOut(auth).catch(() => {});
    store.limparCache?.();
    setSessao(null);
    toast("Sessão encerrada.");
    renderAdmin(app, ctx);
  };

  const renderAba = async (tabId, forceRefresh = false) => {
    abaAtiva = tabId;
    sessionStorage.setItem("psjb-adm-tab", tabId);
    app.querySelectorAll("[data-adm-tab]").forEach(b => b.classList.toggle("on", b.dataset.admTab === tabId));
    const body = app.querySelector("#adm-body");
    body.innerHTML = `<div class="loading"><span class="spin"></span></div>`;

    // =========================================================================
    //  1. USUÁRIOS E PERMISSÕES
    // =========================================================================
    if (tabId === "usuarios") {
      const lista = await listarUsuarios(forceRefresh);
      body.innerHTML = `
        <div class="adm-card">
          <div class="adm-card-head">
            <h3 id="usr-form-title">➕ Cadastrar Novo Usuário</h3>
            <span class="muted" style="font-size:.84rem">Firebase Auth + Firestore</span>
          </div>
          <form id="form-usuario">
            <input type="hidden" id="usr-id">
            <div class="adm-grid-form">
              <div class="field">
                <label for="usr-nome">Nome completo *</label>
                <input id="usr-nome" type="text" required placeholder="Ex.: Maria Aparecida">
              </div>
              <div class="field">
                <label for="usr-login">E-mail ou Usuário *</label>
                <input id="usr-login" type="text" required placeholder="maria@gmail.com">
              </div>
              <div class="field" id="usr-senha-field">
                <label for="usr-senha">Senha (mín. 6 caracteres) *</label>
                <input id="usr-senha" type="password" minlength="6" required placeholder="Mínimo 6 caracteres">
              </div>
              <div class="field">
                <label for="usr-perfil">Perfil</label>
                <select id="usr-perfil">
                  <option value="secretaria">Secretaria Paroquial</option>
                  <option value="pascom">PASCOM / Comunicação</option>
                  <option value="admin">Administrador Geral</option>
                  <option value="custom">Personalizado</option>
                </select>
              </div>
            </div>
            <div class="field" style="margin-top:.6rem">
              <label>Permissões *</label>
              <div class="adm-perm-grid">
                ${MODULOS_ADMIN.map(m => `
                  <label class="adm-perm-item">
                    <input type="checkbox" name="perm" value="${m.id}" ${PERFIS_PRESET.secretaria.perms.includes(m.id) ? "checked" : ""}>
                    <span>${m.icon} ${esc(m.label)}</span>
                  </label>
                `).join("")}
              </div>
            </div>
            <div id="usr-dup-box" class="adm-dup-box" style="display:none"></div>
            <div class="row" style="margin-top:1rem">
              <button class="btn" type="submit" id="usr-submit-btn">Cadastrar no Firebase</button>
              <button class="btn ghost" type="button" id="usr-cancel-edit" style="display:none">Cancelar edição</button>
            </div>
          </form>
        </div>

        <div class="adm-card">
          <div class="adm-card-head"><h3>👥 Usuários Cadastrados (${lista.length})</h3></div>
          ${lista.length ? lista.map(u => {
            const ativo = u.ativo !== false;
            const pLabel = PERFIS_PRESET[u.perfil]?.nome || "Personalizado";
            const emailReset = u.emailAuth || normalizarEmailFirebase(u.login);
            return `
              <div class="adm-list-row" style="${!ativo ? "opacity:.6" : ""}">
                <div style="flex:1;min-width:240px">
                  <strong>${esc(u.nome)}</strong> <span class="muted">(${esc(u.login)})</span>
                  <span class="adm-role-pill">${esc(pLabel)}</span>
                  <div style="margin-top:.35rem">
                    ${(u.permissoes || []).map(pid => `<span class="adm-chip-perm">${esc(MODULOS_ADMIN.find(m => m.id === pid)?.label || pid)}</span>`).join("")}
                  </div>
                </div>
                <div class="row">
                  <button type="button" class="adm-btn-soft" data-edit-usr="${esc(u.id)}">✏️ Editar</button>
                  <button type="button" class="adm-btn-soft" data-reset-usr="${esc(emailReset)}">🔑 Resetar senha</button>
                  <button type="button" class="adm-btn-soft" data-toggle-usr="${esc(u.id)}">${ativo ? "Desativar" : "Ativar"}</button>
                  <button type="button" class="adm-btn-danger" data-del-usr="${esc(u.id)}">Excluir</button>
                </div>
              </div>`;
          }).join("") : `<p class="muted">Nenhum usuário adicional cadastrado.</p>`}
        </div>`;

      const formUsr = body.querySelector("#form-usuario");
      const selPerfil = body.querySelector("#usr-perfil");
      const dupBox = body.querySelector("#usr-dup-box");
      const checksPerm = () => [...body.querySelectorAll('input[name="perm"]')];
      const esconderDup = () => { dupBox.style.display = "none"; dupBox.innerHTML = ""; };

      const mostrarOpcoesDup = (emailAuth, nome, perfil, permissoes, existente) => {
        dupBox.style.display = "block";
        dupBox.innerHTML = `
          <div><b>Conta já existe no Firebase Auth:</b> ${esc(emailAuth)}</div>
          <div class="row" style="margin-top:.55rem">
            <button type="button" class="btn small" id="btn-vincular-usr">${existente ? "Atualizar permissões" : "Vincular ao Firestore"}</button>
            <button type="button" class="adm-btn-soft" id="btn-reset-dup">🔑 Redefinir senha</button>
          </div>`;

        dupBox.querySelector("#btn-vincular-usr").onclick = async () => {
          try {
            if (existente) {
              await salvarRegistroFirestore("usuarios", existente.id, { nome: nome || existente.nome, emailAuth, perfil, permissoes, ativo: true }, lista);
              toast("Permissões atualizadas!");
            } else {
              await store.add("usuarios", { uid: "", nome: nome || emailAuth.split("@")[0], login: emailAuth, emailAuth, perfil, permissoes, ativo: true, criadoEm: new Date().toISOString() });
              toast("Conta vinculada ao Firestore!");
            }
            await renderAba("usuarios", true);
          } catch (err) {
            toast(formatarErroFirebase(err));
          }
        };

        dupBox.querySelector("#btn-reset-dup").onclick = async () => {
          try {
            await sendPasswordResetEmail(auth, emailAuth);
            toast(`Redefinição enviada para ${emailAuth}.`);
          } catch (err) {
            toast(formatarErroFirebase(err));
          }
        };
      };

      selPerfil.onchange = () => {
        const preset = PERFIS_PRESET[selPerfil.value];
        if (!preset || selPerfil.value === "custom") return;
        checksPerm().forEach(ch => { ch.checked = preset.perms.includes(ch.value); });
      };
      checksPerm().forEach(ch => { ch.onchange = () => { selPerfil.value = "custom"; }; });

      const resetFormUsr = () => {
        formUsr.reset();
        esconderDup();
        body.querySelector("#usr-id").value = "";
        body.querySelector("#usr-login").readOnly = false;
        body.querySelector("#usr-senha-field").style.display = "block";
        body.querySelector("#usr-senha").required = true;
        body.querySelector("#usr-form-title").textContent = "➕ Cadastrar Novo Usuário";
        body.querySelector("#usr-submit-btn").textContent = "Cadastrar no Firebase";
        body.querySelector("#usr-cancel-edit").style.display = "none";
        selPerfil.value = "secretaria";
        selPerfil.dispatchEvent(new Event("change"));
      };
      body.querySelector("#usr-cancel-edit").onclick = resetFormUsr;

      formUsr.onsubmit = async e => {
        e.preventDefault();
        esconderDup();
        const btnSubmit = body.querySelector("#usr-submit-btn");
        btnSubmit.disabled = true;

        const idEdit = body.querySelector("#usr-id").value;
        const nome = body.querySelector("#usr-nome").value.trim();
        const loginDigitado = body.querySelector("#usr-login").value.trim().toLowerCase();
        const emailAuth = normalizarEmailFirebase(loginDigitado);
        const senha = body.querySelector("#usr-senha").value;
        const perfil = selPerfil.value;
        const permissoes = checksPerm().filter(c => c.checked).map(c => c.value);

        try {
          if (!permissoes.length) {
            toast("Selecione ao menos uma permissão.");
            return;
          }
          if (idEdit) {
            await salvarRegistroFirestore("usuarios", idEdit, { nome, perfil, permissoes }, lista);
            toast("Usuário atualizado!");
            resetFormUsr();
            return renderAba("usuarios", true);
          }
          const existente = lista.find(u =>
            normalizarEmailFirebase(u.login) === emailAuth ||
            String(u.emailAuth || "").toLowerCase() === emailAuth
          );
          if (existente) {
            mostrarOpcoesDup(emailAuth, nome, perfil, permissoes, existente);
            return;
          }
          const uid = await criarContaFirebaseAuth(emailAuth, senha, nome);
          await store.add("usuarios", { uid, nome, login: loginDigitado, emailAuth, perfil, permissoes, ativo: true, criadoEm: new Date().toISOString() });
          toast("Usuário cadastrado!");
          resetFormUsr();
          return renderAba("usuarios", true);
        } catch (err) {
          if (err?.code === "auth/email-already-in-use") {
            mostrarOpcoesDup(emailAuth, nome, perfil, permissoes, null);
          } else {
            toast(formatarErroFirebase(err));
          }
        } finally {
          btnSubmit.disabled = false;
        }
      };

      body.querySelectorAll("[data-edit-usr]").forEach(btn => {
        btn.onclick = () => {
          const u = lista.find(x => x.id === btn.dataset.editUsr);
          if (!u) return;
          esconderDup();
          body.querySelector("#usr-id").value = u.id;
          body.querySelector("#usr-nome").value = u.nome || "";
          body.querySelector("#usr-login").value = u.login || "";
          body.querySelector("#usr-login").readOnly = true;
          body.querySelector("#usr-senha").required = false;
          body.querySelector("#usr-senha-field").style.display = "none";
          selPerfil.value = u.perfil || "custom";
          checksPerm().forEach(ch => { ch.checked = (u.permissoes || []).includes(ch.value); });
          body.querySelector("#usr-form-title").textContent = "✏️ Editar Permissões";
          body.querySelector("#usr-submit-btn").textContent = "Salvar alterações";
          body.querySelector("#usr-cancel-edit").style.display = "inline-flex";
          formUsr.scrollIntoView({ behavior: "smooth", block: "center" });
        };
      });

      body.querySelectorAll("[data-reset-usr]").forEach(btn => {
        btn.onclick = async () => {
          const emailReset = btn.dataset.resetUsr;
          if (!emailReset || !confirm(`Enviar redefinição de senha para ${emailReset}?`)) return;
          try {
            await sendPasswordResetEmail(auth, emailReset);
            toast("E-mail de redefinição enviado!");
          } catch (err) {
            toast(formatarErroFirebase(err));
          }
        };
      });

      body.querySelectorAll("[data-toggle-usr]").forEach(btn => {
        btn.onclick = async () => {
          const u = lista.find(x => x.id === btn.dataset.toggleUsr);
          if (!u || u.id === sessao.id) return toast("Operação não permitida.");
          await salvarRegistroFirestore("usuarios", u.id, { ativo: u.ativo === false }, lista);
          toast("Status atualizado.");
          renderAba("usuarios", true);
        };
      });

      body.querySelectorAll("[data-del-usr]").forEach(btn => {
        btn.onclick = async () => {
          const u = lista.find(x => x.id === btn.dataset.delUsr);
          if (!u || u.id === sessao.id || !confirm(`Remover "${u.nome}"?`)) return;
          await store.remove("usuarios", u.id);
          toast("Usuário removido.");
          renderAba("usuarios", true);
        };
      });
      return;
    }

    // =========================================================================
    //  2. DIVULGAÇÕES (BANNER) — Upload + dica 1500x600px
    // =========================================================================
    if (tabId === "divulgacoes") {
      const lista = await store.list("divulgacoes", forceRefresh).catch(() => []);
      body.innerHTML = `
        <div class="adm-card">
          <div class="adm-card-head"><h3>🖼️ Divulgações (Banners da Home)</h3></div>
          <form id="f-banner">
            <div class="adm-grid-form">
              <div class="field"><label>Título do Banner *</label><input name="titulo" required placeholder="Ex: Festa de São João Bosco"></div>
              <div class="field"><label>Link ao clicar (opcional)</label><input name="link" placeholder="Ex: #/avisos ou https://..."></div>
            </div>
            <div class="field">
              <label>Upload de Imagem *</label>
              <input type="file" id="inp-banner-file" accept="image/*">
              <span class="img-hint">📐 Tamanho padrão recomendado: 1500 x 600 px (proporção horizontal)</span>
            </div>
            <div class="field"><label>Ou cole a URL da imagem (opcional)</label><input name="img" placeholder="https://..."></div>
            <button class="btn small" type="submit">+ Publicar Banner</button>
          </form>
        </div>
        <div class="adm-card">
          <div class="adm-card-head"><h3>Banners Cadastrados (${lista.length})</h3></div>
          ${lista.map(it => `
            <div class="adm-list-row">
              <div class="row">
                <img src="${esc(it.img)}" alt="" style="width:96px;height:38px;object-fit:cover;border-radius:8px;border:1px solid #e5e7eb">
                <div><strong>${esc(it.titulo || "Sem título")}</strong><div class="muted">${esc(it.link || "Sem link")}</div></div>
              </div>
              <button class="adm-btn-danger" data-del="${esc(it.id)}">Excluir</button>
            </div>`).join("") || `<p class="muted">Nenhum banner cadastrado.</p>`}
        </div>`;

      body.querySelector("#f-banner").onsubmit = async e => {
        e.preventDefault();
        const d = Object.fromEntries(new FormData(e.target));
        const { data } = await lerArquivoBase64(body.querySelector("#inp-banner-file"));
        const img = data || d.img;
        if (!img) return toast("Envie uma imagem (1500x600px) ou informe a URL.");
        await store.add("divulgacoes", { titulo: d.titulo, link: d.link || "", img, criadoEm: new Date().toISOString() });
        toast("Banner publicado!");
        await reload?.();
        renderAba("divulgacoes", true);
      };
      body.querySelectorAll("[data-del]").forEach(b => {
        b.onclick = async () => { await store.remove("divulgacoes", b.dataset.del); await reload?.(); renderAba("divulgacoes", true); };
      });
      return;
    }

    // =========================================================================
    //  3. AVISOS — Lista suspensa com locais + "Outros" oculto no resultado
    // =========================================================================
    if (tabId === "avisos") {
      const lista = await store.list("avisos", forceRefresh).catch(() => []);
      body.innerHTML = `
        <div class="adm-card">
          <div class="adm-card-head"><h3>📌 Cadastrar Aviso</h3></div>
          <form id="f-aviso">
            <div class="adm-grid-form">
              <div class="field"><label>Título do Aviso *</label><input name="titulo" required></div>
              <div class="field"><label>Data e Hora</label><input type="datetime-local" name="quando"></div>
            </div>
            <div class="field">
              <label>Local *</label>
              <select name="localSelect" id="aviso-local-sel" required>
                ${LOCAIS_PRE.map(l => `<option value="${esc(l)}">${esc(l)}</option>`).join("")}
                <option value="__OUTROS__">Outros</option>
              </select>
            </div>
            <div class="field" id="aviso-outro-wrap" style="display:none">
              <label>Informe o local *</label>
              <input name="localOutro" id="aviso-local-outro" placeholder="Digite o nome e endereço do local">
            </div>
            <div class="field"><label>Texto / Detalhes *</label><textarea name="texto" required></textarea></div>
            <label class="check" style="margin-bottom:.8rem"><input type="checkbox" name="fixo"> Fixar como destaque</label>
            <button class="btn small" type="submit">+ Cadastrar Aviso</button>
          </form>
        </div>
        <div class="adm-card">
          <div class="adm-card-head"><h3>Avisos Publicados (${lista.length})</h3></div>
          ${lista.map(it => `
            <div class="adm-list-row">
              <div><strong>${esc(it.titulo)}</strong> ${it.fixo ? '<span class="adm-role-pill">destaque</span>' : ''}
              <div class="muted">${esc(it.local || "")}${it.quando ? " · " + fmtDataHoraBR(it.quando) : ""}</div></div>
              <button class="adm-btn-danger" data-del="${esc(it.id)}">Excluir</button>
            </div>`).join("") || `<p class="muted">Nenhum aviso cadastrado.</p>`}
        </div>`;

      const sel = body.querySelector("#aviso-local-sel");
      const wrap = body.querySelector("#aviso-outro-wrap");
      const inp = body.querySelector("#aviso-local-outro");
      sel.onchange = () => {
        const isOutros = sel.value === "__OUTROS__";
        wrap.style.display = isOutros ? "block" : "none";
        inp.required = isOutros;
      };
      body.querySelector("#f-aviso").onsubmit = async e => {
        e.preventDefault();
        const d = Object.fromEntries(new FormData(e.target));
        const localFinal = d.localSelect === "__OUTROS__" ? d.localOutro.trim() : d.localSelect;
        await store.add("avisos", { titulo: d.titulo, quando: d.quando || "", local: localFinal, texto: d.texto, fixo: !!d.fixo, criadoEm: new Date().toISOString() });
        toast("Aviso cadastrado!");
        await reload?.();
        renderAba("avisos", true);
      };
      body.querySelectorAll("[data-del]").forEach(b => {
        b.onclick = async () => { await store.remove("avisos", b.dataset.del); await reload?.(); renderAba("avisos", true); };
      });
      return;
    }

    // =========================================================================
    //  4. AGENDA PAROQUIAL — Upload de imagem ou documento
    // =========================================================================
    if (tabId === "agenda") {
      const lista = await store.list("agenda", forceRefresh).catch(() => []);
      body.innerHTML = `
        <div class="adm-card">
          <div class="adm-card-head"><h3>📅 Cadastrar Evento na Agenda</h3></div>
          <form id="f-agenda">
            <div class="adm-grid-form">
              <div class="field"><label>Título do Evento *</label><input name="titulo" required></div>
              <div class="field"><label>Data e Hora *</label><input type="datetime-local" name="quando" required></div>
            </div>
            <div class="field"><label>Local *</label><input name="local" required placeholder="Ex: Igreja Matriz ou endereço"></div>
            <div class="field"><label>Descrição do Evento *</label><textarea name="desc" required></textarea></div>
            <div class="field">
              <label>Anexar Imagem ou Documento (PDF, DOC, JPG, PNG)</label>
              <input type="file" id="inp-agenda-file" accept="image/*,.pdf,.doc,.docx">
            </div>
            <button class="btn small" type="submit">+ Cadastrar Evento</button>
          </form>
        </div>
        <div class="adm-card">
          <div class="adm-card-head"><h3>Eventos Agendados (${lista.length})</h3></div>
          ${lista.map(it => `
            <div class="adm-list-row">
              <div><strong>${esc(it.titulo)}</strong>
                <div class="muted">${fmtDataHoraBR(it.quando)} · ${esc(it.local || "")}</div>
                ${it.anexoNome ? `<span class="adm-chip-perm">📎 ${esc(it.anexoNome)}</span>` : ""}
              </div>
              <button class="adm-btn-danger" data-del="${esc(it.id)}">Excluir</button>
            </div>`).join("") || `<p class="muted">Nenhum evento cadastrado.</p>`}
        </div>`;

      body.querySelector("#f-agenda").onsubmit = async e => {
        e.preventDefault();
        const d = Object.fromEntries(new FormData(e.target));
        const { data, nome } = await lerArquivoBase64(body.querySelector("#inp-agenda-file"));
        await store.add("agenda", { titulo: d.titulo, quando: d.quando, local: d.local, desc: d.desc, anexo: data, anexoNome: nome, criadoEm: new Date().toISOString() });
        toast("Evento cadastrado!");
        await reload?.();
        renderAba("agenda", true);
      };
      body.querySelectorAll("[data-del]").forEach(b => {
        b.onclick = async () => { await store.remove("agenda", b.dataset.del); await reload?.(); renderAba("agenda", true); };
      });
      return;
    }

    // =========================================================================
    //  5. INTENÇÕES DE MISSA — Impressão em Papel Timbrado com Logo
    // =========================================================================
    if (tabId === "intencoes") {
      const lista = await store.list("intencoes", forceRefresh).catch(() => []);
      body.innerHTML = `
        <div class="adm-card">
          <div class="adm-card-head">
            <h3>✝️ Intenções de Missa (${lista.length})</h3>
            <button class="btn small" id="btn-print-intencoes">🖨️ Imprimir em Papel Timbrado</button>
          </div>
          ${lista.map(it => `
            <div class="adm-list-row">
              <div>
                <strong>${esc(it.nome || "Anônimo")}</strong> — <span class="adm-role-pill">${esc(it.comunidade || "Igreja Matriz")}</span>
                <div class="muted">📅 ${fmtDataBR(it.data)} ${it.missa ? "· 🕐 " + esc(it.missa) : ""}</div>
                <p style="font-size:.88rem;margin-top:.25rem">${esc(it.texto || "")}</p>
              </div>
              <button class="adm-btn-danger" data-del="${esc(it.id)}">Excluir</button>
            </div>`).join("") || `<p class="muted">Nenhuma intenção recebida.</p>`}
        </div>`;

      body.querySelector("#btn-print-intencoes").onclick = () => {
        const rows = lista.map(i => `<tr>
          <td>${esc(i.comunidade || "Igreja Matriz")}</td>
          <td>${fmtDataBR(i.data)}${i.missa ? " · " + esc(i.missa) : ""}</td>
          <td><b>${esc(i.nome || "Anônimo")}</b><br>${esc(i.texto || "")}</td>
        </tr>`).join("");
        imprimirTimbrado("Intenções de Missa", `<table><thead><tr><th>Comunidade</th><th>Data / Horário</th><th>Intenção</th></tr></thead><tbody>${rows || "<tr><td colspan='3'>Sem intenções.</td></tr>"}</tbody></table>`, esc);
      };
      body.querySelectorAll("[data-del]").forEach(b => {
        b.onclick = async () => { await store.remove("intencoes", b.dataset.del); await reload?.(); renderAba("intencoes", true); };
      });
      return;
    }

    // =========================================================================
    //  6. PEDIDOS DE ORAÇÃO — Impressão em Papel Timbrado com Logo
    // =========================================================================
    if (tabId === "pedidos") {
      const lista = await store.list("pedidos", forceRefresh).catch(() => []);
      body.innerHTML = `
        <div class="adm-card">
          <div class="adm-card-head">
            <h3>🕯️ Pedidos de Oração (${lista.length})</h3>
            <button class="btn small" id="btn-print-pedidos">🖨️ Imprimir em Papel Timbrado</button>
          </div>
          ${lista.map(it => `
            <div class="adm-list-row">
              <div><strong>${esc(it.nome || "Anônimo")}</strong><p style="font-size:.88rem;margin-top:.2rem">${esc(it.pedido || "")}</p></div>
              <button class="adm-btn-danger" data-del="${esc(it.id)}">Excluir</button>
            </div>`).join("") || `<p class="muted">Nenhum pedido recebido.</p>`}
        </div>`;

      body.querySelector("#btn-print-pedidos").onclick = () => {
        const rows = lista.map(p => `<tr><td>${esc(p.nome || "Anônimo")}</td><td>${esc(p.pedido || "")}</td></tr>`).join("");
        imprimirTimbrado("Pedidos de Oração", `<table><thead><tr><th>Nome</th><th>Pedido</th></tr></thead><tbody>${rows || "<tr><td colspan='2'>Sem pedidos.</td></tr>"}</tbody></table>`, esc);
      };
      body.querySelectorAll("[data-del]").forEach(b => {
        b.onclick = async () => { await store.remove("pedidos", b.dataset.del); await reload?.(); renderAba("pedidos", true); };
      });
      return;
    }

    // =========================================================================
    //  7. ORAÇÕES — Cadastro + Prévia em Lista Tipo Sanfona
    // =========================================================================
    if (tabId === "oracoes") {
      const lista = await store.list("oracoes", forceRefresh).catch(() => []);
      body.innerHTML = `
        <div class="adm-card">
          <div class="adm-card-head"><h3>🙏 Cadastrar Oração</h3></div>
          <form id="f-oracao">
            <div class="field"><label>Título da Oração *</label><input name="titulo" required></div>
            <div class="field"><label>Texto da Oração *</label><textarea name="texto" rows="4" required></textarea></div>
            <button class="btn small" type="submit">+ Cadastrar Oração</button>
          </form>
        </div>
        <div class="adm-card">
          <div class="adm-card-head"><h3>Orações Cadastradas (${lista.length}) — Lista Sanfona</h3></div>
          ${lista.map(o => `
            <details class="acc">
              <summary style="display:flex;justify-content:space-between;align-items:center">
                <span>${esc(o.titulo)}</span>
                <button type="button" class="adm-btn-danger" data-del="${esc(o.id)}">Excluir</button>
              </summary>
              <div class="corpo">${esc(o.texto || "")}</div>
            </details>`).join("") || `<p class="muted">Nenhuma oração cadastrada.</p>`}
        </div>`;

      body.querySelector("#f-oracao").onsubmit = async e => {
        e.preventDefault();
        const d = Object.fromEntries(new FormData(e.target));
        await store.add("oracoes", { titulo: d.titulo, texto: d.texto, criadoEm: new Date().toISOString() });
        toast("Oração cadastrada!");
        await reload?.();
        renderAba("oracoes", true);
      };
      body.querySelectorAll("[data-del]").forEach(b => {
        b.onclick = async e => { e.preventDefault(); await store.remove("oracoes", b.dataset.del); await reload?.(); renderAba("oracoes", true); };
      });
      return;
    }

    // =========================================================================
    //  8. ESCALAS DE LEITURA — Por Comunidade
    // =========================================================================
    if (tabId === "escalas") {
      const lista = await store.list("escalas", forceRefresh).catch(() => []);
      body.innerHTML = `
        <div class="adm-card">
          <div class="adm-card-head"><h3>📖 Cadastrar Escala Litúrgica</h3></div>
          <form id="f-escala">
            <div class="adm-grid-form">
              <div class="field"><label>Comunidade *</label>
                <select name="comunidadeId" required>
                  ${COMUNIDADES_BASE.map(c => `<option value="${esc(c.id)}">${esc(c.nome)}</option>`).join("")}
                </select>
              </div>
              <div class="field"><label>Data *</label><input type="date" name="data" required></div>
              <div class="field"><label>Celebração *</label><input name="celebracao" required placeholder="Ex: 14º Domingo Comum"></div>
              <div class="field"><label>Cor Litúrgica</label>
                <select name="cor"><option>Verde</option><option>Branco</option><option>Roxo</option><option>Vermelho</option><option>Rosa</option></select>
              </div>
              <div class="field"><label>Comentários</label><input name="comentarios"></div>
              <div class="field"><label>1ª Leitura</label><input name="leitura1"></div>
              <div class="field"><label>2ª Leitura</label><input name="leitura2"></div>
            </div>
            <button class="btn small" type="submit">+ Cadastrar na Escala</button>
          </form>
        </div>
        <div class="adm-card">
          <div class="adm-card-head"><h3>Escalas Cadastradas (${lista.length})</h3></div>
          <div class="adm-wrap">
            <table class="adm-table">
              <thead><tr><th>Comunidade</th><th>Data</th><th>Celebração</th><th>Leitores</th><th></th></tr></thead>
              <tbody>
                ${lista.map(e => `<tr>
                  <td>${esc(e.comunidadeId)}</td>
                  <td>${fmtDataBR(e.data)}</td>
                  <td>${esc(e.celebracao)} (${esc(e.cor || "")})</td>
                  <td>${esc([e.comentarios, e.leitura1, e.leitura2].filter(Boolean).join(", "))}</td>
                  <td><button class="adm-btn-danger" data-del="${esc(e.id)}">Excluir</button></td>
                </tr>`).join("") || `<tr><td colspan="5" class="muted">Nenhuma escala cadastrada.</td></tr>`}
              </tbody>
            </table>
          </div>
        </div>`;

      body.querySelector("#f-escala").onsubmit = async e => {
        e.preventDefault();
        const d = Object.fromEntries(new FormData(e.target));
        await store.add("escalas", { ...d, criadoEm: new Date().toISOString() });
        toast("Escala cadastrada!");
        await reload?.();
        renderAba("escalas", true);
      };
      body.querySelectorAll("[data-del]").forEach(b => {
        b.onclick = async () => { await store.remove("escalas", b.dataset.del); await reload?.(); renderAba("escalas", true); };
      });
      return;
    }

    // =========================================================================
    //  9. HORÁRIOS E MISSAS — Cadastro + Alteração por Comunidade
    // =========================================================================
    if (tabId === "horarios") {
      const lista = await store.list("horarios", forceRefresh).catch(() => []);
      const base = lista.length ? lista : (HORARIOS_PADRAO || []);
      const edit = editHorarioId ? lista.find(h => h.id === editHorarioId) : null;

      body.innerHTML = `
        <div class="adm-card">
          <div class="adm-card-head"><h3>🕐 ${edit ? "Editar Horário / Missa" : "Cadastrar Horário / Missa"}</h3></div>
          <form id="f-horario">
            <div class="adm-grid-form">
              <div class="field"><label>Tipo *</label>
                <select name="tipo">
                  ${["Missa","Confissão","Adoração ao Santíssimo","Secretaria"].map(t => `<option ${edit?.tipo === t ? "selected" : ""}>${t}</option>`).join("")}
                </select>
              </div>
              <div class="field"><label>Comunidade / Local *</label>
                <select name="local">
                  ${COMUNIDADES_BASE.map(c => `<option value="${esc(c.nome)}" ${edit?.local === c.nome ? "selected" : ""}>${esc(c.nome)}</option>`).join("")}
                </select>
              </div>
              <div class="field"><label>Horários *</label><input name="horarios" value="${esc(edit?.horarios || "")}" required placeholder="Ex: 08h, 10h e 18h"></div>
              <div class="field"><label>Observação</label><input name="obs" value="${esc(edit?.obs || "")}"></div>
            </div>
            <div class="field">
              <label>Dias da Semana</label>
              <div class="checks">
                ${DIAS_SEMANA.map((d, i) => `<label><input type="checkbox" name="dias" value="${i}" ${(edit?.dias || [0]).includes(i) ? "checked" : ""}> ${d.slice(0, 3)}</label>`).join("")}
              </div>
            </div>
            <div class="row">
              <button class="btn small" type="submit">${edit ? "Salvar Alteração" : "+ Cadastrar Horário"}</button>
              ${edit ? `<button class="btn small ghost" type="button" id="btn-cancel-hor">Cancelar</button>` : ""}
            </div>
          </form>
        </div>
        <div class="adm-card">
          <div class="adm-card-head"><h3>Horários (${base.length})</h3></div>
          ${base.map(h => `
            <div class="adm-list-row">
              <div><strong>${esc(h.tipo)}</strong> — <span class="adm-role-pill">${esc(h.local)}</span>
                <div class="muted">${(h.dias || []).map(i => DIAS_SEMANA[i]).join(", ")}: ${esc(h.horarios)} ${h.obs ? "(" + esc(h.obs) + ")" : ""}</div>
              </div>
              ${h.id ? `<div class="row">
                <button class="adm-btn-soft" data-edit-hor="${esc(h.id)}">✏️ Editar</button>
                <button class="adm-btn-danger" data-del="${esc(h.id)}">Excluir</button>
              </div>` : ""}
            </div>`).join("")}
        </div>`;

      const btnCancel = body.querySelector("#btn-cancel-hor");
      if (btnCancel) btnCancel.onclick = () => { editHorarioId = null; renderAba("horarios", false); };

      body.querySelector("#f-horario").onsubmit = async e => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const d = Object.fromEntries(fd);
        const dias = fd.getAll("dias").map(Number);
        const payload = { tipo: d.tipo, local: d.local, horarios: d.horarios, obs: d.obs || "", dias };
        if (editHorarioId) {
          await salvarRegistroFirestore("horarios", editHorarioId, payload, lista);
          editHorarioId = null;
          toast("Horário alterado!");
        } else {
          await store.add("horarios", payload);
          toast("Horário cadastrado!");
        }
        await reload?.();
        renderAba("horarios", true);
      };
      body.querySelectorAll("[data-edit-hor]").forEach(b => {
        b.onclick = () => { editHorarioId = b.dataset.editHor; renderAba("horarios", false); };
      });
      body.querySelectorAll("[data-del]").forEach(b => {
        b.onclick = async () => { await store.remove("horarios", b.dataset.del); await reload?.(); renderAba("horarios", true); };
      });
      return;
    }

    // =========================================================================
    //  10. PASTORAIS E MOVIMENTOS — Grade com Ícones + Upload na Galeria
    // =========================================================================
    if (tabId === "pastorais") {
      const lista = await store.list("pastorais", forceRefresh).catch(() => []);
      const base = lista.length ? lista : (PASTORAIS_PADRAO || []);

      body.innerHTML = `
        <div class="adm-card">
          <div class="adm-card-head"><h3>👥 Cadastrar Pastoral / Movimento</h3></div>
          <form id="f-pastoral">
            <div class="adm-grid-form">
              <div class="field"><label>Ícone (emoji) *</label><input name="icone" value="✝️" required></div>
              <div class="field"><label>Nome da Pastoral *</label><input name="nome" required></div>
              <div class="field"><label>Horário / Encontros</label><input name="horario"></div>
              <div class="field"><label>Contato</label><input name="contato"></div>
            </div>
            <div class="field"><label>Descrição / Informações Gerais *</label><textarea name="descricao" required></textarea></div>
            <div class="field"><label>Destaque para Avisos (opcional)</label><input name="avisoDestaque" placeholder="Ex: Inscrições abertas até sexta!"></div>
            <div class="field">
              <label>Upload de Foto (vinculada automaticamente à Galeria)</label>
              <input type="file" id="inp-pastoral-foto" accept="image/*">
            </div>
            <button class="btn small" type="submit">+ Cadastrar Pastoral</button>
          </form>
        </div>
        <div class="adm-card">
          <div class="adm-card-head"><h3>Pastorais (${base.length})</h3></div>
          <div class="pastoral-grid">
            ${base.map(p => `
              <div class="card pastoral-card">
                <div class="pastoral-ico">${esc(p.icone || "✝️")}</div>
                <h4>${esc(p.nome)}</h4>
                <p class="muted">${esc(p.descricao || "")}</p>
                ${p.avisoDestaque ? `<div class="pastoral-aviso">📌 ${esc(p.avisoDestaque)}</div>` : ""}
                ${p.id ? `<button class="adm-btn-danger" style="margin-top:auto" data-del="${esc(p.id)}">Excluir</button>` : ""}
              </div>`).join("")}
          </div>
        </div>`;

      body.querySelector("#f-pastoral").onsubmit = async e => {
        e.preventDefault();
        const d = Object.fromEntries(new FormData(e.target));
        const { data } = await lerArquivoBase64(body.querySelector("#inp-pastoral-foto"));
        await store.add("pastorais", {
          icone: d.icone, nome: d.nome, descricao: d.descricao,
          horario: d.horario || "", contato: d.contato || "", avisoDestaque: d.avisoDestaque || ""
        });
        if (data) {
          await store.add("galeria", { img: data, legenda: d.avisoDestaque || d.descricao, origem: d.nome, criadoEm: new Date().toISOString() });
        }
        toast("Pastoral cadastrada" + (data ? " e foto enviada para a Galeria!" : "!"));
        await reload?.();
        renderAba("pastorais", true);
      };
      body.querySelectorAll("[data-del]").forEach(b => {
        b.onclick = async () => { await store.remove("pastorais", b.dataset.del); await reload?.(); renderAba("pastorais", true); };
      });
      return;
    }

    // =========================================================================
    //  11. GALERIA — Upload + Layout Estilo Instagram
    // =========================================================================
    if (tabId === "galeria") {
      const lista = await store.list("galeria", forceRefresh).catch(() => []);
      body.innerHTML = `
        <div class="adm-card">
          <div class="adm-card-head"><h3>📷 Publicar na Galeria (Estilo Instagram)</h3></div>
          <form id="f-galeria">
            <div class="adm-grid-form">
              <div class="field"><label>Upload da Foto *</label><input type="file" id="inp-gal-file" accept="image/*" required></div>
              <div class="field"><label>Origem / Pastoral (opcional)</label><input name="origem" placeholder="Ex: Catequese, Matriz..."></div>
            </div>
            <div class="field"><label>Legenda / Informações</label><input name="legenda" placeholder="Conte um pouco sobre este momento..."></div>
            <button class="btn small" type="submit">+ Publicar na Galeria</button>
          </form>
        </div>
        <div class="adm-card">
          <div class="adm-card-head"><h3>Fotos (${lista.length})</h3></div>
          <div class="ig-grid">
            ${lista.map(f => `
              <div class="ig-card">
                <img src="${esc(f.img)}" alt="${esc(f.legenda || "")}">
                <div class="ig-overlay">
                  <strong>${esc(f.origem || "Paróquia Dom Bosco")}</strong>
                  <p>${esc(f.legenda || "")}</p>
                  <button class="adm-btn-danger" style="margin-top:.35rem;padding:.2rem .5rem;font-size:.7rem" data-del="${esc(f.id)}">Excluir</button>
                </div>
              </div>`).join("") || `<p class="muted">Nenhuma foto publicada.</p>`}
          </div>
        </div>`;

      body.querySelector("#f-galeria").onsubmit = async e => {
        e.preventDefault();
        const d = Object.fromEntries(new FormData(e.target));
        const { data } = await lerArquivoBase64(body.querySelector("#inp-gal-file"));
        if (!data) return toast("Selecione uma imagem.");
        await store.add("galeria", { img: data, legenda: d.legenda || "", origem: d.origem || "Paróquia Dom Bosco", criadoEm: new Date().toISOString() });
        toast("Foto publicada na Galeria!");
        await reload?.();
        renderAba("galeria", true);
      };
      body.querySelectorAll("[data-del]").forEach(b => {
        b.onclick = async () => { await store.remove("galeria", b.dataset.del); await reload?.(); renderAba("galeria", true); };
      });
      return;
    }

    // =========================================================================
    //  12. INSCRITOS (NEWSLETTER) — Impressão Timbrada + Exportar Planilha CSV
    // =========================================================================
    if (tabId === "newsletter") {
      const lista = await store.list("newsletter", forceRefresh).catch(() => []);
      body.innerHTML = `
        <div class="adm-card">
          <div class="adm-card-head">
            <h3>✉️ Inscritos (${lista.length})</h3>
            <div class="row">
              <button class="btn small" id="btn-print-inscritos">🖨️ Imprimir Timbrado</button>
              <button class="btn small dark" id="btn-export-csv">📊 Exportar Planilha (.csv)</button>
            </div>
          </div>
          ${lista.map(it => `
            <div class="adm-list-row">
              <div><strong>${esc(it.email)}</strong></div>
              <button class="adm-btn-danger" data-del="${esc(it.id)}">Excluir</button>
            </div>`).join("") || `<p class="muted">Nenhum inscrito.</p>`}
        </div>`;

      body.querySelector("#btn-print-inscritos").onclick = () => {
        const rows = lista.map((n, idx) => `<tr><td>${idx + 1}</td><td>${esc(n.email)}</td></tr>`).join("");
        imprimirTimbrado("Lista de Inscritos (E-mail)", `<table><thead><tr><th>#</th><th>E-mail</th></tr></thead><tbody>${rows || "<tr><td colspan='2'>Sem inscritos.</td></tr>"}</tbody></table>`, esc);
      };
      body.querySelector("#btn-export-csv").onclick = () => {
        const csv = "Email\n" + lista.map(n => `"${String(n.email).replace(/"/g, '""')}"`).join("\n");
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" }));
        a.download = "inscritos-paroquia-dom-bosco.csv";
        a.click();
      };
      body.querySelectorAll("[data-del]").forEach(b => {
        b.onclick = async () => { await store.remove("newsletter", b.dataset.del); await reload?.(); renderAba("newsletter", true); };
      });
      return;
    }

    // =========================================================================
    //  13. CONFIGURAÇÕES E PIX
    // =========================================================================
    if (tabId === "config") {
      const site = await store.getSite(forceRefresh).catch(() => ({}));
      body.innerHTML = `
        <div class="adm-card">
          <div class="adm-card-head"><h3>⚙️ Configurações e PIX</h3></div>
          <form id="f-cfg">
            <div class="field"><label>Aviso no topo</label><input name="mensagemTopo" value="${esc(site.mensagemTopo || "")}"></div>
            <div class="field"><label>Chave PIX</label><input name="pixChave" value="${esc(site.pixChave || "")}"></div>
            <button class="btn" type="submit">Salvar</button>
          </form>
        </div>`;
      body.querySelector("#f-cfg").onsubmit = async e => {
        e.preventDefault();
        await store.setSite(Object.fromEntries(new FormData(e.target)));
        toast("Salvo!");
        await reload?.();
      };
    }
  };

  app.querySelectorAll("[data-adm-tab]").forEach(btn => {
    btn.onclick = () => renderAba(btn.dataset.admTab, false);
  });

  await renderAba(abaAtiva, false);
}
