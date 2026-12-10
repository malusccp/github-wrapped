# PLANO — GitHub Wrapped (Next.js 16 + Supabase)

Plano de implementação da atividade de Programação para Internet II (IFPI).
Cada etapa termina com: rodar (`npm run dev`), testar no navegador, `npm run build` sem erro e **um commit**.
Ao fim de cada etapa, preencher o campo **O que aprendi** com poucas linhas.

Versão instalada: Next.js 16.5.1, React 19.3, Tailwind 4, `cacheComponents: true` e `partialPrefetching: true` no `next.config.ts`.
A documentação usada como referência é a que vem no próprio pacote: `node_modules/next/dist/docs/`.

---

## Etapa 0 — Base do projeto e banco

- [x] `create-next-app --yes` e repositório Git próprio na pasta `github-wrapped`.
- [x] Criar projeto no Supabase e rodar `supabase/schema.sql` no SQL Editor.
- [x] Rodar também o bloco de `grant` do fim do `schema.sql` (projetos novos do Supabase não liberam as tabelas para a chave secreta).
- [x] Gerar um token pessoal do GitHub (fine-grained, só leitura pública, sem escopos).
- [x] `.env.local` com `GITHUB_TOKEN`, `SUPABASE_URL`, `SUPABASE_SECRET_KEY` (nenhum com `NEXT_PUBLIC_`).
- [x] `npm i @supabase/supabase-js server-only`.

Problemas encontrados:
- A `SUPABASE_URL` foi copiada com `/rest/v1/` no fim → erro "Invalid path specified in request URL". O `lib/supabase.ts` agora remove esse sufixo.
- "permission denied for table wrapped" → faltavam os `grant` para o papel `service_role`.

**O que aprendi:** aprendi a usar um pouco do Supabase. Não conhecia a tecnologia e nunca tinha utilizado.

---

## Etapa 1 — Busca de Dados (recurso 7) e Server Components (recurso 6)

Começo pela camada de dados porque todas as telas dependem dela.

- `lib/github.ts` — `getUser`, `getRepos`, `getEvents`. Usa `fetch` com `Authorization: Bearer ${process.env.GITHUB_TOKEN}`.
  - 404 → retorna `null` (a página chama `notFound()`).
  - 403/429 → lança `Error` ("limite da API do GitHub") que vai até o `error.tsx`.
- `lib/metrics.ts` — funções puras: total de estrelas, top 5 linguagens, repo destaque, dia da semana e faixa de horário com mais eventos, resumo.
- `lib/supabase.ts` — cliente do servidor com a chave secreta, sem cookies (`persistSession: false`).
- `lib/wrapped.ts` — `getWrapped(usuario)`, `saveWrapped(...)`, `getReactionCounts(id)`, `getRanking()`.
- Todos os arquivos de `lib/` importam `server-only`, então o build quebra se algum Client Component tentar importá-los: é a garantia de que o token não chega ao navegador.
- `'use client'` só em: formulário da Home, player e reações.

Teste: página temporária `/teste?u=usuario` mostrando o JSON das métricas e o status do Supabase.

Feito:
- [x] `lib/types.ts` (tipos, sem `server-only`, pode ser importado por Client Components)
- [x] `lib/github.ts`, `lib/metrics.ts`, `lib/supabase.ts`, `lib/wrapped.ts`
- [x] `app/teste/page.tsx` (temporária, apagar na Etapa 2)
- Decisão: o 404 do GitHub devolve `null` em vez de lançar erro. A doc do `'use cache'` avisa que erros lançados dentro de função cacheada perdem as propriedades (`status`, classe), então para falha esperada é melhor devolver um valor.
- Decisão: dia e hora do Ritmo calculados no fuso `America/Sao_Paulo` (a API devolve UTC).

**O que aprendi:** aprendi por que o erro 404 do GitHub devolve `null` em vez de lançar erro, e aprendi sobre a API do GitHub.

---

## Etapa 2 — Roteamento (recurso 1) e Layouts (recurso 2)

Estrutura de pastas:

```text
app/
├── layout.tsx                       raiz: metadata + next/font (Geist)
├── (site)/                          route group: não aparece na URL
│   ├── page.tsx                     /
│   ├── ranking/page.tsx             /ranking
│   └── [usuario]/
│       ├── layout.tsx               recebe {children} e o slot {modal}
│       ├── page.tsx                 /[usuario]  (capa)
│       ├── not-found.tsx
│       ├── compartilhar/page.tsx    página completa (acesso direto / F5)
│       ├── @modal/
│       │   ├── default.tsx          retorna null quando não há modal
│       │   └── (.)compartilhar/page.tsx   mesma rota, aberta como modal
│       └── (player)/                route group (mudança, ver Etapa 3)
│           ├── layout.tsx           player + barra de progresso (não remonta)
│           └── [tela]/
│               ├── loading.tsx
│               ├── error.tsx
│               └── page.tsx         /[usuario]/[tela]
└── api/wrapped/[usuario]/
    ├── route.ts                     GET
    └── view/route.ts                POST
```

- Telas: `novidades`, `numeros`, `linguagens`, `destaque`, `ritmo`, `persona`, `resumo` (lista em `lib/telas.ts`, usada pelo player e pela página `[tela]`).
- Telas extras (além das 5 do enunciado):
  - **Novidades do ano** (primeira tela): quantos repositórios próprios foram criados no ano, qual foi o primeiro e os 3 mais recentes. Usa o `created_at` dos repositórios, sem requisição extra.
  - **Persona dev** (antes do Resumo): classifica a pessoa pelo tipo de evento mais frequente nos últimos 30 dias (Máquina de commits, Mestre dos pull requests, Caça-bugs, Curadoria de estrelas, Fábrica de projetos ou Modo hibernação).
  - O Resumo também mostra "Novos no ano" e a persona.
- `compartilhar` é um segmento estático, então tem prioridade sobre `[tela]`.
- `(.)compartilhar` usa `(.)` porque `@modal` é slot, não segmento: o modal está "no mesmo nível" de `compartilhar`.
- Layout do player: no começo ficou em `[tela]/layout.tsx` (como no enunciado); na Etapa 3 foi para `(player)/layout.tsx`, porque em `[tela]` ele remontava a cada tela.
- Atenção (Cache Components): `params` é dado de requisição. Ler `params` dentro de `<Suspense>` ou em componentes com `'use cache'` recebendo o valor como argumento.

Feito:
- [x] Layout raiz com `metadata` (template de título) e `next/font` (Geist), `lang="pt-BR"`.
- [x] Route group `(site)` com layout próprio (cabeçalho com Início e Ranking).
- [x] `/`, `/ranking` (estáticas, conteúdo nas Etapas 4 e 6), `/[usuario]` (capa) e `/[usuario]/[tela]` (5 telas).
- [x] `@modal/(.)compartilhar` (modal) + `compartilhar/page.tsx` (página completa) + `@modal/default.tsx` e `@modal/[...catchAll]/page.tsx` (os dois devolvem `null`).
- [x] Layout com o `Player` (barra de progresso). Movido para `(player)/layout.tsx` na Etapa 3.
- [x] `lib/telas.ts` (ordem das telas) e `lib/gerar.ts` (busca + calcula + salva; usado pela Server Action na Etapa 4).
- [x] `/teste` continua até a Etapa 4: com `?salvar=1` grava um Wrapped para testar as rotas.
- Testado: capa, 5 telas, modal abrindo pelo Resumo e fechando, F5 em `/compartilhar` mostra a página completa, tela inválida e usuário inexistente dão 404, `npm run build` sem erro.

Problemas encontrados:
- `useParams()` no Player deu erro "URL data in a Client Component outside of `<Suspense>`". Com Cache Components até hook de cliente que lê a URL precisa de `<Suspense>`. Solução: a parte que lê a URL (`Controles`) fica dentro de um `<Suspense>` com a barra vazia como fallback.
- Para o modal fechar ao voltar para o Resumo foi preciso o `@modal/[...catchAll]`: em navegação pelo cliente, um slot que não casa com a nova URL continua mostrando o conteúdo antigo.
- Decisão: o modal fecha com `<Link>` (sem `router.back()`), assim não precisa de `'use client'` fora do player, das reações e do formulário.

**O que aprendi:**

---

## Etapa 3 — Navegação (recurso 3): player de stories

- `components/Player.tsx` (`'use client'`): barra de progresso com um segmento por tela, `usePathname` para saber a tela atual.
- Avanço automático a cada 6 s com `useRouter().push(...)`; setas ← → do teclado; clique na metade esquerda/direita volta/avança.
- `<Link>` para "Começar" na capa e entre telas (com `prefetch`).
- `router.prefetch` da próxima tela para a troca ser instantânea.

Feito:
- [x] Avanço automático a cada 7 s (`DURACAO_TELA_MS` em `lib/telas.ts`). O segmento da tela atual é uma animação CSS (`animate-encher`); quando termina (`onAnimationEnd`), o player chama `router.push` para a próxima tela. Na última tela (Resumo) não avança.
- [x] Teclado: ← volta (na primeira tela volta para a capa), → avança, espaço pausa/continua. Botão ❚❚/▶ ao lado da barra.
- [x] Clique: terço esquerdo da tela volta, o resto avança. Segurar o clique pausa (como nos stories). Links dentro da tela (repositórios, Compartilhar) funcionam normalmente.
- [x] `<Link>` "Anterior" / "Próxima" (e "Ver de novo" no fim) embaixo do card, e "Começar" na capa.
- [x] `router.prefetch` da próxima tela.
- [x] Com o modal de Compartilhar aberto o player fica pausado e ignora teclado e clique.
- Testado: barra é o mesmo elemento do DOM antes e depois de trocar de tela (não remonta), avanço automático a cada ~7 s, setas, clique dos dois lados, pausa por espaço, modal travando o player, `npm run build`.

Problemas encontrados:
- **O layout em `[tela]/layout.tsx` remontava a cada tela.** Um layout pertence ao segmento da pasta onde está; o segmento `[tela]` muda de valor (numeros → linguagens), então o Next recriava o layout e a barra. Solução: route group `(player)` dentro de `[usuario]` com o layout. Ele fica no nível de `[usuario]`, que não muda entre as telas. Bônus: a capa e o `/compartilhar` ficam fora do player.
- **A animação não rodava.** O Tailwind 4 descarta `@keyframes` soltos no CSS que nenhuma classe usa. Solução: declarar a animação dentro do `@theme` (`--animate-encher`), o que cria a classe `animate-encher`.
- **Com o modal aberto as setas continuavam navegando.** Na intercepting route, `useParams()` devolve os params da tela desenhada por baixo (o Resumo), não da URL. Solução: detectar o modal com `usePathname()`, que é sempre a URL real.
- O Next 16 guarda a tela anterior montada e escondida (`display: none`, via `<Activity>`) para o botão Voltar ser instantâneo; por isso o modal fechado ainda aparece no DOM, mas invisível.

**O que aprendi:**

---

## Etapa 4 — Server Actions (recurso 9)

`lib/actions.ts` (`'use server'`):

- `gerarWrapped(prevState, formData)`: valida o usuário (regex do GitHub: 1–39 caracteres, letras, números e hífen), busca no GitHub, calcula métricas, faz `upsert` em `wrapped` (`username`+`year`), chama `updateTag('wrapped-' + usuario)` e `updateTag('ranking')`, e faz `redirect('/' + usuario)`.
- `atualizarWrapped(usuario)`: igual, mas chamado pelo botão "Atualizar" (`updateTag` também nas tags do GitHub).
- `reagir(prevState, formData)`: valida `kind` ∈ {fogo, palmas, uau}, insere em `reactions`, `updateTag('wrapped-' + usuario)`.
- Client: `components/FormGerar.tsx` e `components/Reacoes.tsx` com `useActionState` (`isPending` desabilita o botão e mostra "Gerando…").

Feito:
- [x] `lib/actions.ts` com `gerarWrapped`, `atualizarWrapped` e `reagir`. Todas validam a entrada (usuário pela regra do GitHub, `wrappedId` como UUID, tipo de reação na lista) e chamam `updateTag` depois de salvar.
- [x] `gerarWrapped`: se o Wrapped do ano já existe, só redireciona (poupa a API do GitHub). Senão busca, calcula, salva e redireciona com `redirect()`. Aceita `@usuario` e link `github.com/usuario`.
- [x] `atualizarWrapped`: botão "↻ Atualizar dados" na capa. Busca tudo de novo e regrava; recusa se foi atualizado há menos de 1 minuto.
- [x] `reagir`: botões 🔥 👏 😮 no Resumo com a contagem. Depois do `updateTag`, o Next manda o Resumo renderizado de novo com o número novo.
- [x] Client Components: `components/Formularios.tsx` (`FormGerar` e `BotaoAtualizar`) e `components/Reacoes.tsx`, todos com `useActionState` e estado pendente ("Gerando…", "Buscando no GitHub…", "Enviando…").
- [x] Página `/teste` apagada: a Home gera os Wrappeds agora.
- Testado: usuário inválido, usuário inexistente, usuário novo (gaearon) gerado e redirecionado, Atualizar recusando antes de 1 minuto, 3 reações salvas com a contagem atualizando, `npm run build`.

Problemas encontrados:
- `redirect()` funciona lançando um erro especial. Se ficar dentro de um `try/catch`, o `catch` engole o redirecionamento. Por isso ele fica depois do `try`.
- No React 19, depois que uma action termina o formulário é limpo. Em caso de erro a pessoa perdia o que digitou. Solução: a action devolve o `valor` digitado e o campo usa `defaultValue={estado.valor}`.
- Ainda não há `'use cache'` (Etapa 5): o `updateTag` já é chamado com as tags certas, e mesmo sem cache ele faz o Next renderizar a rota de novo.

**O que aprendi:**

---

## Etapa 5 — Cache (recurso 8)

- `lib/github.ts`: `'use cache'` + `cacheLife('hours')` + `cacheTag('github-' + usuario)`.
- `getWrapped`: `'use cache'` + `cacheLife('days')` + `cacheTag('wrapped-' + usuario)`.
- `getRanking`: `'use cache'` + `cacheLife('minutes')` + `cacheTag('ranking')`.
- Dentro de `'use cache'` não se lê `cookies()`/`headers()`: por isso o cliente do Supabase é o sem cookies.
- Erros (404/403) não devem ser cacheados: a função lança e o Next não guarda o resultado.

Feito:
- [x] `lib/github.ts`: perfil, repositórios e eventos com `'use cache'` + `cacheTag('github-' + usuario)`. `cacheLife` condicional: sucesso `'hours'`, usuário inexistente `'minutes'`, limite/erro `'seconds'` (expira em 1 minuto). Guarda só os campos usados, não a resposta inteira do GitHub.
- [x] `lib/wrapped.ts`: `getWrapped` e `getReactionCounts` com `cacheLife('days')` + `cacheTag('wrapped-' + usuario)`; `getMaisVistos` e `getMaisReagidos` com `cacheLife('minutes')` + `cacheTag('ranking')`. Escritas (salvar, reagir, visualização) nunca são cacheadas.
- [x] Actions: `updateTag('wrapped-' + usuario)` e `updateTag('ranking')` depois de salvar. O "Atualizar" chama `updateTag('github-' + usuario)` ANTES de buscar no GitHub.
- Testado com logs temporários no servidor: 4 páginas do mesmo Wrapped → 1 consulta ao Supabase; "Atualizar" foi de verdade ao GitHub (4 requisições) e releu o banco; reação atualizou a contagem na hora e continuou certa depois de recarregar; `npm run build`.

Problemas encontrados / decisões:
- **O plano original estava errado sobre erros.** A doc diz que um erro lançado de dentro de `'use cache'` chega ao chamador "reconstruído": em produção a mensagem vira um erro genérico com `digest`. Então a parte cacheada do GitHub DEVOLVE `{ ok: false, tipo, mensagem }` e a função pública (fora do cache) transforma em `null` (404) ou lança o `Error` com a mensagem certa. Como a falha também é um valor de retorno, ela seria cacheada: por isso o `cacheLife` condicional, que deixa a falha no cache por pouco tempo.
- **Ordem do `updateTag` no "Atualizar".** Se o `updateTag('github-…')` viesse depois da busca, a busca pegaria as respostas guardadas e nada mudaria.
- **Logs com selo `Cache` no terminal.** Em dev, o Next reimprime os `console.log` de uma função cacheada quando ela é servida do cache, com o selo `Cache`. Só as linhas sem o selo são execuções de verdade.
- O cache padrão fica em memória. Na Vercel cada instância tem o seu, então o cache ajuda, mas não é compartilhado entre instâncias (para isso existiria `'use cache: remote'`).

**O que aprendi:**

---

## Etapa 6 — Loading e Streaming (recurso 4)

- `[tela]/loading.tsx`: esqueleto do card enquanto a tela carrega.
- Home: dois `<Suspense>` independentes — "Mais vistos" e "Gerados recentemente" — cada um com seu fallback.
- Ranking: dois `<Suspense>` — "Mais vistos" e "Mais reagidos".

Feito:
- [x] `(player)/[tela]/loading.tsx`: esqueleto do card. O `page.tsx` das telas deixou de ter o próprio `<Suspense>` e lê `params` direto, porque o `loading.tsx` já é o `<Suspense>` em volta dele. O player (layout acima) não some durante o carregamento.
- [x] Home: formulário + dois `<Suspense>` independentes ("Mais vistos" e "Gerados recentemente"), cada um com esqueleto de lista como fallback.
- [x] `/ranking`: dois `<Suspense>` independentes ("👀 Mais vistos" e "🔥 Mais reagidos").
- [x] `components/ListaWrappeds.tsx` (lista e esqueleto) e `getRecentes()` em `lib/wrapped.ts` (cache `'minutes'`, tag `ranking`).
- Testado: Home e Ranking com as listas certas, `npm run build`.

O que o build mostrou:
- `/` e `/ranking` saíram **estáticas com revalidação** (`Revalidate 1m`, `Expire 1h`), que vêm do `cacheLife('minutes')` das listas. Como o cache dura mais que 5 minutos, o conteúdo das listas entra no HTML gerado no build e é regenerado em segundo plano (ISR). Em produção o fallback do `<Suspense>` quase não aparece; ele aparece quando o cache está vazio (por exemplo, no `npm run dev`).

Problemas encontrados:
- **"Mais vistos" da Home vinha vazio, mas o mesmo ranking com limite 10 vinha certo.** A causa era o `serverComponentsHmrCache` do modo dev: ele guarda respostas de `fetch` entre recargas de código. A URL do Supabase com `limit=5` tinha sido buscada na Etapa 1, quando o banco estava vazio, e continuava sendo reaproveitada. Reiniciar o `npm run dev` resolveu. Isso só existe em desenvolvimento.

**O que aprendi:**

---

## Etapa 7 — Tratamento de Erros (recurso 5)

- `[usuario]/not-found.tsx`: "Usuário não encontrado" com link para a Home. Chamado via `notFound()` quando o GitHub devolve 404 ou o Wrapped não existe.
- `[tela]/error.tsx` (`'use client'`): mostra a mensagem, botão "Tentar de novo" usando `unstable_retry`/`reset` (conferir a API na doc da versão).
- Tela inválida (`/fulano/xyz`) → `notFound()`.

Feito:
- [x] `app/(site)/[usuario]/not-found.tsx`: "Wrapped não encontrado", com o formulário de gerar já preenchido com o usuário do endereço. Serve para usuário sem Wrapped e para tela inválida; como fica na pasta `[usuario]`, substitui também o player.
- [x] `app/not-found.tsx`: 404 geral para endereços que não batem com nenhuma rota (ex.: `/a/b/c/d`).
- [x] `app/(site)/[usuario]/error.tsx` (capa, telas e compartilhar) e `app/(site)/error.tsx` (Home e Ranking), os dois usando `components/ErroTela.tsx`, com "Tentar de novo" chamando `retry()`.
- Testado: usuário inexistente → 404 com o campo preenchido e, ao gerar, a mensagem "não existe no GitHub"; tela inválida → 404 sem o player; `/a/b/c/d` → 404 geral (status HTTP 404); falha simulada (erro temporário no `getWrapped`) → tela de erro com o código; "Tentar de novo" carregou a capa depois de a falha sumir, sem recarregar a página; `npm run build`.

Decisões / problemas:
- **O nome da função mudou.** O plano falava em `unstable_retry`/`reset`. Na doc desta versão o `error.tsx` recebe `retry()`, que busca os dados do segmento de novo, e `reset()`, que só limpa o erro e renderiza de novo sem buscar. Para "Tentar de novo" o certo é `retry()`: com `reset()` a página tentaria mostrar os mesmos dados que falharam.
- **O `not-found.tsx` não recebe `params`.** Para preencher o formulário com o usuário, um Client Component lê o endereço com `usePathname()`. O `FormGerar` ganhou a prop `inicial`.
- **Em produção a mensagem do erro não chega ao navegador**, só um `digest` (código). Por isso a tela mostra um texto fixo e o código, que permite achar o erro nos logs do servidor. Os erros esperados (usuário não existe, limite da API) não passam pelo `error.tsx`: as Server Actions os devolvem como mensagem no formulário.
- 404 do GitHub não chama `notFound()` na capa, porque a capa lê do banco, não do GitHub. Quem fala com o GitHub é a Server Action, que responde "não existe no GitHub" no formulário.

**O que aprendi:**

---

## Etapa 8 — API Routes (recurso 10)

- `GET /api/wrapped/[usuario]` → JSON salvo; `404` com `{ error }` se não existir.
- `POST /api/wrapped/[usuario]/view` → chama a função `increment_views` (RPC) e `revalidateTag('ranking', 'max')` (`updateTag` não funciona em Route Handler).
- O player chama o POST uma vez ao abrir a primeira tela.

Feito:
- [x] `app/api/wrapped/[usuario]/route.ts` (GET): devolve username, ano, visualizações, reações, data de atualização e os dados calculados. `400` para nome inválido, `404` se não existe Wrapped. Usa as mesmas funções cacheadas das páginas.
- [x] `app/api/wrapped/[usuario]/view/route.ts` (POST): valida, confere se o Wrapped existe (`404` se não), soma 1 com a RPC `increment_views` e chama `revalidateTag('ranking', 'max')`.
- [x] `Player.tsx`: componente `ContarVisualizacao` faz o POST quando o player abre. Como o player fica no layout `(player)`, ele não remonta entre telas; o `sessionStorage` evita contar de novo ao recarregar na mesma aba.
- [x] `lib/validacao.ts`: a regra do nome de usuário saiu de `actions.ts` para ser usada também nas rotas (um arquivo `'use server'` só pode exportar funções async).
- Testado com `curl`: GET 200/404/400, POST 200/404 e GET no `/view` → 405 (só o método exportado existe). No navegador: abrir o player, trocar de tela e recarregar gerou **um** POST só; o banco ficou com 1 visualização e o ranking mostrou o número novo; `npm run build` (as duas rotas são `ƒ`, dinâmicas).

Decisões / observações:
- `RouteContext<'/api/wrapped/[usuario]'>` tipa o `params` da rota, que também é uma Promise.
- `revalidateTag(…, 'max')` marca o ranking como velho: a próxima visita ainda pode receber a versão anterior enquanto a nova é gerada por trás. Para uma contagem de visualizações isso é aceitável.
- Pasta estática ganha da dinâmica: `/api` e `/ranking` vêm antes de `/[usuario]`. Um usuário do GitHub chamado "api" ou "ranking" não teria página (limitação conhecida).

**O que aprendi:**

---

## Etapa 9 — Telas, reações, ranking e acabamento

- As 5 telas com visual de stories (gradientes, números grandes, Tailwind).
- Tela Ritmo com o aviso: "baseado nos últimos 30 dias de atividade pública (até 300 eventos)".
- Resumo com contagem de reações e botão "Compartilhar" (abre o modal).
- `/ranking` com mais vistos e mais reagidos.
- Bônus fácil: `next/image` com `avatars.githubusercontent.com` em `remotePatterns`.

Redesign "cartaz de dev" (em teste no branch `redesign-cartaz`; a versão anterior continua no `main`):
- [x] Fontes com `next/font`: Bricolage Grotesque (títulos), Space Grotesk (texto) e JetBrains Mono (números e "terminal").
- [x] Paleta de cores chapadas, uma combinação por tela, granulado por cima e os quadradinhos do gráfico de contribuições como motivo gráfico (`components/cartaz.tsx`).
- [x] Player em tela cheia e card sempre em **9:16** (`aspect-[9/16]`, largura limitada pela altura da tela). As telas medem tudo em `cqw` (container query), então o conteúdo escala junto com o card.
- [x] Revelação em etapas só com CSS (atraso por peça), números contando (`Contador`), quiz na tela Novidades (`Quiz`), carta que vira na Persona, mapa de intensidade no Ritmo, "capa de disco" no Destaque e pôster no Resumo.
- [x] Home com o ano em quadradinhos e campo em estilo terminal; capa como "presente"; listas como ingressos.
- Problema: o Turbopack continuou servindo um `@keyframes` antigo mesmo depois de reiniciar o `npm run dev`. Foi preciso apagar a pasta `.next` (cache em disco).
- Problema: a animação mudava `opacity` e, com `fill-mode: both`, apagava a intensidade de cada quadradinho (vinda do `style`). A animação passou a mexer só em `transform`.
- [x] Ajustes: Persona com animação de abrir o pacote de cartas (balança, rasga, desce) e carta com atributos; Ritmo com gráfico de barras por dia e faixas de horário em porcentagem; Resumo mais cheio (números maiores, top 3 linguagens, selos).
- [x] Tela nova "mensagem": a 1ª linguagem do top 5 que tem vídeo manda uma mensagem (`lib/mensagens.ts`, vídeos em `public/videos`). Sem vídeo, a mensagem aparece como conversa. O vídeo começa mudo (regra dos navegadores) com botão para ligar o som.
- Vídeo × barra do player: a tela não é filha do player no React, então os dois conversam por eventos de janela. O vídeo avisa a duração real (a barra passa a durar o vídeo) e o player avisa quando pausa (o vídeo pausa junto).

**O que aprendi:**

---

## Etapa 10 — Deploy e entrega

- Repositório público no GitHub.
- Vercel (Hobby): importar repo, cadastrar `GITHUB_TOKEN`, `SUPABASE_URL`, `SUPABASE_SECRET_KEY`.
- README: como rodar, variáveis de ambiente, tabela requisito → arquivo(s).
- Vídeo: avaliação crítica do Next.js (roteiro no enunciado).

**O que aprendi:**
