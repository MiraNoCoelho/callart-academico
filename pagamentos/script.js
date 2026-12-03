(() => {
  const PAYMENT_KEY = "callart-payment-demo-v1";
  const form = document.querySelector("#paymentForm");
  const status = document.querySelector("#paymentStatus");
  const button = document.querySelector("#payButton");
  const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

  const demoOrder = {
    id: "demo",
    artista: "Ateliê Pinguim",
    artistaUsuario: "ateliepinguim",
    tipo: "Ilustração",
    brief: "Encomenda demonstrativa para apresentar a etapa de pagamento.",
    orcamento: 180,
    status: "Exemplo"
  };

  function carregarPedido() {
    const pedidos = CallArtStore.getState().commissions;
    const pedidoId = new URLSearchParams(location.search).get("pedido");
    const pedido = pedidoId
      ? pedidos.find(item => item.id === pedidoId)
      : pedidos[0];

    if (pedidoId && !pedido) {
      throw new Error("Esse pedido não foi encontrado neste navegador. Confira a área de commissions.");
    }

    if (!pedido) return { pedido: demoOrder, demonstracao: true };
    if (
      typeof pedido.id !== "string" ||
      typeof pedido.artista !== "string" ||
      typeof pedido.artistaUsuario !== "string" ||
      typeof pedido.tipo !== "string" ||
      !Number.isFinite(Number(pedido.orcamento)) ||
      Number(pedido.orcamento) <= 0
    ) {
      throw new Error("Os dados deste pedido estão incompletos; não é possível abrir a simulação.");
    }

    return { pedido, demonstracao: false };
  }

  function carregarPagamento(pedidoId) {
    const salvo = localStorage.getItem(PAYMENT_KEY);
    if (!salvo) return null;

    const pagamento = JSON.parse(salvo);
    if (
      pagamento?.versao !== 1 ||
      typeof pagamento.pedidoId !== "string" ||
      !["pix", "cartao"].includes(pagamento.metodo) ||
      pagamento.status !== "simulado"
    ) {
      throw new Error("O registro local de pagamento está inválido; nenhum dado foi alterado.");
    }
    return pagamento.pedidoId === pedidoId ? pagamento : null;
  }

  function atualizarResumo(pedido, demonstracao) {
    const iniciais = pedido.artista.trim().split(/\s+/).slice(0, 2).map(parte => parte[0]).join("").toUpperCase();
    const valor = Number(pedido.orcamento);
    document.querySelector("#artistAvatar").textContent = iniciais;
    document.querySelector("#artistName").textContent = pedido.artista;
    document.querySelector("#artistHandle").textContent = `@${pedido.artistaUsuario}`;
    document.querySelector("#orderType").textContent = pedido.tipo;
    document.querySelector("#orderDescription").textContent = pedido.brief || "Solicitação de commission.";
    document.querySelector("#orderStatus").textContent = pedido.status || "Solicitada";
    document.querySelector("#orderAmount").textContent = currency.format(valor);
    document.querySelector("#buttonAmount").textContent = currency.format(valor);
    document.querySelector("#orderBadge").textContent = demonstracao ? "Demonstração" : "Pedido local";
  }

  function mostrarErro(mensagem) {
    status.textContent = mensagem;
    status.classList.add("is-error");
    button.disabled = true;
  }

  let pedido;
  try {
    const resultado = carregarPedido();
    pedido = resultado.pedido;
    atualizarResumo(pedido, resultado.demonstracao);
    const pagamento = carregarPagamento(pedido.id);
    if (pagamento) {
      status.textContent = "Esta simulação já foi concluída neste navegador. Nenhum valor foi cobrado.";
      button.disabled = true;
    }
  } catch (erro) {
    console.error("Não foi possível preparar o pagamento demonstrativo.", erro);
    mostrarErro(erro.message || "Não foi possível carregar o pedido.");
  }

  form.addEventListener("submit", evento => {
    evento.preventDefault();
    if (!pedido || button.disabled) return;

    const metodo = new FormData(form).get("metodo");
    if (!["pix", "cartao"].includes(metodo)) {
      mostrarErro("Selecione uma forma de pagamento demonstrativa.");
      return;
    }

    const pagamento = {
      versao: 1,
      pedidoId: pedido.id,
      metodo,
      status: "simulado",
      atualizadoEm: Date.now()
    };

    try {
      localStorage.setItem(PAYMENT_KEY, JSON.stringify(pagamento));
    } catch (erro) {
      console.error("Não foi possível salvar a simulação de pagamento.", erro);
      mostrarErro("Não foi possível salvar a simulação neste navegador.");
      return;
    }

    status.classList.remove("is-error");
    status.textContent = "Pagamento simulado com sucesso. Nenhum valor real foi cobrado.";
    button.disabled = true;
  });
})();
