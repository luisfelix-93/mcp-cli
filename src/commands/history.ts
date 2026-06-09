import chalk from 'chalk';
import { getApiClient } from '../utils/api.js';
import { getSession } from '../utils/config.js';

interface MCPLogEntryDTO {
  id: string;
  api_key_prefix: string;
  session_id: string;
  method: string;
  tool_name: string;
  status: string;
  error_message?: string;
  duration_ms: number;
  input_arguments?: string;
  response_content?: string;
  created_at: string;
}

interface MCPLogListResponse {
  logs: MCPLogEntryDTO[];
  total_count: number;
  page: number;
  limit: number;
}

interface HistoryOptions {
  limit?: string;
  tool?: string;
  status?: string;
  debug?: boolean;
}

/**
 * Consulta o histórico de uso das ferramentas MCP
 */
export async function historyAction(options: HistoryOptions): Promise<void> {
  const { tenantId, jwt } = getSession();

  if (!jwt || !tenantId) {
    console.log(chalk.red('\n❌ Você não está autenticado. Execute: ' + chalk.bold('mcp-cli login') + '\n'));
    return;
  }

  const limit = options.limit ? parseInt(options.limit, 10) : 20;
  const tool = options.tool || '';
  const status = options.status || '';
  const isDebug = !!options.debug;

  console.log(chalk.bold.cyan('\n⏳ Buscando histórico de consultas MCP...'));

  try {
    const api = getApiClient();
    const params = new URLSearchParams();
    params.append('limit', limit.toString());
    params.append('page', '1');
    if (tool) params.append('tool', tool);
    if (status) params.append('status', status);

    const response = await api.get<MCPLogListResponse>(`api/v1/tenants/${tenantId}/mcp/history?${params.toString()}`);
    const { logs, total_count } = response.data;

    if (!logs || logs.length === 0) {
      console.log(chalk.yellow('\nNenhum registro encontrado com os filtros informados.\n'));
      return;
    }

    console.log(chalk.bold.green(`\n✅ Encontrados ${total_count} registros (exibindo últimos ${logs.length})\n`));

    logs.forEach((log) => {
      const date = new Date(log.created_at).toLocaleString();
      const statusIcon = log.status === 'success' ? chalk.green('✅ SUCCESS') : chalk.red('❌ ERROR');
      const toolText = log.tool_name ? chalk.yellow(`[${log.tool_name}]`) : chalk.gray('[System]');
      
      console.log(chalk.bold.white(`▶ ${log.method}`) + ` ${toolText}`);
      console.log(chalk.gray(`  Data:       ${date}`));
      console.log(chalk.gray(`  Status:     `) + statusIcon);
      console.log(chalk.gray(`  Duração:    ${log.duration_ms}ms`));
      
      if (log.api_key_prefix) {
        console.log(chalk.gray(`  Auth Key:   ${log.api_key_prefix}***`));
      }

      if (log.error_message) {
        console.log(chalk.gray(`  Erro:       `) + chalk.red(log.error_message));
      }

      if (isDebug) {
        console.log(chalk.bold.magenta('\n  [DEBUG INFO]'));
        if (log.input_arguments && log.input_arguments !== '{}') {
          console.log(chalk.gray('  Argumentos (Mascarados):'));
          try {
            const parsed = JSON.parse(log.input_arguments);
            console.log(chalk.dim(JSON.stringify(parsed, null, 2).replace(/^/gm, '    ')));
          } catch {
            console.log(chalk.dim(`    ${log.input_arguments}`));
          }
        }
        
        if (log.response_content) {
          console.log(chalk.gray('\n  Resposta (Truncada):'));
          console.log(chalk.dim(`    ${log.response_content.replace(/\n/g, '\n    ')}`));
        }
        console.log(chalk.gray('  ----------------------------------------'));
      }
      
      console.log(''); // Blank line between logs
    });

  } catch (error: any) {
    console.log(chalk.red('\n❌ Erro ao buscar histórico.'));
    if (error.response && error.response.data && error.response.data.error) {
      console.log(chalk.red(`Erro: ${error.response.data.error}`));
    } else {
      console.log(chalk.red(`Erro: ${error.message}`));
    }
    console.log('');
  }
}
