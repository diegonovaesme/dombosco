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

function injetarEstilosAdmin() {
  if (document.getElementById("psjb-admin-modern-css")) return;
  const st = document.createElement("style");
  st.id = "psjb-admin-modern-css";
  st.textContent = `
    .adm-wrap { max-width: 1120px; margin: 0 auto; padding-bottom: 2rem; }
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

    const simples = {
      oracoes: { titulo: "🙏 Orações", col: "oracoes", label: i => i.titulo },
      intencoes: { titulo: "✝️ Intenções", col: "intencoes", label: i => `${i.texto} · ${fmtDataBR(i.data)}` },
      divulgacoes: { titulo: "🖼️ Divulgações", col: "divulgacoes", label: i => i.titulo || "Sem título" },
      avisos: { titulo: "📌 Avisos", col: "avisos", label: i => i.titulo },
      agenda: { titulo: "📅 Agenda", col: "agenda", label: i => i.titulo },
      pedidos: { titulo: "🕯️ Pedidos", col: "pedidos", label: i => i.pedido },
      galeria: { titulo: "📷 Galeria", col: "galeria", label: i => i.legenda || "Sem legenda" },
      newsletter: { titulo: "✉️ Inscritos", col: "newsletter", label: i => i.email }
    };

    if (simples[tabId]) {
      const cfg = simples[tabId];
      const lista = await store.list(cfg.col, forceRefresh).catch(() => []);
      body.innerHTML = `
        <div class="adm-card">
          <div class="adm-card-head"><h3>${cfg.titulo} (${lista.length})</h3></div>
          ${lista.map(item => `
            <div class="adm-list-row">
              <div><strong>${esc(cfg.label(item))}</strong></div>
              <button class="adm-btn-danger" data-del="${esc(item.id)}">Excluir</button>
            </div>`).join("") || `<p class="muted">Nenhum registro.</p>`}
        </div>`;
      body.querySelectorAll("[data-del]").forEach(b => {
        b.onclick = async () => {
          await store.remove(cfg.col, b.dataset.del);
          await reload?.();
          renderAba(tabId, true);
        };
      });
      return;
    }

    if (tabId === "horarios") {
      const lista = await store.list("horarios", forceRefresh).catch(() => []);
      const base = lista.length ? lista : HORARIOS_PADRAO;
      body.innerHTML = `<div class="adm-card"><div class="adm-card-head"><h3>🕐 Horários (${base.length})</h3></div>${base.map(h => `<div class="adm-list-row"><div><strong>${esc(h.tipo)}</strong> — ${esc(h.local)} · ${esc(h.horarios)}</div></div>`).join("")}</div>`;
      return;
    }

    if (tabId === "pastorais") {
      const lista = await store.list("pastorais", forceRefresh).catch(() => []);
      const base = lista.length ? lista : PASTORAIS_PADRAO;
      body.innerHTML = `<div class="adm-card"><div class="adm-card-head"><h3>👥 Pastorais (${base.length})</h3></div>${base.map(p => `<div class="adm-list-row"><div><strong>${esc(p.nome)}</strong></div></div>`).join("")}</div>`;
      return;
    }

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