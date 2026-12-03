/* ==========================================================================
   PERFIL · CALL ART — perfil.js
   --------------------------------------------------------------------------
   ÍNDICE
   1.  DADOS            ← troque nome, bio, artes, avaliações aqui
   2.  Utilitários
   3.  Estado salvo (localStorage)
   4.  Preencher perfil na tela
   5.  Navegação entre telas (Perfil ⇄ Editar)
   6.  Abas (Galeria / Favoritos / Avaliações)
   7.  Galeria (filtros, curtir, carregar mais)
   8.  Visualizador de arte (lightbox)
   9.  Contadores animados
   10. Avaliações
   11. Dropdown de configurações
   12. Bottom sheets (painel azul) + arrastar para fechar
   13. Trocar / ver / excluir foto e capa
   14. Formulário Editar perfil (máscaras, validação, salvar)
   15. Modal de senha
   16. Seguidores / Seguindo / Sugestões
   17. Modais genéricos + confirmação
   18. Compartilhar
   19. Toasts (avisos)
   20. Rolagem (progresso, voltar ao topo, efeito na capa)
   21. Efeito ripple nos botões
   22. Inicialização
   ========================================================================== */

/* 1. DADOS ---------------------------------------------------------------- */
const PERFIL_PADRAO = {
  nome: "Artista CALL ART",
  nomeCompleto: "Artista CALL ART",
  usuario: "@artista-callart",
  bio: "Ilustração digital · Compartilhando ideias e processos criativos.",
  profissao: "Ilustração digital",
  email: "",
  telefone: "",
  nascimento: "",
  cidade: "",
  cpf: "",
  avatar: "img/avatar.jpg",
  capa: "img/capa.jpg",
  numeros: { artes: 12, seguidores: 0, seguindo: 0 },
  habilidades: ["Ilustração digital", "Arte digital", "Pintura", "Commissions"],
};

const CATEGORIAS = ["Todas", "Digital", "Ilustração", "Street art", "Aquarela"];

// Cada arte: id, título, imagem, categoria, curtidas, ano
const ARTES = [
  { id: 1,  titulo: "Neon Garden",      img: "img/arte-1.jpg", categoria: "Digital",    curtidas: 342, ano: 2025 },
  { id: 2,  titulo: "Oni Bloom",        img: "img/arte-2.jpg", categoria: "Ilustração", curtidas: 518, ano: 2025 },
  { id: 3,  titulo: "Cobalt Muse",      img: "img/arte-3.jpg", categoria: "Ilustração", curtidas: 287, ano: 2024 },
  { id: 4,  titulo: "Koi City",         img: "img/arte-4.jpg", categoria: "Digital",    curtidas: 801, ano: 2025 },
  { id: 5,  titulo: "Drip Skull",       img: "img/arte-5.jpg", categoria: "Street art", curtidas: 196, ano: 2024 },
  { id: 6,  titulo: "Lua de Algodão",   img: "img/arte-6.jpg", categoria: "Aquarela",   curtidas: 433, ano: 2025 },
  { id: 7,  titulo: "Verde Ácido",      img: "img/arte-1.jpg", categoria: "Digital",    curtidas: 154, ano: 2023 },
  { id: 8,  titulo: "Máscara Vermelha", img: "img/arte-2.jpg", categoria: "Ilustração", curtidas: 220, ano: 2023 },
  { id: 9,  titulo: "Noite Azul",       img: "img/arte-3.jpg", categoria: "Ilustração", curtidas: 98,  ano: 2023 },
  { id: 10, titulo: "Rio de Luz",       img: "img/arte-4.jpg", categoria: "Digital",    curtidas: 377, ano: 2024 },
  { id: 11, titulo: "Muro Vivo",        img: "img/arte-5.jpg", categoria: "Street art", curtidas: 145, ano: 2022 },
  { id: 12, titulo: "Sonho Lilás",      img: "img/arte-6.jpg", categoria: "Aquarela",   curtidas: 264, ano: 2022 },
];

const AVALIACOES = [];

const PESSOAS = [
  "Ateliê Aurora", "Coletivo Vértice", "Estúdio Horizonte", "Casa das Formas", "Oficina Cromática",
  "Ateliê Botânico", "Núcleo do Traço", "Estúdio Maré", "Oficina da Luz", "Coletivo Ponto",
];

const POR_PAGINA = 6;
const CHAVE_STORAGE = "callart:perfil";

/* 2. UTILITÁRIOS ---------------------------------------------------------- */
const $  = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const icone = (nome, extra = "") => `<svg class="ico ${extra}"><use href="#i-${nome}"/></svg>`;

function formatarNumero(n) {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(".0", "").replace(".", ",") + " mi";
  if (n >= 1000) return (n / 1000).toFixed(1).replace(".0", "").replace(".", ",") + " mil";
  return String(n);
}
function iniciais(nome) {
  return nome.trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join("").toUpperCase();
}
function escaparHtml(valor) {
  return String(valor).replace(/[&<>"']/g, (caractere) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;"
  })[caractere]);
}
function corDoNome(nome) {
  const cores = ["#1e85dc", "#004b73", "#1686aa", "#246c9d", "#3c91c5", "#0f5f91", "#267fb4"];
  let h = 0; for (const c of nome) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return cores[h % cores.length];
}
function handleDe(nome) {
  return "@" + nome.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, ".");
}
function slugArtista(nome) {
  return nome.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, "-");
}
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

let comunidade;
try {
  comunidade = CallArtStore.getState();
} catch (erro) {
  console.error("Não foi possível carregar as publicações do CALL ART.", erro);
  toast("Não foi possível carregar publicações e perfis seguidos salvos.", "erro");
  comunidade = { posts: [], follows: [] };
}
const publicacoesDoUsuario = comunidade.posts.map((post, indice) => ({
  id: 1000 + indice,
  titulo: post.titulo,
  img: post.img,
  categoria: "Digital",
  curtidas: 0,
  ano: new Date(post.createdAt || Date.now()).getFullYear(),
  postId: post.id
}));
ARTES.unshift(...publicacoesDoUsuario);
PERFIL_PADRAO.numeros.artes = ARTES.length;

/* 3. ESTADO SALVO --------------------------------------------------------- */
const estado = carregarEstado();

function carregarEstado() {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE_STORAGE)) || {};
    const perfilCompartilhado = CallArtStore.perfil;
    const perfil = { ...PERFIL_PADRAO, ...salvo.perfil };
    if (perfilCompartilhado) {
      perfil.nome = perfilCompartilhado.nome;
      perfil.nomeCompleto = perfilCompartilhado.nome;
      perfil.usuario = `@${perfilCompartilhado.usuario}`;
      perfil.bio = perfilCompartilhado.bio;
      perfil.profissao = perfilCompartilhado.area;
    }
    const seguindo = PESSOAS.filter((pessoa) => comunidade.follows.includes(slugArtista(pessoa)));
    perfil.numeros = { ...perfil.numeros, artes: ARTES.length, seguidores: 0, seguindo: seguindo.length };
    return {
      perfil,
      curtidas: new Set(salvo.curtidas || []),
      seguindo: new Set(seguindo),
    };
  } catch (erro) {
    console.error("Não foi possível carregar os dados do perfil CALL ART.", erro);
    toast("Não foi possível carregar os dados salvos do perfil.", "erro");
    return {
      perfil: { ...PERFIL_PADRAO },
      curtidas: new Set(),
      seguindo: new Set(),
    };
  }
}
function salvarEstado() {
  try {
    localStorage.setItem(CHAVE_STORAGE, JSON.stringify({
      perfil: estado.perfil,
      curtidas: [...estado.curtidas],
      seguindo: [...estado.seguindo],
    }));
    return true;
  } catch {
    toast("Não foi possível salvar no navegador (espaço cheio).", "erro");
    return false;
  }
}

/* 4. PREENCHER PERFIL ----------------------------------------------------- */
function renderPerfil() {
  const p = estado.perfil;
  const valores = { ...p, usuario: p.usuario.startsWith("@") ? p.usuario : `@${p.usuario}`, iniciais: iniciais(p.nome), totalFavoritos: estado.curtidas.size };
  $$("[data-bind]").forEach((el) => { el.textContent = valores[el.dataset.bind] ?? ""; });

  $$('[data-img="avatar"]').forEach((img) => trocarImagem(img, p.avatar));
  $$('[data-img="capa"]').forEach((img) => trocarImagem(img, p.capa));
  const cidade = $('[data-bind="cidade"]');
  if (cidade) cidade.closest("li").hidden = !p.cidade;
  const artes = $('[data-count="artes"]');
  if (artes) artes.textContent = formatarNumero(ARTES.length);
  atualizarSeguindo();
  document.title = `${p.nome} (${p.usuario}) · CALL ART`;
}
function trocarImagem(img, src) {
  img.classList.toggle("is-empty", !src);
  if (src) img.src = src; else img.removeAttribute("src");
}

/* 5. NAVEGAÇÃO ENTRE TELAS ------------------------------------------------ */
// Usa o "#" da URL: #perfil ou #editar (funciona com o botão voltar do navegador)
let telaAtual = null;
function mostrarTela() {
  const nome = location.hash === "#editar" ? "editar" : "perfil";
  if (nome === telaAtual) return;
  telaAtual = nome;
  $$(".view").forEach((v) => {
    const ativa = v.dataset.view === nome;
    v.hidden = !ativa;
    v.classList.toggle("is-active", ativa);
    if (ativa) { v.classList.remove("is-entering"); void v.offsetWidth; v.classList.add("is-entering"); }
  });
  if (nome === "editar") preencherFormulario();
  window.scrollTo({ top: 0, behavior: "instant" });
  requestAnimationFrame(moverIndicadorAba);
}
function irPara(nome) { location.hash = nome; }

async function sairDaEdicao() {
  if (formularioAlterado()) {
    const ok = await confirmar("Descartar alterações?", "Você tem mudanças que ainda não foram salvas.", "Descartar");
    if (!ok) return;
  }
  irPara("perfil");
}

/* 6. ABAS ----------------------------------------------------------------- */
function iniciarAbas() {
  $$(".tab").forEach((tab) => tab.addEventListener("click", () => ativarAba(tab.dataset.tab)));
  window.addEventListener("resize", moverIndicadorAba);
}
function ativarAba(nome) {
  $$(".tab").forEach((t) => {
    const ativa = t.dataset.tab === nome;
    t.classList.toggle("is-active", ativa);
    t.setAttribute("aria-selected", ativa);
  });
  $$(".panel").forEach((p) => {
    const ativo = p.dataset.panel === nome;
    p.hidden = !ativo;
    p.classList.toggle("is-active", ativo);
  });
  if (nome === "favoritos") renderFavoritos();
  if (nome === "avaliacoes") animarBarras();
  moverIndicadorAba();
}
function moverIndicadorAba() {
  const ativa = $(".tab.is-active");
  const ind = $(".tabs__indicator");
  if (!ativa || !ind) return;
  const larguraTexto = Math.min(ativa.offsetWidth * 0.6, 90);
  ind.style.width = larguraTexto + "px";
  ind.style.transform = `translateX(${ativa.offsetLeft + (ativa.offsetWidth - larguraTexto) / 2}px)`;
}

/* 7. GALERIA -------------------------------------------------------------- */
const galeria = { filtro: "Todas", visiveis: POR_PAGINA };

function artesFiltradas() {
  return galeria.filtro === "Todas" ? ARTES : ARTES.filter((a) => a.categoria === galeria.filtro);
}
function renderChips() {
  $("#chips").innerHTML = CATEGORIAS.map((c) =>
    `<button class="chip ${c === galeria.filtro ? "is-active" : ""}" data-filtro="${c}">${c}</button>`
  ).join("");
}
function cardArte(arte, lista) {
  const curtida = estado.curtidas.has(arte.id);
  return `
    <article class="art" tabindex="0" data-arte="${arte.id}" data-lista="${lista}" aria-label="${escaparHtml(arte.titulo)}">
      <img src="${escaparHtml(arte.img)}" alt="${escaparHtml(arte.titulo)}" loading="lazy" />
      <button class="art__like ${curtida ? "is-liked" : ""}" data-curtir="${arte.id}" aria-label="Curtir" aria-pressed="${curtida}">${icone("coracao")}</button>
      <div class="art__overlay">
        <span class="art__title">${escaparHtml(arte.titulo)}</span>
        <span class="art__cat">${escaparHtml(arte.categoria)} · ${formatarNumero(arte.curtidas + (curtida ? 1 : 0))} curtidas</span>
      </div>
    </article>`;
}
function renderGaleria() {
  const lista = artesFiltradas();
  $("#gridGaleria").innerHTML = lista.slice(0, galeria.visiveis).map((a) => cardArte(a, "galeria")).join("");
  const acabou = galeria.visiveis >= lista.length;
  $("#btnCarregarMais").hidden = acabou;
  $("#fimGaleria").hidden = !acabou || lista.length <= POR_PAGINA;
}
async function carregarMais() {
  const grid = $("#gridGaleria");
  const restantes = Math.min(POR_PAGINA, artesFiltradas().length - galeria.visiveis);
  grid.insertAdjacentHTML("beforeend", Array(restantes).fill('<div class="art art--skeleton"></div>').join(""));
  $("#btnCarregarMais").hidden = true;
  await esperar(700); // simula o carregamento do servidor
  galeria.visiveis += POR_PAGINA;
  renderGaleria();
}
function renderFavoritos() {
  const favs = ARTES.filter((a) => estado.curtidas.has(a.id));
  $("#gridFavoritos").innerHTML = favs.map((a) => cardArte(a, "favoritos")).join("");
  $("#favoritosVazio").hidden = favs.length > 0;
}
function alternarCurtida(id) {
  const curtiu = !estado.curtidas.has(id);
  curtiu ? estado.curtidas.add(id) : estado.curtidas.delete(id);
  salvarEstado();
  renderGaleria();
  if (!$('[data-panel="favoritos"]').hidden) renderFavoritos();
  $$('[data-bind="totalFavoritos"]').forEach((el) => (el.textContent = estado.curtidas.size));
  toast(curtiu ? "Adicionado aos favoritos" : "Removido dos favoritos", curtiu ? "sucesso" : "info", curtiu ? "coracao" : "check");
  return curtiu;
}
function iniciarGaleria() {
  renderChips();
  renderGaleria();
  $("#chips").addEventListener("click", (e) => {
    const chip = e.target.closest("[data-filtro]");
    if (!chip) return;
    galeria.filtro = chip.dataset.filtro;
    galeria.visiveis = POR_PAGINA;
    renderChips();
    renderGaleria();
    chip.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  });
  $("#btnCarregarMais").addEventListener("click", carregarMais);

  // Clique nos cards (galeria e favoritos)
  document.addEventListener("click", (e) => {
    const like = e.target.closest("[data-curtir]");
    if (like) { e.stopPropagation(); alternarCurtida(Number(like.dataset.curtir)); return; }
    const card = e.target.closest("[data-arte]");
    if (card) abrirLightbox(Number(card.dataset.arte), card.dataset.lista);
  });
  document.addEventListener("keydown", (e) => {
    const card = e.target.closest?.("[data-arte]");
    if (card && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); abrirLightbox(Number(card.dataset.arte), card.dataset.lista); }
  });
}

/* 8. LIGHTBOX ------------------------------------------------------------- */
const lb = { lista: [], indice: 0 };

function abrirLightbox(id, origem) {
  lb.lista = origem === "favoritos" ? ARTES.filter((a) => estado.curtidas.has(a.id)) : artesFiltradas().slice(0, galeria.visiveis);
  lb.indice = Math.max(0, lb.lista.findIndex((a) => a.id === id));
  $(".lightbox").classList.remove("is-single");
  $("#lbImg").classList.remove("is-round");
  atualizarLightbox();
  abrirModal("modal-lightbox");
}
function atualizarLightbox() {
  const arte = lb.lista[lb.indice];
  if (!arte) return;
  const curtida = estado.curtidas.has(arte.id);
  $("#lbImg").src = arte.img;
  $("#lbImg").alt = arte.titulo;
  $("#lbTitulo").textContent = arte.titulo;
  $("#lbMeta").textContent = `${arte.categoria} · ${arte.ano}`;
  $("#lbCurtidas").textContent = formatarNumero(arte.curtidas + (curtida ? 1 : 0));
  $("#lbCurtir").setAttribute("aria-pressed", curtida);
  $("#lbContador").textContent = `${lb.indice + 1} / ${lb.lista.length}`;
}
function navegarLightbox(passo) {
  lb.indice = (lb.indice + passo + lb.lista.length) % lb.lista.length;
  atualizarLightbox();
}
// Mostra uma única imagem (usado em "Ver foto de perfil" e "Ver capa")
function verImagemUnica(src, titulo, redonda) {
  if (!src) { toast("Nenhuma imagem para mostrar", "erro", "imagem"); return; }
  $(".lightbox").classList.add("is-single");
  $("#lbImg").src = src;
  $("#lbImg").classList.toggle("is-round", redonda);
  $("#lbTitulo").textContent = titulo;
  $("#lbMeta").textContent = estado.perfil.usuario;
  abrirModal("modal-lightbox");
}
function iniciarSwipeLightbox() {
  let x0 = null;
  const el = $(".lightbox");
  // Clicar fora da imagem fecha
  el.addEventListener("click", (e) => { if (e.target === el) fecharModal(); });
  el.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true });
  el.addEventListener("touchend", (e) => {
    if (x0 === null || el.classList.contains("is-single")) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) navegarLightbox(dx < 0 ? 1 : -1);
    x0 = null;
  });
}

/* 9. CONTADORES ANIMADOS -------------------------------------------------- */
function animarContador(el, alvo, duracao = 1400) {
  const inicio = performance.now();
  const passo = (agora) => {
    const t = Math.min((agora - inicio) / duracao, 1);
    const suave = 1 - Math.pow(1 - t, 3); // easeOutCubic
    el.textContent = formatarNumero(Math.round(alvo * suave));
    if (t < 1) requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
}
function iniciarContadores() {
  const obs = new IntersectionObserver((entradas) => {
    entradas.forEach((ent) => {
      if (!ent.isIntersecting) return;
      const el = ent.target;
      const valor = el.dataset.count === "seguindo" ? estado.seguindo.size : estado.perfil.numeros[el.dataset.count];
      animarContador(el, valor);
      obs.unobserve(el);
    });
  }, { threshold: 0.6 });
  $$("[data-count]").forEach((el) => obs.observe(el));
}
function atualizarSeguindo() {
  const el = $('[data-count="seguindo"]');
  el.textContent = formatarNumero(estado.seguindo.size);
}

/* 10. AVALIAÇÕES ---------------------------------------------------------- */
function estrelas(nota) {
  return `<span class="stars" aria-label="${nota} de 5 estrelas">${[1, 2, 3, 4, 5].map((i) => icone("estrela", i <= Math.round(nota) ? "" : "is-off")).join("")}</span>`;
}
function renderAvaliacoes() {
  if (!AVALIACOES.length) {
    $("#resumoAvaliacoes").innerHTML = `
      <div class="rating-summary__score">
        <strong>—</strong>
        <small>Sem avaliações</small>
      </div>
      <p class="empty__text">As avaliações aparecerão aqui após commissions concluídas.</p>`;
    $("#listaAvaliacoes").innerHTML = "";
    return;
  }
  const media = AVALIACOES.reduce((s, a) => s + a.nota, 0) / AVALIACOES.length;
  const barras = [5, 4, 3, 2, 1].map((n) => {
    const qtd = AVALIACOES.filter((a) => a.nota === n).length;
    const pct = Math.round((qtd / AVALIACOES.length) * 100);
    return `<div class="bar"><span>${n}</span><div class="bar__track"><div class="bar__fill" data-pct="${pct}"></div></div><span>${pct}%</span></div>`;
  }).join("");

  $("#resumoAvaliacoes").innerHTML = `
    <div class="rating-summary__score">
      <strong>${media.toFixed(1).replace(".", ",")}</strong>
      ${estrelas(media)}
      <small>${AVALIACOES.length} avaliações</small>
    </div>
    <div class="bars">${barras}</div>`;

  $("#listaAvaliacoes").innerHTML = AVALIACOES.map((a, i) => `
    <li class="review" style="animation-delay:${i * 60}ms">
      <div class="review__head">
        <span class="mini-avatar" style="background:${corDoNome(a.nome)}">${iniciais(a.nome)}</span>
        <div><p class="review__name">${a.nome}</p><p class="review__date">${a.data}</p></div>
        ${estrelas(a.nota)}
      </div>
      <p class="review__text">${a.texto}</p>
    </li>`).join("");
}
function animarBarras() {
  $$(".bar__fill").forEach((b) => { b.style.width = "0"; requestAnimationFrame(() => setTimeout(() => (b.style.width = b.dataset.pct + "%"), 50)); });
}

/* 11. DROPDOWN ------------------------------------------------------------ */
function alternarDropdown(forcar) {
  const dd = $("#dropdownConfig");
  const aberto = forcar ?? !dd.classList.contains("is-open");
  dd.classList.toggle("is-open", aberto);
  $("[data-action='toggle-dropdown']", dd).setAttribute("aria-expanded", aberto);
}

/* 12. BOTTOM SHEETS ------------------------------------------------------- */
let sheetAberto = null;
function abrirSheet(id) {
  const sheet = document.getElementById(id);
  sheetAberto = sheet;
  sheet.style.setProperty("--arraste", "0px");
  sheet.classList.add("is-open");
  sheet.setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");
  setTimeout(() => $(".sheet__option", sheet)?.focus({ preventScroll: true }), 200);
}
function fecharSheet() {
  if (!sheetAberto) return;
  sheetAberto.classList.remove("is-open");
  sheetAberto.setAttribute("aria-hidden", "true");
  sheetAberto = null;
  if (!$(".modal.is-open")) document.body.classList.remove("no-scroll");
}
// Arrastar o painel para baixo fecha (celular)
function iniciarArrasteSheets() {
  $$(".sheet").forEach((sheet) => {
    const painel = $(".sheet__panel", sheet);
    let y0 = null, dy = 0;
    painel.addEventListener("pointerdown", (e) => {
      if (window.innerWidth >= 640 || e.target.closest(".sheet__option")) return;
      y0 = e.clientY; dy = 0;
      sheet.classList.add("is-dragging");
      painel.setPointerCapture(e.pointerId);
    });
    painel.addEventListener("pointermove", (e) => {
      if (y0 === null) return;
      dy = Math.max(0, e.clientY - y0);
      sheet.style.setProperty("--arraste", dy + "px");
    });
    const soltar = () => {
      if (y0 === null) return;
      sheet.classList.remove("is-dragging");
      y0 = null;
      if (dy > 110) fecharSheet();
      sheet.style.setProperty("--arraste", "0px");
    };
    painel.addEventListener("pointerup", soltar);
    painel.addEventListener("pointercancel", soltar);
  });
}

/* 13. FOTOS (avatar e capa) ----------------------------------------------- */
let alvoFoto = "avatar";
function acaoFoto(acao, alvo) {
  alvoFoto = alvo;
  const nomeAlvo = alvo === "avatar" ? "foto de perfil" : "capa";
  fecharSheet();

  if (acao === "camera" || acao === "galeria") {
    const input = $("#inputFoto");
    if (acao === "camera") input.setAttribute("capture", alvo === "avatar" ? "user" : "environment");
    else input.removeAttribute("capture");
    input.value = "";
    input.click();
  }
  if (acao === "ver") verImagemUnica(estado.perfil[alvo], alvo === "avatar" ? "Foto de perfil" : "Imagem de capa", alvo === "avatar");
  if (acao === "excluir") {
    confirmar(`Excluir ${nomeAlvo}?`, "Essa ação pode ser desfeita enviando uma nova imagem.", "Excluir").then((ok) => {
      if (!ok) return;
      estado.perfil[alvo] = "";
      salvarEstado(); renderPerfil();
      toast(`${alvo === "avatar" ? "Foto" : "Capa"} removida`, "sucesso", "lixeira");
    });
  }
}
// Reduz a imagem antes de salvar (deixa leve para o navegador guardar)
function reduzirImagem(arquivo, maxLado) {
  return new Promise((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onerror = reject;
    leitor.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const escala = Math.min(1, maxLado / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * escala);
        canvas.height = Math.round(img.height * escala);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.src = leitor.result;
    };
    leitor.readAsDataURL(arquivo);
  });
}
function iniciarFotos() {
  $("#inputFoto").addEventListener("change", async (e) => {
    const arquivo = e.target.files[0];
    if (!arquivo) return;
    if (!arquivo.type.startsWith("image/")) return toast("Escolha um arquivo de imagem", "erro");
    try {
      const dataUrl = await reduzirImagem(arquivo, alvoFoto === "avatar" ? 480 : 1400);
      estado.perfil[alvoFoto] = dataUrl;
      renderPerfil();
      salvarEstado();
      toast(alvoFoto === "avatar" ? "Foto de perfil atualizada" : "Capa atualizada", "sucesso", "check");
    } catch {
      toast("Não foi possível ler essa imagem", "erro");
    }
  });
}

/* 14. FORMULÁRIO EDITAR PERFIL -------------------------------------------- */
const CAMPOS = ["nomeCompleto", "usuario", "email", "profissao", "telefone", "nascimento", "cidade", "cpf", "bio"];
const MASCARAS = {
  telefone: (v) => {
    v = v.replace(/\D/g, "").slice(0, 11);
    if (v.length > 10) return v.replace(/(\d{2})(\d{5})(\d{0,4})/, "($1) $2-$3");
    if (v.length > 6) return v.replace(/(\d{2})(\d{4})(\d{0,4})/, "($1) $2-$3");
    if (v.length > 2) return v.replace(/(\d{2})(\d{0,5})/, "($1) $2");
    return v.replace(/(\d{0,2})/, v.length ? "($1" : "");
  },
  cpf: (v) => v.replace(/\D/g, "").slice(0, 11)
    .replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d{1,2})$/, "$1-$2"),
};
const VALIDACOES = {
  nomeCompleto: (v) => v.trim().split(/\s+/).length >= 2 || "Digite nome e sobrenome",
  usuario: (v) => /^[a-zA-Z0-9._]{3,30}$/.test(v.replace(/^@/, "")) || "Use de 3 a 30 letras, números, pontos ou sublinhados",
  email: (v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || "E-mail inválido",
  telefone: (v) => !v || v.replace(/\D/g, "").length >= 10 || "Telefone incompleto",
  cpf: (v) => !v || cpfValido(v) || "CPF inválido",
  nascimento: (v) => !v || new Date(v) < new Date() || "Data no futuro",
};
function cpfValido(cpf) {
  const n = cpf.replace(/\D/g, "");
  if (n.length !== 11 || /^(\d)\1+$/.test(n)) return false;
  const dig = (len) => {
    let soma = 0;
    for (let i = 0; i < len; i++) soma += Number(n[i]) * (len + 1 - i);
    const r = (soma * 10) % 11;
    return r === 10 ? 0 : r;
  };
  return dig(9) === Number(n[9]) && dig(10) === Number(n[10]);
}
function preencherFormulario() {
  const form = $("#formPerfil");
  CAMPOS.forEach((c) => {
    const valor = estado.perfil[c] || "";
    form.elements[c].value = c === "usuario" ? valor.replace(/^@/, "") : valor;
  });
  $$(".field", form).forEach((f) => f.classList.remove("is-invalid", "is-valid"));
  atualizarContadorBio();
}
function formularioAlterado() {
  const form = $("#formPerfil");
  return CAMPOS.some((c) => {
    const valor = c === "usuario" ? form.elements[c].value.replace(/^@/, "") : form.elements[c].value;
    const salvo = c === "usuario" ? estado.perfil[c].replace(/^@/, "") : estado.perfil[c];
    return (valor || "") !== (salvo || "");
  });
}
function validarCampo(input) {
  const regra = VALIDACOES[input.name];
  const campo = input.closest(".field");
  const resultado = regra ? regra(input.value) : true;
  const ok = resultado === true;
  campo.classList.toggle("is-invalid", !ok);
  campo.classList.toggle("is-valid", ok && input.value !== "");
  $(".field__error", campo).textContent = ok ? "" : resultado;
  return ok;
}
function atualizarContadorBio() {
  const bio = $("#formPerfil").elements.bio;
  $("#bioCounter").textContent = `${bio.value.length}/${bio.maxLength}`;
}
function iniciarFormulario() {
  const form = $("#formPerfil");

  form.addEventListener("input", (e) => {
    const input = e.target;
    const mascara = MASCARAS[input.dataset.mask];
    if (mascara) input.value = mascara(input.value);
    if (input.name === "bio") atualizarContadorBio();
    if (input.closest(".field").classList.contains("is-invalid")) validarCampo(input);
  });
  form.addEventListener("focusout", (e) => { if (e.target.name) validarCampo(e.target); });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const inputs = CAMPOS.map((c) => form.elements[c]);
    const invalidos = inputs.filter((i) => !validarCampo(i));
    if (invalidos.length) {
      invalidos[0].focus();
      toast("Confira os campos destacados", "erro");
      return;
    }
    const btn = $("#btnSalvar");
    btn.classList.add("is-loading");
    $("span", btn).textContent = "Salvando...";
    const anterior = { ...estado.perfil };
    CAMPOS.forEach((c) => {
      const valor = form.elements[c].value.trim();
      estado.perfil[c] = c === "usuario" ? valor.replace(/^@/, "").toLowerCase() : valor;
    });
    estado.perfil.nome = estado.perfil.nomeCompleto;
    if (!salvarEstado()) {
      Object.assign(estado.perfil, anterior);
      renderPerfil();
      btn.classList.remove("is-loading");
      $("span", btn).textContent = "Salvar alterações";
      return;
    }
    if (!CallArtStore.saveProfile({
      nome: estado.perfil.nomeCompleto,
      usuario: estado.perfil.usuario,
      area: estado.perfil.profissao,
      bio: estado.perfil.bio
    })) {
      Object.assign(estado.perfil, anterior);
      salvarEstado();
      renderPerfil();
      btn.classList.remove("is-loading");
      $("span", btn).textContent = "Salvar alterações";
      toast("Não foi possível salvar as alterações do perfil.", "erro");
      return;
    }
    renderPerfil();

    btn.classList.remove("is-loading");
    $("span", btn).textContent = "Salvar alterações";
    toast("Perfil atualizado com sucesso!", "sucesso", "check");
    irPara("perfil");
  });
}

/* 15. MODAL DE SENHA ------------------------------------------------------ */
function forcaSenha(s) {
  let pts = 0;
  if (s.length >= 8) pts++;
  if (/[A-Z]/.test(s) && /[a-z]/.test(s)) pts++;
  if (/\d/.test(s)) pts++;
  if (/[^A-Za-z0-9]/.test(s)) pts++;
  return s ? Math.max(1, pts) : 0;
}
function iniciarSenha() {
  const form = $("#formSenha");
  const rotulos = ["Digite uma senha", "Fraca", "Razoável", "Boa", "Forte"];

  form.elements.nova.addEventListener("input", (e) => {
    const nivel = forcaSenha(e.target.value);
    $("#forcaSenha").dataset.nivel = nivel;
    $(".strength__label", $("#forcaSenha")).textContent = rotulos[nivel];
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const { atual, nova, confirmar: conf } = form.elements;
    const erros = [
      [atual, atual.value ? "" : "Informe a senha atual"],
      [nova, nova.value.length >= 8 && nova.value.length <= 128 ? "" : "Use entre 8 e 128 caracteres"],
      [conf, conf.value && conf.value === nova.value ? "" : "As senhas não conferem"],
    ];
    let valido = true;
    erros.forEach(([input, msg]) => {
      const campo = input.closest(".field");
      campo.classList.toggle("is-invalid", !!msg);
      $(".field__error", campo).textContent = msg;
      if (msg) valido = false;
    });
    if (!valido) return;
    const botao = form.querySelector('button[type="submit"]');
    botao.disabled = true;
    try {
      await CallArtAuth.alterarSenha(atual.value, nova.value);
      form.reset();
      $("#forcaSenha").dataset.nivel = 0;
      $(".strength__label", $("#forcaSenha")).textContent = rotulos[0];
      fecharModal();
      toast("Senha alterada com sucesso!", "sucesso", "cadeado");
    } catch (erro) {
      toast(erro instanceof Error ? erro.message : "Não foi possível alterar a senha.", "erro", "cadeado");
    } finally {
      botao.disabled = false;
    }
  });
}
function alternarVisibilidadeSenha(btn) {
  const input = $("input", btn.closest(".field"));
  const mostrar = input.type === "password";
  input.type = mostrar ? "text" : "password";
  $("use", btn).setAttribute("href", mostrar ? "#i-olho-off" : "#i-olho");
  btn.setAttribute("aria-label", mostrar ? "Ocultar senha" : "Mostrar senha");
}

/* 16. SEGUIDORES / SEGUINDO / SUGESTÕES ----------------------------------- */
let listaPessoasAtual = [];
let listaPessoasTipo = "";
function itemPessoa(nome) {
  const segue = estado.seguindo.has(nome);
  return `
    <li class="person">
      <span class="mini-avatar" style="background:${corDoNome(nome)}">${iniciais(nome)}</span>
      <div class="person__info"><p class="person__name">${nome}</p><p class="person__handle">${handleDe(nome)}</p></div>
      <button class="follow-btn ${segue ? "is-following" : ""}" data-seguir="${nome}">${segue ? "Seguindo" : "Seguir"}</button>
    </li>`;
}
function abrirPessoas(tipo) {
  const titulos = { seguidores: "Seguidores", seguindo: "Seguindo", sugestoes: "Sugestões para você" };
  listaPessoasTipo = tipo;
  listaPessoasAtual =
    tipo === "seguindo" ? PESSOAS.filter((p) => estado.seguindo.has(p))
    : tipo === "sugestoes" ? PESSOAS.filter((p) => !estado.seguindo.has(p))
    : [];
  $("#pessoasTitulo").textContent = titulos[tipo];
  $("#buscaPessoas").value = "";
  renderListaPessoas();
  abrirModal("modal-pessoas");
}
function renderListaPessoas() {
  const termo = $("#buscaPessoas").value.toLowerCase();
  const filtrada = listaPessoasAtual.filter((p) => p.toLowerCase().includes(termo));
  const mensagensVazias = {
    seguidores: "Você ainda não tem seguidores.",
    seguindo: "Você ainda não segue ninguém.",
    sugestoes: "Você já segue todos os artistas sugeridos."
  };
  $("#listaPessoas").innerHTML = filtrada.length
    ? filtrada.map(itemPessoa).join("")
    : `<li class="empty"><p class="empty__text">${listaPessoasAtual.length ? "Ninguém encontrado." : mensagensVazias[listaPessoasTipo]}</p></li>`;
}
function renderSugestoes() {
  $("#listaSugestoes").innerHTML = PESSOAS.filter((p) => !estado.seguindo.has(p)).slice(0, 4).map(itemPessoa).join("");
  $("#tagsHabilidades").innerHTML = estado.perfil.habilidades.map((h) => `<span class="tag">${h}</span>`).join("");
}
function alternarSeguir(nome) {
  const seguir = !estado.seguindo.has(nome);
  const salvo = CallArtStore.update((dados) => {
    const artista = slugArtista(nome);
    if (seguir && !dados.follows.includes(artista)) dados.follows.push(artista);
    if (!seguir) dados.follows = dados.follows.filter((id) => id !== artista);
    CallArtStore.addActivity(dados, seguir ? `Você começou a seguir ${nome}.` : `Você deixou de seguir ${nome}.`);
  });
  if (!salvo) {
    toast("Não foi possível atualizar quem você segue.", "erro");
    return;
  }
  seguir ? estado.seguindo.add(nome) : estado.seguindo.delete(nome);
  salvarEstado();
  $$(`[data-seguir="${nome}"]`).forEach((b) => {
    b.classList.toggle("is-following", seguir);
    b.textContent = seguir ? "Seguindo" : "Seguir";
  });
  atualizarSeguindo();
  toast(seguir ? `Você começou a seguir ${nome}` : `Você deixou de seguir ${nome}`, seguir ? "sucesso" : "info", "usuario");
}

/* 17. MODAIS -------------------------------------------------------------- */
let ultimoFoco = null;
function abrirModal(id) {
  ultimoFoco = document.activeElement;
  const modal = document.getElementById(id);
  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");
  setTimeout(() => $("input, button:not([data-close])", modal)?.focus({ preventScroll: true }), 150);
}
function fecharModal() {
  const modal = $(".modal.is-open");
  if (!modal) return;
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  if (!sheetAberto) document.body.classList.remove("no-scroll");
  ultimoFoco?.focus?.({ preventScroll: true });
  modal.dispatchEvent(new CustomEvent("fechou"));
}
// Confirmação reutilizável: const ok = await confirmar("Título", "Texto", "Botão")
function confirmar(titulo, texto, rotuloOk = "Confirmar") {
  return new Promise((resolve) => {
    const modal = $("#modal-confirmar");
    $("#confirmarTitulo").textContent = titulo;
    $("#confirmarTexto").textContent = texto;
    $("#confirmarOk").textContent = rotuloOk;
    abrirModal("modal-confirmar");
    const responder = (valor) => {
      modal.removeEventListener("click", aoClicar);
      modal.removeEventListener("fechou", aoFechar);
      resolve(valor);
    };
    const aoClicar = (e) => {
      const b = e.target.closest("[data-confirm]");
      if (!b) return;
      responder(b.dataset.confirm === "sim"); // responde antes de fechar
      fecharModal();
    };
    const aoFechar = () => responder(false);
    modal.addEventListener("click", aoClicar);
    modal.addEventListener("fechou", aoFechar, { once: true });
  });
}

/* 18. COMPARTILHAR -------------------------------------------------------- */
async function compartilhar() {
  const url = location.href.split("#")[0];
  const dados = { title: `${estado.perfil.nome} na CALL ART`, text: `Veja as artes de ${estado.perfil.usuario}`, url };
  try {
    if (navigator.share && matchMedia("(pointer: coarse)").matches) { await navigator.share(dados); return; }
    await navigator.clipboard.writeText(url);
    toast("Link do perfil copiado!", "sucesso", "link");
  } catch {
    toast("Link: " + url, "info", "link");
  }
}

/* 19. TOASTS -------------------------------------------------------------- */
// toast("mensagem", "sucesso" | "erro" | "info", "nome-do-icone")
function toast(msg, tipo = "info", ico = tipo === "erro" ? "fechar" : "check") {
  const el = document.createElement("div");
  el.className = `toast toast--${tipo}`;
  el.innerHTML = icone(ico);
  const mensagem = document.createElement("span");
  mensagem.textContent = msg;
  el.appendChild(mensagem);
  $("#toasts").appendChild(el);
  setTimeout(() => { el.classList.add("is-leaving"); el.addEventListener("animationend", () => el.remove()); }, 2600);
  if ($("#toasts").children.length > 3) $("#toasts").firstElementChild.remove();
}

/* 20. ROLAGEM ------------------------------------------------------------- */
function iniciarRolagem() {
  const barra = $("#scrollProgress");
  const topo = $("#btnTopo");
  let agendado = false;
  const aoRolar = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const y = scrollY;
    barra.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    topo.classList.toggle("is-visible", y > 500);
    // Efeito parallax na capa
    $$(".view.is-active .cover__img").forEach((img) => (img.style.transform = `translateY(${Math.min(y, 400) * 0.3}px)`));
    agendado = false;
  };
  addEventListener("scroll", () => { if (!agendado) { agendado = true; requestAnimationFrame(aoRolar); } }, { passive: true });
  topo.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));
  aoRolar();
}

/* 21. RIPPLE -------------------------------------------------------------- */
function iniciarRipple() {
  document.addEventListener("pointerdown", (e) => {
    const alvo = e.target.closest(".btn, .icon-btn, .sheet__option");
    if (!alvo) return;
    const r = alvo.getBoundingClientRect();
    const tam = Math.max(r.width, r.height);
    const onda = document.createElement("span");
    onda.className = "ripple";
    onda.style.cssText = `width:${tam}px;height:${tam}px;left:${e.clientX - r.left - tam / 2}px;top:${e.clientY - r.top - tam / 2}px`;
    alvo.appendChild(onda);
    onda.addEventListener("animationend", () => onda.remove());
  });
}

/* 22. INICIALIZAÇÃO ------------------------------------------------------- */
// Um único "ouvinte" de cliques trata todos os botões com data-action / data-sheet / data-soon
function iniciarAcoes() {
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-action], [data-sheet], [data-soon], [data-close], [data-foto], [data-seguir]");

    // Fecha o dropdown ao clicar fora dele
    if (!e.target.closest("#dropdownConfig")) alternarDropdown(false);
    if (!el) return;

    if (el.dataset.soon !== undefined) { e.preventDefault(); alternarDropdown(false); return toast(`${el.dataset.soon}: em breve`, "info", "sino"); }
    if (el.dataset.sheet) return abrirSheet(el.dataset.sheet);
    if (el.dataset.foto) return acaoFoto(el.dataset.foto, el.dataset.alvo);
    if (el.dataset.seguir) return alternarSeguir(el.dataset.seguir);
    if (el.hasAttribute("data-close")) { el.closest(".sheet") ? fecharSheet() : fecharModal(); return; }

    switch (el.dataset.action) {
      case "toggle-dropdown": alternarDropdown(); break;
      case "voltar":          toast("Voltando para a tela anterior", "info", "voltar"); break;
      case "ir-editar":       alternarDropdown(false); irPara("editar"); break;
      case "ir-perfil":       irPara("perfil"); scrollTo({ top: 0, behavior: "smooth" }); break;
      case "sair-editar":     sairDaEdicao(); break;
      case "compartilhar":    alternarDropdown(false); compartilhar(); break;
      case "ver-artes":       ativarAba("galeria"); $(".tabs").scrollIntoView({ behavior: "smooth" }); break;
      case "ver-seguidores":  abrirPessoas(el.dataset.tipo); break;
      case "abrir-senha":     abrirModal("modal-senha"); break;
      case "ver-senha":       e.preventDefault(); alternarVisibilidadeSenha(el); break;
      case "lb-anterior":     navegarLightbox(-1); break;
      case "lb-proxima":      navegarLightbox(1); break;
      case "lb-curtir": {
        const arte = lb.lista[lb.indice];
        if (arte) { alternarCurtida(arte.id); atualizarLightbox(); }
        break;
      }
    }
  });

  // Teclado: Esc fecha, setas navegam no lightbox
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { if ($(".modal.is-open")) fecharModal(); else if (sheetAberto) fecharSheet(); else alternarDropdown(false); }
    if ($("#modal-lightbox").classList.contains("is-open") && !$(".lightbox").classList.contains("is-single")) {
      if (e.key === "ArrowRight") navegarLightbox(1);
      if (e.key === "ArrowLeft") navegarLightbox(-1);
    }
  });

  $("#buscaPessoas").addEventListener("input", renderListaPessoas);
}

document.addEventListener("DOMContentLoaded", () => {
  renderPerfil();
  iniciarAcoes();
  iniciarAbas();
  iniciarGaleria();
  renderAvaliacoes();
  renderSugestoes();
  iniciarContadores();
  iniciarArrasteSheets();
  iniciarFotos();
  iniciarFormulario();
  iniciarSenha();
  iniciarSwipeLightbox();
  iniciarRolagem();
  iniciarRipple();

  addEventListener("hashchange", mostrarTela);
  mostrarTela();
  // Garante a posição certa da linha das abas depois que as fontes carregam
  document.fonts?.ready.then(moverIndicadorAba);
});
