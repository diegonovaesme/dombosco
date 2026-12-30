// Conteúdo-base (modelos). Horários e pastorais podem ser editados no painel.

export const DIAS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

export const HORARIOS_PADRAO = [
  { tipo: "Missa", local: "Matriz — Rua Forte de Sepetuba, 21", dias: [2, 3, 4], horarios: "19h00", obs: "" },
  { tipo: "Missa", local: "Matriz — Rua Forte de Sepetuba, 21", dias: [6], horarios: "08h00", obs: "" },
  { tipo: "Missa", local: "Matriz — Rua Forte de Sepetuba, 21", dias: [0], horarios: "07h30, 10h30 e 18h00", obs: "" },
  { tipo: "Missa", local: "Comunidade Santa Catarina de Sena — Rua Fernando Namora, 140, Jardim Herplin", dias: [0], horarios: "09h00", obs: "Todo domingo" },
  { tipo: "Missa", local: "Comunidade Nossa Senhora de Fátima — Rua Canário, 1, Manacá da Serra", dias: [6], horarios: "19h00", obs: "Todo sábado" },
  { tipo: "Confissão", local: "Matriz", dias: [], horarios: "A definir", obs: "Em breve divulgaremos os horários" },
  { tipo: "Adoração ao Santíssimo", local: "Matriz", dias: [4], horarios: "15h30 às 18h30", obs: "" },
  { tipo: "Secretaria", local: "Matriz", dias: [2, 3, 4, 5], horarios: "14h30 às 19h00", obs: "" },
  { tipo: "Secretaria", local: "Matriz", dias: [6], horarios: "08h00 às 12h00 e 14h00 às 18h00", obs: "" }
];

export const PASTORAIS_PADRAO = [
  { nome: "Pastoral de Rua", icone: "🤝", descricao: "Serviço de acolhida e cuidado às pessoas em situação de rua, em nome do Evangelho.", contato: "Informações na secretaria", horario: "" },
  { nome: "Vicentinos", icone: "🧺", descricao: "Conferência vicentina: visitas e auxílio às famílias que mais precisam.", contato: "Informações na secretaria", horario: "" },
  { nome: "PASCOM", icone: "📣", descricao: "Pastoral da Comunicação: site, redes sociais, transmissões e divulgação da vida da paróquia.", contato: "Instagram @pdombosco", horario: "" },
  { nome: "Catequese", icone: "📖", descricao: "Iniciação à vida cristã para crianças, jovens e adultos. Procure a secretaria para inscrições.", contato: "Informações na secretaria", horario: "" },
  { nome: "Crisma", icone: "🕊️", descricao: "Preparação para o Sacramento da Crisma, a plenitude do Batismo.", contato: "Informações na secretaria", horario: "" },
  { nome: "Servidores do Altar", icone: "🕯️", descricao: "Coroinhas e acólitos que servem à liturgia com alegria e reverência.", contato: "Informações na secretaria", horario: "" },
  { nome: "Servas de Maria", icone: "🌹", descricao: "Grupo de mulheres que, a exemplo de Maria, vivem o serviço e a oração na comunidade.", contato: "Informações na secretaria", horario: "" },
  { nome: "Jovens", icone: "🔥", descricao: "Encontros, formação e missão para a juventude, no espírito de Dom Bosco.", contato: "Instagram @pdombosco", horario: "" },
  { nome: "Ministros", icone: "🍞", descricao: "Ministros da Palavra e da Sagrada Comunhão que servem às celebrações e aos enfermos.", contato: "Informações na secretaria", horario: "" },
  { nome: "Grupo de Oração", icone: "🙏", descricao: "Momentos de louvor, intercessão e escuta da Palavra.", contato: "Informações na secretaria", horario: "" },
  { nome: "Eventos", icone: "🎉", descricao: "Equipe que organiza festas, quermesses e celebrações que unem a comunidade.", contato: "Informações na secretaria", horario: "" }
];

// Santo/festa do dia (Calendário Romano Geral). Dias sem registro mostram o link do "Santo do dia".
export const SANTOS = {
  "01-01": "Santa Maria, Mãe de Deus", "01-02": "São Basílio Magno e São Gregório Nazianzeno", "01-03": "Santíssimo Nome de Jesus",
  "01-13": "Santo Hilário", "01-17": "Santo Antão, abade", "01-20": "São Sebastião", "01-21": "Santa Inês",
  "01-24": "São Francisco de Sales", "01-25": "Conversão de São Paulo", "01-26": "São Timóteo e São Tito",
  "01-27": "Santa Ângela Mérici", "01-28": "São Tomás de Aquino", "01-31": "São João Bosco — nosso padroeiro!",
  "02-02": "Apresentação do Senhor", "02-03": "São Brás", "02-05": "Santa Águeda", "02-06": "São Paulo Miki e companheiros",
  "02-10": "Santa Escolástica", "02-11": "Nossa Senhora de Lourdes", "02-14": "São Cirilo e São Metódio",
  "02-22": "Cátedra de São Pedro", "02-23": "São Policarpo", "03-07": "Santas Perpétua e Felicidade",
  "03-19": "São José, esposo de Maria", "03-25": "Anunciação do Senhor", "04-02": "São Francisco de Paula",
  "04-07": "São João Batista de La Salle", "04-11": "Santo Estanislau", "04-23": "São Jorge", "04-25": "São Marcos, evangelista",
  "04-29": "Santa Catarina de Sena", "04-30": "São Pio V", "05-01": "São José Operário", "05-02": "Santo Atanásio",
  "05-03": "São Filipe e São Tiago", "05-13": "Nossa Senhora de Fátima", "05-14": "São Matias",
  "05-20": "São Bernardino de Sena", "05-22": "Santa Rita de Cássia", "05-26": "São Filipe Néri",
  "05-31": "Visitação de Nossa Senhora", "06-01": "São Justino", "06-03": "São Carlos Lwanga e companheiros",
  "06-11": "São Barnabé", "06-13": "Santo Antônio de Pádua", "06-21": "São Luís Gonzaga",
  "06-24": "Natividade de São João Batista", "06-28": "Santo Irineu", "06-29": "São Pedro e São Paulo",
  "07-03": "São Tomé, apóstolo", "07-11": "São Bento", "07-14": "São Camilo de Lélis", "07-15": "São Boaventura",
  "07-16": "Nossa Senhora do Carmo", "07-22": "Santa Maria Madalena", "07-25": "São Tiago, apóstolo",
  "07-26": "São Joaquim e Santa Ana", "07-29": "Santa Marta", "07-31": "Santo Inácio de Loyola",
  "08-01": "Santo Afonso Maria de Ligório", "08-04": "São João Maria Vianney", "08-06": "Transfiguração do Senhor",
  "08-08": "São Domingos", "08-10": "São Lourenço", "08-14": "São Maximiliano Maria Kolbe", "08-15": "Assunção de Nossa Senhora",
  "08-20": "São Bernardo", "08-22": "Nossa Senhora Rainha", "08-24": "São Bartolomeu", "08-27": "Santa Mônica",
  "08-28": "Santo Agostinho", "08-29": "Martírio de São João Batista", "09-03": "São Gregório Magno",
  "09-08": "Natividade de Nossa Senhora", "09-13": "São João Crisóstomo", "09-14": "Exaltação da Santa Cruz",
  "09-15": "Nossa Senhora das Dores", "09-21": "São Mateus, apóstolo e evangelista", "09-27": "São Vicente de Paulo",
  "09-29": "São Miguel, São Gabriel e São Rafael", "09-30": "São Jerônimo", "10-01": "Santa Teresinha do Menino Jesus",
  "10-02": "Santos Anjos da Guarda", "10-04": "São Francisco de Assis", "10-07": "Nossa Senhora do Rosário",
  "10-12": "Nossa Senhora Aparecida, Padroeira do Brasil", "10-15": "Santa Teresa de Ávila", "10-18": "São Lucas, evangelista",
  "10-28": "São Simão e São Judas Tadeu", "11-01": "Todos os Santos", "11-02": "Comemoração dos Fiéis Defuntos",
  "11-04": "São Carlos Borromeu", "11-10": "São Leão Magno", "11-11": "São Martinho de Tours", "11-15": "Santo Alberto Magno",
  "11-21": "Apresentação de Nossa Senhora", "11-22": "Santa Cecília", "11-25": "Santa Catarina de Alexandria",
  "11-30": "Santo André, apóstolo", "12-03": "São Francisco Xavier", "12-06": "São Nicolau", "12-07": "Santo Ambrósio",
  "12-08": "Imaculada Conceição de Nossa Senhora", "12-12": "Nossa Senhora de Guadalupe", "12-13": "Santa Luzia",
  "12-14": "São João da Cruz", "12-25": "Natal do Senhor", "12-26": "Santo Estêvão, primeiro mártir",
  "12-27": "São João, apóstolo e evangelista", "12-28": "Santos Inocentes", "12-31": "São Silvestre I"
};

export const MISTERIOS = {
  "Gozosos": ["A Anunciação do Anjo a Maria", "A Visitação de Maria a Isabel", "O Nascimento de Jesus em Belém", "A Apresentação de Jesus no Templo", "O Encontro de Jesus no Templo entre os doutores"],
  "Luminosos": ["O Batismo de Jesus no Jordão", "As Bodas de Caná", "O Anúncio do Reino de Deus", "A Transfiguração do Senhor", "A Instituição da Eucaristia"],
  "Dolorosos": ["A Agonia de Jesus no Horto", "A Flagelação do Senhor", "A Coroação de espinhos", "Jesus carrega a cruz até o Calvário", "A Crucificação e morte de Jesus"],
  "Gloriosos": ["A Ressurreição do Senhor", "A Ascensão de Jesus ao Céu", "A Vinda do Espírito Santo", "A Assunção de Nossa Senhora", "A Coroação de Maria no Céu"]
};
// dia da semana (0=domingo) -> série de mistérios
export const MISTERIO_DO_DIA = { 0: "Gloriosos", 1: "Gozosos", 2: "Dolorosos", 3: "Gloriosos", 4: "Luminosos", 5: "Dolorosos", 6: "Gozosos" };

export const ORACOES = [
  { id: "sinal-cruz", titulo: "Sinal da Cruz", texto: "Pelo sinal da Santa Cruz, livrai-nos Deus, nosso Senhor, dos nossos inimigos.\nEm nome do Pai, e do Filho, e do Espírito Santo. Amém." },
  { id: "pai-nosso", titulo: "Pai-Nosso", texto: "Pai nosso, que estais nos céus, santificado seja o vosso nome; venha a nós o vosso reino; seja feita a vossa vontade, assim na terra como no céu.\nO pão nosso de cada dia nos dai hoje; perdoai-nos as nossas ofensas, assim como nós perdoamos a quem nos tem ofendido; e não nos deixeis cair em tentação, mas livrai-nos do mal. Amém." },
  { id: "ave-maria", titulo: "Ave-Maria", texto: "Ave, Maria, cheia de graça, o Senhor é convosco; bendita sois vós entre as mulheres e bendito é o fruto do vosso ventre, Jesus.\nSanta Maria, Mãe de Deus, rogai por nós, pecadores, agora e na hora de nossa morte. Amém." },
  { id: "gloria", titulo: "Glória ao Pai", texto: "Glória ao Pai, ao Filho e ao Espírito Santo.\nComo era no princípio, agora e sempre. Amém." },
  { id: "credo", titulo: "Creio (Símbolo dos Apóstolos)", texto: "Creio em Deus Pai todo-poderoso, criador do céu e da terra.\nE em Jesus Cristo, seu único Filho, nosso Senhor, que foi concebido pelo poder do Espírito Santo, nasceu da Virgem Maria, padeceu sob Pôncio Pilatos, foi crucificado, morto e sepultado; desceu à mansão dos mortos, ressuscitou ao terceiro dia, subiu aos céus, está sentado à direita de Deus Pai todo-poderoso, donde há de vir a julgar os vivos e os mortos.\nCreio no Espírito Santo, na santa Igreja católica, na comunhão dos santos, na remissão dos pecados, na ressurreição da carne, na vida eterna. Amém." },
  { id: "salve-rainha", titulo: "Salve Rainha", texto: "Salve, Rainha, Mãe de misericórdia, vida, doçura e esperança nossa, salve!\nA vós bradamos, os degredados filhos de Eva; a vós suspiramos, gemendo e chorando neste vale de lágrimas.\nEia, pois, advogada nossa, esses vossos olhos misericordiosos a nós volvei; e depois deste desterro mostrai-nos Jesus, bendito fruto do vosso ventre, ó clemente, ó piedosa, ó doce sempre Virgem Maria.\nRogai por nós, santa Mãe de Deus, para que sejamos dignos das promessas de Cristo. Amém." },
  { id: "anjo", titulo: "Oração ao Anjo da Guarda", texto: "Santo Anjo do Senhor, meu zeloso guardador, se a ti me confiou a piedade divina, sempre me rege, me guarda, me governa e me ilumina. Amém." },
  { id: "espirito-santo", titulo: "Vinde, Espírito Santo", texto: "Vinde, Espírito Santo, enchei os corações dos vossos fiéis e acendei neles o fogo do vosso amor.\nEnviai o vosso Espírito e tudo será criado, e renovareis a face da terra.\nOremos: Ó Deus, que instruístes os corações dos vossos fiéis com a luz do Espírito Santo, concedei-nos apreciar retamente todas as coisas segundo o mesmo Espírito e gozar sempre da sua consolação. Por Cristo, Senhor nosso. Amém." },
  { id: "contricao", titulo: "Ato de Contrição", texto: "Senhor meu Jesus Cristo, Deus e homem verdadeiro, Criador e Redentor meu, por serdes vós quem sois, sumamente bom e digno de ser amado sobre todas as coisas, e porque vos amo e estimo, pesa-me, Senhor, de todo o coração, de vos ter ofendido; também me pesa de ter perdido o céu e merecido o inferno; e proponho firmemente, ajudado com o auxílio da vossa divina graça, emendar-me e nunca mais vos tornar a ofender. Espero alcançar o perdão das minhas culpas pela vossa infinita misericórdia. Amém." },
  { id: "sao-francisco", titulo: "Oração da Paz (atribuída a São Francisco)", texto: "Senhor, fazei de mim um instrumento de vossa paz.\nOnde houver ódio, que eu leve o amor;\nonde houver ofensa, que eu leve o perdão;\nonde houver discórdia, que eu leve a união;\nonde houver dúvidas, que eu leve a fé;\nonde houver erro, que eu leve a verdade;\nonde houver desespero, que eu leve a esperança;\nonde houver tristeza, que eu leve a alegria;\nonde houver trevas, que eu leve a luz.\nÓ Mestre, fazei que eu procure mais consolar que ser consolado; compreender que ser compreendido; amar que ser amado.\nPois é dando que se recebe, é perdoando que se é perdoado, e é morrendo que se vive para a vida eterna. Amém." },
  { id: "refeicao", titulo: "Antes das refeições", texto: "Abençoai-nos, Senhor, e a estes dons que vamos receber da vossa bondade. Por Cristo, Senhor nosso. Amém." },
  { id: "sao-joao-bosco", titulo: "Ao nosso padroeiro, São João Bosco", texto: "São João Bosco, pai e mestre da juventude, que fizestes da alegria um caminho de santidade, intercedei por nossa comunidade.\nAjudai-nos a acolher as crianças e os jovens, a cuidar dos mais pobres e a viver o Evangelho com bondade e confiança em Deus.\nRogai por nós, agora e sempre. Amém." }
];

export const LIVROS_AT = ["Gênesis", "Êxodo", "Levítico", "Números", "Deuteronômio", "Josué", "Juízes", "Rute", "1 Samuel", "2 Samuel", "1 Reis", "2 Reis", "1 Crônicas", "2 Crônicas", "Esdras", "Neemias", "Tobias", "Judite", "Ester", "1 Macabeus", "2 Macabeus", "Jó", "Salmos", "Provérbios", "Eclesiastes", "Cântico dos Cânticos", "Sabedoria", "Eclesiástico (Sirácida)", "Isaías", "Jeremias", "Lamentações", "Baruc", "Ezequiel", "Daniel", "Oseias", "Joel", "Amós", "Abdias", "Jonas", "Miqueias", "Naum", "Habacuc", "Sofonias", "Ageu", "Zacarias", "Malaquias"];
export const LIVROS_NT = ["Mateus", "Marcos", "Lucas", "João", "Atos dos Apóstolos", "Romanos", "1 Coríntios", "2 Coríntios", "Gálatas", "Efésios", "Filipenses", "Colossenses", "1 Tessalonicenses", "2 Tessalonicenses", "1 Timóteo", "2 Timóteo", "Tito", "Filêmon", "Hebreus", "Tiago", "1 Pedro", "2 Pedro", "1 João", "2 João", "3 João", "Judas", "Apocalipse"];
