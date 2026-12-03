# CALL ART

CALL ART é um protótipo acadêmico de uma comunidade para artistas. O projeto reúne um mural de inspiração visual e ferramentas demonstrativas para conversar, apresentar portfólios e solicitar commissions.

## Requisitos do projeto

- **Tecnologias:** HTML semântico, CSS e JavaScript puro. Não usa frameworks, bibliotecas de interface, processo de build ou dependências npm.
- **Interface:** identidade visual consistente, navegação por ícones, cartões de arte, diálogos, formulários identificados e estados de interação.
- **Responsividade:** navegação lateral e mural em telas grandes; navegação compacta e layouts adaptados para celular.
- **Publicação:** site estático, preparado para GitHub Pages a partir da pasta raiz do branch `main`.

## Funcionalidades demonstrativas

- Explorar obras, pesquisar e filtrar artistas.
- Abrir uma obra em pop-up, curtir, comentar e seguir artistas.
- Criar uma publicação com uma imagem local ou uma URL.
- Consultar perfil, editar dados e ver a galeria.
- Trocar mensagens de exemplo, consultar notificações e enviar solicitações de commission.
- Criar uma conta local ou entrar como visitante.

## Tecnologias e limites

O navegador executa todo o projeto: não há API, servidor de aplicação ou banco de dados. Contas, publicações, curtidas, comentários e outras alterações são armazenados no `localStorage` do próprio navegador; eles **não são sincronizados entre pessoas ou dispositivos**. O login é apenas uma demonstração e não deve ser usado com senhas ou informações pessoais reais.

As imagens de demonstração são carregadas de Unsplash e Pexels, e a fonte Inter usa Google Fonts. Portanto, esses recursos externos dependem de conexão à internet. Verifique as licenças indicadas nos serviços antes de reutilizar imagens fora deste protótipo.

## Estrutura

```text
.
├── index.html                 # Página Explorar e pop-ups de publicação/obra
├── navegacao.css              # Barra lateral desktop
├── auth.js                    # Sessão e contas demonstrativas
├── callart.js                 # Estado compartilhado no navegador
├── perfil.js                  # Interações da página de perfil
├── imagens/                   # Logo
├── login/                     # Entrar e criar conta
├── mensagens/                 # Conversas e mensagens de exemplo
├── comissoes/                 # Artistas e solicitações de commission
├── caixa-de-entrada/          # Notificações
├── paginas/perfil/            # Perfil, estilos e imagens
└── páginas/página_inicial/    # Mural: dados, layout e interações
```

### Como o código se organiza

- Cada página tem seu HTML e, quando necessário, seu CSS e JavaScript próprios.
- `auth.js` controla a sessão demonstrativa e protege as páginas internas.
- `callart.js` é o ponto comum de leitura e gravação no `localStorage`, além de avisar outras páginas abertas quando os dados mudam.
- `páginas/página_inicial/script.js` mantém os dados de exemplo e transforma as obras em cartões; também liga os filtros, a busca e os diálogos.
- `mensagens/dados.js` fornece as conversas fictícias iniciais.
- `perfil.js`, `mensagens/script.js`, `comissoes/script.js` e `caixa-de-entrada/script.js` controlam as interações específicas de cada área.

## Executar localmente

1. Abra a pasta no Visual Studio Code.
2. Inicie um servidor estático na raiz, por exemplo com a extensão **Live Server**.
3. Acesse `login/index.html` e escolha **Continuar sem login** ou crie uma conta de demonstração.

Também é possível iniciar um servidor simples na raiz do projeto com `py -m http.server 5500` e abrir `http://localhost:5500/login/`.

## GitHub Pages

No repositório, abra **Settings → Pages**, escolha **Deploy from a branch**, selecione `main` e a pasta `/ (root)`, e salve. Após o GitHub concluir a publicação, o endereço segue o formato `https://<usuario>.github.io/<repositorio>/`.

**Site publicado:** <https://miranocoelho.github.io/callart-academico/>

Para apresentar, comece em Explorar, abra uma publicação e demonstre as páginas pelas opções da navegação. O mesmo endereço pode ser aberto em uma janela estreita para mostrar o layout mobile.

## Acessibilidade e apresentação

Os controles usam elementos HTML nativos sempre que possível, nomes acessíveis em ícones, rótulos nos formulários, estados anunciados e foco de teclado. As principais decisões e responsabilidades do código estão descritas acima e nos comentários dos módulos JavaScript.
