import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  DEEPSEEK_DEFAULT_BASE_URL,
  DEEPSEEK_DEFAULT_MODEL,
  resolveAssistantConfig,
  type AssistantConfig,
  type AssistantConfigResult,
} from './config.js';

function expectConfig(result: AssistantConfigResult): AssistantConfig {
  if (!result.ok) {
    throw new Error(`Expected configuration, received error: ${result.error}`);
  }
  return result.config;
}

describe('resolveAssistantConfig', () => {
  it('uses DeepSeek by default with the Flash model and Anthropic-compatible endpoint', () => {
    const config = expectConfig(
      resolveAssistantConfig({ DEEPSEEK_API_KEY: '  deepseek-key  ' })
    );

    assert.deepEqual(config, {
      provider: 'deepseek',
      apiKey: 'deepseek-key',
      model: DEEPSEEK_DEFAULT_MODEL,
      baseURL: DEEPSEEK_DEFAULT_BASE_URL,
    });
    assert.equal(config.model, 'deepseek-flash');
    assert.equal(config.baseURL, 'https://api.deepseek.com/anthropic');
  });

  it('allows DeepSeek model and base URL overrides', () => {
    const config = expectConfig(
      resolveAssistantConfig({
        AI_PROVIDER: '  DeepSeek ',
        DEEPSEEK_API_KEY: 'deepseek-key',
        DEEPSEEK_MODEL: 'deepseek-v4-pro',
        DEEPSEEK_BASE_URL: 'https://gateway.example/anthropic',
      })
    );

    assert.equal(config.provider, 'deepseek');
    assert.equal(config.model, 'deepseek-v4-pro');
    assert.equal(config.baseURL, 'https://gateway.example/anthropic');
  });

  it('treats a blank AI_PROVIDER as the DeepSeek default', () => {
    const config = expectConfig(
      resolveAssistantConfig({
        AI_PROVIDER: '   ',
        DEEPSEEK_API_KEY: 'deepseek-key',
      })
    );

    assert.equal(config.provider, 'deepseek');
  });

  it('requires a DeepSeek key when DeepSeek is selected', () => {
    const result = resolveAssistantConfig({
      AI_PROVIDER: 'deepseek',
      ANTHROPIC_API_KEY: 'anthropic-key',
      CLAUDE_MODEL: 'claude-test',
    });

    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.match(result.error, /DEEPSEEK_API_KEY/);
      assert.match(result.error, /AI_PROVIDER=anthropic/);
    }
  });

  it('supports Anthropic when explicitly selected', () => {
    const config = expectConfig(
      resolveAssistantConfig({
        AI_PROVIDER: 'anthropic',
        ANTHROPIC_API_KEY: 'anthropic-key',
        CLAUDE_MODEL: 'claude-test-model',
      })
    );

    assert.deepEqual(config, {
      provider: 'anthropic',
      apiKey: 'anthropic-key',
      model: 'claude-test-model',
    });
    assert.equal('baseURL' in config, false);
  });

  it('allows an Anthropic-compatible base URL override', () => {
    const config = expectConfig(
      resolveAssistantConfig({
        AI_PROVIDER: 'anthropic',
        ANTHROPIC_API_KEY: 'anthropic-key',
        CLAUDE_MODEL: 'claude-test-model',
        ANTHROPIC_BASE_URL: 'https://proxy.example/anthropic',
      })
    );

    assert.equal(config.baseURL, 'https://proxy.example/anthropic');
  });

  it('requires Anthropic credentials and model when Anthropic is selected', () => {
    const missingKey = resolveAssistantConfig({
      AI_PROVIDER: 'anthropic',
      CLAUDE_MODEL: 'claude-test-model',
      DEEPSEEK_API_KEY: 'deepseek-key',
    });
    assert.equal(missingKey.ok, false);
    if (!missingKey.ok) assert.match(missingKey.error, /ANTHROPIC_API_KEY/);

    const missingModel = resolveAssistantConfig({
      AI_PROVIDER: 'anthropic',
      ANTHROPIC_API_KEY: 'anthropic-key',
    });
    assert.equal(missingModel.ok, false);
    if (!missingModel.ok) assert.match(missingModel.error, /CLAUDE_MODEL/);
  });

  it('rejects unsupported provider names instead of silently falling back', () => {
    const result = resolveAssistantConfig({
      AI_PROVIDER: 'openai',
      DEEPSEEK_API_KEY: 'deepseek-key',
    });

    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.match(result.error, /AI_PROVIDER must be "deepseek" or "anthropic"/);
    }
  });

  it('treats template placeholder credentials as not configured', () => {
    const deepseek = resolveAssistantConfig({
      AI_PROVIDER: 'deepseek',
      DEEPSEEK_API_KEY: 'replace-with-your-deepseek-api-key',
    });
    assert.equal(deepseek.ok, false);
    if (!deepseek.ok) assert.match(deepseek.error, /DEEPSEEK_API_KEY/);

    const anthropic = resolveAssistantConfig({
      AI_PROVIDER: 'anthropic',
      ANTHROPIC_API_KEY: 'replace-with-your-anthropic-api-key',
      CLAUDE_MODEL: 'replace-with-a-model-id-from-your-claude-console',
    });
    assert.equal(anthropic.ok, false);
    if (!anthropic.ok) {
      assert.match(anthropic.error, /ANTHROPIC_API_KEY/);
      assert.match(anthropic.error, /CLAUDE_MODEL/);
    }
  });

  it('falls back to the default DeepSeek model when the model override is a placeholder', () => {
    const config = expectConfig(
      resolveAssistantConfig({
        DEEPSEEK_API_KEY: 'deepseek-key',
        DEEPSEEK_MODEL: 'replace-with-a-model-id',
      })
    );

    assert.equal(config.model, DEEPSEEK_DEFAULT_MODEL);
  });
});
