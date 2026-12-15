# Setup & Development Guide

## 🚀 Quick Start

This guide will help you get the Diabetes Recipe App running locally.

### System Requirements

- Node.js 16 or higher
- npm 7+ or yarn
- 100MB free disk space

### Project Architecture

```
Backend: Node.js HTTP Server (TypeScript) → Port 3001
Frontend: React + Vite (TypeScript) → Port 3000
Storage: JSON file-based (no database setup needed)
```

## Backend Setup

### Step 1: Navigate to server directory
```bash
cd server
```

### Step 2: Install dependencies
Since npm registry access is restricted in some environments, the backend uses only Node.js built-in modules:
```bash
# No npm install needed - server uses only built-in modules
# npm packages would only be for development/build
```

### Step 3: Compile TypeScript
```bash
# You need TypeScript installed globally or use npx
npm install -g typescript
# Or use with npm (if setup later)
```

### Step 4: Build and run
```bash
# Compile TypeScript to JavaScript
tsc

# Run the server
node dist/server.js

# Or if using npm scripts (after npm install):
npm run build
npm run dev
```

**Expected Output:**
```
✓ Diabetes Recipe Server running on http://localhost:3001
✓ CORS enabled for http://localhost:3000
✓ Initialized database with 10 recipes
```

### API Testing
```bash
# Test health check
curl http://localhost:3001/health

# Get all recipes
curl http://localhost:3001/api/recipes

# Search recipes
curl "http://localhost:3001/api/recipes/search?keyword=chicken"
```

## Frontend Setup

### Step 1: Navigate to client directory
```bash
cd client
```

### Step 2: Install dependencies
```bash
npm install
```

**Note:** If npm registry is restricted:
- Use `npm install --registry https://registry.npmjs.org/`
- Or pre-install Node.js with npm in a different environment
- Or use yarn instead: `yarn install`

### Step 3: Run development server
```bash
npm run dev
```

**Expected Output:**
```
  VITE v4.1.0  ready in 500 ms
  ➜  Local:   http://localhost:3000/
```

### Step 4: Access the app
Open your browser and go to: **http://localhost:3000**

## Full Application Startup

### Terminal 1 - Backend
```bash
cd server
npm run build
npm run dev
# Keep this running
```

### Terminal 2 - Frontend
```bash
cd client
npm run dev
# Keep this running
```

The app will be available at `http://localhost:3000`

## Production Build

### Backend Production
```bash
cd server
npm run build
NODE_ENV=production node dist/server.js
```

### Frontend Production
```bash
cd client
npm run build
# Output will be in dist/ folder
# Serve dist/ folder with any static server
```

## Database

### Data Location
- **File**: `server/data/recipes.json`
- **Format**: JSON array of recipe objects
- **Auto-creation**: Automatically created on first run with 10 seed recipes

### Resetting Data
```bash
rm server/data/recipes.json
# Server will re-initialize with seed recipes on next run
```

### Manual Recipe Adding
1. Stop the server
2. Edit `server/data/recipes.json`
3. Add recipe objects following the schema
4. Restart the server

**Recipe Schema:**
```typescript
{
  "id": "UUID",
  "name": "Recipe Name",
  "description": "Description",
  "ingredients": ["ingredient1", "ingredient2"],
  "instructions": ["step1", "step2"],
  "servings": 4,
  "prepTime": 15,
  "cookTime": 30,
  "difficulty": "easy|medium|hard",
  "tags": ["tag1", "tag2"],
  "nutritionInfo": {
    "calories": 300,
    "carbs": 25,
    "protein": 30,
    "fat": 10,
    "fiber": 5,
    "sugar": 2
  },
  "diabetesFriendly": true,
  "createdAt": "ISO-8601-date",
  "updatedAt": "ISO-8601-date"
}
```

## Troubleshooting

### Backend Issues

**Port 3001 already in use**
```bash
# Change port
PORT=3002 npm run dev
```

**TypeScript not found**
```bash
npm install -g typescript
# Or
npx tsc
```

**CORS errors**
Make sure frontend is running on `http://localhost:3000`
Or update `CORS_ORIGIN` environment variable:
```bash
CORS_ORIGIN=http://your-frontend-url npm run dev
```

### Frontend Issues

**Port 3000 already in use**
Vite will automatically try the next available port

**API not responding**
- Check backend is running on port 3001
- Check browser console for errors
- Verify CORS headers in Network tab

**npm install fails**
Try clearing cache:
```bash
npm cache clean --force
npm install
```

**React version conflicts**
```bash
npm install --save-exact react react-dom
```

## Development Workflow

### File Structure During Development
```
server/
├── src/                    # Source files (TypeScript)
├── dist/                   # Compiled files (auto-generated)
├── data/recipes.json       # Database file (auto-generated)
└── node_modules/           # Dependencies

client/
├── src/                    # React components & code
├── dist/                   # Production build (auto-generated)
├── node_modules/           # Dependencies
└── index.html              # Entry HTML
```

### Common Development Tasks

**Add a new recipe:**
1. Use the UI form or API
2. Recipe is auto-saved to `recipes.json`

**Modify database schema:**
1. Edit `server/src/types.ts` (types)
2. Edit `server/src/database.ts` (logic)
3. Rebuild: `npm run build`

**Add a new feature:**
1. Backend: Edit `server/src/server.ts` for new endpoints
2. Frontend: Create new component in `client/src/components/`
3. Update `client/src/api.ts` for new API calls

**Update styling:**
- Edit CSS files in `client/src/styles/`
- Changes reflect immediately in dev mode

## Environment Variables

### Backend
```bash
PORT=3001                              # Server port
CORS_ORIGIN=http://localhost:3000     # Frontend URL
NODE_ENV=development                   # Environment
```

### Frontend
```bash
VITE_API_URL=http://localhost:3001/api # Backend API URL
```

## Performance Tips

### Backend
- Recipes are cached in memory after first load
- JSON file I/O is minimal
- API responses are fast (< 100ms)

### Frontend
- Uses React.lazy for code splitting opportunities
- CSS is scoped to components
- Vite provides fast HMR (Hot Module Replacement)

## Testing

### Manual Testing Checklist
- [ ] Load recipes list
- [ ] Search by keyword
- [ ] Filter by tags
- [ ] View recipe details
- [ ] Add new recipe
- [ ] Edit existing recipe
- [ ] Delete recipe
- [ ] Responsive design (mobile)
- [ ] Error handling (bad data)

### API Testing
```bash
# In bash/PowerShell:

# Get all recipes
curl http://localhost:3001/api/recipes

# Get single recipe
curl http://localhost:3001/api/recipes/{id}

# Create recipe
curl -X POST http://localhost:3001/api/recipes \
  -H "Content-Type: application/json" \
  -d @recipe.json

# Search recipes
curl "http://localhost:3001/api/recipes/search?keyword=chicken&tags=low-carb"
```

## Deployment Checklist

Before deploying to production:
- [ ] Run production build: `npm run build`
- [ ] Test production build locally
- [ ] Update environment variables
- [ ] Configure CORS origins
- [ ] Set up backup for recipes.json
- [ ] Enable HTTPS
- [ ] Add monitoring/logging
- [ ] Test all API endpoints
- [ ] Optimize images (if any)
- [ ] Test on mobile devices

## Support

For issues or questions:
1. Check the README.md for feature documentation
2. Review the error messages in browser console
3. Check server logs in terminal
4. Verify all ports are available
5. Ensure Node.js version compatibility

---

**Happy cooking! 🍳**
