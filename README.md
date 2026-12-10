# Patchbay

Extensao Chromium (Side Panel IDE + script no `gemini.google.com`) ligada a um servidor MCP local de verdade, sem API key e sem mexer nos seus cookies.

---

## Parte 1: O projeto

Se voce usa o Gemini direto no navegador, conhece a dor: toda hora tem que juntar arquivo, compactar pasta, subir anexo na mao e repetir contexto quando muda tres linhas de codigo. O Patchbay corta esse trabalho. Voce continua usando a sua propria aba logada do `gemini.google.com` no Chrome, Edge ou Brave, manda `@src/arquivo.ts` ou `C:\caminho\do\projeto` e a extensao puxa direto do disco, ou executa chamadas MCP com preview de diff antes de encostar em qualquer arquivo.

```text
Navegador (sua aba real de gemini.google.com, ja logada)
  ├── Content Script (Shadow DOM isolado):
  │     • le caminhos (@relativo, C:\absoluto, faixas :10-40) com Ctrl+Shift+L
  │     • empacota pastas inteiras respeitando .gitignore
  │     • detecta blocos mcp-call na resposta e mostra card com diff + aprovacao
  └── Side Panel IDE (ao lado do chat):
        • Arquivos, Busca (grep regex), Exec, Tarefas, Skills, Term (SSE), Git + Checkpoints
               │
               │ chrome.runtime -> Service Worker
               ▼ HTTP / SSE em 127.0.0.1:47821 (Bearer token + Origin travado)
Daemon Local + Servidor MCP (@modelcontextprotocol/sdk, Node 22+)
  • mesmo servidor atende a extensao (InMemoryTransport), --stdio e POST /mcp
```

### O que vem nesta edicao (Core)

- **Leitura por caminho sem zipar na mao:** digite `@src/app.ts`, `@packages/server/src/daemon.ts:1-80` ou `C:\projetos\meu-app` no chat e aperte `Ctrl+Shift+L` (ou clique em **Ler caminhos**). Pastas com varios arquivos viram um unico `.md` filtrado pelo `.gitignore` e sem `node_modules`/binarios.
- **Side Panel IDE:**
  - **Arquivos:** arvore do workspace, filtro por nome, checkboxes para anexar/unir `.md`/jogar inline e editor rapido que cria checkpoint automatico ao salvar.
  - **Busca:** grep textual ou regex com filtro glob e envio de trecho direto para o prompt.
  - **Exec:** fila espelhada dos `mcp-call` da aba, preview de diff colorido e runner manual para testar qualquer tool MCP.
  - **Tarefas:** checklist da sessao sincronizada com `manage_checklist` + tarefas persistentes por workspace (`todo` / `in_progress` / `done`).
  - **Skills:** indice local de `SKILL.md` com busca, visualizacao e envio para o Gemini.
  - **Term:** executor PowerShell com stream ao vivo via SSE, envio de stdin e kill da arvore de processos.
  - **Git:** branch, status, diff por arquivo e lista de checkpoints com **Desfazer** em 1 clique.
- **4 modos de execucao (estilo agente):**
  - **Request Review (`Review`):** leitura automatica no workspace; pausa pedindo confirmacao para escrever ou rodar comandos.
  - **Auto-Approve (`Auto`):** le e altera arquivos no workspace automaticamente (com checkpoint pre-edicao); terminal continua pedindo revisao.
  - **Turbo:** automatiza leitura, escrita e comandos no workspace. Comandos de alto risco, arquivos sensiveis, caminhos externos e MCPs de terceiros continuam pausando.
  - **Mega-Turbo (`MEGA`):** execucao autonoma maxima (inclui comandos marcados como alto risco e servidores MCP externos conectados). Exige aceitar um pop-up de aviso de seguranca antes de ativar, deixando claro que arquivos importantes podem ser alterados ou excluidos e que todo uso e por conta e risco do usuario, sem responsabilizacao do autor.
- **Servidor MCP reaproveitavel:** alem da extensao, o mesmo servidor roda em modo `--stdio` ou Streamable HTTP (`POST /mcp`) para plugar em outros clientes compativeis com MCP.

### Como instalar e rodar

Requisitos: Node.js 22+ e npm.

1. Clone e compile o monorepo:

```powershell
git clone https://github.com/theSenf3i/Patchbay.git
cd Patchbay
npm install
npm run build
```

2. Suba o servidor local dando dois cliques no `start-bridge.cmd` (ou rodando direto no terminal):

```powershell
.\start-bridge.cmd
```

O terminal vai mostrar a porta (`47821`) e o `TOKEN PAREAMENTO`.

3. Carregue a extensao no navegador:
   - Abra `chrome://extensions` (ou `edge://extensions` / `brave://extensions`).
   - Ligue o **Modo do desenvolvedor**.
   - Clique em **Carregar sem compactacao** e selecione a pasta `packages\extension\dist`.
   - Abra `https://gemini.google.com`, clique no icone do **Gemini Local Bridge** para abrir o Side Panel, cole o token e clique em **Conectar e parear**.

### Criando um Gem fixo no Gemini

Para o Gemini responder usando blocos `mcp-call` sem voce colar instrucoes toda vez:

1. No Side Panel, clique no icone de engrenagem (**Config**).
2. Clique em **Copiar prompt do Gem**.
3. Crie um Gem no `gemini.google.com` com esse texto nas instrucoes.

### Usando o servidor MCP em outros clientes (opcional)

Na aba **Config**, voce ja pega os JSONs prontos para copiar:

- **Via `stdio`:**

```json
{
  "mcpServers": {
    "gemini-local-bridge": {
      "command": "node",
      "args": [
        "--no-warnings",
        "C:\\caminho\\para\\Patchbay\\packages\\server\\dist\\mcp-stdio.js"
      ]
    }
  }
}
```

- **Via Streamable HTTP:** `POST http://127.0.0.1:47821/mcp` com header `Authorization: Bearer <TOKEN_DO_TERMINAL>`.

### Seguranca e manutencao do DOM

- **Sem API key e sem cookie:** a extensao nao pede `cookies`, `webRequest` nem `<all_urls>`, e nao usa RPC interno privado do Google.
- **Daemon travado em `127.0.0.1`:** toda chamada exige Bearer token CSPRNG salvo fora do projeto (`%APPDATA%\gemini-local-bridge\config.json`) e header `Origin` travado no ID pareado da sua extensao.
- **Sandbox real de caminhos:** resolucao canonica com `fs.realpath` (bloqueia `..\..` e escapes por junction/symlink), bloqueio rigido da propria pasta de configuracao do token, e confirmacao explicita (`Autorizar uma vez`) para `.env`, chaves SSH e bancos do navegador.
- **Checkpoints e auditoria:** toda escrita/edicao salva snapshot antes no SQLite (`state.db`) e grava log JSONL (`audit.jsonl`) com chaves/tokens redigidos.
- **Diagnostico DOM:** se o Google mudar a estrutura HTML do `gemini.google.com`, todos os seletores ficam isolados em [gemini-adapter.ts](packages/extension/src/content/gemini-adapter.ts) e voce testa na hora em **Config -> Rodar diagnostico**.

---

## Parte 2: Sobre o `/master-router` (edicao completa, em breve)

Se voce ja acumulou dezenas ou centenas de `SKILL.md` locais (frontend, backend, seguranca, testes, game dev, video, etc.), sabe o que acontece na pratica: ou voce joga tudo no prompt e queima metade da janela de contexto, ou perde tempo escolhendo arquivo na mao antes de cada tarefa.

Na edicao completa do projeto, existe integracao nativa com o **`/master-router`**, lendo a skill de roteamento, o grafo e o catalogo direto do computador do usuario (sem gastar chamada extra de modelo para decidir quais skills carregar):

### Por que o `/master-router` faz tanta diferenca

1. **Roteamento deterministico por grafo (`SKILL_GRAPH.json` + `CATALOGO_INDEX.json`):**
   - Extrai palavras-chave tecnicas em PT-BR e EN, pontua dominios e expande 1 salto no grafo por relacoes (`composes_with`, `references`) enquanto rebaixa skills antigas marcadas com `supersedes`.
   - Nao depende de chute: entrega o cluster completo necessario para a tarefa.
2. **Classificacao automatica de Tier (1, 2 e 3):**
   - Tarefa pequena (`Tier 1`) carrega pipeline minimo sem peso morto.
   - Tarefa media (`Tier 2`) ativa revisao e as skills do dominio.
   - Arquitetura grande (`Tier 3`) sinaliza necessidade de plano estruturado e sugere ate os agentes especialistas do catalogo.
3. **Economia real de tokens em 2 niveis (`[card]` vs `[full-read]`):**
   - Skills marcadas como `[card]` entram no prompt apenas pelo resumo inline (regras essenciais em 1 ou 2 linhas, sem ler o `SKILL.md` inteiro do disco).
   - Skills marcadas como `[full-read]` sao carregadas apenas quando selecionadas — seja empacotadas num unico `master-router-pack.md` (**Anexar .md**), seja listadas apenas com caminho para o Gemini puxar sob demanda via `read_skill` (**Lazy MCP**), com medidor de caracteres e tokens ao vivo antes de enviar.
4. **Fluxo integrado dentro do navegador:**
   - Aba dedicada **Router** no Side Panel (filtros por categoria, `min-score`, `top`, checkboxes por skill/agente, historico salvo em SQLite e modal de leitura).
   - Atalho `Ctrl+Shift+M` e interceptacao opcional quando voce digita `/master-router <tarefa>` e aperta `Enter`.
   - Leitura do status de `/graphify` no projeto (informando sem nunca disparar indexacao automatica).

### Comparativo das duas edicoes

| Recurso | Patchbay Core (este repo) | Edicao Completa com `/master-router` |
|---|---|---|
| Extensao MV3 + barra flutuante no `gemini.google.com` | Sim | Sim |
| Leitura de caminhos (`@arquivo`, pasta, `:linha`) | Sim | Sim |
| Side Panel IDE (`Arquivos`, `Busca`, `Exec`, `Tarefas`, `Skills`, `Term`, `Git`) | Sim | Sim |
| 4 modos (`Review`, `Auto-Approve`, `Turbo`, `Mega-Turbo`) | Sim | Sim |
| Servidor MCP padrao (`--stdio` e `POST /mcp`) + checkpoints + sandbox | Sim | Sim |
| Aba `Router`, `Ctrl+Shift+M`, `route_skills` e `bundle_master_router` | Nao | Sim (lendo do PC do usuario) |
| Roteamento por grafo (`SKILL_GRAPH.json`) e economia `[card]`/`[full-read]` | Nao | Sim |

Por enquanto, este repositorio traz apenas a versao **Core** (totalmente funcional para uso diario com arquivos, MCP, terminal e skills locais). O modulo completo com `/master-router` sera disponibilizado separadamente no futuro como opcao paga.
