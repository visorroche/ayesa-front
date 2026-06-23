import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const envPath = join(root, '.env');
const defaultApiUrl = 'http://localhost:3001';

function parseEnvFile(content) {
  const values = {};

  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }

    const separatorIndex = trimmed.indexOf('=');
    if (separatorIndex === -1) {
      continue;
    }

    const key = trimmed.slice(0, separatorIndex).trim();
    const value = trimmed
      .slice(separatorIndex + 1)
      .trim()
      .replace(/^["']|["']$/g, '');

    values[key] = value;
  }

  return values;
}

const envValues = existsSync(envPath)
  ? parseEnvFile(readFileSync(envPath, 'utf-8'))
  : {};

const apiUrl = envValues.API_URL || defaultApiUrl;
const environmentsDir = join(root, 'src/environments');

mkdirSync(environmentsDir, { recursive: true });

const content = `// Gerado automaticamente a partir de .env — não edite manualmente
export const environment = {
  production: false,
  apiUrl: '${apiUrl}',
};
`;

writeFileSync(join(environmentsDir, 'environment.ts'), content);
console.log(`Environment gerado com API_URL=${apiUrl}`);
