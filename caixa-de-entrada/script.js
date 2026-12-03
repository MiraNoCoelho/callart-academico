const pesquisa = document.querySelector('#pesquisa');
const listaNotificacoes = document.querySelector('#notificacoes');
const avisoVazio = document.querySelector('#vazio');
const limpar = document.querySelector('#limparAtividades');

pesquisa.addEventListener('input', filtrarNotificacoes);

function filtrarNotificacoes() {
  // Aplica a busca aos dados compartilhados e redesenha a lista de atividades.
  const termo = pesquisa.value.trim().toLowerCase();
  const estado = CallArtStore.getState();
  const atividades = estado.activities.filter((item) => item.texto.toLowerCase().includes(termo));
  listaNotificacoes.replaceChildren(...atividades.map(criarAtividade));
  document.querySelector('.ponto-vermelho').classList.toggle('oculto', estado.activities.length === 0);
  avisoVazio.hidden = atividades.length > 0 || termo.length > 0;
  if (termo && !atividades.length) {
    avisoVazio.textContent = 'Nenhuma atividade encontrada.';
    avisoVazio.hidden = false;
  } else {
    avisoVazio.textContent = 'Você ainda não tem atividades. Curta, comente ou siga artistas para acompanhar as novidades por aqui.';
  }
  limpar.hidden = estado.activities.length === 0;
}

function criarAtividade(item) {
  const linha = document.createElement('li');
  const avatar = document.createElement('span');
  avatar.className = 'avatar';
  avatar.setAttribute('aria-hidden', 'true');
  avatar.textContent = 'RC';

  const descricao = document.createElement('div');
  descricao.className = 'descricao';
  const autor = document.createElement('strong');
  autor.textContent = CallArtStore.perfil.usuario;
  const texto = document.createElement('p');
  texto.textContent = item.texto;
  const data = document.createElement('small');
  data.textContent = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(item.data);
  descricao.append(autor, texto, data);
  linha.append(avatar, descricao);

  const acao = document.createElement('a');
  acao.className = 'atividade-link';
  acao.href = item.postId ? `../index.html?post=${encodeURIComponent(item.postId)}` : '../index.html';
  acao.textContent = item.postId ? 'Ver obra' : 'Explorar';
  acao.setAttribute('aria-label', item.postId ? 'Ver obra no mural' : 'Voltar para explorar');
  linha.appendChild(acao);
  return linha;
}

limpar.addEventListener('click', () => {
  // A limpeza usa o armazenamento comum para refletir em outras páginas.
  const salvo = CallArtStore.update((estado) => { estado.activities = []; });
  if (salvo) filtrarNotificacoes();
});
window.addEventListener('callart:updated', filtrarNotificacoes);
window.addEventListener('callart:storage-error', () => {
  avisoVazio.textContent = 'Não foi possível salvar. Verifique o espaço disponível no navegador.';
  avisoVazio.hidden = false;
});
filtrarNotificacoes();