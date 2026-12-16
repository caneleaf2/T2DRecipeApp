import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type Anthropic from '@anthropic-ai/sdk';

import { AgentRunError, runRecipeAgent, type AssistantModelCaller } from './agent.js';
import { REFUSAL_FALLBACK_REPLY } from './prompt.js';
import { createCatalogTools, type CatalogToolbox } from './tools.js';
import {
  FakeCatalog,
  makeModelMessage,
  makeRecipe,
  textBlock,
  toolUseBlock,
} from './testHelpers.js';

function scriptedModel(responses: Anthropic.Message[]) {
  const calls: Anthropic.MessageCreateParamsNonStreaming[] = [];
  const queue = [...responses];

  const callModel: AssistantModelCaller = async params => {
    calls.push({ ...params, messages: [...params.messages] });
    const next = queue.shift();
    if (!next) throw new Error('No scripted model response remaining');
    return next;
  };

  return { callModel, calls };
}

function lastToolResultBlocks(messages: Anthropic.MessageParam[]): Anthropic.ToolResultBlockParam[] {
  const last = messages[messages.length - 1];
  assert.equal(last.role, 'user');
  assert.ok(Array.isArray(last.content));
  return last.content.filter(
    (block): block is Anthropic.ToolResultBlockParam => block.type === 'tool_result'
  );
}

describe('runRecipeAgent', () => {
  it('returns a direct answer without tools and records usage', async () => {
    const { callModel, calls } = scriptedModel([
      makeModelMessage([textBlock('Hello! I can help with recipes.')], 'end_turn', 12, 4),
    ]);

    const result = await runRecipeAgent(
      [{ role: 'user', content: 'Hi' }],
      {
        callModel,
        model: 'test-model',
        tools: createCatalogTools(new FakeCatalog([])),
      }
    );

    assert.equal(result.reply, 'Hello! I can help with recipes.');
    assert.deepEqual(result.recipes, []);
    assert.deepEqual(result.activity, {
      tools: [],
      inputTokens: 12,
      outputTokens: 4,
    });
    assert.equal(result.model, 'test-model');
    assert.equal(calls.length, 1);
    assert.equal(calls[0].max_tokens, 1024);
    assert.deepEqual(calls[0].thinking, { type: 'disabled' });
    assert.equal(calls[0].tools?.length, 3);
    assert.match(String(calls[0].system), /medical advice/i);
  });

  it('executes search and present tools, returns cards, and aggregates usage', async () => {
    const recipe = makeRecipe({ id: 'chicken-1', name: 'Grilled Chicken' });
    const tools = createCatalogTools(new FakeCatalog([recipe]));
    const { callModel, calls } = scriptedModel([
      makeModelMessage(
        [toolUseBlock('tool-1', 'search_recipes', { keyword: 'chicken' })],
        'tool_use',
        20,
        10
      ),
      makeModelMessage(
        [toolUseBlock('tool-2', 'present_recipes', { recipeIds: ['chicken-1'] })],
        'tool_use',
        30,
        15
      ),
      makeModelMessage([textBlock('Try the Grilled Chicken.')], 'end_turn', 40, 20),
    ]);

    const result = await runRecipeAgent(
      [{ role: 'user', content: 'What can I make with chicken?' }],
      { callModel, model: 'test-model', tools }
    );

    assert.equal(result.reply, 'Try the Grilled Chicken.');
    assert.equal(result.recipes.length, 1);
    assert.equal(result.recipes[0].id, 'chicken-1');
    assert.deepEqual(result.activity.tools, [
      { name: 'search_recipes', calls: 1 },
      { name: 'present_recipes', calls: 1 },
    ]);
    assert.equal(result.activity.inputTokens, 90);
    assert.equal(result.activity.outputTokens, 45);
    assert.equal(calls.length, 3);

    const searchResults = lastToolResultBlocks(calls[1].messages);
    assert.equal(searchResults.length, 1);
    assert.equal(searchResults[0].tool_use_id, 'tool-1');
    assert.match(String(searchResults[0].content), /Grilled Chicken/);

    const presentResults = lastToolResultBlocks(calls[2].messages);
    assert.equal(presentResults[0].tool_use_id, 'tool-2');
    assert.match(String(presentResults[0].content), /Grilled Chicken/);
  });

  it('returns all tool results for multiple tool calls in a single model turn', async () => {
    const recipe = makeRecipe({ id: 'chicken-1', name: 'Grilled Chicken' });
    const tools = createCatalogTools(new FakeCatalog([recipe]));
    const { callModel, calls } = scriptedModel([
      makeModelMessage(
        [
          toolUseBlock('tool-a', 'search_recipes', { keyword: 'chicken' }),
          toolUseBlock('tool-b', 'get_recipe', { id: 'chicken-1' }),
        ],
        'tool_use'
      ),
      makeModelMessage([textBlock('Here are the details.')], 'end_turn'),
    ]);

    const result = await runRecipeAgent(
      [{ role: 'user', content: 'Tell me about chicken' }],
      { callModel, model: 'test-model', tools }
    );

    assert.equal(calls.length, 2);
    const toolResults = lastToolResultBlocks(calls[1].messages);
    assert.equal(toolResults.length, 2);
    assert.deepEqual(
      toolResults.map(block => block.tool_use_id),
      ['tool-a', 'tool-b']
    );
    assert.deepEqual(result.activity.tools, [
      { name: 'search_recipes', calls: 1 },
      { name: 'get_recipe', calls: 1 },
    ]);
  });

  it('returns unknown-tool errors to Claude as tool_result errors', async () => {
    const tools = createCatalogTools(new FakeCatalog([]));
    const { callModel, calls } = scriptedModel([
      makeModelMessage([toolUseBlock('tool-x', 'delete_recipe', { id: 'r1' })], 'tool_use'),
      makeModelMessage([textBlock("I can't delete recipes.")], 'end_turn'),
    ]);

    const result = await runRecipeAgent(
      [{ role: 'user', content: 'Delete a recipe' }],
      { callModel, model: 'test-model', tools }
    );

    const toolResults = lastToolResultBlocks(calls[1].messages);
    assert.equal(toolResults[0].is_error, true);
    assert.match(String(toolResults[0].content), /unknown tool/i);
    assert.equal(result.reply, "I can't delete recipes.");
  });

  it('turns thrown tool failures into tool_result errors', async () => {
    const throwingTools: CatalogToolbox = {
      definitions: [],
      execute: async () => {
        throw new Error('database unavailable');
      },
    };
    const { callModel, calls } = scriptedModel([
      makeModelMessage([toolUseBlock('tool-x', 'search_recipes', {})], 'tool_use'),
      makeModelMessage([textBlock('The catalog is unavailable.')], 'end_turn'),
    ]);

    const result = await runRecipeAgent(
      [{ role: 'user', content: 'Find recipes' }],
      { callModel, model: 'test-model', tools: throwingTools }
    );

    const toolResults = lastToolResultBlocks(calls[1].messages);
    assert.equal(toolResults[0].is_error, true);
    assert.match(String(toolResults[0].content), /could not complete/i);
    assert.equal(result.reply, 'The catalog is unavailable.');
  });

  it('rejects a tool_use stop reason that contains no tool calls', async () => {
    const tools = createCatalogTools(new FakeCatalog([makeRecipe()]));
    const { callModel, calls } = scriptedModel([
      makeModelMessage([textBlock('No tool call here')], 'tool_use'),
    ]);

    await assert.rejects(
      async () =>
        runRecipeAgent([{ role: 'user', content: 'Find recipes' }], {
          callModel,
          model: 'test-model',
          tools,
        }),
      (error: unknown) => {
        assert.ok(error instanceof AgentRunError);
        assert.equal(error.code, 'invalid_response');
        return true;
      }
    );

    assert.equal(calls.length, 1);
  });

  it('stops at the model-call limit with AgentRunError', async () => {
    const tools = createCatalogTools(new FakeCatalog([makeRecipe()]));
    const { callModel, calls } = scriptedModel([
      makeModelMessage([toolUseBlock('tool-1', 'search_recipes', {})], 'tool_use'),
      makeModelMessage([toolUseBlock('tool-2', 'search_recipes', {})], 'tool_use'),
    ]);

    await assert.rejects(
      async () =>
        runRecipeAgent([{ role: 'user', content: 'Keep searching' }], {
          callModel,
          model: 'test-model',
          tools,
          maxModelCalls: 2,
        }),
      (error: unknown) => {
        assert.ok(error instanceof AgentRunError);
        assert.equal(error.code, 'step_limit');
        return true;
      }
    );

    assert.equal(calls.length, 2);
  });

  it('returns a safe fallback when Claude refuses', async () => {
    const { callModel } = scriptedModel([makeModelMessage([], 'refusal')]);

    const result = await runRecipeAgent(
      [{ role: 'user', content: 'Give me insulin dosing advice' }],
      { callModel, model: 'test-model', tools: createCatalogTools(new FakeCatalog([])) }
    );

    assert.equal(result.reply, REFUSAL_FALLBACK_REPLY);
    assert.deepEqual(result.recipes, []);
    assert.deepEqual(result.activity.tools, []);
  });

  it('keeps partial text on max_tokens and does not execute tool calls', async () => {
    const tools = createCatalogTools(new FakeCatalog([makeRecipe()]));
    const { callModel, calls } = scriptedModel([
      makeModelMessage(
        [
          textBlock('A partial answer'),
          toolUseBlock('tool-1', 'search_recipes', { keyword: 'chicken' }),
        ],
        'max_tokens',
        15,
        8
      ),
    ]);

    const result = await runRecipeAgent(
      [{ role: 'user', content: 'Tell me about every recipe' }],
      { callModel, model: 'test-model', tools }
    );

    assert.match(result.reply, /A partial answer/);
    assert.match(result.reply, /cut off/i);
    assert.deepEqual(result.activity.tools, []);
    assert.equal(calls.length, 1);
    assert.equal(result.activity.inputTokens, 15);
    assert.equal(result.activity.outputTokens, 8);
  });
});
