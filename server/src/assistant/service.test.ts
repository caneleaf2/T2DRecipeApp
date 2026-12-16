import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import type { AddressInfo } from 'node:net';

import { defaultAssistantService } from './service.js';

interface CapturedRequest {
  method: string | undefined;
  url: string | undefined;
  headers: http.IncomingHttpHeaders;
  body: Record<string, unknown>;
}

describe('defaultAssistantService provider wiring', () => {
  it('routes DeepSeek configuration through the Anthropic-compatible client endpoint', async () => {
    let captured: CapturedRequest | null = null;

    const mockProvider = http.createServer((req, res) => {
      const chunks: Buffer[] = [];
      req.on('data', chunk => chunks.push(Buffer.from(chunk)));
      req.on('end', () => {
        const body = JSON.parse(Buffer.concat(chunks).toString('utf8')) as Record<string, unknown>;
        captured = {
          method: req.method,
          url: req.url,
          headers: req.headers,
          body,
        };

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            id: 'msg_mock',
            type: 'message',
            role: 'assistant',
            model: 'deepseek-flash',
            content: [{ type: 'text', text: 'Hello from the mock provider.' }],
            stop_reason: 'end_turn',
            stop_sequence: null,
            usage: { input_tokens: 10, output_tokens: 5 },
          })
        );
      });
    });

    await new Promise<void>(resolve => mockProvider.listen(0, '127.0.0.1', resolve));
    const { port } = mockProvider.address() as AddressInfo;

    const envKeys = [
      'AI_PROVIDER',
      'DEEPSEEK_API_KEY',
      'DEEPSEEK_MODEL',
      'DEEPSEEK_BASE_URL',
      'ANTHROPIC_API_KEY',
      'CLAUDE_MODEL',
      'ANTHROPIC_BASE_URL',
    ] as const;
    const previous = new Map<string, string | undefined>(
      envKeys.map(key => [key, process.env[key]])
    );

    process.env.AI_PROVIDER = 'deepseek';
    process.env.DEEPSEEK_API_KEY = 'test-deepseek-key';
    process.env.DEEPSEEK_MODEL = 'deepseek-flash';
    process.env.DEEPSEEK_BASE_URL = `http://127.0.0.1:${port}`;

    try {
      const result = await defaultAssistantService.chat([
        { role: 'user', content: 'Hello' },
      ]);

      assert.equal(result.reply, 'Hello from the mock provider.');
      assert.equal(result.model, 'deepseek-flash');
      assert.deepEqual(result.activity, {
        tools: [],
        inputTokens: 10,
        outputTokens: 5,
      });

      // The assignment happens inside the HTTP callback, which TypeScript's
      // control-flow analysis does not track.
      const request = captured as CapturedRequest | null;
      if (!request) {
        throw new Error('The mock provider did not receive a request');
      }

      assert.equal(request.method, 'POST');
      assert.equal(request.url, '/v1/messages');
      // The SDK sends the configured key as a Bearer token; DeepSeek accepts
      // either Authorization: Bearer or x-api-key.
      assert.equal(request.headers.authorization, 'Bearer test-deepseek-key');
      assert.equal(request.body.model, 'deepseek-flash');
      assert.equal(request.body.max_tokens, 1024);
      assert.deepEqual(request.body.thinking, { type: 'disabled' });
      assert.ok(Array.isArray(request.body.tools));
      assert.equal((request.body.tools as unknown[]).length, 3);
    } finally {
      await new Promise<void>(resolve => mockProvider.close(() => resolve()));
      for (const key of envKeys) {
        const value = previous.get(key);
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
      }
    }
  });
});
