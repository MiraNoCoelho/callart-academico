(() => {
  // Perfis e preços são exemplos visuais; este protótipo não processa pagamentos.
  const artistas = [
    { id: "pinguim", nome: "Ateliê Pinguim", usuario: "ateliepinguim", area: "Gravura e ilustração", resumo: "Ilustrações autorais com cores marcantes e acabamento artesanal.", valor: 180, prazo: "7 a 14 dias", foto: "https://images.pexels.com/photos/3118214/pexels-photo-3118214.jpeg?auto=compress&cs=tinysrgb&w=800" },
    { id: "kiwi", nome: "Estúdio Kiwi", usuario: "estudiokiwi", area: "Design gráfico", resumo: "Identidades visuais e cartazes para projetos culturais.", valor: 250, prazo: "10 a 20 dias", foto: "https://images.pexels.com/photos/947417/pexels-photo-947417.jpeg?auto=compress&cs=tinysrgb&w=800" },
    { id: "cassete", nome: "Coletivo Cassete", usuario: "coletivocassete", area: "Colagem e música", resumo: "Capas, colagens digitais e peças visuais cheias de personalidade.", valor: 200, prazo: "7 a 15 dias", foto: "https://images.pexels.com/photos/30581790/pexels-photo-30581790.jpeg?auto=compress&cs=tinysrgb&w=800" },
    { id: "avesso", nome: "Ateliê Avesso", usuario: "atelieavesso", area: "Coletivo de arte", resumo: "Projetos visuais colaborativos e ilustrações sob medida.", valor: 160, prazo: "5 a 12 dias", foto: "https://images.pexels.com/photos/1548110/pexels-photo-1548110.jpeg?auto=compress&cs=tinysrgb&w=800" },
    { id: "radio", nome: "Estúdio Rádio", usuario: "estudioradio", area: "Fotografia de rua", resumo: "Fotografias autorais e ensaios visuais com olhar urbano.", valor: 220, prazo: "10 a 18 dias", foto: "https://images.pexels.com/photos/1671016/pexels-photo-1671016.jpeg?auto=compress&cs=tinysrgb&w=800" },
    { id: "pato", nome: "Ateliê Pato", usuario: "ateliepato", area: "Ilustração e jogos", resumo: "Retratos, personagens e arte para jogos independentes.", valor: 140, prazo: "5 a 10 dias", foto: "https://images.pexels.com/photos/4046868/pexels-photo-4046868.jpeg?auto=compress&cs=tinysrgb&w=800" }
  ];
  const estados = {
    solicitada: "Solicitada",
    aceita: "Aceita",
    andamento: "Em andamento",
    entregue: "Entregue",
    revisao: "Ajuste solicitado",
    concluida: "Concluída",
    cancelada: "Cancelada",
    recusada: "Recusada"
  };
  const $ = (seletor, raiz = document) => raiz.querySelector(seletor);
  const listaArtistas = $("#listaArtistas");
  const listaPedidos = $("#listaPedidos");
  const dialogo = $("#dialogoPedido");
  const formulario = $("#formPedido");
  let timerToast;

  function avisar(texto) {
    const toast = $("#toast");
    toast.textContent = texto;
    toast.classList.add("visivel");
    clearTimeout(timerToast);
    timerToast = setTimeout(() => toast.classList.remove("visivel"), 3200);
  }
  function iniciais(nome) {
    return nome.split(/\s+/).slice(0, 2).map(parte => parte[0]).join("").toUpperCase();
  }
  function textoSeguro(el, texto) {
    el.textContent = texto;
    return el;
  }
  function abrirPedido(artista) {
    $("#artistId").value = artista.id;
    $("#artistaSelecionado").textContent = `${artista.nome} · ${artista.area}`;
    $("#erroPedido").hidden = true;
    dialogo.showModal();
  }
  function dataMinima() {
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, "0");
    const dia = String(hoje.getDate()).padStart(2, "0");
    return `${ano}-${mes}-${dia}`;
  }
  function urlHttp(texto) {
    try {
      const url = new URL(texto);
      return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
    } catch {
      return "";
    }
  }
  function criarCard(artista) {
    const card = document.createElement("article");
    card.className = "artista";
    const foto = document.createElement("img");
    foto.className = "capa";
    foto.src = artista.foto;
    foto.alt = `Trabalho de ${artista.nome}`;
    foto.loading = "lazy";
    foto.addEventListener("error", () => { foto.removeAttribute("src"); }, { once: true });

    const conteudo = document.createElement("div");
    conteudo.className = "artista-info";
    const topo = document.createElement("div");
    topo.className = "artista-topo";
    const avatar = textoSeguro(document.createElement("span"), iniciais(artista.nome));
    avatar.className = "avatar";
    avatar.setAttribute("aria-hidden", "true");
    const identidade = document.createElement("div");
    identidade.className = "artista-nome";
    const nome = document.createElement("h2");
    nome.textContent = artista.nome;
    const usuario = document.createElement("p");
    usuario.textContent = `@${artista.usuario}`;
    identidade.append(nome, usuario);
    topo.append(avatar, identidade);
    const tag = textoSeguro(document.createElement("span"), artista.area);
    tag.className = "tag";
    const resumo = document.createElement("p");
    resumo.className = "descricao-artista";
    resumo.textContent = artista.resumo;
    const meta = document.createElement("div");
    meta.className = "meta";
    const valor = document.createElement("span");
    valor.append("A partir de ", Object.assign(document.createElement("strong"), { textContent: `R$ ${artista.valor}` }));
    const prazo = document.createElement("span");
    prazo.textContent = artista.prazo;
    meta.append(valor, prazo);
    const acoes = document.createElement("div");
    acoes.className = "acoes-artista";
    const solicitar = document.createElement("button");
    solicitar.type = "button";
    solicitar.className = "botao-primario";
    solicitar.textContent = "Solicitar commission";
    solicitar.addEventListener("click", () => abrirPedido(artista));
    const chat = document.createElement("a");
    chat.className = "botao-chat";
    chat.href = `../mensagens/index.html#conversa/${artista.id}`;
    chat.textContent = "Conversar";
    acoes.append(solicitar, chat);
    conteudo.append(topo, tag, resumo, meta, acoes);
    card.append(foto, conteudo);
    return card;
  }
  function renderArtistas() {
    const termo = $("#buscaArtistas").value.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const encontrados = artistas.filter(artista => `${artista.nome} ${artista.usuario} ${artista.area}`.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().includes(termo));
    listaArtistas.replaceChildren(...encontrados.map(criarCard));
    $("#semArtistas").hidden = encontrados.length > 0;
    $("#contagemArtistas").textContent = `${encontrados.length} ${encontrados.length === 1 ? "artista" : "artistas"}`;
  }
  function acoesDisponiveis(pedido) {
    // Define quais mudanças de status são permitidas em cada etapa do pedido.
    if (pedido.status === "solicitada") return [["aceita", "Registrar aceite"], ["cancelada", "Cancelar pedido"]];
    if (pedido.status === "aceita") return [["andamento", "Iniciar trabalho"]];
    if (pedido.status === "andamento") return [["entregue", "Marcar como entregue"]];
    if (pedido.status === "entregue") return [["concluida", "Aprovar entrega"], ["revisao", "Pedir ajuste"]];
    if (pedido.status === "revisao") return [["andamento", "Retomar trabalho"]];
    return [];
  }
  function criarPedidoCard(pedido) {
    const card = document.createElement("article");
    card.className = "pedido";
    const conteudo = document.createElement("div");
    const titulo = document.createElement("h3");
    titulo.textContent = pedido.tipo + " · " + pedido.artista;
    const subtitulo = document.createElement("p");
    subtitulo.className = "sub";
    subtitulo.textContent = `Pedido em ${new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium" }).format(pedido.criadoEm)}`;
    conteudo.append(titulo, subtitulo);
    const badge = document.createElement("span");
    badge.className = "status";
    badge.dataset.status = pedido.status;
    badge.textContent = estados[pedido.status] || "Em análise";
    const briefing = document.createElement("p");
    briefing.className = "brief";
    briefing.textContent = pedido.brief;
    const meta = document.createElement("div");
    meta.className = "pedido-meta";
    meta.textContent = `Orçamento: R$ ${pedido.orcamento} · Data desejada: ${new Intl.DateTimeFormat("pt-BR").format(new Date(`${pedido.prazo}T12:00:00`))}`;
    if (pedido.referencia && urlHttp(pedido.referencia)) {
      const referencia = document.createElement("a");
      referencia.href = urlHttp(pedido.referencia);
      referencia.target = "_blank";
      referencia.rel = "noopener noreferrer";
      referencia.textContent = "Abrir referência";
      meta.append(referencia);
    } else if (pedido.referencia) {
      meta.append(document.createTextNode("Referência inválida"));
    }
    const acoes = document.createElement("div");
    acoes.className = "pedido-acoes";
    const conversa = document.createElement("a");
    conversa.className = "botao-chat";
    conversa.href = `../mensagens/index.html#conversa/${pedido.artistId}`;
    conversa.textContent = "Abrir chat";
    acoes.append(conversa);
    for (const [proximo, rotulo] of acoesDisponiveis(pedido)) {
      const botao = document.createElement("button");
      botao.type = "button";
      botao.className = "acao-status";
      botao.dataset.pedido = pedido.id;
      botao.dataset.proximo = proximo;
      botao.textContent = rotulo;
      acoes.append(botao);
    }
    card.append(conteudo, badge, briefing, meta, acoes);
    return card;
  }
  function renderPedidos() {
    const pedidos = CallArtStore.getState().commissions;
    $("#quantidadePedidos").textContent = pedidos.length;
    if (!pedidos.length) {
      const vazio = document.createElement("p");
      vazio.className = "vazio";
      vazio.textContent = "Você ainda não enviou pedidos. Escolha um artista para começar sua primeira commission.";
      listaPedidos.replaceChildren(vazio);
      return;
    }
    listaPedidos.replaceChildren(...pedidos.map(criarPedidoCard));
  }
  function selecionarAba(pedidos) {
    $("#artistas").hidden = pedidos;
    $("#pedidos").hidden = !pedidos;
    $("#abaArtistas").classList.toggle("ativo", !pedidos);
    $("#abaArtistas").setAttribute("aria-selected", String(!pedidos));
    $("#abaPedidos").classList.toggle("ativo", pedidos);
    $("#abaPedidos").setAttribute("aria-selected", String(pedidos));
    if (pedidos) renderPedidos();
  }
  function atualizarStatus(id, proximo) {
    // Revalida a transição antes de salvar, mesmo que o botão tenha sido alterado no navegador.
    const atual = CallArtStore.getState().commissions.find(pedido => pedido.id === id);
    if (!atual || !acoesDisponiveis(atual).some(([status]) => status === proximo)) return;
    const salvo = CallArtStore.update(estado => {
      const pedido = estado.commissions.find(item => item.id === id);
      if (!pedido) return;
      pedido.status = proximo;
      pedido.atualizadoEm = Date.now();
      CallArtStore.addActivity(estado, `O pedido de commission para ${pedido.artista} agora está: ${estados[proximo]}.`);
    });
    if (salvo) {
      renderPedidos();
      avisar(`Status atualizado: ${estados[proximo]}.`);
    }
  }

  $("#buscaArtistas").addEventListener("input", renderArtistas);
  $("#abaArtistas").addEventListener("click", () => selecionarAba(false));
  $("#abaPedidos").addEventListener("click", () => selecionarAba(true));
  $("#voltarArtistas").addEventListener("click", () => selecionarAba(false));
  $("#atalhoPedidos").addEventListener("click", () => selecionarAba(true));
  $("#fecharDialogo").addEventListener("click", () => dialogo.close());
  $("#cancelarPedido").addEventListener("click", () => dialogo.close());
  dialogo.addEventListener("click", evento => { if (evento.target === dialogo) dialogo.close(); });
  listaPedidos.addEventListener("click", evento => {
    const botao = evento.target.closest("[data-pedido][data-proximo]");
    if (botao) atualizarStatus(botao.dataset.pedido, botao.dataset.proximo);
  });
  formulario.addEventListener("submit", evento => {
    evento.preventDefault();
    const dados = new FormData(formulario);
    const artista = artistas.find(item => item.id === dados.get("artistId"));
    const prazo = String(dados.get("prazo") || "");
    const valor = Number(dados.get("orcamento"));
    const briefing = String(dados.get("brief") || "").trim();
    const referenciaInformada = String(dados.get("referencia") || "").trim();
    const referencia = referenciaInformada ? urlHttp(referenciaInformada) : "";
    if (referenciaInformada && !referencia) {
      $("#erroPedido").textContent = "A referência deve ser um link HTTP ou HTTPS válido.";
      $("#erroPedido").hidden = false;
      return;
    }
    if (!artista || !briefing || briefing.length < 15 || !Number.isFinite(valor) || valor <= 0 || !prazo || prazo < dataMinima()) {
      $("#erroPedido").textContent = "Confira artista, briefing, orçamento e prazo antes de enviar.";
      $("#erroPedido").hidden = false;
      return;
    }
    const pedido = {
      id: CallArtStore.createId(),
      artistId: artista.id,
      artista: artista.nome,
      artistaUsuario: artista.usuario,
      tipo: String(dados.get("tipo")),
      brief: briefing,
      orcamento: valor,
      prazo,
      referencia,
      status: "solicitada",
      criadoEm: Date.now(),
      atualizadoEm: Date.now()
    };
    const salvo = CallArtStore.update(estado => {
      estado.commissions.unshift(pedido);
      CallArtStore.addActivity(estado, `Você solicitou uma commission para ${artista.nome}.`);
    });
    if (!salvo) {
      $("#erroPedido").textContent = "Não foi possível salvar. Verifique o espaço disponível no navegador.";
      $("#erroPedido").hidden = false;
      return;
    }
    formulario.reset();
    dialogo.close();
    renderPedidos();
    selecionarAba(true);
    avisar("Solicitação salva. Acompanhe o status em Meus pedidos.");
  });
  window.addEventListener("callart:updated", renderPedidos);
  window.addEventListener("callart:storage-error", () => avisar("Não foi possível salvar. Verifique o espaço disponível no navegador."));
  formulario.elements.prazo.min = dataMinima();
  renderArtistas();
  renderPedidos();

  const artistaQuery = new URLSearchParams(location.search).get("artista");
  if (artistaQuery) {
    const artista = artistas.find(item => item.nome.toLowerCase() === artistaQuery.toLowerCase() || item.id === artistaQuery);
    if (artista) abrirPedido(artista);
  }
})();
