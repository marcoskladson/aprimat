# ApriMat — versão 0.2 (interface simplificada)

**Aprenda. Pratique. Memorize.**

Aplicativo gratuito de prática matemática em português brasileiro, pensado para adultos que desejam recuperar e fortalecer habilidades até o 9º ano do Ensino Fundamental.

## O que esta atualização melhora

- Tela inicial mais curta, com uma ação principal e indicadores essenciais.
- Módulos e habilidades com menos descrições repetitivas.
- Modos de treino apresentados em cartões simples.
- Exercícios com uma instrução curta e a questão em destaque.
- Explicações detalhadas recolhidas em **Ver explicação**, exibidas quando o usuário solicitar.
- Botões e campos maiores, com mais espaço em branco.
- Cores suaves e identidade visual adulta.
- Cache PWA atualizado para substituir a versão anterior após a publicação.

## Funcionalidades existentes

- 15 módulos e 57 habilidades.
- Seis modalidades de treino: regra, sequência, resposta, encontrar erro, memória e revisão.
- Geração dinâmica de exercícios.
- Histórico local para reduzir repetições exatas recentes.
- Acompanhamento adaptativo inicial por habilidade.
- Pastas personalizadas.
- Backup e restauração em arquivo JSON.
- Interface responsiva em português brasileiro.
- PWA com cache para acesso offline após o primeiro acesso em hospedagem HTTPS.
- Sem bibliotecas externas, login, anúncios ou serviço remoto.

## Publicação no GitHub Pages

1. Extraia o ZIP.
2. Abra o repositório GitHub `aprimat`.
3. Use **Add file → Upload files** ou a opção de enviar arquivos em um repositório vazio.
4. Envie o conteúdo desta pasta para a raiz do repositório, substituindo `app.js`, `styles.css`, `index.html`, `manifest.webmanifest`, `sw.js` e `README.md` existentes. Mantenha `icons/` e `tests/`.
5. Faça commit das alterações.
6. O GitHub Pages publicará a atualização automaticamente.
7. No celular ou computador, atualize a página. Se ainda aparecer a versão antiga, feche o ApriMat e reabra; em casos persistentes, limpe os dados/cache do site.

## Dados e privacidade

O progresso fica no armazenamento local do navegador (`localStorage`). Limpar os dados do navegador pode apagar o progresso. Use a opção de backup para exportar um arquivo JSON e guarde-o em local seguro. Os dados não são enviados a um servidor. Perfis por e-mail e sincronização entre aparelhos não fazem parte desta versão.

## Como funcionam as variações

Os exercícios são criados por geradores matemáticos no próprio aparelho. O sistema guarda um histórico limitado de combinações recentes por habilidade e modalidade para reduzir repetições. Isso reduz repetições exatas recentes, mas não garante variedade infinita nem impede que questões semelhantes apareçam novamente.

## Limitações desta versão

Esta é uma versão funcional para validação, ainda não uma versão final revisada por uma equipe pedagógica. Os módulos e geradores precisam passar por revisão matemática e pedagógica sistemática, além de testes em aparelhos Android reais. A classificação de domínio é um indicador inicial, não uma avaliação educacional formal.

## Teste técnico dos geradores

Com Node.js instalado, execute na pasta do projeto:

```bash
node tests/test-generators.js
```

O teste gera exemplos das habilidades nos principais formatos e verifica a estrutura das respostas. Isso não substitui revisão pedagógica humana nem testes reais de interface.

## Estrutura

- `index.html` — página principal.
- `styles.css` — interface responsiva.
- `app.js` — conteúdos, geradores, progresso, pastas e navegação.
- `manifest.webmanifest` — identificação PWA.
- `sw.js` — cache e funcionamento offline.
- `icons/` — ícones do aplicativo.
- `tests/` — testes técnicos dos geradores.
- `LICENSE` — licença do código.

## Licença

O projeto está sob a licença MIT. Consulte `LICENSE`.
