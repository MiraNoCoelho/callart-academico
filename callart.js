(() => {
  // Todas as páginas usam estas chaves para compartilhar dados neste navegador.
  const chave = "callart-community-v1";
  const perfil = {
    nome: "Artista CALL ART",
    usuario: "artista-callart",
    area: "Ilustração digital",
    bio: "Ilustração digital · Compartilhando ideias e processos criativos."
  };
  const chavePerfil = "callart-profile-v1";

  try {
    const salvo = JSON.parse(localStorage.getItem(chavePerfil) || "null");
    if (salvo && typeof salvo === "object") {
      for (const campo of ["nome", "usuario", "area", "bio"]) {
        if (typeof salvo[campo] === "string" && salvo[campo].trim()) perfil[campo] = salvo[campo].trim();
      }
    }
  } catch (erro) {
    console.error("Não foi possível carregar o perfil do CALL ART.", erro);
  }

  function estadoInicial() {
    return { versao: 1, posts: [], likes: [], follows: [], comments: {}, activities: [], commissions: [] };
  }

  function ler() {
    const salvo = localStorage.getItem(chave);
    if (!salvo) return estadoInicial();
    const estado = JSON.parse(salvo);
    // Valida a versão e os tipos antes de usar os dados salvos.
    if (
      estado?.versao !== 1 ||
      !Array.isArray(estado.posts) ||
      !Array.isArray(estado.likes) ||
      !Array.isArray(estado.follows) ||
      !Array.isArray(estado.activities) ||
      (estado.commissions !== undefined && !Array.isArray(estado.commissions)) ||
      !estado.comments ||
      typeof estado.comments !== "object"
    ) {
      throw new Error("Os dados salvos do CALL ART estão em um formato inválido.");
    }
    if (!Array.isArray(estado.commissions)) estado.commissions = [];
    return estado;
  }

  function atualizar(alteracao) {
    // Lê o estado mais recente antes de alterar, para não sobrescrever dados de outra aba.
    const proximo = ler();
    alteracao(proximo);
    try {
      localStorage.setItem(chave, JSON.stringify(proximo));
    } catch (erro) {
      console.error("Não foi possível salvar os dados do CALL ART.", erro);
      window.dispatchEvent(new CustomEvent("callart:storage-error"));
      return false;
    }
    window.dispatchEvent(new CustomEvent("callart:updated", { detail: proximo }));
    return true;
  }

  function id() {
    return window.crypto?.randomUUID?.() || `callart-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }

  function salvarPerfil(novosDados) {
    const proximo = {
      nome: String(novosDados.nome || "").trim(),
      usuario: String(novosDados.usuario || "").trim().replace(/^@/, ""),
      area: String(novosDados.area || "").trim(),
      bio: String(novosDados.bio || "").trim()
    };
    if (!proximo.nome || !proximo.usuario) return false;
    try {
      localStorage.setItem(chavePerfil, JSON.stringify(proximo));
    } catch (erro) {
      console.error("Não foi possível salvar o perfil do CALL ART.", erro);
      window.dispatchEvent(new CustomEvent("callart:storage-error"));
      return false;
    }
    Object.assign(perfil, proximo);
    window.dispatchEvent(new CustomEvent("callart:profile-updated"));
    return true;
  }

  function adicionarAtividade(estado, texto, postId = "") {
    estado.activities.unshift({ id: id(), texto, postId, data: Date.now() });
    // Limita o histórico para o armazenamento local não crescer sem controle.
    estado.activities = estado.activities.slice(0, 100);
  }

  window.CallArtStore = { perfil, getState: ler, update: atualizar, saveProfile: salvarPerfil, createId: id, addActivity: adicionarAtividade };
  window.addEventListener("storage", (evento) => {
    if (evento.key === chave) window.dispatchEvent(new CustomEvent("callart:updated"));
  });
})();
