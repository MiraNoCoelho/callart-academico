(() => {
  const USERS_KEY = "callart-auth-users-v1";
  const SESSION_KEY = "callart-auth-session-v1";
  const ITERATIONS = 160000;
  const SESSION_MS = 7 * 24 * 60 * 60 * 1000;
  const root = new URL("./", document.currentScript.src);
  const loginUrl = new URL("login/index.html", root);

  function lerUsuarios() {
    const salvo = localStorage.getItem(USERS_KEY);
    if (!salvo) return [];
    const dados = JSON.parse(salvo);
    if (dados?.versao !== 1 || !Array.isArray(dados.usuarios)) {
      throw new Error("Os dados de contas estão inválidos. Não foram sobrescritos.");
    }
    for (const usuario of dados.usuarios) {
      if (
        !usuario ||
        typeof usuario.id !== "string" ||
        typeof usuario.nome !== "string" ||
        typeof usuario.usuario !== "string" ||
        typeof usuario.email !== "string" ||
        typeof usuario.salt !== "string" ||
        typeof usuario.hash !== "string" ||
        !Number.isInteger(usuario.iteracoes) ||
        usuario.iteracoes < 100000 ||
        usuario.iteracoes > 500000
      ) {
        throw new Error("Uma conta salva está incompleta. Não foram sobrescritos dados.");
      }
    }
    return dados.usuarios;
  }

  function codificar(bytes) {
    let texto = "";
    bytes.forEach((byte) => { texto += String.fromCharCode(byte); });
    return btoa(texto);
  }

  function decodificar(texto) {
    return Uint8Array.from(atob(texto), (caractere) => caractere.charCodeAt(0));
  }

  async function derivarSenha(senha, salt, iteracoes) {
    if (!crypto.subtle || !crypto.getRandomValues) {
      throw new Error("A autenticação precisa de HTTPS ou de um servidor local como o Live Server.");
    }
    // O salt exclusivo e as repetições do PBKDF2 dificultam descobrir a senha a partir do hash.
    const chave = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(senha),
      "PBKDF2",
      false,
      ["deriveBits"]
    );
    const resultado = await crypto.subtle.deriveBits(
      { name: "PBKDF2", salt, iterations: iteracoes, hash: "SHA-256" },
      chave,
      256
    );
    return new Uint8Array(resultado);
  }

  function mesmaSenha(a, b) {
    if (a.length !== b.length) return false;
    let diferenca = 0;
    for (let indice = 0; indice < a.length; indice++) diferenca |= a[indice] ^ b[indice];
    return diferenca === 0;
  }

  function normalizarUsuario(texto) {
    return texto.trim().toLowerCase().replace(/^@/, "");
  }

  function publico(usuario) {
    return { id: usuario.id, nome: usuario.nome, usuario: usuario.usuario, email: usuario.email };
  }

  function salvarSessao(usuario) {
    // A sessão guarda só o identificador e a validade; a senha nunca é armazenada.
    const sessao = {
      versao: 1,
      modo: "conta",
      usuarioId: usuario.id,
      expiraEm: Date.now() + SESSION_MS
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessao));
  }

  function limparSessao() {
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch (erro) {
      console.error("Não foi possível limpar a sessão inválida do CALL ART.", erro);
    }
  }

  function iniciarSessaoConvidado() {
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify({
        versao: 1,
        modo: "convidado",
        expiraEm: Date.now() + SESSION_MS
      }));
    } catch (erro) {
      console.error("Não foi possível iniciar a sessão de visitante do CALL ART.", erro);
      throw new Error("Não foi possível manter a sessão neste navegador.");
    }
  }

  function iniciarSessao(usuario) {
    if (!usuario || typeof usuario.id !== "string") {
      throw new Error("Não foi possível iniciar a sessão desta conta.");
    }
    try {
      salvarSessao(usuario);
    } catch (erro) {
      console.error("Não foi possível iniciar a sessão do CALL ART.", erro);
      throw new Error("Não foi possível manter a sessão neste navegador.");
    }
  }

  async function alterarSenha(senhaAtual, senhaNova) {
    const atual = String(senhaAtual || "");
    const nova = String(senhaNova || "");
    if (nova.length < 8 || nova.length > 128) {
      throw new Error("A nova senha deve ter entre 8 e 128 caracteres.");
    }
    if (!sessaoValida()) throw new Error("Sua sessão expirou. Entre novamente.");

    const sessao = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    if (sessao?.modo !== "conta") {
      throw new Error("A alteração de senha está disponível apenas para contas cadastradas.");
    }
    const usuarios = lerUsuarios();
    const usuario = usuarios.find((item) => item.id === sessao.usuarioId);
    if (!usuario) throw new Error("Não foi possível localizar esta conta.");

    // Confere a senha atual e grava a nova usando um salt aleatório.
    const tentativa = await derivarSenha(atual, decodificar(usuario.salt), usuario.iteracoes);
    if (!mesmaSenha(tentativa, decodificar(usuario.hash))) {
      throw new Error("A senha atual não confere.");
    }

    const salt = crypto.getRandomValues(new Uint8Array(16));
    const hash = await derivarSenha(nova, salt, ITERATIONS);
    const atualizados = usuarios.map((item) => item.id === usuario.id
      ? { ...item, salt: codificar(salt), hash: codificar(hash), iteracoes: ITERATIONS }
      : item);
    try {
      localStorage.setItem(USERS_KEY, JSON.stringify({ versao: 1, usuarios: atualizados }));
    } catch (erro) {
      console.error("Não foi possível atualizar a senha do CALL ART.", erro);
      throw new Error("Não foi possível salvar a nova senha neste navegador.");
    }
  }

  async function criarConta(dados) {
    const nome = String(dados.nome || "").trim();
    const usuario = normalizarUsuario(String(dados.usuario || ""));
    const email = String(dados.email || "").trim().toLowerCase();
    const senha = String(dados.senha || "");
    if (nome.length < 2 || nome.length > 60) throw new Error("Informe um nome entre 2 e 60 caracteres.");
    if (!/^[a-z0-9._]{3,30}$/.test(usuario)) throw new Error("Use um usuário de 3 a 30 caracteres: letras, números, ponto ou sublinhado.");
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Informe um e-mail válido.");
    if (senha.length < 8 || senha.length > 128) throw new Error("A senha deve ter entre 8 e 128 caracteres.");

    let usuarios = lerUsuarios();
    if (usuarios.some((item) => item.email.toLowerCase() === email || item.usuario.toLowerCase() === usuario)) {
      throw new Error("Este e-mail ou usuário já está cadastrado. Tente entrar.");
    }

    const salt = crypto.getRandomValues(new Uint8Array(16));
    const hash = await derivarSenha(senha, salt, ITERATIONS);
    const novo = {
      id: codificar(crypto.getRandomValues(new Uint8Array(18))),
      nome,
      usuario,
      email,
      salt: codificar(salt),
      hash: codificar(hash),
      iteracoes: ITERATIONS,
      criadoEm: Date.now()
    };
    usuarios = [...usuarios, novo];
    try {
      localStorage.setItem(USERS_KEY, JSON.stringify({ versao: 1, usuarios }));
    } catch (erro) {
      console.error("Não foi possível salvar a conta do CALL ART.", erro);
      throw new Error("Não foi possível salvar a conta neste navegador. Verifique o espaço disponível.");
    }
    return publico(novo);
  }

  async function entrar(identificador, senha) {
    const busca = normalizarUsuario(String(identificador || ""));
    if (!busca || !senha) throw new Error("Informe seu e-mail ou usuário e sua senha.");
    const usuario = lerUsuarios().find((item) =>
      item.email.toLowerCase() === busca || item.usuario.toLowerCase() === busca
    );
    if (!usuario) throw new Error("E-mail, usuário ou senha incorretos.");

    const tentativa = await derivarSenha(String(senha), decodificar(usuario.salt), usuario.iteracoes);
    if (!mesmaSenha(tentativa, decodificar(usuario.hash))) {
      throw new Error("E-mail, usuário ou senha incorretos.");
    }
    iniciarSessao(usuario);
    return publico(usuario);
  }

  function sessaoValida() {
    try {
      const salvo = localStorage.getItem(SESSION_KEY);
      if (!salvo) return false;
      const sessao = JSON.parse(salvo);
      if (
        sessao?.versao !== 1 ||
        !["conta", "convidado"].includes(sessao.modo) ||
        !Number.isFinite(sessao.expiraEm) ||
        sessao.expiraEm <= Date.now()
      ) {
        limparSessao();
        return false;
      }
      if (sessao.modo === "convidado") return true;
      if (typeof sessao.usuarioId !== "string") {
        limparSessao();
        return false;
      }
      return lerUsuarios().some((usuario) => usuario.id === sessao.usuarioId);
    } catch (erro) {
      console.error("Não foi possível validar a sessão do CALL ART.", erro);
      limparSessao();
      return false;
    }
  }

  function destinoSeguro() {
    const solicitado = new URLSearchParams(location.search).get("redirect") || "index.html";
    try {
      const destino = new URL(solicitado, root);
      // Só permite voltar para endereços dentro do próprio site.
      if (
        destino.origin !== root.origin ||
        !destino.pathname.startsWith(root.pathname) ||
        destino.pathname === loginUrl.pathname
      ) {
        return new URL("index.html", root).href;
      }
      return destino.href;
    } catch (erro) {
      console.error("O destino de retorno do login é inválido.", erro);
      return new URL("index.html", root).href;
    }
  }

  function sair() {
    localStorage.removeItem(SESSION_KEY);
  }

  window.CallArtAuth = { criarConta, entrar, alterarSenha, iniciarSessao, iniciarSessaoConvidado, sair, destinoSeguro };

  const estaNaPaginaLogin = location.pathname === loginUrl.pathname;
  if (estaNaPaginaLogin) {
    if (sessaoValida()) location.replace(destinoSeguro());
    return;
  }
  // Protege as páginas internas, enviando visitantes sem sessão para o login.
  if (!sessaoValida()) {
    const solicitado = `${location.pathname}${location.search}${location.hash}`;
    loginUrl.searchParams.set("redirect", solicitado);
    location.replace(loginUrl.href);
    return;
  }

  function ativarSair() {
    document.querySelectorAll("[data-auth-logout]").forEach((botao) => {
      botao.addEventListener("click", () => {
        try {
          sair();
          location.replace(loginUrl.href);
        } catch (erro) {
          console.error("Não foi possível encerrar a sessão do CALL ART.", erro);
          window.alert("Não foi possível sair. Verifique as configurações de armazenamento do navegador.");
        }
      });
    });
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", ativarSair, { once: true });
  } else {
    ativarSair();
  }
})();
