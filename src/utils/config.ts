import Conf from 'conf';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

interface CLIConfig {
  jwt?: string;
  tenantId?: string;
  gatewayUrl: string;
}

// Inicializa a biblioteca 'conf' com os padrões definidos
export const configStore = new Conf<CLIConfig>({
  projectName: 'support-mcp-cli',
  defaults: {
    gatewayUrl: 'http://localhost:9090'
  }
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Tenta ler o gatewayUrl do arquivo appSettings.json
 * Procura primeiro no diretório atual de execução e depois no diretório do binário.
 */
function readAppSettingsUrl(): string | null {
  try {
    // 1. Tenta ler no diretório atual de execução (CWD)
    const cwdPath = path.join(process.cwd(), 'appSettings.json');
    if (fs.existsSync(cwdPath)) {
      const data = JSON.parse(fs.readFileSync(cwdPath, 'utf8'));
      if (data && data.gatewayUrl) {
        return data.gatewayUrl;
      }
    }

    // 2. Tenta ler no diretório raiz do pacote CLI (dois níveis acima de dist/utils/config.js)
    const pkgPath = path.join(__dirname, '..', '..', 'appSettings.json');
    if (fs.existsSync(pkgPath)) {
      const data = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
      if (data && data.gatewayUrl) {
        return data.gatewayUrl;
      }
    }
  } catch (err) {
    // Ignora erros ao ler arquivo para garantir que a CLI não quebre
  }
  return null;
}

/**
 * Salva as credenciais obtidas no login
 */
export function saveSession(token: string, tenantId: string): void {
  configStore.set('jwt', token);
  configStore.set('tenantId', tenantId);
}

/**
 * Limpa a sessão (Logout)
 */
export function clearSession(): void {
  configStore.delete('jwt');
  configStore.delete('tenantId');
}

/**
 * Obtém a URL do Gateway configurada (prioriza appSettings.json, depois conf local, e depois fallback)
 */
export function getGatewayUrl(): string {
  const appSettingsUrl = readAppSettingsUrl();
  if (appSettingsUrl) {
    return appSettingsUrl;
  }
  return configStore.get('gatewayUrl') || 'http://localhost:9090';
}

/**
 * Atualiza a URL do Gateway no config local
 */
export function setGatewayUrl(url: string): void {
  configStore.set('gatewayUrl', url);
}

/**
 * Retorna se o usuário está autenticado
 */
export function isAuthenticated(): boolean {
  return !!configStore.get('jwt') && !!configStore.get('tenantId');
}

/**
 * Obtém os dados da sessão atual
 */
export function getSession() {
  return {
    jwt: configStore.get('jwt'),
    tenantId: configStore.get('tenantId'),
    gatewayUrl: getGatewayUrl()
  };
}
