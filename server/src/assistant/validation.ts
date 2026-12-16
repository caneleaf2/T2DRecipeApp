import { ASSISTANT_LIMITS } from '../config.js';
import type { AssistantMessage } from '../types.js';

export type ChatValidationResult =
  | { ok: true; messages: AssistantMessage[] }
  | { ok: false; error: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function validateChatRequest(body: unknown): ChatValidationResult {
  if (!isRecord(body) || !Array.isArray(body.messages)) {
    return { ok: false, error: 'Request body must include a messages array.' };
  }

  if (body.messages.length === 0) {
    return { ok: false, error: 'At least one message is required.' };
  }

  if (body.messages.length > ASSISTANT_LIMITS.maxMessages) {
    return {
      ok: false,
      error: `A maximum of ${ASSISTANT_LIMITS.maxMessages} messages is allowed.`,
    };
  }

  const messages: AssistantMessage[] = [];
  let totalChars = 0;

  for (let index = 0; index < body.messages.length; index += 1) {
    const candidate = body.messages[index];

    if (!isRecord(candidate)) {
      return { ok: false, error: `Message at index ${index} is invalid.` };
    }

    if (candidate.role !== 'user' && candidate.role !== 'assistant') {
      return { ok: false, error: `Message at index ${index} has an invalid role.` };
    }

    if (typeof candidate.content !== 'string') {
      return { ok: false, error: `Message at index ${index} must have text content.` };
    }

    if (candidate.content.length > ASSISTANT_LIMITS.maxCharsPerMessage) {
      return {
        ok: false,
        error: `Each message must be at most ${ASSISTANT_LIMITS.maxCharsPerMessage} characters.`,
      };
    }

    const content = candidate.content.trim();
    if (!content) {
      return { ok: false, error: `Message at index ${index} cannot be empty.` };
    }

    totalChars += content.length;
    messages.push({ role: candidate.role, content });
  }

  if (totalChars > ASSISTANT_LIMITS.maxTotalChars) {
    return {
      ok: false,
      error: `Messages must total at most ${ASSISTANT_LIMITS.maxTotalChars} characters.`,
    };
  }

  if (messages[0].role !== 'user') {
    return { ok: false, error: 'The first message must be from the user.' };
  }

  if (messages[messages.length - 1].role !== 'user') {
    return { ok: false, error: 'The last message must be from the user.' };
  }

  return { ok: true, messages };
}
