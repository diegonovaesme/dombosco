// Camada de dados: usa Firebase quando configurado; senão, "modo demonstração" (localStorage).
import { CONFIG } from "./config.js";

const fbCfg = CONFIG.firebase || {};
export const MODE = fbCfg.apiKey && fbCfg.projectId ? "firebase" : "demo";

let _fb = null;
async function fb() {
  if (_fb) return _fb;
  const base = "https://www.gstatic.com/firebasejs/10.14.1/";
  const [app, fs, au] = await Promise.all([
    import(base + "firebase-app.js"),
    import(base + "firebase-firestore.js"),
    import(base + "firebase-auth.js")
  ]);
  const a = app.initializeApp(fbCfg);
  const auth = au.getAuth(a);
  await auth.authStateReady();
  _fb = { fs, au, db: fs.getFirestore(a), auth };
  return _fb;
}

const LS = "psjb:";
const lsGet = (k, d) => { try { return JSON.parse(localStorage.getItem(LS + k)) ?? d; } catch { return d; } };
const lsSet = (k, v) => localStorage.setItem(LS + k, JSON.stringify(v));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

// ----- Cache Instantâneo (Stale-While-Revalidate) -----
const CACHE_PREFIX = "psjb-cache-v1:";
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutos de frescor antes de revalidar
const COLECOES_SEM_CACHE = new Set(["pedidos", "intencoes", "newsletter"]);

function lerCacheLocal(chave) {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + chave);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function salvarCacheLocal(chave, dados) {
  try {
    localStorage.setItem(
      CACHE_PREFIX + chave,
      JSON.stringify({ ts: Date.now(), dados })
    );
  } catch { }
}

export function limparCache(chave = null) {
  try {
    if (chave) {
      localStorage.removeItem(CACHE_PREFIX + chave);
      return;
    }
    Object.keys(localStorage)
      .filter(k => k.startsWith(CACHE_PREFIX))
      .forEach(k => localStorage.removeItem(k));
  } catch { }
}

export async function listComCache(chave, fetcherRemoto, forcar = false) {
  const cached = lerCacheLocal(chave);
  const expirado = !cached || (Date.now() - cached.ts > CACHE_TTL_MS);

  // Entrega imediata do cache para conteúdo público e revalida em segundo plano se expirado
  if (cached && !forcar) {
    if (expirado) {
      fetcherRemoto()
        .then(novos => { if (novos !== undefined) salvarCacheLocal(chave, novos); })
        .catch(() => { });
    }
    return cached.dados;
  }

  // Busca remota com timeout de segurança de 12s
  const timeout = new Promise((_, reject) =>
    setTimeout(() => reject(new Error("Timeout de rede ao consultar dados")), 12000)
  );

  try {
    const dados = await Promise.race([fetcherRemoto(), timeout]);
    salvarCacheLocal(chave, dados);
    return dados;
  } catch (err) {
    if (cached && !forcar) return cached.dados;
    throw err;
  }
}

function seedDemo() {
  if (lsGet("seeded", false)) return;
  const now = new Date();
  const iso = (d, h, m) => {
    const x = new Date(d);
    x.setHours(h, m, 0, 0);
    const p = n => String(n).padStart(2, "0");
    return `${x.getFullYear()}-${p(x.getMonth() + 1)}-${p(x.getDate())}T${p(h)}:${p(m)}`;
  };
  const d = n => { const x = new Date(now); x.setDate(x.getDate() + n); return x; };
  lsSet("avisos", [
    { id: uid(), titulo: "Exemplo: Reunião de pais da Catequese", texto: "Este é um aviso de exemplo. Ele some sozinho depois da data e hora marcadas.", quando: iso(d(3), 19, 30), local: "Salão paroquial", fixo: true },
    { id: uid(), titulo: "Exemplo: Aviso sem data", texto: "Avisos sem data ficam no mural até você apagá-los pelo painel.", quando: "", local: "", fixo: false }
  ]);
  lsSet("agenda", [
    { id: uid(), titulo: "Exemplo: Noite de Louvor", quando: iso(d(5), 20, 0), local: "Matriz", desc: "Evento de exemplo da agenda.", pastoral: "Grupo de Oração" },
    { id: uid(), titulo: "Exemplo: Festa da comunidade", quando: iso(d(12), 12, 0), local: "Pátio da paróquia", desc: "Almoço e atividades para toda a família.", pastoral: "Eventos" }
  ]);
  lsSet("seeded", true);
}
if (MODE === "demo") seedDemo();

// ----- Leitura/escrita genérica -----
export async function list(col, force = false) {
  if (MODE === "demo") return lsGet(col, []);

  const buscarFirestore = async () => {
    const { fs, db } = await fb();
    const snap = await fs.getDocs(fs.collection(db, col));
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  };

  // Coleções administrativas (pedidos, intenções, newsletter) sempre buscam dados frescos do servidor
  if (COLECOES_SEM_CACHE.has(col)) {
    return await buscarFirestore();
  }

  return listComCache(`col:${col}`, buscarFirestore, force);
}

export async function add(col, data) {
  data = { ...data, criadoEm: new Date().toISOString() };
  if (MODE === "demo") {
    const arr = lsGet(col, []);
    const item = { id: uid(), ...data };
    arr.push(item);
    lsSet(col, arr);
    return item.id;
  }
  const { fs, db } = await fb();
  const ref = await fs.addDoc(fs.collection(db, col), data);
  limparCache(`col:${col}`);
  return ref.id;
}

export async function update(col, id, data) {
  if (MODE === "demo") {
    const arr = lsGet(col, []).map(i => i.id === id ? { ...i, ...data } : i);
    lsSet(col, arr);
    return;
  }
  const { fs, db } = await fb();
  await fs.updateDoc(fs.doc(db, col, id), data);
  limparCache(`col:${col}`);
}

export async function remove(col, id) {
  if (MODE === "demo") {
    lsSet(col, lsGet(col, []).filter(i => i.id !== id));
    return;
  }
  const { fs, db } = await fb();
  await fs.deleteDoc(fs.doc(db, col, id));
  limparCache(`col:${col}`);
}

// ----- Configurações editáveis do site -----
let _cfgCache = null;
export async function getSite(force = false) {
  if (_cfgCache && !force) return _cfgCache;
  let saved = {};
  try {
    if (MODE === "demo") {
      saved = lsGet("site", {});
    } else {
      saved = await listComCache("config:site", async () => {
        const { fs, db } = await fb();
        const s = await fs.getDoc(fs.doc(db, "config", "site"));
        return s.exists() ? s.data() : {};
      }, force);
    }
  } catch (e) {
    console.warn("config:", e);
    if (_cfgCache) return _cfgCache;
  }
  _cfgCache = { ...CONFIG.padrao, ...saved };
  return _cfgCache;
}

export async function setSite(obj) {
  let cur = _cfgCache || { ...CONFIG.padrao };
  try {
    cur = await getSite(true);
  } catch { }

  const novo = { ...cur, ...obj };
  if (MODE === "demo") {
    lsSet("site", novo);
  } else {
    const { fs, db } = await fb();
    await fs.setDoc(fs.doc(db, "config", "site"), novo, { merge: true });
    salvarCacheLocal("config:site", novo);
  }
  _cfgCache = novo;
}

// ----- Login do painel -----
export const auth = {
  async login(email, senha) {
    limparCache();
    _cfgCache = null;
    if (MODE === "demo") {
      if (senha === CONFIG.demoSenha) {
        sessionStorage.setItem("psjb-admin", "1");
        return { email: "demo@local" };
      }
      throw new Error("Senha incorreta.");
    }
    const { au, auth: a } = await fb();
    const r = await au.signInWithEmailAndPassword(a, email, senha);
    return r.user;
  },
  async logout() {
    limparCache();
    _cfgCache = null;
    if (MODE === "demo") {
      sessionStorage.removeItem("psjb-admin");
      return;
    }
    const { au, auth: a } = await fb();
    await au.signOut(a);
  },
  async current() {
    if (MODE === "demo") {
      return sessionStorage.getItem("psjb-admin") ? { email: "demo@local" } : null;
    }
    const { auth: a } = await fb();
    await a.authStateReady();
    return a.currentUser;
  }
};