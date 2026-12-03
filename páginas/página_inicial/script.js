/* ==========================================================
   DADOS — imagens de arte e composições abstratas
   - As obras novas, composições abstratas e favoritos usam imagens do Pexels.
   - As demais fotografias vêm do Unsplash; o mural tem fallback vetorial.
   - Consulte https://www.pexels.com/license/ e https://unsplash.com/license.
   ========================================================== */
const obras = [
  { titulo: "Arranjo de flores em vaso", artista: "Imagem ilustrativa • Unsplash", proporcao: "3 / 4", img: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=900&q=80", bg: "linear-gradient(160deg,#1b2a9b,#4aa3ff 55%,#f5c94a)" },
  { titulo: "Cena religiosa em pintura", artista: "Imagem ilustrativa • Unsplash", proporcao: "4 / 5", img: "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=900&q=80", bg: "linear-gradient(160deg,#cfd6dc,#8d9aa5 60%,#e9e4da)" },
  { titulo: "Montanhas sob céu estrelado", artista: "Imagem ilustrativa • Unsplash", proporcao: "4 / 3", img: "https://images.unsplash.com/photo-1464983953574-0892a716854b?auto=format&fit=crop&w=900&q=80", bg: "linear-gradient(160deg,#7b6a55,#c9b79c 55%,#4a3b2c)" },
  { titulo: "Via Láctea sobre árvores", artista: "Imagem ilustrativa • Unsplash", proporcao: "1 / 1", img: "https://images.unsplash.com/photo-1465101046530-73398c7f28ca?auto=format&fit=crop&w=900&q=80", bg: "linear-gradient(160deg,#e8dfcf,#c2a882 60%,#3a3a3a)" },
  { titulo: "Buquê de flores em vaso escuro", artista: "Imagem ilustrativa • Unsplash", proporcao: "3 / 4", img: "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=900&q=80", bg: "linear-gradient(160deg,#c41e3a,#2b0b13 60%,#e9d8d0)" },

  { titulo: "Abstração geométrica em tons frios", artista: "Imagem ilustrativa • Unsplash", proporcao: "5 / 4", img: "https://images.unsplash.com/photo-1541961017774-22349e4a1262?auto=format&fit=crop&w=1200&q=80", bg: "linear-gradient(120deg,#ff3d81,#ffb347 40%,#7c2aa8 75%,#2b1b3d)" },
  { titulo: "Esboço botânico em papel", artista: "Imagem ilustrativa • Unsplash", proporcao: "4 / 5", img: "https://images.unsplash.com/photo-1491245338813-c6832976196e?auto=format&fit=crop&w=900&q=80", bg: "linear-gradient(160deg,#2a6f8a,#f0c9a0 60%,#d44)" },
  { titulo: "Pintura abstrata em cores vibrantes", artista: "Imagem ilustrativa • Unsplash", proporcao: "3 / 4", img: "https://images.unsplash.com/photo-1541961017774-22349e4a1262?auto=format&fit=crop&w=1200&q=80", bg: "linear-gradient(160deg,#00e5c3,#7a3cff 50%,#ff2fd0 80%,#1a0b3a)" },

  { titulo: "Paisagem rural com rebanho", artista: "Imagem ilustrativa • Unsplash", proporcao: "4 / 5", img: "https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?auto=format&fit=crop&w=900&q=80", bg: "linear-gradient(160deg,#e9e3d8,#b5524a 55%,#33262a)" },
  { titulo: "Natureza-morta",      artista: "Imagem ilustrativa • Unsplash", proporcao: "4 / 3", img: "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=1200&q=80", bg: "linear-gradient(120deg,#2a2018,#8b6a3a 45%,#c9a36a 70%,#2a2018)" },
  { titulo: "Formas em movimento", artista: "Composição abstrata", proporcao: "3 / 4", bg: "radial-gradient(circle at 22% 26%,#f4c95d 0 12%,transparent 13%),radial-gradient(ellipse at 75% 35%,#e96365 0 22%,transparent 23%),linear-gradient(145deg,#17324d,#55859a 58%,#e6c6a8)" },
  { titulo: "Jardim abstrato",     artista: "Composição abstrata", proporcao: "1 / 1", bg: "radial-gradient(ellipse at 25% 35%,#ffca8a 0 18%,transparent 19%),radial-gradient(ellipse at 74% 66%,#ca5b50 0 25%,transparent 26%),linear-gradient(135deg,#40534a,#b8a47a)" },
  { titulo: "Maré azul",           artista: "Composição abstrata", proporcao: "4 / 3", bg: "radial-gradient(ellipse at 30% 72%,#b4e1df 0 18%,transparent 19%),radial-gradient(ellipse at 74% 26%,#dce8df 0 22%,transparent 23%),linear-gradient(160deg,#122c4a,#347e9a 55%,#61b1ac)" },
  { titulo: "Blocos de cor",       artista: "Composição abstrata", proporcao: "3 / 4", bg: "linear-gradient(30deg,transparent 48%,#e5ad64 49% 73%,transparent 74%),linear-gradient(145deg,#9b3c45 0 38%,#e8c9a2 39% 66%,#304b54 67%)" },
  { titulo: "Pôr do sol geométrico", artista: "Composição abstrata", proporcao: "5 / 4", bg: "radial-gradient(circle at 50% 45%,#f6c55f 0 22%,transparent 23%),linear-gradient(180deg,#65456e,#d57663 58%,#324b56)" },
  { titulo: "Composição terracota", artista: "Composição abstrata", proporcao: "4 / 5", bg: "radial-gradient(circle at 70% 30%,#e9b38b 0 18%,transparent 19%),radial-gradient(ellipse at 28% 72%,#704a42 0 28%,transparent 29%),linear-gradient(145deg,#c6674e,#e5b778)" },
  { titulo: "Estudo em violeta",    artista: "Composição abstrata", proporcao: "4 / 3", bg: "radial-gradient(ellipse at 22% 28%,#ffcf70 0 16%,transparent 17%),radial-gradient(ellipse at 72% 74%,#f27e91 0 24%,transparent 25%),linear-gradient(135deg,#34265f,#815eae)" },
  { titulo: "Círculos em equilíbrio", artista: "Composição abstrata", proporcao: "3 / 4", bg: "radial-gradient(circle at 50% 27%,#f1d9a8 0 16%,transparent 17%),radial-gradient(circle at 35% 58%,#d36c54 0 22%,transparent 23%),radial-gradient(circle at 70% 72%,#567a72 0 18%,transparent 19%),linear-gradient(155deg,#272b37,#a4a17e)" },
  { titulo: "Paisagem em camadas", artista: "Composição abstrata", proporcao: "4 / 3", bg: "linear-gradient(170deg,transparent 48%,#4e7072 49% 65%,transparent 66%),linear-gradient(155deg,transparent 40%,#d3a46e 41% 58%,transparent 59%),linear-gradient(135deg,#7898a0,#d4c2a2 65%,#e9d9ba)" },
  { titulo: "Ritmo e contraste",   artista: "Composição abstrata", proporcao: "3 / 4", bg: "radial-gradient(ellipse at 24% 26%,#f5c85a 0 12%,transparent 13%),linear-gradient(45deg,transparent 42%,#e3ddd1 43% 55%,transparent 56%),linear-gradient(145deg,#202a44,#d8584a 62%,#8d3e51)" },
  { titulo: "Flores imaginárias",  artista: "Composição abstrata", proporcao: "1 / 1", bg: "radial-gradient(ellipse at 50% 32%,#ffd986 0 12%,transparent 13%),radial-gradient(ellipse at 35% 44%,#e77b72 0 17%,transparent 18%),radial-gradient(ellipse at 65% 44%,#dc5c68 0 17%,transparent 18%),linear-gradient(145deg,#244b48,#78a080)" }
];

const artistasNovos = [
  "Ateliê Aurora",
  "Coletivo Vértice",
  "Estúdio Horizonte",
  "Casa das Formas",
  "Oficina Cromática",
  "Ateliê Botânico",
  "Núcleo do Traço",
  "Estúdio Maré",
  "Oficina da Luz",
  "Coletivo Ponto"
];
const proporcoesNovas = ["3 / 4", "4 / 5", "1 / 1", "4 / 3", "2 / 3", "5 / 4"];
const padroesNovos = [
  (a, b, c, d, x, y, angulo) => `radial-gradient(circle at ${x}% ${y}%,${a} 0 16%,transparent 17%),radial-gradient(ellipse at ${100 - x}% ${100 - y}%,${b} 0 24%,transparent 25%),linear-gradient(${angulo}deg,${c},${d})`,
  (a, b, c, d, x, y, angulo) => `linear-gradient(${angulo}deg,${a} 0 22%,transparent 23% 60%,${b} 61% 82%,transparent 83%),linear-gradient(${angulo + 90}deg,${c},${d})`,
  (a, b, c, d, x, y, angulo) => `radial-gradient(ellipse at ${x}% 100%,${a} 0 32%,transparent 33%),radial-gradient(circle at ${100 - x}% 18%,${b} 0 18%,transparent 19%),linear-gradient(${angulo}deg,${c},${d})`,
  (a, b, c, d, x, y, angulo) => `radial-gradient(ellipse at 50% ${y}%,${a} 0 12%,transparent 13%),linear-gradient(${angulo}deg,transparent 35%,${b} 36% 58%,transparent 59%),linear-gradient(${angulo + 45}deg,${c},${d})`,
  (a, b, c, d, x, y, angulo) => `linear-gradient(${angulo}deg,transparent 42%,${a} 43% 60%,transparent 61%),radial-gradient(circle at ${x}% ${y}%,${b} 0 20%,transparent 21%),linear-gradient(${angulo + 120}deg,${c},${d})`
];
const imagensPexels = [
  4442001, 1548110, 30581790, 947417, 8943320, 30756263, 1671016, 4046868, 36995321, 9499844,
  1774301, 1563016, 30727825, 23653358, 8659276, 6560355, 7382092, 4442074, 13183205, 6816389,
  4442081, 14738436, 6925164, 6925325, 8243142, 4442078, 7031624, 6368952, 8243023, 19196316,
  4232974, 14628036, 35931373, 8189106, 31251948, 31251944, 4442087, 29832998, 10311668, 6912831,
  7267232, 7690163, 17890947, 30630118, 4442019, 36973412, 1970337, 36979665, 16254138, 15032623,
  7147555, 4442028, 36715329, 12824102, 37607297, 37000735, 36764906, 30756262, 28154720, 5253574,
  6933319, 7283201, 31052377, 7859041, 15050040
].map((id) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=900`);
const titulosPexels = [
  "Artista desenhando no chão",
  "Pintura abstrata em acrílico",
  "Visitante em galeria de arte",
  "Paleta de aquarela colorida",
  "Olho em pintura abstrata",
  "Pintura expressionista colorida",
  "Visitante observa quadros",
  "Aquarela com linhas e gotas",
  "Artista pinta máscaras coloridas",
  "Visitante aponta quadros na parede",
  "Pintura abstrata em vermelho e branco",
  "Pintura abstrata em cores vibrantes",
  "Composição abstrata multicolorida",
  "Formas geométricas em tela",
  "Pinceladas abstratas em cores intensas",
  "Pintura abstrata com texturas coloridas",
  "Quadros em parede de tijolos",
  "Ateliê com pinturas e esculturas",
  "Pinturas em exposição",
  "Obras coloridas em galeria",
  "Exposição de pinturas em parede branca",
  "Mapa e paisagem em cabana",
  "Visitante observando uma obra",
  "Aquarelas em mesa de ateliê",
  "Mãos pintando com pincéis",
  "Artista pinta tela abstrata",
  "Menina pintando em cavalete",
  "Pincéis e materiais de arte",
  "Menina pinta uma casa de boneca",
  "Tintas e pincéis de aquarela",
  "Materiais de aquarela no ateliê",
  "Paleta de aquarela e papel",
  "Árvore pintada em aquarela",
  "Paleta de tintas e pincéis",
  "Rosa pintada em tela",
  "Retrato pintado com pincel fino",
  "Paleta com tintas e pincel",
  "Arte abstrata com luzes em movimento",
  "Composição digital geométrica",
  "Mulher trabalhando no computador",
  "Mulher usando notebook em casa",
  "Mulher usando tablet",
  "Desenho digital em tablet",
  "Pintura abstrata de pinceladas",
  "Artista desenhando um olho",
  "Artista pintando em ateliê",
  "Pintura abstrata em tela",
  "Desenho em caderno de esboços",
  "Esboço de gato em lápis",
  "Flores pintadas em tela",
  "Esboços de moda em papel",
  "Artista desenhando em estúdio",
  "Pintura de veleiro no mar",
  "Pintura abstrata expressiva",
  "Aquarela de olhos e paleta",
  "Artistas em oficina de pintura",
  "Artista pintando tela colorida",
  "Pintura expressionista colorida",
  "Pintura de girassóis",
  "Pintura abstrata em tons de laranja",
  "Mãos pintando uma paleta",
  "Esboços de moda em papel",
  "Paleta de tintas coloridas",
  "Pessoa observando arte abstrata",
  "Pintura abstrata em cores vibrantes"
];
obras
  .filter((obra) => obra.artista === "Composição abstrata")
  .forEach((obra, i) => {
    obra.img = imagensPexels[i];
    obra.titulo = titulosPexels[i];
  });
const naturezaMorta = obras.find((obra) => obra.titulo === "Natureza-morta");
naturezaMorta.img = imagensPexels[61];
naturezaMorta.titulo = titulosPexels[61];
naturezaMorta.artista = "Imagem ilustrativa • Pexels";

obras.push(...Array.from({ length: 50 }, (_, i) => {
  const matiz = (i * 37 + 12) % 360;
  const cores = [
    `hsl(${matiz} 76% 68%)`,
    `hsl(${(matiz + 48) % 360} 64% 52%)`,
    `hsl(${(matiz + 155) % 360} 42% 82%)`,
    `hsl(${(matiz + 265) % 360} 38% 25%)`
  ];
  const x = 18 + (i * 19) % 65;
  const y = 18 + (i * 23) % 65;
  const angulo = (i * 29) % 360;
  const padrao = padroesNovos[i % padroesNovos.length];
  return {
    titulo: titulosPexels[i + 11],
    artista: artistasNovos[Math.floor(i / 5)],
    proporcao: proporcoesNovas[i % proporcoesNovas.length],
    img: imagensPexels[i + 11],
    bg: padrao(...cores, x, y, angulo)
  };
}));

const favoritos = [
  { titulo: titulosPexels[62], artista: "Imagem ilustrativa • Pexels", img: imagensPexels[62], bg: "linear-gradient(180deg,#bfc5c9,#d9d2bd 55%,#8a8468)" },
  { titulo: titulosPexels[63], artista: "Imagem ilustrativa • Pexels", img: imagensPexels[63], bg: "linear-gradient(180deg,#e7c9a0,#a8793f 60%,#3b2a1a)" },
  { titulo: titulosPexels[64], artista: "Imagem ilustrativa • Pexels", img: imagensPexels[64], bg: "linear-gradient(180deg,#a9c8d8,#4b7a98 60%,#1d3547)" }
];

obras.unshift(...CallArtStore.getState().posts.map((post) => ({
  ...post,
  artista: post.artista || CallArtStore.perfil.nome,
  proporcao: post.proporcao || "3 / 4",
  bg: post.bg || "linear-gradient(140deg,#d8e8f1,#a8c9dc)"
})));

/* ---------- utilidades ---------- */
const $ = (s, el = document) => el.querySelector(s);
const fundo = (item) => item.img ? `url("${item.img}")` : item.bg;
const aplicarFundo = (elemento, item) => {
  const ilustracao = `url("${item.ilustracao}")`;
  elemento.style.backgroundImage = item.img
    ? `${fundo(item)}, ${ilustracao}, ${item.bg}`
    : `${ilustracao}, ${item.bg}`;
};
const normaliza = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const slugArtista = (nome) => normaliza(nome).replace(/\s+/g, "-");
function idDoPost(item) {
  if (item.id) return item.id;
  const texto = `${item.titulo}|${item.artista}|${item.img || item.bg}`;
  let hash = 0;
  for (let i = 0; i < texto.length; i++) hash = (hash * 31 + texto.charCodeAt(i)) >>> 0;
  return `obra-${hash.toString(36)}`;
}
function criarIlustracao(semente) {
  const matiz = (semente * 47 + 22) % 360;
  const cores = [
    `hsl(${matiz},76%,68%)`,
    `hsl(${(matiz + 48) % 360},64%,52%)`,
    `hsl(${(matiz + 155) % 360},42%,84%)`,
    `hsl(${(matiz + 265) % 360},38%,25%)`
  ];
  const x = 70 + (semente * 37) % 260;
  const y = 110 + (semente * 53) % 360;
  const angulo = (semente * 29) % 360;
  const formas = [
    `<circle cx="${x}" cy="${y}" r="72" fill="${cores[0]}" opacity=".85"/><path d="M0 420 Q105 320 205 410 T400 365 V600 H0Z" fill="${cores[1]}"/><path d="M0 490 Q135 405 260 500 T400 455 V600 H0Z" fill="${cores[3]}" opacity=".8"/>`,
    `<g transform="rotate(${angulo} 200 300)"><rect x="${x - 55}" y="${y - 90}" width="190" height="250" rx="90" fill="${cores[0]}"/><circle cx="${400 - x}" cy="${500 - y}" r="82" fill="${cores[1]}"/><path d="M0 430 L200 250 400 430 V600 H0Z" fill="${cores[3]}" opacity=".8"/></g>`,
    `<circle cx="${x}" cy="${y}" r="66" fill="${cores[0]}"/><ellipse cx="${400 - x}" cy="${y + 90}" rx="72" ry="118" fill="${cores[1]}" opacity=".9"/><path d="M70 470 C130 350 260 350 330 470" fill="none" stroke="${cores[3]}" stroke-width="26" stroke-linecap="round"/>`,
    `<path d="M70 540 V280 A130 130 0 0 1 330 280 V540Z" fill="${cores[0]}"/><path d="M120 540 V300 A80 80 0 0 1 280 300 V540Z" fill="${cores[2]}"/><circle cx="${x}" cy="${y}" r="35" fill="${cores[1]}"/>`,
    `<g fill="none" stroke-linecap="round"><circle cx="${x}" cy="${y}" r="105" stroke="${cores[0]}" stroke-width="30"/><circle cx="${400 - x}" cy="${500 - y}" r="76" stroke="${cores[1]}" stroke-width="28"/><path d="M45 510 L355 120" stroke="${cores[3]}" stroke-width="20"/></g>`
  ];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600"><defs><linearGradient id="papel" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${cores[2]}"/><stop offset="1" stop-color="${cores[3]}"/></linearGradient></defs><rect width="400" height="600" fill="url(#papel)"/><circle cx="${350 - x / 2}" cy="${y / 2}" r="135" fill="${cores[0]}" opacity=".18"/>${formas[semente % formas.length]}<path d="M24 24H376V576H24Z" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="2"/></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/* ---------- render ---------- */
const grade = $("#grade");
const carrossel = $("#carrossel");
const filtrosArtistas = $("#filtrosArtistas");
const obrasRenderizadas = [];
artistasNovos.forEach((artista) => {
  const botao = document.createElement("button");
  botao.className = "filtro";
  botao.type = "button";
  botao.dataset.artista = slugArtista(artista);
  botao.setAttribute("aria-pressed", "false");
  botao.textContent = artista;
  filtrosArtistas.appendChild(botao);
});

obras.forEach((o, i) => {
  o.id = idDoPost(o);
  const b = document.createElement("button");
  b.className = "obra";
  b.style.setProperty("--proporcao", o.proporcao);
  o.ilustracao = criarIlustracao(i + 1);
  aplicarFundo(b, o);
  b.setAttribute("aria-label", `${o.titulo}, de ${o.artista}`);
  b.dataset.busca = normaliza(`${o.titulo} ${o.artista}`);
  b.dataset.artista = slugArtista(o.artista);
  b.dataset.postId = o.id;
  b.innerHTML = `<span class="legenda">${o.titulo}</span>`;
  b.addEventListener("click", () => abrir(o));
  grade.appendChild(b);
  obrasRenderizadas.push(b);
});

favoritos.forEach((f, i) => {
  f.id = idDoPost(f);
  const b = document.createElement("button");
  b.className = "cartao";
  f.ilustracao = criarIlustracao(obras.length + i + 1);
  aplicarFundo(b, f);
  b.setAttribute("aria-label", `${f.titulo}, ${f.artista}`);
  b.innerHTML = `<span class="legenda"><b>${f.titulo}</b>${f.artista}</span>`;
  b.addEventListener("click", () => { if (!arrastou) abrir(f); });
  carrossel.appendChild(b);
});

/* ---------- busca ---------- */
const campo = $("#campoBusca");
const aviso = document.createElement("p");
aviso.className = "sem-resultado";
aviso.textContent = "Nenhuma obra encontrada. Tente outro nome.";
aviso.hidden = true;
grade.appendChild(aviso);

function organizarMural() {
  const estilo = getComputedStyle(grade);
  const gap = parseFloat(estilo.columnGap) || 0;
  const padding = parseFloat(estilo.paddingLeft) + parseFloat(estilo.paddingRight);
  const larguraUtil = grade.clientWidth - padding;
  const quantidade = window.innerWidth < 700
    ? 2
    : Math.max(1, Math.floor((larguraUtil + gap) / (220 + gap)));
  const larguraColuna = (larguraUtil - gap * (quantidade - 1)) / quantidade;
  const colunas = Array.from({ length: quantidade }, () => {
    const coluna = document.createElement("div");
    coluna.className = "masonry-col";
    return coluna;
  });
  grade.style.gridTemplateColumns = `repeat(${quantidade}, minmax(0, 1fr))`;
  grade.replaceChildren(...colunas);
  const espacoVertical = parseFloat(getComputedStyle(colunas[0]).rowGap) || gap;
  const alturas = Array(quantidade).fill(0);

  // Coloca cada obra na coluna mais curta para manter o mural equilibrado.
  obrasRenderizadas.filter((obra) => !obra.hidden).forEach((obra) => {
    const coluna = alturas.indexOf(Math.min(...alturas));
    const [largura, altura] = obra.style.getPropertyValue("--proporcao").split("/").map(Number);
    colunas[coluna].appendChild(obra);
    alturas[coluna] += larguraColuna / (altura ? largura / altura : 1) + espacoVertical;
  });

  const alturaFinal = Math.max(0, ...alturas);
  colunas.forEach((coluna, i) => {
    const espaco = document.createElement("div");
    espaco.className = "masonry-spacer";
    espaco.setAttribute("aria-hidden", "true");
    espaco.style.height = `${Math.max(0, alturaFinal - alturas[i])}px`;
    coluna.appendChild(espaco);
  });

  grade.appendChild(aviso);
}

let artistaAtivo = "todos";
function filtrar() {
  const termo = normaliza(campo.value.trim());
  let achou = 0;
  obrasRenderizadas.forEach((el) => {
    const bateBusca = !termo || el.dataset.busca.includes(termo);
    const bateArtista = artistaAtivo === "todos" || el.dataset.artista === artistaAtivo;
    el.hidden = !bateBusca || !bateArtista;
    if (!el.hidden) achou++;
  });
  aviso.hidden = achou > 0;
  organizarMural();
}
filtrosArtistas.querySelectorAll(".filtro").forEach((botao) => {
  botao.addEventListener("click", () => {
    filtrosArtistas.querySelectorAll(".filtro").forEach((filtro) => {
      const ativo = filtro === botao;
      filtro.classList.toggle("ativo", ativo);
      filtro.setAttribute("aria-pressed", String(ativo));
    });
    artistaAtivo = botao.dataset.artista;
    filtrar();
  });
});
campo.addEventListener("input", filtrar);
$("#formBusca").addEventListener("submit", (e) => { e.preventDefault(); filtrar(); });
organizarMural();

let timerRedimensionamento;
window.addEventListener("resize", () => {
  clearTimeout(timerRedimensionamento);
  timerRedimensionamento = setTimeout(organizarMural, 100);
});

/* ---------- toast ---------- */
let tToast;
function toast(texto) {
  const el = $("#toast");
  el.textContent = texto;
  el.classList.add("visivel");
  clearTimeout(tToast);
  tToast = setTimeout(() => el.classList.remove("visivel"), 1800);
}

/* ---------- visualizador ---------- */
const dlg = $("#visualizador");
function abrir(item) {
  itemAtual = item;
  $("#visualizadorImg").style.backgroundImage = fundo(item);
  $("#visualizadorTitulo").textContent = item.titulo;
  $("#visualizadorArtista").textContent = item.artista;
  $("#campoComentario").value = "";
  $("#visualizadorDescricao").textContent = item.caption || item.descricao || "Uma obra compartilhada com a comunidade CALL ART.";
  $("#autorAvatar").textContent = item.artista.split(/\s+/).slice(0, 2).map((parte) => parte[0]).join("").toUpperCase();
  $("#seguir").hidden = item.artista === CallArtStore.perfil.nome;
  const comissao = $("#solicitarComissao");
  comissao.href = `comissoes/index.html?artista=${encodeURIComponent(item.artista)}`;
  comissao.hidden = item.artista.startsWith("Imagem ilustrativa");
  atualizarInteracoes();
  dlg.showModal();
  document.body.classList.add("modal-aberto");
}
let itemAtual = null;
function atualizarInteracoes() {
  if (!itemAtual) return;
  const estado = CallArtStore.getState();
  const id = idDoPost(itemAtual);
  const curtiu = estado.likes.includes(id);
  const curtidas = $("#curtir");
  curtidas.setAttribute("aria-pressed", String(curtiu));
  curtidas.setAttribute("aria-label", curtiu ? "Descurtir publicação" : "Curtir publicação");
  $("#contagemCurtidas").textContent = estado.likes.includes(id) ? "1 curtida" : "0 curtidas";
  const seguindo = estado.follows.includes(slugArtista(itemAtual.artista));
  $("#seguir").setAttribute("aria-pressed", String(seguindo));
  $("#seguir").textContent = seguindo ? "Seguindo" : "Seguir";

  const lista = $("#visualizadorComentarios");
  lista.replaceChildren();
  (estado.comments[id] || []).forEach((comentario) => {
    const linha = document.createElement("p");
    const autor = document.createElement("strong");
    autor.textContent = comentario.autor;
    linha.className = "comentario";
    linha.append(autor, document.createTextNode(comentario.texto));
    lista.appendChild(linha);
  });
}
$("#fechar").addEventListener("click", () => dlg.close());
dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
dlg.addEventListener("close", () => document.body.classList.remove("modal-aberto"));
$("#seguir").addEventListener("click", (e) => {
  if (!itemAtual) return;
  const artista = slugArtista(itemAtual.artista);
  const seguir = !CallArtStore.getState().follows.includes(artista);
  const salvo = CallArtStore.update((estado) => {
    estado.follows = estado.follows.filter((id) => id !== artista);
    if (seguir) {
      estado.follows.push(artista);
      CallArtStore.addActivity(estado, `Você começou a seguir ${itemAtual.artista}.`);
    }
  });
  if (salvo) atualizarInteracoes();
});
$("#curtir").addEventListener("click", (e) => {
  if (!itemAtual) return;
  const id = idDoPost(itemAtual);
  const curtir = !CallArtStore.getState().likes.includes(id);
  const salvo = CallArtStore.update((estado) => {
    estado.likes = estado.likes.filter((postId) => postId !== id);
    if (curtir) {
      estado.likes.push(id);
      CallArtStore.addActivity(estado, `Você curtiu “${itemAtual.titulo}”.`, id);
    }
  });
  if (salvo) atualizarInteracoes();
});
$("#formComentario").addEventListener("submit", (e) => {
  e.preventDefault();
  const campoComentario = $("#campoComentario");
  const texto = campoComentario.value.trim();
  if (!texto || !itemAtual) return;
  const id = idDoPost(itemAtual);
  const salvo = CallArtStore.update((estado) => {
    if (!Array.isArray(estado.comments[id])) estado.comments[id] = [];
    estado.comments[id].push({
      autor: CallArtStore.perfil.nome,
      texto,
      data: Date.now()
    });
    CallArtStore.addActivity(estado, `Você comentou em “${itemAtual.titulo}”.`, id);
  });
  if (!salvo) return;
  atualizarInteracoes();
  campoComentario.value = "";
});
window.addEventListener("callart:updated", () => {
  const badge = document.querySelector(".nav-btn[href*='caixa-de-entrada'] .ponto");
  if (badge) badge.classList.toggle("oculto", CallArtStore.getState().activities.length === 0);
  if (dlg.open) atualizarInteracoes();
});
const badgeAtividades = document.querySelector(".nav-btn[href*='caixa-de-entrada'] .ponto");
if (badgeAtividades) badgeAtividades.classList.toggle("oculto", CallArtStore.getState().activities.length === 0);
window.addEventListener("callart:storage-error", () => {
  toast("Não foi possível salvar. Verifique o espaço disponível no navegador.");
});

const criador = $("#criador");
function abrirCriador() {
  $("#formPublicacao").reset();
  $("#erroPublicacao").hidden = true;
  criador.showModal();
  document.body.classList.add("modal-aberto");
}
$("#abrirCriador").addEventListener("click", abrirCriador);
$("#fecharCriador").addEventListener("click", () => criador.close());
criador.addEventListener("click", (evento) => {
  if (evento.target === criador) criador.close();
});
criador.addEventListener("close", () => document.body.classList.remove("modal-aberto"));

async function prepararImagem(arquivo) {
  const imagem = await createImageBitmap(arquivo);
  const escala = Math.min(1, 1000 / Math.max(imagem.width, imagem.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(imagem.width * escala);
  canvas.height = Math.round(imagem.height * escala);
  canvas.getContext("2d").drawImage(imagem, 0, 0, canvas.width, canvas.height);
  imagem.close();
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.78));
  if (!blob) throw new Error("O navegador não conseguiu processar esta imagem.");
  return new Promise((resolve, reject) => {
    const leitor = new FileReader();
    leitor.addEventListener("load", () => resolve(leitor.result));
    leitor.addEventListener("error", () => reject(leitor.error || new Error("Não foi possível ler a imagem.")));
    leitor.readAsDataURL(blob);
  });
}

$("#formPublicacao").addEventListener("submit", async (evento) => {
  evento.preventDefault();
  const erro = $("#erroPublicacao");
  const titulo = $("#tituloPublicacao").value.trim();
  const descricao = $("#descricaoPublicacao").value.trim();
  const arquivo = $("#arquivoPublicacao").files[0];
  const url = $("#urlPublicacao").value.trim();
  erro.hidden = true;
  if (!arquivo && !url) {
    erro.textContent = "Selecione uma imagem ou informe o link de uma imagem.";
    erro.hidden = false;
    return;
  }

  try {
    const post = {
      id: CallArtStore.createId(),
      titulo,
      descricao,
      caption: descricao,
      artista: CallArtStore.perfil.nome,
      proporcao: "3 / 4",
      img: arquivo ? await prepararImagem(arquivo) : url,
      bg: "linear-gradient(140deg,#d8e8f1,#a8c9dc)",
      createdAt: Date.now()
    };
    const salvo = CallArtStore.update((estado) => {
      estado.posts.unshift(post);
      CallArtStore.addActivity(estado, `Você publicou “${titulo}”.`, post.id);
    });
    if (!salvo) {
      erro.textContent = "Não foi possível salvar a publicação. Tente uma imagem menor.";
      erro.hidden = false;
      return;
    }
    window.location.href = `index.html?post=${encodeURIComponent(post.id)}`;
  } catch (falha) {
    console.error("Falha ao criar publicação.", falha);
    erro.textContent = falha.message || "Não foi possível publicar esta imagem.";
    erro.hidden = false;
  }
});

const parametros = new URLSearchParams(window.location.search);
if (parametros.get("compor") === "1") abrirCriador();
const postSolicitado = obras.find((post) => post.id === parametros.get("post"));
if (postSolicitado) abrir(postSolicitado);

/* ---------- carrossel: arrastar com o mouse ---------- */
let arrastando = false, arrastou = false, inicioX = 0, inicioScroll = 0;

carrossel.addEventListener("pointerdown", (e) => {
  if (e.pointerType !== "mouse") return;
  arrastando = true; arrastou = false;
  inicioX = e.clientX; inicioScroll = carrossel.scrollLeft;
});
window.addEventListener("pointermove", (e) => {
  if (!arrastando) return;
  const dx = e.clientX - inicioX;
  if (Math.abs(dx) > 4) { arrastou = true; carrossel.classList.add("arrastando"); }
  carrossel.scrollLeft = inicioScroll - dx;
});
window.addEventListener("pointerup", () => {
  if (!arrastando) return;
  arrastando = false;
  carrossel.classList.remove("arrastando");
  setTimeout(() => (arrastou = false), 0);
});

/* setas do teclado no carrossel */
carrossel.addEventListener("keydown", (e) => {
  const passo = carrossel.clientWidth * 0.8;
  if (e.key === "ArrowRight") carrossel.scrollBy({ left: passo, behavior: "smooth" });
  if (e.key === "ArrowLeft")  carrossel.scrollBy({ left: -passo, behavior: "smooth" });
});
