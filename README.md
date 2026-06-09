# Support MCP CLI

Cliente de linha de comando para autenticacao, consulta de informacoes da conta, gerenciamento de chaves de API e visualizacao do historico de uso do Support MCP Server.

## Visao geral

O projeto fornece um executavel chamado `mcp-cli` para interagir com a gateway do Support MCP Server. A CLI permite:

- autenticar e encerrar sessao local;
- consultar dados da conta, saldo e integracoes ativas;
- listar e criar chaves de API;
- inspecionar o historico de chamadas MCP com filtros por ferramenta e status.

## Requisitos

- Node.js 20+
- npm 10+
- acesso a uma gateway compativel com o Support MCP Server

## Instalacao

Instale as dependencias:

```bash
npm install
```

Para executar em modo de desenvolvimento:

```bash
npm run dev -- help
```

Para gerar o build TypeScript:

```bash
npm run build
```

Para executar o build compilado:

```bash
npm start -- help
```

Se quiser disponibilizar o comando globalmente durante o desenvolvimento local:

```bash
npm link
mcp-cli help
```

## Configuracao

A CLI tenta descobrir a URL da gateway nesta ordem:

1. arquivo `appSettings.json` no diretorio atual de execucao;
2. arquivo `appSettings.json` na raiz do pacote da CLI;
3. valor persistido no armazenamento local da biblioteca `conf`;
4. fallback para `http://localhost:9090`.

Exemplo de `appSettings.json`:

```json
{
  "gatewayUrl": "http://www.support-homelab.api.br/api/v1"
}
```

As credenciais de sessao sao armazenadas localmente pela biblioteca `conf`, usando o nome de projeto `support-mcp-cli`.

## Uso

Sem argumentos, a CLI exibe um resumo do estado atual da sessao:

```bash
mcp-cli
```

Para ver a ajuda completa:

```bash
mcp-cli help
```

## Comandos

### Login

Autentica o usuario na gateway. O comando solicita e-mail e senha interativamente.

```bash
mcp-cli login
```

### Logout

Remove o token e o tenant armazenados localmente.

```bash
mcp-cli logout
```

Alias disponivel:

```bash
mcp-cli exit
```

### Informacoes da conta

Consulta o dashboard do tenant autenticado e lista:

- nome e e-mail da conta;
- saldo da carteira;
- chaves de API ativas;
- integracoes configuradas.

```bash
mcp-cli info
```

### Chaves de API

Lista as chaves existentes:

```bash
mcp-cli keys list
```

Cria uma nova chave de API com um nome descritivo:

```bash
mcp-cli keys create "Minha Chave RAG"
```

### Historico de uso MCP

Mostra o historico de consultas e logs de auditoria.

```bash
mcp-cli history
```

Exemplos com filtros:

```bash
mcp-cli history --limit 10
mcp-cli history --tool sql_query
mcp-cli history --status success
mcp-cli history --debug
```

## Scripts disponiveis

- `npm run dev`: executa a CLI diretamente a partir de `src/index.ts` com `tsx`.
- `npm run build`: compila o projeto TypeScript para `dist/`.
- `npm start`: executa a versao compilada.
- `npm run prepublishOnly`: garante o build antes de publicar o pacote.

## Estrutura do projeto

```text
src/
  index.ts            ponto de entrada da CLI
  commands/           comandos expostos ao usuario
  utils/              cliente HTTP, prompt e configuracao local
appSettings.json      configuracao da gateway
tsconfig.json         configuracao do TypeScript
package.json          metadados e scripts do pacote
```

## Fluxo recomendado

```bash
npm install
npm run build
mcp-cli login
mcp-cli info
mcp-cli keys list
mcp-cli history --limit 20
```

## Observacoes

- Os comandos `info`, `keys list`, `keys create` e `history` exigem sessao autenticada.
- O comando `help` e o comportamento sem argumentos ajudam a verificar rapidamente o estado atual da CLI.
- O binario publicado pelo pacote e `mcp-cli`.