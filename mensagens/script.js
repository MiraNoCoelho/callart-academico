'use strict';

/* Estado local. Há uma chave própria para esta versão do CALL ART. */
const CHAVE = 'call-art-direct-v2';
const CHAVE_ANTIGA = 'call-art-direct-v1';
const CHAVE_RASCUNHOS = CHAVE + '-rascunhos';
const PASTAS = { principal: 'Principal', geral: 'Geral', pedidos: 'Solicitações' };
const pessoas = new Map(ARTISTAS.map(pessoa => [pessoa.id, pessoa]));
const el = id => document.getElementById(id);
const interfaceMovel = window.matchMedia('(max-width: 760px)');
const compositorEstreito = window.matchMedia('(max-width: 440px)');
const hora = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const dataCurta = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short' });
const dataLonga = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long' });
let somenteSessao = false;
let temporizadorAviso;

function lerLocal(chave) {
  try { return JSON.parse(localStorage.getItem(chave)); }
  catch { return null; }
}
function valido(dados) {
  return dados && dados.versao === 2 && dados.conversas && Array.isArray(dados.salvas);
}
let estado = lerLocal(CHAVE);
let rascunhos = lerLocal(CHAVE_RASCUNHOS) || {};
const CHAVE_PREFERENCIAS = 'call-art-direct-preferences-v1';
let preferencias = lerLocal(CHAVE_PREFERENCIAS) || { temaEscuro: false, listaCompacta: false };
if (!valido(estado)) {
  const anterior = lerLocal(CHAVE_ANTIGA);
  estado = importarEstado(anterior);
  const pendentes = lerLocal(CHAVE_ANTIGA + '-rascunhos') || {};
  for (const [chave, texto] of Object.entries(pendentes)) {
    const id = idAtual(chave);
    if (pessoas.has(id) && typeof texto === 'string' && !Object.hasOwn(rascunhos, id)) rascunhos[id] = texto;
  }
  try {
    localStorage.setItem(CHAVE_RASCUNHOS, JSON.stringify(rascunhos));
    localStorage.setItem(CHAVE, JSON.stringify(estado));
    localStorage.removeItem(CHAVE_ANTIGA);
    localStorage.removeItem(CHAVE_ANTIGA + '-rascunhos');
  } catch {
    somenteSessao = true;
  }
}
let pasta = 'principal';
let selecionada = 'pinguim';
let modoDialogo = '';
let digitandoPara = null;

function avisar(texto) {
  const aviso = el('toast');
  aviso.textContent = texto;
  aviso.classList.add('visible');
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(() => aviso.classList.remove('visible'), 3800);
}
function alterar(edicao) {
  // Atualiza uma cópia do estado e só a publica depois de salvar no navegador.
  const recente = somenteSessao ? null : lerLocal(CHAVE);
  const proximo = JSON.parse(JSON.stringify(valido(recente) ? recente : estado));
  edicao(proximo);
  if (!somenteSessao) {
    try { localStorage.setItem(CHAVE, JSON.stringify(proximo)); }
    catch (erro) {
      if (erro.name === 'QuotaExceededError') {
        avisar('O espaço do navegador está cheio. Tente uma imagem menor.');
        return false;
      }
      somenteSessao = true;
      avisar('O navegador permite guardar as alterações apenas nesta sessão.');
    }
  }
  estado = proximo;
  return true;
}
function guardarRascunho(valor, id = selecionada) {
  if (!id) return;
  const outros = lerLocal(CHAVE_RASCUNHOS);
  if (outros && typeof outros === 'object') rascunhos = outros;
  if (valor) rascunhos[id] = valor;
  else delete rascunhos[id];
  try { localStorage.setItem(CHAVE_RASCUNHOS, JSON.stringify(rascunhos)); } catch { /* O rascunho segue na memória. */ }
}
function conversaAtual() { return estado.conversas[selecionada]; }
function normalizar(texto) { return String(texto || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR').trim(); }
function corresponde(pessoa, termo) { return normalizar(pessoa.nome + ' ' + pessoa.usuario).includes(normalizar(termo).replace(/^@/, '')); }
function inicioDia(t) { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); }
function dia(t) {
  const hoje = new Date();
  const ontem = new Date(); ontem.setDate(ontem.getDate() - 1);
  if (inicioDia(t) === inicioDia(hoje)) return 'Hoje';
  if (inicioDia(t) === inicioDia(ontem)) return 'Ontem';
  return dataLonga.format(t);
}
function tempoLista(t) {
  if (!t) return '';
  const minutos = Math.max(0, Math.floor((Date.now() - t) / 60000));
  if (minutos === 0) return 'Agora';
  if (minutos < 60) return minutos + ' min';
  if (dia(t) === 'Hoje') return Math.floor(minutos / 60) + ' h';
  return dia(t) === 'Ontem' ? 'Ontem' : dataCurta.format(t);
}
function ultimaData(c) { return c.mensagens.at(-1)?.data || c.criada || 0; }
function previa(m) {
  if (!m) return 'Comece a conversa';
  if (m.tipo === 'gravura') return m.minha ? 'Você compartilhou uma obra' : 'Compartilhou uma obra';
  if (m.tipo === 'imagem') return m.minha ? 'Você enviou uma imagem' : 'Enviou uma imagem';
  return (m.minha ? 'Você: ' : '') + m.texto;
}

/* O conteúdo digitado entra na página como texto. */
function no(tag, classe, texto) {
  const elemento = document.createElement(tag);
  if (classe) elemento.className = classe;
  if (texto != null) elemento.textContent = texto;
  return elemento;
}
function icone(nome) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  const uso = document.createElementNS(ns, 'use');
  svg.setAttribute('class', 'icon'); svg.setAttribute('aria-hidden', 'true');
  uso.setAttribute('href', '#i-' + nome); svg.append(uso);
  return svg;
}
function botao(acao, rotulo, classe, simbolo) {
  const b = no('button', classe); b.type = 'button'; b.dataset.action = acao;
  b.setAttribute('aria-label', rotulo); b.title = rotulo;
  if (simbolo) b.append(icone(simbolo));
  return b;
}
function vazio(titulo, texto, simbolo = 'message-circle') {
  const caixa = no('div', 'empty');
  caixa.append(icone(simbolo), no('strong', '', titulo));
  if (texto) caixa.append(no('p', '', texto));
  return caixa;
}
/* Lista de conversas e filtros por pasta. */
function desenharPastas() {
  const botoes = Object.entries(PASTAS).map(([id, nome]) => {
    const b = botao('folder', nome, 'tab' + (id === pasta ? ' is-active' : ''));
    b.dataset.folder = id; b.setAttribute('aria-pressed', String(id === pasta)); b.textContent = nome;
    if (id === 'pedidos') {
      const n = Object.values(estado.conversas).filter(c => c.pasta === 'pedidos').length;
      if (n) { b.append(no('span', 'tab-count', n)); b.setAttribute('aria-label', nome + ', ' + n); }
    }
    return b;
  });
  el('tabs').replaceChildren(...botoes);
}
function visiveis() {
  const termo = el('inbox-search').value;
  return Object.entries(estado.conversas)
    .filter(([id, c]) => pessoas.has(id) && c.pasta === pasta && corresponde(pessoas.get(id), termo))
    .sort((a, b) => ultimaData(b[1]) - ultimaData(a[1]));
}
function desenharLista() {
  const linhas = visiveis().map(([id, c]) => {
    const p = pessoas.get(id);
    const b = botao('thread', 'Abrir conversa com ' + p.nome + (c.naoLida ? ', não lida' : ''), 'conversation');
    b.dataset.id = id; b.id = 'contato-' + id; b.removeAttribute('title');
    b.classList.toggle('selected', id === selecionada); b.classList.toggle('unread', c.naoLida);
    if (id === selecionada) b.setAttribute('aria-current', 'true');
    const linhas = no('span', 'person-lines');
    const topo = no('span', 'row-top'); topo.append(no('span', 'row-name', p.nome), no('span', 'row-time', tempoLista(ultimaData(c))));
    const rodape = no('span', 'row-bottom'); rodape.append(no('span', 'row-preview', previa(c.mensagens.at(-1))));
    if (c.naoLida) rodape.append(no('span', 'unread-dot'));
    linhas.append(topo, rodape); b.append(linhas); return b;
  });
  const lista = el('conversation-list');
  if (linhas.length) lista.replaceChildren(...linhas);
  else lista.replaceChildren(el('inbox-search').value ? vazio('Nenhuma conversa encontrada', 'Tente outro nome ou @ de artista.', 'search') : vazio('Nenhuma conversa aqui', 'As conversas desta pasta aparecem aqui.', 'inbox'));
}

/* Uma conversa reúne mensagens seguidas do mesmo autor e do mesmo minuto. */
function midia(m) {
  if (m.tipo === 'gravura') return GRAVURA;
  return { src: m.src, titulo: m.nome || 'Imagem compartilhada', legenda: 'Imagem da conversa', alt: m.nome || 'Imagem compartilhada na conversa' };
}
function estaSalva(id, msg) { return estado.salvas.some(s => s.id === id && s.msg === msg); }
function blocoMidia(id, m) {
  const a = midia(m);
  const img = no('img'); img.src = a.src; img.alt = a.alt;
  img.draggable = false;
  const marcador = no('span', 'icon-button');
  marcador.classList.toggle('is-saved', estaSalva(id, m.id));
  marcador.append(icone('bookmark'));
  marcador.setAttribute('aria-hidden', 'true');
  const caixa = no('article', 'art-card');
  const legenda = no('div', 'art-caption'); const texto = no('div');
  texto.append(no('strong', '', a.titulo), no('small', '', a.legenda));
  legenda.append(texto, marcador); caixa.append(img, legenda);
  return caixa;
}
function blocoMensagem(m) {
  const bloco = no('div', 'message-item'); bloco.dataset.messageId = m.id;
  if (m.tipo === 'texto') {
    bloco.append(no('div', 'bubble', m.texto));
  } else bloco.append(blocoMidia(selecionada, m));
  return bloco;
}
function grupoMensagens(grupo) {
  const ultima = grupo.at(-1);
  const linha = no('div', 'message-group' + (ultima.minha ? ' outgoing' : ''));
  const pilha = no('div', 'message-stack');
  for (const m of grupo) pilha.append(blocoMensagem(m));
  const relogio = no('span', 'message-time');
  relogio.append(document.createTextNode(hora.format(ultima.data)));
  if (ultima.minha) {
    relogio.append(icone(ultima.vista ? 'check-check' : 'check'));
    relogio.setAttribute('aria-label', hora.format(ultima.data) + (ultima.vista ? ', visualizada' : ', salva neste navegador'));
  }
  pilha.append(relogio); linha.append(pilha); return linha;
}
function desenharHistorico() {
  const c = conversaAtual(); const area = el('thread');
  if (!c) { area.replaceChildren(vazio('Selecione uma conversa', 'Escolha um artista na lista para abrir o histórico.')); return; }
  const p = pessoas.get(selecionada);
  if (!c.mensagens.length) { area.replaceChildren(vazio('Converse com ' + p.nome, 'Envie a primeira mensagem.')); return; }
  const partes = []; let grupo = [];
  for (const m of c.mensagens) {
    const anterior = grupo.at(-1);
    const mudouDia = !anterior || inicioDia(m.data) !== inicioDia(anterior.data);
    if (anterior && (mudouDia || m.minha !== anterior.minha || Math.floor(m.data / 60000) !== Math.floor(anterior.data / 60000))) {
      partes.push(grupoMensagens(grupo)); grupo = [];
    }
    if (mudouDia) partes.push(no('div', 'day-divider', dia(m.data)));
    grupo.push(m);
  }
  if (grupo.length) partes.push(grupoMensagens(grupo));
  area.replaceChildren(...partes);
}
function ajustarEntrada() {
  const entrada = el('message-input');
  entrada.style.height = 'auto';
  entrada.style.height = Math.min(99, entrada.scrollHeight) + 'px';
}
function fimDoChat() {
  requestAnimationFrame(() => { el('thread-scroll').scrollTop = el('thread-scroll').scrollHeight; });
}
function ajustarCompositor() {
  el('message-input').placeholder = compositorEstreito.matches ? 'Mensagem…' : 'Escreva uma mensagem…';
  requestAnimationFrame(ajustarEntrada);
}
function fecharEmojis() {
  el('emoji-picker').hidden = true; el('emoji-button').setAttribute('aria-expanded', 'false');
}
function desenharChat(rolar = true) {
  const c = conversaAtual(); const p = pessoas.get(selecionada);
  const pessoa = el('chat-person'); pessoa.replaceChildren();
  el('chat').classList.toggle('no-selection', !c);
  if (p && c) {
    const textos = no('span', 'chat-person-copy'); const linha = no('span', 'chat-status');
    if (p.online) linha.append(no('span', 'online-dot'));
    linha.append(document.createTextNode(p.status));
    textos.append(no('strong', 'chat-name', p.nome), linha);
    pessoa.append(textos); pessoa.setAttribute('aria-label', 'Perfil e detalhes de ' + p.nome);
  }
  el('composer').hidden = !c || c.pasta === 'pedidos';
  el('request-bar').hidden = !c || c.pasta !== 'pedidos';
  if (digitandoPara !== selecionada) {
    el('message-input').value = rascunhos[selecionada] || ''; digitandoPara = selecionada;
    fecharEmojis(); ajustarEntrada();
  }
  desenharHistorico();
  if (rolar) fimDoChat();
}
function abrirConversa(id, navegar = true) {
  if (!pessoas.has(id) || !estado.conversas[id]) return;
  let c = estado.conversas[id];
  if (c.naoLida) {
    if (!alterar(s => {
      s.conversas[id].naoLida = false;
    })) return;
    c = estado.conversas[id];
  }
  selecionada = id; pasta = c.pasta;
  if (navegar) {
    const url = '#conversa/' + id;
    if (location.hash !== url) {
      if (!interfaceMovel.matches) history.replaceState(null, '', url);
      else if (el('app').classList.contains('chat-open')) history.replaceState(history.state, '', url);
      else history.pushState({ directChat: true }, '', url);
    }
    el('app').classList.add('chat-open');
  }
  fecharDialogo(); desenharPastas(); desenharLista(); desenharChat();
  if (interfaceMovel.matches && navegar) document.querySelector('.back-mobile').focus({ preventScroll: true });
}
function iniciarConversa(id) {
  if (!pessoas.has(id)) return;
  if (!estado.conversas[id] && !alterar(s => {
    s.conversas[id] = { pasta: 'principal', naoLida: false, mensagens: [] };
  })) return;
  fecharDialogo();
  abrirConversa(id);
}
function voltarLista(navegar = true) {
  fecharDialogo(); fecharEmojis(); el('app').classList.remove('chat-open');
  if (navegar && location.hash.startsWith('#conversa/')) {
    if (history.state?.directChat) history.back();
    else history.replaceState(null, '', '#mensagens');
  }
}
function aplicarRota() {
  const prefixo = '#conversa/';
  const chave = location.hash.startsWith(prefixo) ? location.hash.slice(prefixo.length) : '';
  const id = idAtual(chave);
  if (!pessoas.has(id)) { voltarLista(false); return; }
  if (id !== chave) history.replaceState(history.state, '', prefixo + id);
  abrirConversa(id, false);
  el('app').classList.add('chat-open');
}
function trocarPasta(id) {
  if (!(id in PASTAS)) return;
  pasta = id; el('inbox-search').value = '';
  if (estado.conversas[selecionada]?.pasta !== pasta) {
    const primeiro = visiveis()[0]?.[0] || null;
    if (!interfaceMovel.matches && primeiro) { abrirConversa(primeiro); return; }
    if (!interfaceMovel.matches) history.replaceState(null, '', '#mensagens');
    selecionada = primeiro; desenharChat();
  }
  desenharPastas(); desenharLista();
}

/* Janelas de contatos, detalhes e imagens compartilhadas. */
function fecharDialogo() { if (el('dialog').open) el('dialog').close(); }
function abrirDialogo(modo, titulo, ...conteudo) {
  fecharEmojis(); modoDialogo = modo;
  const janela = el('dialog'); janela.classList.toggle('media-dialog', modo === 'media');
  el('dialog-title').textContent = titulo; el('dialog-body').replaceChildren(...conteudo);
  janela.scrollTop = 0;
  if (!janela.open) janela.showModal();
  const destino = el('dialog-body').querySelector('[data-initial-focus]') || janela.querySelector('[data-action="close"]');
  destino.focus({ preventScroll: true });
}
function campoPesquisa(rotulo) {
  const caixa = no('label', 'dialog-search'); const campo = no('input'); campo.type = 'search';
  campo.placeholder = rotulo; campo.setAttribute('aria-label', rotulo); campo.autocomplete = 'off'; campo.dataset.initialFocus = '';
  caixa.append(icone('search'), campo); return { caixa, campo };
}
function opcaoPessoa(p, nova = false) {
  const b = nova ? botao('start-thread', 'Iniciar conversa com ' + p.nome, 'person-option') : no('div', 'person-option');
  if (nova) b.dataset.id = p.id;
  const texto = no('span', 'option-text'); texto.append(no('strong', '', p.nome), no('small', '', '@' + p.usuario));
  b.append(texto); return b;
}
function mostrarContatos(nova) {
  const { caixa, campo } = campoPesquisa('Pesquisar artista ou @');
  const lista = no('div', 'dialog-list');
  function atualizar() {
    const itens = ARTISTAS.filter(p => corresponde(p, campo.value));
    if (itens.length) lista.replaceChildren(...itens.map(p => opcaoPessoa(p, nova)));
    else lista.replaceChildren(vazio('Nenhum artista encontrado', 'Tente outro nome ou @.', 'search'));
  }
  atualizar(); campo.addEventListener('input', atualizar);
  abrirDialogo('contatos', nova ? 'Nova mensagem' : 'Explorar', ...(nova ? [no('p', 'helper-copy', 'Escolha um artista para iniciar uma conversa.'), caixa, lista] : [caixa, lista]));
}
function ficha(p) {
  const f = no('div', 'profile-card'); f.append(no('h3', '', p.nome), no('p', '', '@' + p.usuario + ' · ' + p.area));
  return f;
}
function linhaOpcao(acao, titulo, subtitulo, ic) {
  const b = botao(acao, titulo, 'setting-row');
  const copy = no('span', 'option-text'); copy.append(no('strong', '', titulo), no('small', '', subtitulo));
  b.append(icone(ic), copy, icone('chevron-right')); return b;
}
function mostrarPerfil() {
  const itens = no('div', 'dialog-list');
  itens.append(linhaOpcao('saved', 'Itens salvos', 'Reveja as imagens que você guardou.', 'bookmark'));
  abrirDialogo('perfil', 'Seu perfil', ficha(PERFIL), itens);
}
function aplicarPreferencias() {
  document.body.classList.toggle('theme-dark', preferencias.temaEscuro === true);
  el('app').classList.toggle('compact-mode', preferencias.listaCompacta === true);
}
function guardarPreferencias() {
  try {
    localStorage.setItem(CHAVE_PREFERENCIAS, JSON.stringify(preferencias));
    aplicarPreferencias();
    return true;
  } catch (erro) {
    console.error('Não foi possível salvar as preferências do Direct.', erro);
    avisar('Não foi possível salvar as configurações neste navegador.');
    return false;
  }
}
function mostrarConfiguracoes() {
  const opcoes = no('div', 'settings-list');
  const linhas = [
    { chave: 'enterEnvia', titulo: 'Enter envia a mensagem', descricao: 'Use Shift + Enter para pular uma linha.', valor: estado.enterEnvia !== false },
    { chave: 'temaEscuro', titulo: 'Tema escuro', descricao: 'Altere a aparência do Direct.', valor: preferencias.temaEscuro === true },
    { chave: 'listaCompacta', titulo: 'Lista compacta', descricao: 'Exiba mais conversas na tela.', valor: preferencias.listaCompacta === true }
  ];
  for (const opcao of linhas) {
    const linha = no('label', 'setting-option');
    const texto = no('span', 'option-text');
    texto.append(no('strong', '', opcao.titulo), no('small', '', opcao.descricao));
    const controle = no('input');
    controle.type = 'checkbox';
    controle.checked = opcao.valor;
    controle.dataset.preference = opcao.chave;
    linha.append(texto, controle);
    opcoes.append(linha);
  }
  opcoes.addEventListener('change', evento => {
    const controle = evento.target.closest('[data-preference]');
    if (!controle) return;
    const chave = controle.dataset.preference;
    if (chave === 'enterEnvia') {
      if (!alterar(s => { s.enterEnvia = controle.checked; })) controle.checked = estado.enterEnvia !== false;
      return;
    }
    const anterior = preferencias[chave] === true;
    preferencias[chave] = controle.checked;
    if (!guardarPreferencias()) {
      preferencias[chave] = anterior;
      controle.checked = anterior;
    }
  });
  abrirDialogo('settings', 'Configurações', no('p', 'helper-copy', 'As opções são salvas neste navegador.'), opcoes);
}
function mostrarDetalhes() {
  const c = conversaAtual(); if (!c) return;
  const lista = no('div', 'dialog-list');
  const total = c.mensagens.filter(m => m.tipo !== 'texto').length;
  lista.append(linhaOpcao('gallery', 'Mídia compartilhada', total === 1 ? '1 imagem' : total + ' imagens', 'images'),
    linhaOpcao('chat-search', 'Buscar nesta conversa', 'Encontre uma mensagem no histórico.', 'search'));
  if (c.pasta !== 'pedidos') {
    const destino = c.pasta === 'principal' ? 'Geral' : 'Principal';
    lista.append(linhaOpcao('move-thread', 'Mover para ' + destino, 'Pasta atual · ' + PASTAS[c.pasta], 'folder'));
  }
  abrirDialogo('detalhes', 'Detalhes da conversa', ficha(pessoas.get(selecionada)), lista);
}
function buscarMensagem() {
  const c = conversaAtual(); if (!c) return;
  const { caixa, campo } = campoPesquisa('Pesquisar no histórico');
  const lista = no('div', 'dialog-list');
  function atualizar() {
    const termo = normalizar(campo.value);
    if (!termo) { lista.replaceChildren(no('p', 'helper-copy', 'Digite uma palavra que apareceu na conversa.')); return; }
    const resultados = c.mensagens.filter(m => normalizar(m.tipo === 'texto' ? m.texto : midia(m).titulo).includes(termo));
    const opcoes = resultados.map(m => {
      const b = botao('jump', 'Localizar mensagem no histórico', 'result-row'); b.dataset.msg = m.id;
      const copy = no('span', 'option-text');
      copy.append(no('small', '', (m.minha ? 'Você' : pessoas.get(selecionada).nome) + ' · ' + hora.format(m.data)),
        no('span', '', m.tipo === 'texto' ? m.texto : midia(m).titulo));
      b.append(copy); return b;
    });
    lista.replaceChildren(...(opcoes.length ? opcoes : [vazio('Nenhuma mensagem encontrada', 'Tente outra palavra.', 'search')]));
  }
  atualizar(); campo.addEventListener('input', atualizar);
  abrirDialogo('busca', 'Buscar nesta conversa', caixa, lista);
}
function obterMensagem(id, msg) { return estado.conversas[id]?.mensagens.find(m => m.id === msg); }
function mostrarGaleria(salvos) {
  if (!salvos && !conversaAtual()) return;
  const itens = salvos ? estado.salvas.map(s => ({ id: s.id, m: obterMensagem(s.id, s.msg) })).filter(x => x.m)
    : conversaAtual().mensagens.filter(m => m.tipo !== 'texto').map(m => ({ id: selecionada, m }));
  const grade = no('div', 'gallery-grid');
  for (const { m } of itens) {
    const a = midia(m);
    const tile = no('div', 'gallery-tile');
    const img = no('img'); img.src = a.src; img.alt = a.alt; img.draggable = false;
    tile.append(img, no('span', '', a.titulo)); grade.append(tile);
  }
  const semItens = salvos ? vazio('Nenhum item salvo', 'Os itens guardados anteriormente aparecem aqui.', 'bookmark')
    : vazio('Nenhuma imagem por aqui', 'As imagens enviadas nesta conversa aparecem aqui.', 'images');
  abrirDialogo(salvos ? 'salvos' : 'galeria', salvos ? 'Itens salvos' : 'Mídia da conversa', itens.length ? grade : semItens);
}
function moverConversa() {
  if (!conversaAtual() || conversaAtual().pasta === 'pedidos') return;
  const destino = conversaAtual().pasta === 'principal' ? 'geral' : 'principal';
  if (!alterar(s => { s.conversas[selecionada].pasta = destino; })) return;
  pasta = destino; fecharDialogo(); desenharPastas(); desenharLista();
  avisar('Conversa movida para ' + PASTAS[destino] + '.');
}

/* Envio de texto e de imagens, inclusive ao abrir index.html pelo computador. */
function enviar(conteudo, id = selecionada) {
  if (!estado.conversas[id] || estado.conversas[id].pasta === 'pedidos') return false;
  const nova = { id: window.crypto?.randomUUID?.() || 'm-' + Date.now() + '-' + Math.random().toString(36).slice(2), data: Date.now(), minha: true, ...conteudo };
  if (!alterar(s => { s.conversas[id].mensagens.push(nova); s.conversas[id].naoLida = false; })) return false;
  desenharLista();
  if (id === selecionada) { desenharHistorico(); fimDoChat(); }
  return true;
}
function enviarTexto() {
  const campo = el('message-input'); const texto = campo.value.trim();
  if (!texto) { campo.focus(); return; }
  if (enviar({ tipo: 'texto', texto })) {
    campo.value = ''; guardarRascunho(''); ajustarEntrada(); fecharEmojis(); campo.focus();
  }
}
function mostrarEmojis() {
  const caixa = el('emoji-picker');
  if (!caixa.hidden) { fecharEmojis(); return; }
  if (!caixa.childElementCount) {
    for (const emoji of ['😊','🎨','🌊','✨','🙌','🔥','👏','🖌️','😍','🎉','👋','💡','📷']) {
      const b = botao('insert-emoji', 'Inserir ' + emoji, ''); b.dataset.emoji = emoji; b.textContent = emoji; caixa.append(b);
    }
  }
  caixa.hidden = false; el('emoji-button').setAttribute('aria-expanded', 'true'); caixa.querySelector('button').focus();
}
function inserirEmoji(emoji) {
  const campo = el('message-input');
  if (campo.value.length - (campo.selectionEnd - campo.selectionStart) + emoji.length <= campo.maxLength) {
    campo.setRangeText(emoji, campo.selectionStart, campo.selectionEnd, 'end'); guardarRascunho(campo.value);
  }
  fecharEmojis(); campo.focus(); ajustarEntrada();
}

const acoes = {
  inbox() { voltarLista(); trocarPasta('principal'); },
  back() { voltarLista(); el('contato-' + selecionada)?.focus({ preventScroll: true }); },
  'focus-search'() { voltarLista(); el('inbox-search').focus(); },
  new() { mostrarContatos(true); },
  explore() { mostrarContatos(false); },
  settings: mostrarConfiguracoes,
  'start-thread'(b) { iniciarConversa(b.dataset.id); },
  'accept-request'() {
    if (!conversaAtual() || conversaAtual().pasta !== 'pedidos') return;
    const id = selecionada;
    if (!alterar(s => { s.conversas[id].pasta = 'principal'; s.conversas[id].naoLida = false; })) return;
    pasta = 'principal';
    desenharPastas(); desenharLista(); desenharChat();
    avisar('Solicitação aceita. Você já pode responder.');
  },
  alerts() { abrirDialogo('avisos', 'Notificações', ...['A feira de arte tem uma nova data.', 'Uma nova gravura chegou à galeria.', 'A exposição está confirmada.'].map(t => no('p', '', t))); },
  profile: mostrarPerfil,
  saved() { mostrarGaleria(true); },
  folder(b) { trocarPasta(b.dataset.folder); },
  thread(b) { abrirConversa(b.dataset.id); },
  details: mostrarDetalhes,
  gallery() { mostrarGaleria(false); },
  'chat-search': buscarMensagem,
  'move-thread': moverConversa,
  close: fecharDialogo,
  emoji: mostrarEmojis,
  'insert-emoji'(b) { inserirEmoji(b.dataset.emoji); },
  jump(b) {
    const destino = Array.from(el('thread').querySelectorAll('[data-message-id]')).find(n => n.dataset.messageId === b.dataset.msg);
    fecharDialogo(); if (!destino) return;
    destino.scrollIntoView({ block: 'center' }); destino.classList.add('jump-target');
    setTimeout(() => destino.classList.remove('jump-target'), 2000);
  }
};

document.addEventListener('click', evento => {
  const b = evento.target.closest('[data-action]');
  if (b && Object.hasOwn(acoes, b.dataset.action)) { evento.preventDefault(); acoes[b.dataset.action](b); }
  else if (!evento.target.closest('#emoji-picker')) fecharEmojis();
});
el('inbox-search').addEventListener('input', desenharLista);
el('composer').addEventListener('submit', evento => { evento.preventDefault(); enviarTexto(); });

el('message-input').addEventListener('input', evento => { guardarRascunho(evento.target.value); ajustarEntrada(); });
el('message-input').addEventListener('keydown', evento => {
  if (evento.key === 'Enter' && !evento.shiftKey && !evento.isComposing && estado.enterEnvia !== false) {
    evento.preventDefault(); enviarTexto();
  }
});
el('dialog').addEventListener('click', evento => {
  if (evento.target !== el('dialog')) return;
  const r = el('dialog').getBoundingClientRect();
  if (evento.clientX < r.left || evento.clientX > r.right || evento.clientY < r.top || evento.clientY > r.bottom) fecharDialogo();
});
el('dialog').addEventListener('close', () => { if (!el('dialog').open) modoDialogo = ''; });
document.addEventListener('keydown', evento => {
  if (evento.key === 'Escape' && !el('emoji-picker').hidden) { fecharEmojis(); el('emoji-button').focus(); }
});
window.addEventListener('hashchange', aplicarRota);
compositorEstreito.addEventListener('change', ajustarCompositor);
ajustarCompositor();
aplicarPreferencias();
window.addEventListener('storage', evento => {
  if (evento.key !== CHAVE || !evento.newValue) return;
  const atual = lerLocal(CHAVE); if (!valido(atual)) return;
  const area = el('thread-scroll');
  const noFim = area.scrollHeight - area.scrollTop - area.clientHeight < 60;
  estado = atual;
  if (conversaAtual()) pasta = conversaAtual().pasta;
  desenharPastas(); desenharLista(); desenharChat(noFim);
  if (el('dialog').open && modoDialogo === 'salvos') mostrarGaleria(true);
});


desenharPastas(); desenharLista(); desenharChat();
if (location.hash.startsWith('#conversa/')) aplicarRota();
