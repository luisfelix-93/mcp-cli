import chalk from 'chalk';
import { getApiClient } from '../utils/api.js';
import { saveSession, getGatewayUrl } from '../utils/config.js';
import { prompt } from '../utils/prompt.js';

interface LoginResponse {
  tenant_id: string;
  token: string;
}

export async function loginAction(): Promise<void> {
  console.log(chalk.bold.cyan('\n🔐 Autenticação no Support MCP Server'));
  console.log(chalk.gray(`Conectando à Gateway em: ${getGatewayUrl()}\n`));

  try {
    const email = await prompt('E-mail: ');
    if (!email) {
      console.log(chalk.red('❌ E-mail não pode ser vazio.'));
      return;
    }

    const password = await prompt('Senha: ', true);
    if (!password) {
      console.log(chalk.red('❌ Senha não pode ser vazia.'));
      return;
    }

    console.log(chalk.yellow('\n⏳ Autenticando...'));

    const api = getApiClient();
    const response = await api.post<LoginResponse>('api/v1/login', {
      email,
      password
    });

    const { token, tenant_id } = response.data;
    
    // Salva a sessão localmente
    saveSession(token, tenant_id);

    console.log(chalk.bold.green('🚀 Login realizado com sucesso!'));
    console.log(chalk.gray(`Tenant ID: ${tenant_id}`));
    console.log(chalk.gray('Seu token JWT foi armazenado com segurança no config.\n'));

  } catch (error: any) {
    console.log(chalk.red('\n❌ Falha na autenticação.'));
    if (error.response && error.response.data && error.response.data.error) {
      console.log(chalk.red(`Erro: ${error.response.data.error}`));
    } else {
      console.log(chalk.red(`Erro: ${error.message}`));
    }
    console.log('');
  }
}
