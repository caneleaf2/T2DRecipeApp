import http from 'http';
import { URL } from 'url';
import {
  APIConnectionError,
  APIError,
  AuthenticationError,
  InternalServerError,
  OverloadedError,
  PermissionDeniedError,
  RateLimitError,
} from '@anthropic-ai/sdk';
import { db } from './database.js';
import { ASSISTANT_LIMITS } from './config.js';
import { AgentRunError } from './assistant/agent.js';
import {
  AssistantNotConfiguredError,
  defaultAssistantService,
  type AssistantService,
} from './assistant/service.js';
import { validateChatRequest } from './assistant/validation.js';
import { ApiResponse, Recipe } from './types.js';

const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:3000';

export interface AppOptions {
  assistant?: AssistantService;
}

class RequestTooLargeError extends Error {}

function mapAssistantError(error: unknown): { status: number; message: string } | null {
  if (error instanceof AssistantNotConfiguredError) {
    return {
      status: 503,
      message: error.message,
    };
  }

  if (error instanceof AgentRunError) {
    return {
      status: 502,
      message: 'The AI assistant did not finish the answer. Please try again.',
    };
  }

  if (error instanceof RateLimitError) {
    return {
      status: 429,
      message: 'The AI service is receiving too many requests. Please try again shortly.',
    };
  }

  if (error instanceof AuthenticationError || error instanceof PermissionDeniedError) {
    return {
      status: 503,
      message: 'The AI service is not configured correctly. Check the server credentials.',
    };
  }

  if (
    error instanceof APIConnectionError ||
    error instanceof OverloadedError ||
    error instanceof InternalServerError
  ) {
    return {
      status: 503,
      message: 'The AI service is temporarily unavailable. Please try again shortly.',
    };
  }

  if (error instanceof APIError) {
    return {
      status: 502,
      message: 'The AI request failed. Please try again.',
    };
  }

  return null;
}

// CORS middleware
function setCorsHeaders(res: http.ServerResponse, origin: string): void {
  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

// Parse JSON body
async function parseJson(req: http.IncomingMessage, maxBytes = Infinity): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let bytes = 0;
    let tooLarge = false;

    req.on('data', chunk => {
      if (tooLarge) return;
      const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      bytes += buffer.length;
      if (bytes > maxBytes) {
        tooLarge = true;
        chunks.length = 0;
        return;
      }
      chunks.push(buffer);
    });

    req.on('end', () => {
      if (tooLarge) {
        reject(new RequestTooLargeError('Request body is too large'));
        return;
      }
      const body = Buffer.concat(chunks).toString('utf8');
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (error) {
        reject(error);
      }
    });
    req.on('error', reject);
  });
}

// Send JSON response
function sendJson<T>(res: http.ServerResponse, statusCode: number, data: ApiResponse<T>): void {
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

// Routes
async function handleRequest(
  req: http.IncomingMessage,
  res: http.ServerResponse,
  options: AppOptions
): Promise<void> {
  const origin = req.headers.origin as string || CORS_ORIGIN;
  setCorsHeaders(res, origin);

  // Handle preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = new URL(req.url || '', `http://${req.headers.host}`);
  const pathname = url.pathname;
  const searchParams = url.searchParams;

  try {
    // GET /api/recipes - List all recipes
    if (pathname === '/api/recipes' && req.method === 'GET') {
      const recipes = await db.getAllRecipes();
      sendJson(res, 200, {
        success: true,
        data: recipes,
        message: `Found ${recipes.length} recipes`,
      });
      return;
    }

    // POST /api/recipes - Create recipe
    if (pathname === '/api/recipes' && req.method === 'POST') {
      const body = await parseJson(req);
      const recipe = await db.createRecipe(body as Omit<Recipe, 'id' | 'createdAt' | 'updatedAt'>);
      sendJson(res, 201, {
        success: true,
        data: recipe,
        message: 'Recipe created successfully',
      });
      return;
    }

    // POST /api/assistant/chat - Ask the configured AI about the recipe catalog
    if (pathname === '/api/assistant/chat' && req.method === 'POST') {
      let body: unknown;
      try {
        body = await parseJson(req, ASSISTANT_LIMITS.maxRequestBytes);
      } catch (error) {
        if (error instanceof RequestTooLargeError) {
          sendJson(res, 413, { success: false, error: 'Request body is too large.' });
          return;
        }
        if (error instanceof SyntaxError) {
          sendJson(res, 400, { success: false, error: 'Request body must be valid JSON.' });
          return;
        }
        throw error;
      }

      const validation = validateChatRequest(body);
      if (!validation.ok) {
        sendJson(res, 400, { success: false, error: validation.error });
        return;
      }

      const assistant = options.assistant ?? defaultAssistantService;
      const reply = await assistant.chat(validation.messages);
      sendJson(res, 200, { success: true, data: reply });
      return;
    }

    // GET /api/recipes/search - Search recipes
    if (pathname === '/api/recipes/search' && req.method === 'GET') {
      const keyword = searchParams.get('keyword') || undefined;
      const tagsParam = searchParams.get('tags');
      const tags = tagsParam ? tagsParam.split(',') : undefined;

      const results = await db.searchRecipes(keyword, tags);
      sendJson(res, 200, {
        success: true,
        data: results,
        message: `Found ${results.length} recipes matching criteria`,
      });
      return;
    }

    // Extract recipe ID from path
    const recipeMatch = pathname.match(/^\/api\/recipes\/([^/]+)$/);
    if (recipeMatch) {
      const id = recipeMatch[1];

      // GET /api/recipes/:id - Get single recipe
      if (req.method === 'GET') {
        const recipe = await db.getRecipeById(id);
        if (!recipe) {
          sendJson(res, 404, { success: false, error: 'Recipe not found' });
          return;
        }
        sendJson(res, 200, { success: true, data: recipe });
        return;
      }

      // PUT /api/recipes/:id - Update recipe
      if (req.method === 'PUT') {
        const body = await parseJson(req);
        const updated = await db.updateRecipe(id, body as Partial<Recipe>);
        if (!updated) {
          sendJson(res, 404, { success: false, error: 'Recipe not found' });
          return;
        }
        sendJson(res, 200, {
          success: true,
          data: updated,
          message: 'Recipe updated successfully',
        });
        return;
      }

      // DELETE /api/recipes/:id - Delete recipe
      if (req.method === 'DELETE') {
        const deleted = await db.deleteRecipe(id);
        if (!deleted) {
          sendJson(res, 404, { success: false, error: 'Recipe not found' });
          return;
        }
        sendJson(res, 200, {
          success: true,
          message: 'Recipe deleted successfully',
        });
        return;
      }
    }

    // Health check
    if (pathname === '/health' && req.method === 'GET') {
      sendJson(res, 200, { success: true, message: 'Server is running' });
      return;
    }

    // 404
    sendJson(res, 404, { success: false, error: 'Route not found' });
  } catch (error) {
    const assistantError = mapAssistantError(error);
    if (assistantError) {
      sendJson(res, assistantError.status, {
        success: false,
        error: assistantError.message,
      });
      return;
    }

    console.error('Error handling request:', error);
    sendJson(res, 500, {
      success: false,
      error: error instanceof Error ? error.message : 'Internal server error',
    });
  }
}

/**
 * Create the HTTP server without listening on a port.
 * Exported so tests can boot it on an ephemeral port.
 */
export function createApp(options: AppOptions = {}): http.Server {
  return http.createServer((req, res) => {
    void handleRequest(req, res, options);
  });
}
