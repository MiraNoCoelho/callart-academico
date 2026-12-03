(() => {
  const $ = (seletor) => document.querySelector(seletor);
  const viewEntrar = $("#viewEntrar");
  const viewCadastro = $("#viewCadastro");
  const loginForm = $("#formEntrar");
  const cadastroForm = $("#formCadastro");
  const statusAcesso = $("#statusAcesso");

  function mostrarStatus(texto) {
    statusAcesso.textContent = texto;
    statusAcesso.hidden = !texto;
  }

  function mostrarErro(elemento, texto) {
    elemento.textContent = texto;
    elemento.hidden = !texto;
  }

  function alternarCadastro(cadastro) {
    viewEntrar.hidden = cadastro;
    viewCadastro.hidden = !cadastro;
    mostrarStatus("");
    mostrarErro($("#erroEntrar"), "");
    mostrarErro($("#erroCadastro"), "");
    (cadastro ? cadastroForm : loginForm).querySelector("input").focus();
  }

  function estadoBotao(botao, carregando, textoOriginal) {
    botao.disabled = carregando;
    botao.textContent = carregando ? "Aguarde..." : textoOriginal;
  }

  document.querySelector("[data-abrir-cadastro]").addEventListener("click", () => alternarCadastro(true));
  document.querySelector("[data-abrir-entrar]").addEventListener("click", () => alternarCadastro(false));

  document.querySelectorAll("[data-mostrar-senha]").forEach((botao) => {
    botao.addEventListener("click", () => {
      const campo = document.getElementById(botao.dataset.mostrarSenha);
      const mostrar = campo.type === "password";
      campo.type = mostrar ? "text" : "password";
      botao.setAttribute("aria-label", mostrar ? "Ocultar senha" : "Mostrar senha");
      botao.setAttribute("aria-pressed", String(mostrar));
    });
  });

  document.querySelectorAll("[data-provedor]").forEach((botao) => {
    botao.addEventListener("click", () => {
      mostrarStatus(`A entrada com ${botao.dataset.provedor} ainda não está configurada. Entre com e-mail ou continue como visitante.`);
    });
  });

  $("#esqueceuSenha").addEventListener("click", () => {
    mostrarStatus("A recuperação por e-mail ainda não está disponível nesta versão. Crie uma nova conta ou entre com seus dados cadastrados.");
  });

  $("#continuarConvidado").addEventListener("click", (evento) => {
    const botao = evento.currentTarget;
    mostrarStatus("");
    estadoBotao(botao, true, "Continuar sem login");
    try {
      CallArtAuth.iniciarSessaoConvidado();
      location.replace(CallArtAuth.destinoSeguro());
    } catch (erro) {
      mostrarStatus(erro.message || "Não foi possível continuar como visitante.");
      estadoBotao(botao, false, "Continuar sem login");
    }
  });

  loginForm.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    const botao = loginForm.querySelector('[type="submit"]');
    mostrarErro($("#erroEntrar"), "");
    mostrarStatus("");
    if (!loginForm.reportValidity()) return;
    estadoBotao(botao, true, "Confirmar");
    try {
      // Se os dados forem válidos, inicia a sessão e retorna à página solicitada.
      await CallArtAuth.entrar(loginForm.elements.identificador.value, loginForm.elements.senha.value);
      location.replace(CallArtAuth.destinoSeguro());
    } catch (erro) {
      mostrarErro($("#erroEntrar"), erro.message || "Não foi possível entrar. Tente novamente.");
    } finally {
      estadoBotao(botao, false, "Confirmar");
    }
  });

  cadastroForm.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    const botao = cadastroForm.querySelector('[type="submit"]');
    mostrarErro($("#erroCadastro"), "");
    mostrarStatus("");
    if (!cadastroForm.reportValidity()) return;
    if (cadastroForm.elements.senha.value !== cadastroForm.elements.confirmar.value) {
      mostrarErro($("#erroCadastro"), "As senhas não conferem.");
      cadastroForm.elements.confirmar.focus();
      return;
    }
    estadoBotao(botao, true, "Criar conta");
    try {
      // Cria a conta, salva o perfil inicial e só então inicia a sessão.
      const usuario = await CallArtAuth.criarConta({
        nome: cadastroForm.elements.nome.value,
        usuario: cadastroForm.elements.usuario.value,
        email: cadastroForm.elements.email.value,
        senha: cadastroForm.elements.senha.value
      });
      if (!window.CallArtStore?.saveProfile({
        nome: usuario.nome,
        usuario: usuario.usuario,
        area: "Artista",
        bio: "Compartilhe suas criações no CALL ART."
      })) {
        throw new Error("A conta foi cadastrada, mas não foi possível salvar o perfil. Entre pela opção Entrar ou libere espaço no navegador.");
      }
      CallArtAuth.iniciarSessao(usuario);
      location.replace(CallArtAuth.destinoSeguro());
    } catch (erro) {
      mostrarErro($("#erroCadastro"), erro.message || "Não foi possível criar a conta. Tente novamente.");
    } finally {
      estadoBotao(botao, false, "Criar conta");
    }
  });
})();
