import type Anthropic from '@anthropic-ai/sdk';
import { ASSISTANT_LIMITS } from '../config.js';
import type { AssistantMessage, AssistantReply } from '../types.js';
import {
  EMPTY_REPLY_FALLBACK,
  RECIPE_ASSISTANT_SYSTEM_PROMPT,
  REFUSAL_FALLBACK_REPLY,
} from './prompt.js';
import {
  createPresentedRecipeStore,
  toAssistantRecipeSummary,
  type CatalogToolbox,
} from './tools.js';

export type AssistantModelCaller = (
  params: Anthropic.MessageCreateParamsNonStreaming
) => Promise<Anthropic.Message>;

export interface RunRecipeAgentOptions {
  callModel: AssistantModelCaller;
  model: string;
  tools: CatalogToolbox;
  maxModelCalls?: number;
  maxOutputTokens?: number;
}

export type AgentRunErrorCode = 'step_limit' | 'invalid_response';

export class AgentRunError extends Error {
  readonly code: AgentRunErrorCode;

  constructor(code: AgentRunErrorCode, message: string) {
    super(message);
    this.name = 'AgentRunError';
    this.code = code;
  }
}

function extractText(content: Anthropic.ContentBlock[]): string {
  return content
    .filter((block): block is Anthropic.TextBlock => block.type === 'text')
    .map(block => block.text)
    .join('\n')
    .trim();
}

function isToolUseBlock(block: Anthropic.ContentBlock): block is Anthropic.ToolUseBlock {
  return block.type === 'tool_use';
}

export async function runRecipeAgent(
  inputMessages: AssistantMessage[],
  options: RunRecipeAgentOptions
): Promise<AssistantReply> {
  const maxModelCalls = options.maxModelCalls ?? ASSISTANT_LIMITS.maxModelCalls;
  const maxOutputTokens = options.maxOutputTokens ?? ASSISTANT_LIMITS.maxOutputTokens;

  const conversation: Anthropic.MessageParam[] = inputMessages.map(message => ({
    role: message.role,
    content: message.content,
  }));

  const presented = createPresentedRecipeStore();
  const toolCallCounts = new Map<string, number>();
  let inputTokens = 0;
  let outputTokens = 0;

  const finish = (reply: string): AssistantReply => ({
    reply,
    recipes: presented.recipes.map(toAssistantRecipeSummary),
    activity: {
      tools: Array.from(toolCallCounts, ([name, calls]) => ({ name, calls })),
      inputTokens,
      outputTokens,
    },
    model: options.model,
  });

  for (let step = 0; step < maxModelCalls; step += 1) {
    const response = await options.callModel({
      model: options.model,
      max_tokens: maxOutputTokens,
      // Short grounded answers do not need extended thinking. Disabling it
      // keeps the full output budget for tools/answers and avoids DeepSeek's
      // default high-effort reasoning consuming the token limit.
      thinking: { type: 'disabled' },
      system: RECIPE_ASSISTANT_SYSTEM_PROMPT,
      tools: options.tools.definitions,
      messages: conversation,
    });

    inputTokens += response.usage.input_tokens ?? 0;
    outputTokens += response.usage.output_tokens ?? 0;

    conversation.push({ role: 'assistant', content: response.content });

    const text = extractText(response.content);

    if (response.stop_reason === 'refusal') {
      return finish(text || REFUSAL_FALLBACK_REPLY);
    }

    if (response.stop_reason === 'max_tokens') {
      return finish(
        text
          ? `${text}\n\nThe answer was cut off. Try asking a narrower question.`
          : 'The answer was cut off before it could be completed. Try asking a narrower question.'
      );
    }

    if (response.stop_reason === 'tool_use') {
      const toolUseBlocks = response.content.filter(isToolUseBlock);

      if (toolUseBlocks.length === 0) {
        throw new AgentRunError(
          'invalid_response',
          'The provider reported tool use without any tool calls.'
        );
      }

      if (step === maxModelCalls - 1) {
        throw new AgentRunError(
          'step_limit',
          `The assistant reached the ${maxModelCalls}-call limit before finishing.`
        );
      }

      const toolResults: Anthropic.ToolResultBlockParam[] = [];

      for (const block of toolUseBlocks) {
        toolCallCounts.set(block.name, (toolCallCounts.get(block.name) ?? 0) + 1);

        let outcome;
        try {
          outcome = await options.tools.execute(block.name, block.input, presented);
        } catch (error) {
          console.error('Assistant tool threw unexpectedly:', error);
          outcome = {
            content: JSON.stringify({ error: 'The tool could not complete the request.' }),
            isError: true,
          };
        }

        toolResults.push({
          type: 'tool_result',
          tool_use_id: block.id,
          content: outcome.content,
          ...(outcome.isError ? { is_error: true } : {}),
        });
      }

      conversation.push({ role: 'user', content: toolResults });
      continue;
    }

    return finish(text || EMPTY_REPLY_FALLBACK);
  }

  throw new AgentRunError(
    'step_limit',
    `The assistant reached the ${maxModelCalls}-call limit before finishing.`
  );
}
