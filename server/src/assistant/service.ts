import Anthropic from '@anthropic-ai/sdk';
import { resolveAssistantConfig } from '../config.js';
import { db } from '../database.js';
import type { AssistantMessage, AssistantReply } from '../types.js';
import { runRecipeAgent } from './agent.js';
import { createCatalogTools } from './tools.js';

export class AssistantNotConfiguredError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AssistantNotConfiguredError';
  }
}

export interface AssistantService {
  chat(messages: AssistantMessage[]): Promise<AssistantReply>;
}

export const defaultAssistantService: AssistantService = {
  async chat(messages: AssistantMessage[]): Promise<AssistantReply> {
    const resolved = resolveAssistantConfig();
    if (!resolved.ok) {
      throw new AssistantNotConfiguredError(resolved.error);
    }

    const { config } = resolved;
    const client = new Anthropic({
      apiKey: config.apiKey,
      ...(config.baseURL ? { baseURL: config.baseURL } : {}),
      timeout: 60_000,
      maxRetries: 1,
    });

    return runRecipeAgent(messages, {
      model: config.model,
      callModel: params => client.messages.create(params),
      tools: createCatalogTools(db),
    });
  },
};
