import chalk from 'chalk';
import { getApiClient } from '../utils/api.js';
import { getSession } from '../utils/config.js';

interface APIKeyDTO {
  id: string;
  name: string;
  prefix: string;
  created_at: string;
}

interface DashboardResponse {
  api_keys: APIKeyDTO[];
}

interface CreateKeyResponse {
  api_key: string;
  message: string;
}

/**
 * Lista as chaves de API ativas
 */
export async function listKeysAction(): Promise<void> {
  const { tenantId, jwt } = getSession();

  if (!jwt || !tenantId) {
    console.log(chalk.red('\n❌ Você não está autenticado. Execute: ' + chalk.bold('mcp-cli login') + '\n'));
    return;
  }

  console.log(chalk.bold.cyan('\n⏳ Carregando chaves de API...'));

  try {
    const api = getApiClient();
    const response = await api.get<DashboardResponse>(`api/v1/tenants/${tenantId}/dashboard`);
    const apiKeys = response.data.api_keys;

    console.log(chalk.bold.green('✅ Chaves de API carregadas!\n'));

    if (!apiKeys || apiKeys.length === 0) {
      console.log(chalk.gray('Nenhuma chave de API configurada para esta conta.'));
      console.log(chalk.gray('Use o comando: ' + chalk.bold('mcp-cli keys create <nome>') + ' para gerar uma.\n'));
      return;
    }

    console.log(chalk.bold.white('Suas Chaves de API:'));
    apiKeys.forEach((key, index) => {
      console.log(
        chalk.white(`  ${index + 1}. `) +
        chalk.bold.white(key.name.padEnd(20)) +
        chalk.gray(' | Prefix: ') +
        chalk.yellow(key.prefix) +
        chalk.gray(` | Criada em: ${key.created_at}`)
      );
    });
    console.log('');

  } catch (error: any) {
    console.log(chalk.red('\n❌ Erro ao listar chaves de API.'));
    if (error.response && error.response.data && error.response.data.error) {
      console.log(chalk.red(`Erro: ${error.response.data.error}`));
    } else {
      console.log(chalk.red(`Erro: ${error.message}`));
    }
    console.log('');
  }
}

/**
 * Cria uma nova chave de API
 */
export async function createKeyAction(name: string): Promise<void> {
  const { tenantId, jwt } = getSession();

  if (!jwt || !tenantId) {
    console.log(chalk.red('\n❌ Você não está autenticado. Execute: ' + chalk.bold('mcp-cli login') + '\n'));
    return;
  }

  const trimmedName = name ? name.trim() : '';
  if (!trimmedName) {
    console.log(chalk.red('\n❌ O nome da chave de API é obrigatório.'));
    console.log(chalk.gray('Exemplo: ' + chalk.bold('mcp-cli keys create "Minha Chave RAG"') + '\n'));
    return;
  }

  console.log(chalk.bold.cyan(`\n⏳ Gerando nova chave de API "${trimmedName}"...`));

  try {
    const api = getApiClient();
    const response = await api.post<CreateKeyResponse>(`api/v1/tenants/${tenantId}/apikeys`, {
      name: trimmedName
    });

    const { api_key, message } = response.data;

    console.log(chalk.bold.green('\n🚀 Chave de API criada com sucesso!'));
    console.log(chalk.bold.white('╔══════════════════════════════════════════════════════════════════════════════╗'));
    console.log(`║ ${chalk.bold.yellow(api_key.padEnd(76))} ║`);
    console.log(chalk.bold.white('╚══════════════════════════════════════════════════════════════════════════════╝'));
    console.log(chalk.bold.red(`⚠️  IMPORTANTE: ${message}\n`));

  } catch (error: any) {
    console.log(chalk.red('\n❌ Erro ao gerar chave de API.'));
    if (error.response && error.response.data && error.response.data.error) {
      console.log(chalk.red(`Erro: ${error.response.data.error}`));
    } else {
      console.log(chalk.red(`Erro: ${error.message}`));
    }
    console.log('');
  }
}
