export interface EnvConfig {
  apiBaseUrl: string;
}

export function getEnv(): EnvConfig {
  const browserWindow = window as any;
  const env: EnvConfig = browserWindow.__env || {};
  return {
    apiBaseUrl: env.apiBaseUrl || '',
  };
}

export const environment = getEnv();
