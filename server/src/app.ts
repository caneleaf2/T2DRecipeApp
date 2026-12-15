import http from 'http';
import { URL } from 'url';
import { db } from './database.js';
import { ApiResponse, Recipe } from './types.js';

const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:3000';

// CORS middleware
function setCorsHeaders(res: http.ServerResponse, origin: string): void {
  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

// Parse JSON body
async function parseJson(req: http.IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    req.on('end', () => {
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
async function handleRequest(req: http.IncomingMessage, res: http.ServerResponse): Promise<void> {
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
export function createApp(): http.Server {
  return http.createServer(handleRequest);
}
