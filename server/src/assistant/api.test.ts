import { describe, it, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import type http from 'node:http';
import type { AddressInfo } from 'node:net';
import { AuthenticationError, RateLimitError } from '@anthropic-ai/sdk';

import { createApp } from '../app.js';
import type { ApiResponse, AssistantMessage, AssistantReply } from '../types.js';
import { AgentRunError } from './agent.js';
import type { AssistantService } from './service.js';

function makeReply(reply = 'Try the Grilled Chicken.'): AssistantReply {
  return {
    reply,
    recipes: [
      {
        id: 'recipe-1',
        name: 'Grilled Chicken',
        description: 'A simple chicken dish',
        tags: ['chicken', 'low-carb'],
        difficulty: 'easy',
        nutritionInfo: { calories: 285, carbs: 5, protein: 40, fat: 12, fiber: 1, sugar: 1 },
      },
    ],
    activity: {
      tools: [{ name: 'search_recipes', calls: 1 }],
      inputTokens: 120,
      outputTokens: 30,
    },
    model: 'test-model',
  };
}

let server: http.Server;
let baseUrl: string;
let assistantImpl: (messages: AssistantMessage[]) => Promise<AssistantReply>;
let receivedMessages: AssistantMessage[] = [];

async function listen(app: http.Server): Promise<{ server: http.Server; url: string }> {
  await new Promise<void>(resolve => app.listen(0, '127.0.0.1', resolve));
  const { port } = app.address() as AddressInfo;
  return { server: app, url: `http://127.0.0.1:${port}` };
}

async function postJson(
  body: unknown,
  url = baseUrl
): Promise<{ status: number; json: ApiResponse<AssistantReply> }> {
  const response = await fetch(`${url}/api/assistant/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return {
    status: response.status,
    json: (await response.json()) as ApiResponse<AssistantReply>,
  };
}

before(async () => {
  const fakeAssistant: AssistantService = {
    chat: async messages => {
      receivedMessages = messages;
      return assistantImpl(messages);
    },
  };

  const started = await listen(createApp({ assistant: fakeAssistant }));
  server = started.server;
  baseUrl = started.url;
});

beforeEach(() => {
  receivedMessages = [];
  assistantImpl = async () => makeReply();
});

after(async () => {
  await new Promise<void>(resolve => server.close(() => resolve()));
});

describe('POST /api/assistant/chat', () => {
  it('returns a successful assistant reply and passes validated messages', async () => {
    const { status, json } = await postJson({
      messages: [
        { role: 'user', content: '  What can I make with chicken?  ' },
      ],
    });

    assert.equal(status, 200);
    assert.equal(json.success, true);
    assert.equal(json.data?.reply, 'Try the Grilled Chicken.');
    assert.equal(json.data?.recipes.length, 1);
    assert.deepEqual(json.data?.activity.tools, [{ name: 'search_recipes', calls: 1 }]);
    assert.deepEqual(receivedMessages, [
      { role: 'user', content: 'What can I make with chicken?' },
    ]);
  });

  it('returns 400 for malformed JSON and invalid messages', async () => {
    const malformed = await fetch(`${baseUrl}/api/assistant/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{not-json',
    });
    assert.equal(malformed.status, 400);
    assert.match(((await malformed.json()) as ApiResponse<never>).error ?? '', /valid JSON/i);

    const missing = await postJson({});
    assert.equal(missing.status, 400);

    const endsWithAssistant = await postJson({
      messages: [
        { role: 'user', content: 'Hi' },
        { role: 'assistant', content: 'Hello' },
      ],
    });
    assert.equal(endsWithAssistant.status, 400);

    const tooMany = await postJson({
      messages: Array.from({ length: 11 }, (_, index) => ({
        role: index % 2 === 0 ? 'user' : 'assistant',
        content: `message ${index}`,
      })),
    });
    assert.equal(tooMany.status, 400);
  });

  it('returns 413 when the request body is too large', async () => {
    const { status, json } = await postJson({
      messages: [{ role: 'user', content: 'a'.repeat(70 * 1024) }],
    });

    assert.equal(status, 413);
    assert.equal(json.success, false);
  });

  it('maps rate limits to 429 without leaking upstream details', async () => {
    assistantImpl = async () => {
      throw new RateLimitError(429, undefined, 'secret upstream detail', new Headers());
    };

    const { status, json } = await postJson({
      messages: [{ role: 'user', content: 'Hi' }],
    });

    assert.equal(status, 429);
    assert.equal(json.success, false);
    assert.doesNotMatch(json.error ?? '', /secret upstream detail/i);
    assert.match(json.error ?? '', /too many requests/i);
  });

  it('maps credential failures to 503', async () => {
    assistantImpl = async () => {
      throw new AuthenticationError(401, undefined, 'invalid key', new Headers());
    };

    const { status, json } = await postJson({
      messages: [{ role: 'user', content: 'Hi' }],
    });

    assert.equal(status, 503);
    assert.match(json.error ?? '', /not configured correctly/i);
  });

  it('maps an unfinished agent run to 502', async () => {
    assistantImpl = async () => {
      throw new AgentRunError('step_limit', 'Agent hit the step limit');
    };

    const { status, json } = await postJson({
      messages: [{ role: 'user', content: 'Hi' }],
    });

    assert.equal(status, 502);
    assert.match(json.error ?? '', /did not finish/i);
  });

  it('returns 503 with provider setup guidance when the AI provider is not configured', async () => {
    const previousProvider = process.env.AI_PROVIDER;
    const previousDeepSeekKey = process.env.DEEPSEEK_API_KEY;
    delete process.env.AI_PROVIDER;
    delete process.env.DEEPSEEK_API_KEY;

    const started = await listen(createApp());
    try {
      const { status, json } = await postJson(
        { messages: [{ role: 'user', content: 'Hi' }] },
        started.url
      );

      assert.equal(status, 503);
      assert.match(json.error ?? '', /DEEPSEEK_API_KEY/);
      assert.match(json.error ?? '', /AI_PROVIDER=anthropic/);
    } finally {
      await new Promise<void>(resolve => started.server.close(() => resolve()));
      if (previousProvider === undefined) delete process.env.AI_PROVIDER;
      else process.env.AI_PROVIDER = previousProvider;
      if (previousDeepSeekKey === undefined) delete process.env.DEEPSEEK_API_KEY;
      else process.env.DEEPSEEK_API_KEY = previousDeepSeekKey;
    }
  });

  it('does not invoke the assistant for invalid input', async () => {
    let called = false;
    assistantImpl = async () => {
      called = true;
      return makeReply();
    };

    const { status } = await postJson({ messages: [] });
    assert.equal(status, 400);
    assert.equal(called, false);
  });
});
