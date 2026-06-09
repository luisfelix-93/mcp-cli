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
  name: string;
  email: string;
  balance: number;
  api_keys: APIKeyDTO[];
}

interface IntegrationDTO {
  ID: string;
  TenantID: string;
  ToolName: string;
  Config: any;
  IsActive: boolean;
  CreatedAt: string;
  UpdatedAt: string;
}

export async function infoAction(): Promise<void> {
  const { tenantId, jwt } = getSession();

  if (!jwt || !tenantId) {
    console.log(chalk.red('\n❌ Você não está autenticado. Execute: ' + chalk.bold('mcp-cli login') + '\n'));
    return;
  }

  console.log(chalk.bold.cyan('\n📊 Carregando informações do Dashboard...'));

  try {
    const api = getApiClient();
    
    // Faz chamadas em paralelo para ser extremamente rápido
    const [dashboardRes, integrationsRes] = await Promise.all([
      api.get<DashboardResponse>(`api/v1/tenants/${tenantId}/dashboard`),
      api.get<IntegrationDTO[]>(`api/v1/tenants/${tenantId}/integrations/active`)
    ]);

    const dashboard = dashboardRes.data;
    const integrations = integrationsRes.data;

    console.log(chalk.bold.green('✅ Dados carregados com sucesso!\n'));

    // --- SEÇÃO 1: PERFIL & SALDO ---
    console.log(chalk.bold.white('╔═══════════════════════════════════════════════════════════╗'));
    console.log(chalk.bold.white('║                  INFORMAÇÕES DA CONTA                     ║'));
    console.log(chalk.bold.white('╠═══════════════════════════════════════════════════════════╣'));
    console.log(`║  ${chalk.bold('Cliente:')} ${dashboard.name.padEnd(46)} ║`);
    console.log(`║  ${chalk.bold('E-mail:')}  ${dashboard.email.padEnd(46)} ║`);
    console.log(`║  ${chalk.bold('ID:')}      ${tenantId.padEnd(46)} ║`);
    console.log('╠═══════════════════════════════════════════════════════════╣');
    
    const balanceColor = dashboard.balance > 0 ? chalk.bold.green : chalk.bold.red;
    const balanceStr = `$ ${dashboard.balance.toFixed(2)}`;
    console.log(`║  ${chalk.bold('Saldo da Carteira:')} ${balanceColor(balanceStr.padEnd(35))} ║`);
    console.log(chalk.bold.white('╚═══════════════════════════════════════════════════════════╝\n'));

    // --- SEÇÃO 2: API KEYS ---
    console.log(chalk.bold.cyan('🔑 Chaves de API Ativas'));
    if (!dashboard.api_keys || dashboard.api_keys.length === 0) {
      console.log(chalk.gray('  Nenhuma chave de API gerada.'));
    } else {
      dashboard.api_keys.forEach((key, index) => {
        console.log(
          chalk.white(`  ${index + 1}. `) +
          chalk.bold.white(key.name.padEnd(20)) +
          chalk.gray(' | ') +
          chalk.yellow(key.prefix) +
          chalk.gray(` | Criada em: ${key.created_at}`)
        );
      });
    }
    console.log('');

    // --- SEÇÃO 3: INTEGRAÇÕES ---
    console.log(chalk.bold.magenta('⚙️ Integrações Configuradas'));
    if (!integrations || integrations.length === 0) {
      console.log(chalk.gray('  Nenhuma integração ativa no momento.'));
    } else {
      integrations.forEach((item, index) => {
        const status = item.IsActive 
          ? chalk.bold.green('● ativa') 
          : chalk.bold.red('○ inativa');
        
        console.log(
          chalk.white(`  ${index + 1}. `) +
          chalk.bold.magenta(item.ToolName.toUpperCase().padEnd(15)) +
          chalk.gray(' [') + status + chalk.gray(']') +
          chalk.gray(` | Atualizada em: ${new Date(item.UpdatedAt).toLocaleString()}`)
        );
      });
    }
    console.log('');

  } catch (error: any) {
    console.log(chalk.red('\n❌ Erro ao buscar informações do servidor.'));
    if (error.response && error.response.data && error.response.data.error) {
      console.log(chalk.red(`Erro: ${error.response.data.error}`));
    } else {
      console.log(chalk.red(`Erro: ${error.message}`));
    }
    console.log('');
  }
}
