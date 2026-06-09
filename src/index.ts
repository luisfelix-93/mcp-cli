#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import { loginAction } from './commands/login.js';
import { logoutAction } from './commands/logout.js';
import { infoAction } from './commands/info.js';
import { listKeysAction, createKeyAction } from './commands/keys.js';
import { getSession } from './utils/config.js';

const program = new Command();

// Configurações Globais do Programa
program
  .name('mcp-cli')
  .description('CLI do Cliente para gerenciamento e monitoramento do Support MCP Server')
  .version('1.0.0');

// Comando: login
program
  .command('login')
  .description('Autentica o cliente na Gateway e armazena o token de acesso')
  .action(loginAction);

// Comando: logout
program
  .command('logout')
  .description('Encerra a sessão atual e apaga o token guardado localmente')
  .action(logoutAction);

// Comando: exit (sinônimo de logout para maior flexibilidade)
program
  .command('exit')
  .description('Encerra a sessão atual e apaga o token guardado localmente')
  .action(logoutAction);

// Comando: info
program
  .command('info')
  .description('Exibe resumo do saldo, chaves e integrações configuradas')
  .action(infoAction);

// Subcomando Grupo: keys
const keysGroup = program
  .command('keys')
  .description('Gerenciamento de chaves de API do cliente');

keysGroup
  .command('list')
  .description('Lista as chaves de API criadas e seus respectivos prefixos')
  .action(listKeysAction);

keysGroup
  .command('create')
  .argument('<name>', 'Nome descritivo para identificar a chave de API')
  .description('Gera uma nova chave de API com um nome fornecido')
  .action(createKeyAction);

import { historyAction } from './commands/history.js';

// Comando: help
program
  .command('help')
  .description('Exibe a ajuda com a lista de todos os comandos')
  .action(() => {
    program.outputHelp();
  });

// Comando: history
program
  .command('history')
  .description('Exibe o histórico de consultas MCP, ferramentas executadas e logs de auditoria')
  .option('-l, --limit <number>', 'Quantidade de registros para exibir (padrão: 20)')
  .option('-t, --tool <name>', 'Filtra pelo nome da ferramenta (ex: sql_query)')
  .option('-s, --status <status>', 'Filtra pelo status (success ou error)')
  .option('-d, --debug', 'Exibe logs detalhados, incluindo os argumentos de entrada mascarados e trechos da resposta')
  .action(historyAction);

// Tratamento de comandos inválidos ou ajuda padrão
program.on('command:*', () => {
  console.log(chalk.red(`\n❌ Comando inválido.`));
  console.log(`Use ${chalk.bold('mcp-cli help')} para ver a lista de comandos disponíveis.\n`);
  process.exit(1);
});

// Executa caso nenhum argumento seja passado
if (!process.argv.slice(2).length) {
  console.log(chalk.bold.cyan('\n🚀 Support MCP Server CLI'));
  const session = getSession();
  if (session.jwt) {
    console.log(chalk.green('🔒 Status: Autenticado'));
    console.log(chalk.gray(`Gateway URL: ${session.gatewayUrl}`));
    console.log(`Use ${chalk.bold('mcp-cli info')} para ver dados ou ${chalk.bold('mcp-cli help')} para opções.\n`);
  } else {
    console.log(chalk.yellow('🔓 Status: Não Autenticado'));
    console.log(chalk.gray(`Gateway URL: ${session.gatewayUrl}`));
    console.log(`Use ${chalk.bold('mcp-cli login')} para autenticar e começar.\n`);
  }
}

// Intercepta "-help" antes de passar para o Commander
if (process.argv.includes('-help')) {
  program.outputHelp();
  process.exit(0);
}

program.parse(process.argv);
