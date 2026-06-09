import chalk from 'chalk';
import { clearSession } from '../utils/config.js';

export function logoutAction(): void {
  console.log(chalk.bold.yellow('\n⏳ Encerrando sessão local...'));
  
  clearSession();
  
  console.log(chalk.bold.green('🔒 Sessão encerrada com sucesso!'));
  console.log(chalk.gray('As credenciais locais foram removidas.\n'));
}
