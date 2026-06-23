import { environment } from '../../environments/environment';

const apiBaseUrl = environment.apiUrl.replace(/\/$/, '');

export const API_ENDPOINTS = {
  auth: `${apiBaseUrl}/api/auth`,
  reports: `${apiBaseUrl}/api/reports`,
  cloudfront: `${apiBaseUrl}/cloudfront/`,
  cloudfrontCartaoDeTodos: (file: string) =>
    `${apiBaseUrl}/cloudfront/cartao_de_todos/${file}`,
} as const;

export function getApiCookieDomain(): string {
  return new URL(apiBaseUrl).hostname;
}
