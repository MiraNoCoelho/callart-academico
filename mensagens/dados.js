/* Perfis e conversas demonstrativos; nenhuma pessoa real participa do protótipo. */
const PERFIL = window.CallArtStore?.perfil || { nome: 'Artista CALL ART', usuario: 'artista-callart', area: 'Ilustração digital' };
const ARTISTAS = [
  { id: 'pinguim', nome: 'Ateliê Pinguim', usuario: 'ateliepinguim', area: 'Gravura e ilustração', status: 'Online agora', online: true },
  { id: 'kiwi', nome: 'Estúdio Kiwi', usuario: 'estudiokiwi', area: 'Design gráfico', status: 'Online agora', online: true },
  { id: 'cassete', nome: 'Coletivo Cassete', usuario: 'coletivocassete', area: 'Colagem e música', status: 'Online há 20 min' },
  { id: 'avesso', nome: 'Ateliê Avesso', usuario: 'atelieavesso', area: 'Coletivo de arte', status: 'Online há 12 min' },
  { id: 'radio', nome: 'Estúdio Rádio', usuario: 'estudioradio', area: 'Fotografia de rua', status: 'Online ontem' },
  { id: 'pato', nome: 'Ateliê Pato', usuario: 'ateliepato', area: 'Ilustração e jogos', status: 'Online há 15 min' },
];

const GRAVURA = {
  src: 'https://images.pexels.com/photos/3118214/pexels-photo-3118214.jpeg?auto=compress&cs=tinysrgb&w=900',
  titulo: 'Maré de verão',
  legenda: 'Impressão em risografia',
  alt: 'Gravura de uma grande onda azul-cobalto diante de um sol laranja, com linhas claras de espuma.'
};

function criarEstadoInicial() {
  const agora = Date.now();
  function msg(id, minutos, texto, minha = false, extra = {}) {
    return { id, tipo: 'texto', minha, texto, data: agora - minutos * 60000, ...extra };
  }
  function conversa(pasta, naoLida, mensagens) {
    return { pasta, naoLida, mensagens };
  }
  return {
    versao: 2,
    enterEnvia: true,
    salvas: [],
    conversas: {
      pinguim: conversa('principal', false, [
        msg('j1', 11, 'Olha como ficou a primeira impressão! 🌊'),
        msg('j2', 11, '', false, { tipo: 'gravura' }),
        msg('j3', 6, 'Amei esse azul! A textura ficou linda no papel. 💙', true, { vista: true }),
        msg('j4', 4, 'Separei uma cópia pra você. Te vejo na feira?')
      ]),
      kiwi: conversa('principal', true, [
        msg('c1', 72, 'Você já escolheu as cores dos cartazes?', true, { vista: true }),
        msg('c2', 18, 'Te mandei a paleta de cores 🎨')
      ]),
      avesso: conversa('principal', true, [
        msg('a1', 120, 'Estamos montando a próxima feira de arte independente.'),
        msg('a2', 46, 'Fechamos a data da exposição!')
      ]),
      cassete: conversa('principal', false, [
        msg('m1', 140, 'Fiz uns recortes para a capa do single. Quer ver?'),
        msg('m2', 100, 'Adorei as referências!', true, { vista: true })
      ]),
      radio: conversa('geral', false, [
        msg('l1', 1710, 'Oi! Separei uma lista de laboratórios que revelam filme por aqui.'),
        msg('l2', 1700, 'Obrigada pela indicação!', true, { vista: true })
      ]),
      pato: conversa('pedidos', true, [msg('br1', 95, 'Oi! Vi seus retratos e queria encomendar uma ilustração. Você está aceitando pedidos?')])
    }
  };
}

/* Tradução dos identificadores usados na edição anterior do projeto. */
const IDS_ANTERIORES = {
  julia: 'pinguim', caio: 'kiwi', marina: 'cassete', victor: 'giz', aurora: 'avesso',
  nina: 'pixel', bia: 'bule', leo: 'radio', breno: 'pato', lara: 'saturno'
};

function idAtual(id) {
  return Object.hasOwn(IDS_ANTERIORES, id) ? IDS_ANTERIORES[id] : id;
}

function importarEstado(anterior) {
  const novo = criarEstadoInicial();
  if (anterior?.versao !== 1 || !anterior.conversas) return novo;

  for (const [idAntigo, conversa] of Object.entries(anterior.conversas)) {
    const id = idAtual(idAntigo);
    if (!ARTISTAS.some(pessoa => pessoa.id === id) || !Array.isArray(conversa?.mensagens)) continue;
    const exemplos = novo.conversas[id]?.mensagens || [];
    const mensagens = conversa.mensagens.map(m => {
      const exemplo = exemplos.find(item => item.id === m.id && item.tipo === 'texto');
      return exemplo ? { ...m, texto: exemplo.texto } : m;
    });
    novo.conversas[id] = { ...conversa, mensagens };
  }
  novo.enterEnvia = anterior.enterEnvia !== false;
  novo.salvas = Array.isArray(anterior.salvas)
    ? anterior.salvas.map(item => ({ ...item, id: idAtual(item.id) }))
    : [];
  return novo;
}
