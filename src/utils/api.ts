import axios, { AxiosInstance } from 'axios';
import { getSession } from './config.js';

/**
 * Cria e retorna uma instância customizada do Axios baseada na URL atual da Gateway.
 * Normaliza automaticamente a URL caso o usuário adicione o sufixo "/api/v1" nas configurações.
 */
export function getApiClient(): AxiosInstance {
  const { jwt, gatewayUrl } = getSession();

  let baseURL = gatewayUrl.trim();

  // Evita duplicidade se o usuário já especificou /api/v1 na URL base
  if (baseURL.endsWith('/api/v1/')) {
    baseURL = baseURL.slice(0, -8);
  } else if (baseURL.endsWith('/api/v1')) {
    baseURL = baseURL.slice(0, -7);
  }

  // Garante barra única no final da URL base
  baseURL = baseURL.endsWith('/') ? baseURL : `${baseURL}/`;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json'
  };

  if (jwt) {
    headers['Authorization'] = `Bearer ${jwt}`;
  }

  return axios.create({
    baseURL,
    headers,
    timeout: 10000 // 10 segundos
  });
}
