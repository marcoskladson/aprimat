# ApriMat — primeira versão funcional

**Aprenda. Pratique. Memorize.**

Aplicativo de prática matemática em português brasileiro, pensado para adultos que desejam recuperar e fortalecer habilidades até o 9º ano do Ensino Fundamental.

## O que já funciona

- 15 módulos de matemática com habilidades organizadas por assunto.
- Seis modalidades de treino: identificar a regra, montar a operação, completar, encontrar o erro, jogo da memória e revisão adaptativa.
- Geração dinâmica de exercícios, com parâmetros variados.
- Histórico local para reduzir a repetição exata de questões recentes.
- Progressão adaptativa por habilidade, com registro de acertos, erros, nível e revisões.
- Painel de progresso.
- Pastas personalizadas para organizar assuntos.
- Backup e restauração em arquivo JSON.
- Interface responsiva, em português brasileiro.
- Estrutura PWA e cache para funcionamento offline depois do primeiro acesso em uma hospedagem HTTPS.
- Nenhuma biblioteca externa, conta, anúncio ou serviço remoto é necessário para estudar.

## Como testar no computador

### Opção mais simples

1. Extraia o arquivo ZIP.
2. Abra a pasta `aprimat`.
3. Dê dois cliques em `index.html`.

A maior parte das funções locais funciona diretamente. A instalação como aplicativo e o funcionamento offline completo dependem de abrir o projeto por um endereço HTTPS ou por `localhost`, pois os navegadores restringem Service Workers em arquivos locais.

### Para testar como PWA no próprio computador

Se o Python estiver instalado:

1. Abra o terminal dentro da pasta do projeto.
2. Execute `python -m http.server 8000`.
3. Abra `http://localhost:8000` no navegador.

Para acessar pelo celular na mesma rede, use o endereço IP local do computador no lugar de `localhost`. A instalação PWA exige HTTPS; `localhost` é uma exceção de desenvolvimento.

## Como publicar gratuitamente com GitHub Pages

1. Crie uma conta gratuita em https://github.com/ (caso ainda não tenha).
2. Crie um repositório público chamado `aprimat`.
3. Envie todos os arquivos e pastas deste projeto para a raiz do repositório.
4. No repositório, abra **Settings → Pages**.
5. Em **Build and deployment**, selecione **Deploy from a branch**.
6. Escolha a branch `main` e a pasta `/ (root)` e salve.
7. Aguarde a publicação e abra o endereço fornecido pelo GitHub Pages.
8. No Android, abra o endereço no Chrome e use **Instalar aplicativo** ou **Adicionar à tela inicial**. No macOS, use a opção de adicionar ao Dock no Safari compatível ou mantenha o acesso pelo navegador.

O GitHub Pages fornece hospedagem estática gratuita para repositórios públicos, sujeita aos termos e limites do serviço. O projeto não depende de backend para a primeira versão.

## Como os dados são guardados

O progresso fica no armazenamento local do navegador (`localStorage`) nesta versão inicial. Limpar os dados do navegador pode apagar o progresso. Use regularmente o botão de backup para exportar um arquivo JSON e guarde-o em local seguro.

Os dados não são enviados a um servidor. Perfis por e-mail e sincronização entre aparelhos não fazem parte desta primeira versão.

## Como funcionam as variações

Os exercícios são criados por geradores matemáticos no próprio aparelho. O sistema guarda um histórico limitado de combinações recentes por habilidade e modalidade para reduzir repetições. Isso reduz repetições exatas recentes, mas não garante variedade infinita nem impede que números semelhantes apareçam novamente.

## Limitações desta versão

Esta é uma primeira versão funcional para validação, não uma versão final revisada por uma equipe pedagógica. Os módulos já permitem praticar diferentes habilidades, mas a cobertura e a qualidade de cada explicação e gerador ainda precisam de revisão matemática e pedagógica sistemática. A classificação de domínio é um indicador inicial, não uma avaliação educacional formal.

Alguns conteúdos complexos usam exercícios introdutórios e exemplos simplificados. Antes de uma divulgação ampla, recomenda-se revisar cada gerador, ampliar os bancos de modelos, executar testes automatizados de respostas e validar as explicações com um professor de matemática.

## Teste automático dos geradores

Com Node.js instalado, execute na pasta do projeto:

```bash
node tests/test-generators.js
```

O teste gera milhares de exemplos de todas as habilidades nos principais formatos de jogo e verifica se as alternativas corretas estão disponíveis. Isso é um teste técnico inicial; não substitui revisão pedagógica humana.

## Estrutura de arquivos

- `index.html` — página principal.
- `styles.css` — interface responsiva.
- `app.js` — conteúdos, geradores, progresso, pastas e navegação.
- `manifest.webmanifest` — identificação da PWA.
- `sw.js` — cache e funcionamento offline.
- `icons/icon.svg` — ícone vetorial simples.
- `LICENSE` — licença do código.

## Licença

Todo o projeto, incluindo o código e os textos pedagógicos originais incorporados nesta versão, está sob a licença MIT. Consulte `LICENSE`.
