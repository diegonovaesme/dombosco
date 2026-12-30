// =====================================================================
//  CONFIGURAÇÕES DO SITE — Paróquia São João Bosco
//  Este é o ÚNICO arquivo que você precisa editar para ligar o banco
//  de dados (Firebase). Todo o resto do conteúdo (avisos, agenda,
//  horários, PIX, redes sociais etc.) é editado pelo painel /#/admin
// =====================================================================

export const CONFIG = {
  // ---------------------------------------------------------------
  // 1) FIREBASE  (veja o GUIA-DE-HOSPEDAGEM.md, Parte 2)
  //    Enquanto estiver vazio, o site funciona em "MODO DEMONSTRAÇÃO":
  //    tudo é salvo só no navegador de quem está usando (bom para testar).
  //    Preencha com os dados do seu projeto Firebase para o site ficar
  //    "de verdade" (avisos, pedidos de oração etc. salvos online).
  // ---------------------------------------------------------------
  firebase: {
    apiKey: "AIzaSyDlqaSuUnzst8JiD5dtNqh7yZbVe9rGWnY",
    authDomain: "pdomboscostoamaro.firebaseapp.com",
    projectId: "pdomboscostoamaro",
    appId: "1:1042056188465:web:a1a8e0e46b36a5e11dbb10"
  },

  // Senha do painel SOMENTE no modo demonstração (não vale no modo Firebase)
  demoSenha: "admin123",

  // ---------------------------------------------------------------
  // 2) DADOS FIXOS DA PARÓQUIA (já preenchidos com o que você enviou)
  // ---------------------------------------------------------------
  paroquia: {
    nome: "Paróquia Dom Bosco",
    diocese: "Diocese de Santo Amaro",
    padroeiro: "São João Bosco",
    endereco: "Rua Forte de Sepetuba, 21",
    cidade: "São Paulo - SP",
    telefone: "(11) 5979-2946",
    email: "saojoaobosco@santoamaro.org.br",
    paroco: "Padre Rubens"
  },

  // ---------------------------------------------------------------
  // 3) VALORES INICIAIS dos campos editáveis no painel (aba "Configurações").
  //    Depois que você salvar pelo painel, os valores do painel mandam.
  // ---------------------------------------------------------------
  padrao: {
    instagram: "https://instagram.com/pdombosco",
    facebook: "https://facebook.com/pdombosco",
    youtube: "",          // a definir — ex.: https://youtube.com/@canaldaparoquia
    whatsapp: "",         // a definir — só números com DDD, ex.: 5511999999999
    liveUrl: "",          // link da transmissão ao vivo (YouTube) — a definir
    pixChave: "",         // chave PIX da paróquia — a definir
    pixNome: "Paroquia Sao Joao Bosco",   // nome do recebedor (sem acento, até 25 letras)
    pixCidade: "SAO PAULO",               // cidade do recebedor (sem acento, até 15 letras)
    pixValores: "10,25,50,100",           // valores sugeridos (opcional)
    mensagemTopo: ""      // faixa de aviso opcional no topo do site
  },

  // Fontes externas (se algum link mudar no futuro, troque aqui)
  fontes: {
    vaticanoRSS: "https://www.vaticannews.va/pt.rss.xml",
    vaticanoSite: "https://www.vaticannews.va/pt.html",
    liturgiaAPI: "https://liturgia.up.railway.app/v2/",
    liturgiaSite: "https://liturgia.cancaonova.com/pb/",
    santoSite: "https://santo.cancaonova.com/",
    bibliaLinks: [
      { nome: "Bíblia Ave-Maria online", url: "https://www.clerus.org/bibliaclerusonline/", obs: "Texto da Bíblia Sagrada Ave-Maria" },
      { nome: "Bíblia Católica Online", url: "https://www.bibliacatolica.com.br/", obs: "Leitura por livro e capítulo" },
      { nome: "CNBB — Leitura orante", url: "https://www.cnbb.org.br/", obs: "Site oficial dos bispos do Brasil" }
    ]
  }
};
