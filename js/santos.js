const VATICAN_NEWS_URL = "https://www.vaticannews.va/pt/santo-do-dia.html";
const VATICAN_NEWS_LOGO = "https://www.vaticannews.va/etc/designs/vatican-news/release/library/main/images/vatican-news-share.png";

const MESES_NOMES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
];

const MESES_ABREV = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"];

const MARTIROLOGIO_ANUAL = {
  "01-01": "Santa Maria, Mãe de Deus",
  "01-02": "São Basílio Magno e São Gregório Nazianzeno",
  "01-03": "Santíssimo Nome de Jesus",
  "01-06": "Santos Reis Magos (Epifania)",
  "01-07": "São Raimundo de Peñafort",
  "01-13": "Santo Hilário de Poitiers",
  "01-17": "Santo Antão, Abade",
  "01-20": "São Sebastião, Mártir",
  "01-21": "Santa Inês, Virgem e Mártir",
  "01-22": "São Vicente, Diácono e Mártir",
  "01-24": "São Francisco de Sales",
  "01-25": "Conversão de São Paulo Apóstolo",
  "01-26": "São Timóteo e São Tito",
  "01-27": "Santa Ângela Mérici",
  "01-28": "São Tomás de Aquino",
  "01-31": "São João Bosco (Padroeiro da Paróquia)",
  "02-02": "Apresentação do Senhor (Nossa Senhora das Candeias)",
  "02-03": "São Brás, Bispo e Mártir",
  "02-05": "Santa Águeda, Virgem e Mártir",
  "02-06": "São Paulo Miki e Companheiros Mártires",
  "02-08": "Santa Josefina Bakhita",
  "02-10": "Santa Escolástica",
  "02-11": "Nossa Senhora de Lourdes",
  "02-14": "São Cirilo e São Metódio",
  "02-17": "Sete Santos Fundadores dos Servitas",
  "02-21": "São Pedro Damião",
  "02-22": "Cátedra de São Pedro Apóstolo",
  "02-23": "São Policarpo, Bispo e Mártir",
  "03-04": "São Casimiro",
  "03-07": "Santa Perpétua e Santa Felicidade",
  "03-08": "São João de Deus",
  "03-09": "Santa Francisca Romana",
  "03-17": "São Patrício, Bispo",
  "03-18": "São Cirilo de Jerusalém",
  "03-19": "São José, Esposo da Virgem Maria",
  "03-23": "São Toríbio de Mogrovejo",
  "03-25": "Anunciação do Senhor",
  "04-02": "São Francisco de Paula",
  "04-04": "Santo Isidoro de Sevilha",
  "04-05": "São Vicente Ferrer",
  "04-07": "São João Batista de La Salle",
  "04-11": "Santo Estanislau, Bispo e Mártir",
  "04-13": "São Martinho I, Papa e Mártir",
  "04-21": "Santo Anselmo",
  "04-23": "São Jorge, Mártir",
  "04-24": "São Fiel de Sigmaringa",
  "04-25": "São Marcos, Evangelista",
  "04-28": "São Pedro Chanel e São Luís Maria Grignion de Montfort",
  "04-29": "Santa Catarina de Sena",
  "04-30": "São Pio V, Papa",
  "05-01": "São José Operário",
  "05-02": "Santo Atanásio, Bispo e Doutor",
  "05-03": "São Filipe e São Tiago, Apóstolos",
  "05-06": "São Domingos Sávio",
  "05-12": "Santos Nereu, Aquiles e São Pancrácio",
  "05-13": "Nossa Senhora de Fátima",
  "05-14": "São Matias, Apóstolo",
  "05-18": "São João I, Papa e Mártir",
  "05-20": "São Bernardino de Sena",
  "05-22": "Santa Rita de Cássia",
  "05-24": "Nossa Senhora Auxiliadora",
  "05-25": "São Beda Venerável e São Gregório VII",
  "05-26": "São Filipe Néri",
  "05-27": "Santo Agostinho de Cantuária",
  "05-31": "Visitação de Nossa Senhora",
  "06-01": "São Justino, Mártir",
  "06-03": "São Carlos Lwanga e Companheiros",
  "06-05": "São Bonifácio, Bispo e Mártir",
  "06-06": "São Norberto",
  "06-09": "Santo Efrém",
  "06-11": "São Barnabé, Apóstolo",
  "06-13": "Santo Antônio de Pádua",
  "06-19": "São Romualdo",
  "06-21": "São Luís Gonzaga",
  "06-22": "São Paulino de Nola, São João Fisher e São Tomás More",
  "06-24": "Nascimento de São João Batista",
  "06-27": "São Cirilo de Alexandria",
  "06-28": "Santo Irineu, Bispo e Mártir",
  "06-29": "São Pedro e São Paulo, Apóstolos",
  "07-03": "São Tomé, Apóstolo",
  "07-04": "Santa Isabel de Portugal",
  "07-06": "Santa Maria Goretti",
  "07-09": "Santa Paulina do Coração Agonizante de Jesus",
  "07-11": "São Bento, Abade",
  "07-13": "Santo Henrique",
  "07-14": "São Camilo de Lellis",
  "07-15": "São Boaventura, Bispo e Doutor",
  "07-16": "Nossa Senhora do Carmo",
  "07-20": "Santo Apolinário",
  "07-21": "São Lourenço de Brindisi",
  "07-22": "Santa Maria Madalena",
  "07-23": "Santa Brígida",
  "07-25": "São Tiago Maior, Apóstolo",
  "07-26": "São Joaquim e Sant'Ana",
  "07-29": "Santa Marta, Maria e Lázaro",
  "07-30": "São Pedro Crisólogo",
  "07-31": "Santo Inácio de Loyola",
  "08-01": "Santo Afonso Maria de Ligório",
  "08-04": "São João Maria Vianney (Cura d'Ars)",
  "08-06": "Transfiguração do Senhor",
  "08-08": "São Domingos de Gusmão",
  "08-09": "Santa Teresa Benedita da Cruz (Edith Stein)",
  "08-10": "São Lourenço, Diácono e Mártir",
  "08-11": "Santa Clara de Assis",
  "08-14": "São Maximiliano Maria Kolbe",
  "08-15": "Assunção de Nossa Senhora",
  "08-16": "Santo Estêvão da Hungria",
  "08-20": "São Bernardo, Abade e Doutor",
  "08-21": "São Pio X, Papa",
  "08-22": "Nossa Senhora Rainha",
  "08-23": "Santa Rosa de Lima",
  "08-24": "São Bartolomeu, Apóstolo",
  "08-25": "São Luís IX e São José de Calasanz",
  "08-27": "Santa Mônica",
  "08-28": "Santo Agostinho, Bispo e Doutor",
  "08-29": "Martírio de São João Batista",
  "09-03": "São Gregório Magno, Papa e Doutor",
  "09-05": "Santa Teresa de Calcutá",
  "09-08": "Natividade de Nossa Senhora",
  "09-09": "São Pedro Claver",
  "09-12": "Santíssimo Nome de Maria",
  "09-13": "São João Crisóstomo",
  "09-14": "Exaltação da Santa Cruz",
  "09-15": "Nossa Senhora das Dores",
  "09-16": "São Cornélio e São Cipriano",
  "09-17": "São Roberto Belarmino",
  "09-19": "São Januário",
  "09-20": "Santo André Kim Taegon e Companheiros",
  "09-21": "São Mateus, Apóstolo e Evangelista",
  "09-23": "São Pio de Pietrelcina (Padre Pio)",
  "09-26": "São Cosme e São Damião",
  "09-27": "São Vicente de Paulo",
  "09-29": "Santos Arcanjos Miguel, Gabriel e Rafael",
  "09-30": "São Jerônimo",
  "10-01": "Santa Teresinha do Menino Jesus",
  "10-02": "Santos Anjos da Guarda",
  "10-04": "São Francisco de Assis",
  "10-05": "Santa Faustina Kowalska",
  "10-07": "Nossa Senhora do Rosário",
  "10-11": "São João XXIII, Papa",
  "10-12": "Nossa Senhora da Conceição Aparecida",
  "10-15": "Santa Teresa de Jesus (Ávila)",
  "10-16": "Santa Edwiges e Santa Margarida Maria Alacoque",
  "10-17": "Santo Inácio de Antioquia",
  "10-18": "São Lucas, Evangelista",
  "10-22": "São João Paulo II, Papa",
  "10-24": "Santo Antônio Maria Claret",
  "10-25": "Santo Antônio de Sant'Ana Galvão (Frei Galvão)",
  "10-28": "São Simão e São Judas Tadeu, Apóstolos",
  "11-01": "Solenidade de Todos os Santos",
  "11-02": "Comemoração de Todos os Fiéis Defuntos",
  "11-03": "São Martinho de Porres",
  "11-04": "São Carlos Borromeu",
  "11-09": "Dedicação da Basílica de Latrão",
  "11-10": "São Leão Magno, Papa e Doutor",
  "11-11": "São Martinho de Tours",
  "11-12": "São Josafá",
  "11-15": "Santo Alberto Magno",
  "11-16": "Santa Margarida da Escócia e Santa Gertrudes",
  "11-17": "Santa Isabel da Hungria",
  "11-19": "Santos Roque González, Afonso Rodríguez e João del Castillo",
  "11-21": "Apresentação de Nossa Senhora",
  "11-22": "Santa Cecília, Virgem e Mártir",
  "11-23": "São Clemente I e São Columbano",
  "11-24": "Santo André Dung-Lac e Companheiros",
  "11-25": "Santa Catarina de Alexandria",
  "11-30": "Santo André, Apóstolo",
  "12-03": "São Francisco Xavier",
  "12-04": "São João Damasceno",
  "12-05": "São Sabas, Abade",
  "12-06": "São Nicolau, Bispo",
  "12-07": "Santo Ambrósio, Bispo e Doutor",
  "12-08": "Imaculada Conceição de Nossa Senhora",
  "12-09": "São João Diego",
  "12-12": "Nossa Senhora de Guadalupe",
  "12-13": "Santa Luzia, Virgem e Mártir",
  "12-14": "São João da Cruz",
  "12-21": "São Pedro Canísio",
  "12-23": "São João Câncio",
  "12-25": "Natal de Nosso Senhor Jesus Cristo",
  "12-26": "Santo Estêvão, Primeiro Mártir",
  "12-27": "São João, Apóstolo e Evangelista",
  "12-28": "Santos Inocentes, Mártires",
  "12-29": "São Tomás Becket",
  "12-31": "São Silvestre I, Papa"
};

function tituloSantoValido(nome) {
  if (!nome) return false;
  const n = String(nome).trim();
  if (n.length < 4) return false;
  return !/(vida cristã|província franciscana|santo do dia e a sua história|calendário dos santos|^santo do dia$|^santos do dia$|^vatican news$)/i.test(n);
}

function fotoEhGenericaVatican(url) {
  if (!url) return true;
  const u = String(url).toLowerCase();
  return u.includes("vatican-news-share") || u.includes("logo") || u.includes("default") || u.includes("og-image");
}

function aplicarFotoNoCirculo(imgEl, urlFoto, altTexto) {
  if (!imgEl) return;
  if (urlFoto && !fotoEhGenericaVatican(urlFoto)) {
    imgEl.classList.remove("fallback-vn");
    imgEl.src = urlFoto;
    imgEl.alt = altTexto;
    imgEl.onerror = () => {
      imgEl.onerror = null;
      imgEl.classList.add("fallback-vn");
      imgEl.src = VATICAN_NEWS_LOGO;
      imgEl.alt = "Vatican News";
    };
  } else {
    imgEl.classList.add("fallback-vn");
    imgEl.src = VATICAN_NEWS_LOGO;
    imgEl.alt = "Vatican News";
  }
}

async function buscarWikipediaSanto(nomeSanto) {
  if (!nomeSanto || !tituloSantoValido(nomeSanto)) return null;
  const limpo = String(nomeSanto)
    .split(/[,;(]/)[0]
    .replace(/^(memória de|festa de|solenidade de|comemoração de)\s+/i, "")
    .trim();

  const tentativas = [limpo];
  if (/ e /i.test(limpo)) {
    tentativas.push(limpo.split(/ e /i)[0].trim());
  }

  for (const termo of [...new Set(tentativas)]) {
    if (!termo || termo.length < 3) continue;
    try {
      const res = await fetch(`https://pt.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(termo)}`);
      if (!res.ok) continue;
      const data = await res.json();
      if (data && data.type !== "disambiguation" && (data.extract || data.thumbnail?.source)) {
        return {
          nome: nomeSanto,
          foto: data.originalimage?.source || data.thumbnail?.source || "",
          historia: data.extract ? [data.extract] : []
        };
      }
    } catch { }
  }
  return null;
}

function injetarEstilosMisticos() {
  if (document.getElementById("psjb-santos-mistico-css")) return;
  const st = document.createElement("style");
  st.id = "psjb-santos-mistico-css";
  st.textContent = `
    .st-hero-mistico {
      position: relative;
      overflow: hidden;
      background: radial-gradient(circle at 85% 18%, rgba(201,143,10,.22), transparent 52%),
                  linear-gradient(145deg, #12151C 0%, #1c212e 60%, #14171f 100%);
      color: #f8f5ec;
      border: 1px solid rgba(201,143,10,.45);
      border-radius: 22px;
      padding: 1.65rem;
      box-shadow: 0 22px 48px -20px rgba(18,21,28,.55);
      margin-bottom: 1.4rem;
    }
    .st-hero-mistico::before {
      content: "✦";
      position: absolute;
      right: 1.4rem;
      top: 1rem;
      font-size: 2.2rem;
      color: rgba(244,196,78,.22);
      pointer-events: none;
    }
    .st-halo-wrap {
      position: relative;
      width: 156px;
      height: 156px;
      flex-shrink: 0;
      display: grid;
      place-items: center;
    }
    .st-halo-ring {
      position: absolute;
      inset: 0;
      border-radius: 50%;
      border: 1.5px dashed rgba(244,196,78,.55);
      animation: stSpinHalo 36s linear infinite;
    }
    @keyframes stSpinHalo { to { transform: rotate(360deg); } }
    .st-halo-img {
      width: 138px;
      height: 138px;
      border-radius: 50%;
      object-fit: cover;
      object-position: center top;
      border: 3px solid #F4C44E;
      box-shadow: 0 0 28px rgba(244,196,78,.35);
      background: #1b1f29;
      position: relative;
      z-index: 1;
    }
    .st-halo-img.fallback-vn {
      object-fit: contain;
      object-position: center center;
      padding: 16px;
      background: #b5191d;
    }
    .st-badge-sacra {
      display: inline-flex;
      align-items: center;
      gap: .4rem;
      background: rgba(244,196,78,.16);
      border: 1px solid rgba(244,196,78,.42);
      color: #F4C44E;
      font-size: .78rem;
      font-weight: 700;
      letter-spacing: .8px;
      text-transform: uppercase;
      padding: .28rem .75rem;
      border-radius: 999px;
    }
    .st-historia-box {
      margin-top: 1.3rem;
      padding-top: 1.15rem;
      border-top: 1px solid rgba(244,196,78,.2);
      color: #ece6d8;
      line-height: 1.8;
      font-size: 1.01rem;
    }
    .st-historia-box p:first-child::first-letter {
      float: left;
      font-family: Georgia, "Times New Roman", serif;
      font-size: 2.85rem;
      line-height: .88;
      padding-right: .55rem;
      padding-top: .12rem;
      color: #F4C44E;
      font-weight: 700;
    }
    .st-mes-pills {
      display: flex;
      flex-wrap: wrap;
      gap: .4rem;
      margin-bottom: 1rem;
    }
    @media (max-width: 640px) {
      .st-mes-pills { flex-wrap: nowrap; overflow-x: auto; padding-bottom: .3rem; }
    }
    .st-mes-pills button {
      border: 1px solid rgba(18,21,28,.14);
      background: #faf8f2;
      color: #3a3220;
      font-weight: 700;
      font-size: .8rem;
      padding: .42rem .75rem;
      border-radius: 999px;
      cursor: pointer;
      white-space: nowrap;
      transition: all .18s ease;
    }
    .st-mes-pills button:hover {
      border-color: #C98F0A;
      background: #fff7e0;
    }
    .st-mes-pills button.on {
      background: #12151C;
      color: #F4C44E;
      border-color: #12151C;
      box-shadow: 0 4px 12px rgba(18,21,28,.2);
    }
    .st-ano-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
      gap: .85rem;
    }
    .st-santo-tile {
      position: relative;
      display: flex;
      align-items: center;
      gap: .85rem;
      padding: .85rem 1rem;
      border-radius: 16px;
      background: linear-gradient(180deg, #ffffff 0%, #fcfaf3 100%);
      border: 1px solid rgba(201,143,10,.24);
      cursor: pointer;
      text-align: left;
      transition: transform .18s ease, box-shadow .18s ease, border-color .18s ease;
    }
    .st-santo-tile:hover {
      transform: translateY(-2px);
      border-color: #C98F0A;
      box-shadow: 0 12px 24px -14px rgba(140,98,0,.35);
    }
    .st-santo-tile.hoje {
      background: linear-gradient(135deg, #fff9e6 0%, #f9ecc4 100%);
      border: 1.5px solid #C98F0A;
    }
    .st-tile-medalha {
      width: 52px;
      height: 52px;
      border-radius: 14px;
      background: #12151C;
      color: #F4C44E;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      border: 1px solid rgba(244,196,78,.4);
    }
    .st-tile-medalha b { font-size: 1.12rem; line-height: 1; }
    .st-tile-medalha small { font-size: .68rem; letter-spacing: .6px; opacity: .9; margin-top: 2px; }
    .st-modal-bg {
      position: fixed;
      inset: 0;
      background: rgba(12,14,20,.74);
      backdrop-filter: blur(4px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1rem;
      z-index: 9999;
    }
    .st-modal-card {
      max-width: 580px;
      width: 100%;
      max-height: 88vh;
      overflow-y: auto;
      background: #fffdf8;
      border: 1.5px solid #C98F0A;
      border-radius: 22px;
      padding: 1.5rem;
      box-shadow: 0 25px 60px rgba(0,0,0,.45);
      position: relative;
    }
    .st-modal-foto {
      width: 84px;
      height: 84px;
      border-radius: 50%;
      object-fit: cover;
      object-position: center top;
      border: 2.5px solid #C98F0A;
      background: #fff;
      flex-shrink: 0;
    }
    .st-modal-foto.fallback-vn {
      object-fit: contain;
      object-position: center center;
      padding: 10px;
      background: #b5191d;
    }
  `;
  document.head.appendChild(st);
}

export async function renderSantos(app, { esc, SANTOS }) {
  injetarEstilosMisticos();

  const hoje = new Date();
  const isoHoje = new Date(hoje.getTime() - hoje.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const mmdd = isoHoje.slice(5, 10);
  const mesAtualNum = hoje.getMonth() + 1;
  const cacheKey = `psjb-vatican-santo-v2-${mmdd}`;

  const catalogoAnual = { ...MARTIROLOGIO_ANUAL, ...(SANTOS || {}) };
  const santoLocal = tituloSantoValido(catalogoAnual[mmdd]) ? catalogoAnual[mmdd] : "Santo do Dia";

  const dataFormatada = hoje.toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  app.innerHTML = `
    <div style="display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:.6rem;margin-bottom:.9rem">
      <div>
        <h1 class="page-title" style="margin-bottom:.15rem">☀️ Santo do Dia</h1>
        <p class="page-sub" style="text-transform:capitalize;margin:0">${esc(dataFormatada)}</p>
      </div>
      <a class="btn small ghost" href="${VATICAN_NEWS_URL}" target="_blank" rel="noopener">🇻🇦 Vatican News ↗</a>
    </div>

    <article class="st-hero-mistico" id="santo-dia-card">
      <div style="display:flex;flex-wrap:wrap;gap:1.35rem;align-items:center">
        <div class="st-halo-wrap">
          <div class="st-halo-ring"></div>
          <img id="st-foto" class="st-halo-img fallback-vn" src="${VATICAN_NEWS_LOGO}" alt="${esc(santoLocal)}">
        </div>
        <div style="flex:1;min-width:240px">
          <span class="st-badge-sacra">✦ Memória Litúrgica de Hoje</span>
          <h2 id="st-nome" style="margin:.55rem 0 .35rem;font-size:1.6rem;color:#fff;font-family:Georgia,serif">${esc(santoLocal)}</h2>
          <p id="st-status" style="color:#d4cbb8;font-size:.92rem;margin:0">Consultando hagiografia oficial no Vatican News...</p>
        </div>
      </div>
      <div class="st-historia-box" id="st-historia"></div>
      <div style="margin-top:1rem;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:.5rem;font-size:.82rem;color:#c9bfa9">
        <span id="st-fonte">Fonte oficial: <a href="${VATICAN_NEWS_URL}" target="_blank" rel="noopener" style="color:#F4C44E;text-decoration:underline">Vatican News — Santo do Dia ↗</a></span>
        <span>“Sede santos, porque Eu sou santo.” (1Pd 1,16)</span>
      </div>
    </article>

    <section class="card" style="border:1px solid rgba(201,143,10,.3);background:linear-gradient(180deg,#fffdf8 0%,#fbf7ec 100%)">
      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.75rem;margin-bottom:.9rem">
        <div>
          <span class="pill dest">📜 Santoral Católico</span>
          <h3 style="margin:.35rem 0 0;font-family:Georgia,serif;font-size:1.25rem">Santos de Todos os Meses do Ano</h3>
        </div>
        <input id="st-busca" type="search" placeholder="Buscar santo ou data (ex.: 31/01, Bosco, Maria)..." style="max-width:310px">
      </div>

      <div class="st-mes-pills" id="st-meses-tabs">
        <button type="button" data-mes="all">Todos (${Object.keys(catalogoAnual).length})</button>
        ${MESES_NOMES.map((nomeMes, i) => {
          const mStr = String(i + 1).padStart(2, "0");
          return `<button type="button" class="${i + 1 === mesAtualNum ? "on" : ""}" data-mes="${mStr}">${nomeMes}</button>`;
        }).join("")}
      </div>

      <div id="st-lista-calendario" class="st-ano-grid"></div>
    </section>
  `;

  let dadosSanto = null;
  try {
    const raw = localStorage.getItem(cacheKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && tituloSantoValido(parsed.nome) && Array.isArray(parsed.historia) && parsed.historia.length) {
        dadosSanto = parsed;
      }
    }
  } catch { }

  if (!dadosSanto) {
    try {
      const res = await fetch(`./api/santo.php?data=${encodeURIComponent(isoHoje)}`);
      if (res.ok) {
        const json = await res.json();
        if (json && tituloSantoValido(json.nome)) {
          dadosSanto = {
            ...json,
            foto: fotoEhGenericaVatican(json.foto) ? "" : json.foto
          };
        }
      }
    } catch { }
  }

  if (!dadosSanto || !dadosSanto.foto || !dadosSanto.historia?.length) {
    const wiki = await buscarWikipediaSanto(dadosSanto?.nome || santoLocal);
    if (wiki) {
      dadosSanto = {
        nome: tituloSantoValido(dadosSanto?.nome) ? dadosSanto.nome : wiki.nome,
        foto: dadosSanto?.foto || wiki.foto || "",
        historia: (dadosSanto?.historia?.length) ? dadosSanto.historia : wiki.historia,
        fonte: dadosSanto?.fonte || VATICAN_NEWS_URL
      };
    }
  }

  if (dadosSanto && tituloSantoValido(dadosSanto.nome) && dadosSanto.historia?.length) {
    try { localStorage.setItem(cacheKey, JSON.stringify(dadosSanto)); } catch { }
  }

  const elNome = app.querySelector("#st-nome");
  const elFoto = app.querySelector("#st-foto");
  const elHistoria = app.querySelector("#st-historia");
  const elStatus = app.querySelector("#st-status");
  const elFonte = app.querySelector("#st-fonte");

  if (elStatus) elStatus.remove();

  const nomeFinal = tituloSantoValido(dadosSanto?.nome) ? dadosSanto.nome : santoLocal;
  elNome.textContent = nomeFinal;
  aplicarFotoNoCirculo(elFoto, dadosSanto?.foto || "", nomeFinal);

  if (Array.isArray(dadosSanto?.historia) && dadosSanto.historia.length) {
    elHistoria.innerHTML = dadosSanto.historia.map(p => `<p style="margin-bottom:.9rem">${esc(p)}</p>`).join("");
  } else {
    elHistoria.innerHTML = `<p>Hoje a Igreja celebra <b>${esc(nomeFinal)}</b>. Que seu exemplo de fidelidade ao Evangelho, oração e caridade ilumine a caminhada de toda a nossa comunidade paroquial. Rogai por nós!</p>`;
  }

  const urlFonteFinal = dadosSanto?.fonte || VATICAN_NEWS_URL;
  elFonte.innerHTML = `Fonte oficial: <a href="${esc(urlFonteFinal)}" target="_blank" rel="noopener" style="color:#F4C44E;text-decoration:underline">Vatican News — Santo do Dia ↗</a>`;

  const abrirModalSanto = async (chaveMMDD, nomeSantoItem) => {
    const [m, d] = chaveMMDD.split("-");
    const mesExtenso = MESES_NOMES[Number(m) - 1] || "";
    const urlVaticanDia = `https://www.vaticannews.va/pt/santo-do-dia/${m}/${d}.html`;

    const modal = document.createElement("div");
    modal.className = "st-modal-bg";
    modal.innerHTML = `
      <div class="st-modal-card" role="dialog" aria-modal="true">
        <button type="button" id="st-modal-fechar" aria-label="Fechar"
          style="position:absolute;right:1rem;top:1rem;border:0;background:#12151C;color:#F4C44E;width:32px;height:32px;border-radius:50%;cursor:pointer;font-weight:700">✕</button>
        <div style="display:flex;gap:1rem;align-items:center;margin-bottom:1rem">
          <img id="st-m-foto" class="st-modal-foto fallback-vn" src="${VATICAN_NEWS_LOGO}" alt="${esc(nomeSantoItem)}">
          <div>
            <span class="pill dest">✦ ${Number(d)} de ${esc(mesExtenso)}</span>
            <h3 style="margin:.35rem 0 0;font-family:Georgia,serif;font-size:1.3rem;color:#12151C">${esc(nomeSantoItem)}</h3>
          </div>
        </div>
        <div id="st-m-bio" style="line-height:1.72;color:#2b261c;font-size:.98rem">
          <p class="muted">Carregando vida e espiritualidade...</p>
        </div>
        <div style="margin-top:1.1rem;padding-top:.85rem;border-top:1px solid #eadcb8;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:.5rem">
          <a class="btn small" href="${urlVaticanDia}" target="_blank" rel="noopener">🇻🇦 Ler no Vatican News ↗</a>
          <button type="button" class="btn small ghost" id="st-modal-ok">Fechar</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const fechar = () => modal.remove();
    modal.querySelector("#st-modal-fechar").onclick = fechar;
    modal.querySelector("#st-modal-ok").onclick = fechar;
    modal.onclick = e => { if (e.target === modal) fechar(); };

    let info = null;
    try {
      const r = await fetch(`./api/santo.php?data=2026-${m}-${d}`);
      if (r.ok) {
        const j = await r.json();
        if (j && (j.foto || j.historia?.length)) {
          info = { ...j, foto: fotoEhGenericaVatican(j.foto) ? "" : j.foto };
        }
      }
    } catch { }

    if (!info || !info.foto || !info.historia?.length) {
      const wikiItem = await buscarWikipediaSanto(nomeSantoItem);
      if (wikiItem) {
        info = {
          foto: info?.foto || wikiItem.foto || "",
          historia: info?.historia?.length ? info.historia : wikiItem.historia
        };
      }
    }

    const mFoto = modal.querySelector("#st-m-foto");
    const mBio = modal.querySelector("#st-m-bio");
    aplicarFotoNoCirculo(mFoto, info?.foto || "", nomeSantoItem);
    if (mBio) {
      if (info?.historia?.length) {
        mBio.innerHTML = info.historia.slice(0, 4).map(p => `<p style="margin-bottom:.75rem">${esc(p)}</p>`).join("");
      } else {
        mBio.innerHTML = `<p>Memória litúrgica de <b>${esc(nomeSantoItem)}</b>, celebrada em ${Number(d)} de ${esc(mesExtenso)}. Clique abaixo para ler a hagiografia completa no Vatican News.</p>`;
      }
    }
  };

  const entradas = Object.entries(catalogoAnual).sort(([a], [b]) => a.localeCompare(b));
  const listaBox = app.querySelector("#st-lista-calendario");
  const inputBusca = app.querySelector("#st-busca");
  const tabsMeses = app.querySelector("#st-meses-tabs");
  let mesSelecionado = String(mesAtualNum).padStart(2, "0");

  const renderLista = () => {
    const q = inputBusca.value.trim().toLowerCase();
    const filtrados = entradas.filter(([chave, nome]) => {
      const [m, d] = chave.split("-");
      if (!q && mesSelecionado !== "all" && m !== mesSelecionado) return false;
      const dataBR = `${d}/${m}`;
      const nomeMes = MESES_NOMES[Number(m) - 1].toLowerCase();
      return !q || dataBR.includes(q) || nomeMes.includes(q) || String(nome).toLowerCase().includes(q);
    });

    if (!filtrados.length) {
      listaBox.innerHTML = `<p class="muted">Nenhum santo encontrado para este filtro.</p>`;
      return;
    }

    listaBox.innerHTML = filtrados.map(([chave, nome]) => {
      const [m, d] = chave.split("-");
      const isHoje = chave === mmdd;
      const mesAbrev = MESES_ABREV[Number(m) - 1] || m;
      return `
        <button type="button" class="st-santo-tile ${isHoje ? "hoje" : ""}" data-santo-key="${esc(chave)}">
          <div class="st-tile-medalha">
            <b>${esc(d)}</b>
            <small>${esc(mesAbrev)}</small>
          </div>
          <div style="flex:1;min-width:0">
            <div style="font-weight:800;color:#12151C;font-size:.96rem;line-height:1.3">${esc(nome)}</div>
            <div class="muted" style="font-size:.78rem;margin-top:.2rem">
              ${isHoje ? `<span style="color:#8c6200;font-weight:700">✦ Celebração de Hoje</span>` : `Toque para ver vida e oração →`}
            </div>
          </div>
        </button>`;
    }).join("");

    listaBox.querySelectorAll("[data-santo-key]").forEach(btn => {
      btn.onclick = () => {
        const k = btn.dataset.santoKey;
        abrirModalSanto(k, catalogoAnual[k]);
      };
    });
  };

  tabsMeses.onclick = e => {
    const btn = e.target.closest("[data-mes]");
    if (!btn) return;
    mesSelecionado = btn.dataset.mes;
    tabsMeses.querySelectorAll("button").forEach(b => b.classList.toggle("on", b === btn));
    renderLista();
  };

  inputBusca.oninput = () => {
    if (inputBusca.value.trim()) {
      tabsMeses.querySelectorAll("button").forEach(b => b.classList.toggle("on", b.dataset.mes === "all"));
      mesSelecionado = "all";
    }
    renderLista();
  };

  renderLista();
}