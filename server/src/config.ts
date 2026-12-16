import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(currentDir, '..', '..');

let environmentLoaded = false;

/**
 * Load root environment files once. Existing process environment variables win.
 */
export function loadEnvironment(): void {
  if (environmentLoaded) return;
  environmentLoaded = true;

  dotenv.config({
    path: [path.join(projectRoot, '.env.local'), path.join(projectRoot, '.env')],
    override: false,
    quiet: true,
  });
}

export type AssistantProvider = 'deepseek' | 'anthropic';

export interface AssistantConfig {
  provider: AssistantProvider;
  apiKey: string;
  model: string;
  baseURL?: string;
}

export type AssistantConfigResult =
  | { ok: true; config: AssistantConfig }
  | { ok: false; error: string };

export const DEEPSEEK_DEFAULT_BASE_URL = 'https://api.deepseek.com/anthropic';
export const DEEPSEEK_DEFAULT_MODEL = 'deepseek-flash';

const PLACEHOLDER_PREFIX = 'replace-with-';

function configuredValue(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed || trimmed.startsWith(PLACEHOLDER_PREFIX)) return undefined;
  return trimmed;
}

/**
 * AI provider configuration is resolved per call so missing credentials only
 * disable the assistant, not the rest of the API server. DeepSeek is the
 * default provider and is accessed through its Anthropic-compatible endpoint.
 */
export function resolveAssistantConfig(
  env: NodeJS.ProcessEnv = process.env
): AssistantConfigResult {
  const providerValue = env.AI_PROVIDER?.trim().toLowerCase() || 'deepseek';

  if (providerValue !== 'deepseek' && providerValue !== 'anthropic') {
    return {
      ok: false,
      error: `AI_PROVIDER must be "deepseek" or "anthropic" (received "${env.AI_PROVIDER ?? ''}").`,
    };
  }

  if (providerValue === 'deepseek') {
    const apiKey = configuredValue(env.DEEPSEEK_API_KEY);
    if (!apiKey) {
      return {
        ok: false,
        error:
          'DeepSeek is the default AI provider. Set DEEPSEEK_API_KEY in .env.local, or set AI_PROVIDER=anthropic and configure ANTHROPIC_API_KEY and CLAUDE_MODEL.',
      };
    }

    return {
      ok: true,
      config: {
        provider: 'deepseek',
        apiKey,
        model: configuredValue(env.DEEPSEEK_MODEL) || DEEPSEEK_DEFAULT_MODEL,
        baseURL: configuredValue(env.DEEPSEEK_BASE_URL) || DEEPSEEK_DEFAULT_BASE_URL,
      },
    };
  }

  const apiKey = configuredValue(env.ANTHROPIC_API_KEY);
  const model = configuredValue(env.CLAUDE_MODEL);

  if (!apiKey || !model) {
    return {
      ok: false,
      error:
        'Anthropic is selected as the AI provider. Set ANTHROPIC_API_KEY and CLAUDE_MODEL in .env.local, or set AI_PROVIDER=deepseek and configure DEEPSEEK_API_KEY.',
    };
  }

  const baseURL = configuredValue(env.ANTHROPIC_BASE_URL);

  return {
    ok: true,
    config: {
      provider: 'anthropic',
      apiKey,
      model,
      ...(baseURL ? { baseURL } : {}),
    },
  };
}

export const ASSISTANT_LIMITS = {
  maxMessages: 10,
  maxCharsPerMessage: 2000,
  maxTotalChars: 12000,
  maxRequestBytes: 64 * 1024,
  maxModelCalls: 6,
  maxOutputTokens: 1024,
  maxPresentedRecipes: 6,
  maxSearchResults: 10,
} as const;
