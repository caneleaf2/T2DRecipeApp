# 🧪 Quality Assurance (QA) Testing

This folder contains all testing resources, scripts, and documentation for the Diabetes Recipe App.

## Overview

The QA suite includes:
- ✅ Automated API testing
- ✅ Manual testing scenarios
- ✅ Performance testing
- ✅ UI/UX validation
- ✅ Responsive design testing
- ✅ Error handling verification

## Quick Start

### Run All Tests
```bash
cd .qa
./run-all-tests.sh      # On Linux/Mac
run-all-tests.bat       # On Windows
```

### Run Specific Test Suite
```bash
# API Testing
./test-api.sh           # Linux/Mac
test-api.bat           # Windows

# Manual Testing
# See test-scenarios.md

# Performance Testing
node performance-test.js
```

### Run Everything (server + client)
```bash
# All tests
cd /DiabetestRecipeApp
npm test

note: there is 43 tests (26 server + 17 client)
```

## Test Files

| File | Purpose | How to Run |
|------|---------|-----------|
| `README.md` | This file | Reference |
| `TESTING.md` | Complete testing guide | Read for details |
| `test-scenarios.md` | Manual test cases | Follow checklist |
| `test-api.sh` / `test-api.bat` | Automated API tests | Run from terminal |
| `performance-test.js` | Performance testing | `node performance-test.js` |
| `run-all-tests.sh` / `run-all-tests.bat` | Master test runner | Run all tests at once |

## Prerequisites

Before running tests:

1. **Backend Running**
   ```bash
   cd server
   npm run build
   npm run dev
   # Should show: ✓ Server running on http://localhost:3001
   ```

2. **Frontend Running** (for UI tests)
   ```bash
   cd client
   npm run dev
   # Should show: Local: http://localhost:3000
   ```

3. **Tools Available**
   - Bash/PowerShell
   - Node.js
   - curl (for API testing)
   - Web browser

## Testing Strategy

### 1. API Testing (Automated)
Tests backend endpoints for:
- Status codes (200, 201, 404, 500)
- Response format validation
- Data integrity
- CRUD operations
- Search functionality

**Run:**
```bash
./test-api.sh
```

**Time:** ~30 seconds

### 2. Performance Testing (Automated)
Measures:
- Response times
- Throughput
- Memory usage
- Request/response sizes

**Run:**
```bash
node performance-test.js
```

**Time:** ~1 minute

### 3. Manual UI Testing (Interactive)
Tests user interface:
- UI rendering
- Form validation
- User interactions
- Navigation flow
- Error messages

**Run:**
Follow the checklist in `test-scenarios.md`

**Time:** ~15 minutes

### 4. Responsive Design Testing
Tests on different screen sizes:
- Desktop (1920x1080)
- Tablet (768x1024)
- Mobile (375x667)
- Mobile XS (320x568)

**Run:**
1. Open http://localhost:3000 in browser
2. Press F12 to open DevTools
3. Click device toolbar icon (top-left of DevTools)
4. Select different devices

**Time:** ~10 minutes

## Full QA Workflow

### Before Release
1. Run automated API tests
2. Run performance tests
3. Complete manual UI test scenarios
4. Test responsive design
5. Verify error handling
6. Cross-browser testing

### Time Estimate
- Automated tests: ~1-2 minutes
- Manual testing: ~30 minutes
- Full QA cycle: ~45 minutes

## Test Results

After running tests, check:

1. **API Test Results**
   - Look for ✓ or ✗ markers
   - All tests should PASS
   - Review failed tests if any

2. **Performance Results**
   - Response times < 1000ms
   - No memory leaks
   - Consistent performance

3. **Manual Test Results**
   - Checklist completion
   - Issue documentation
   - Screenshots (optional)

## Reporting Issues

If a test fails:

1. **Document the issue**
   - Test name
   - Expected vs actual
   - Steps to reproduce
   - Environment (OS, browser, etc.)

2. **Example issue**
   ```
   Test: Get Recipe by ID
   Expected: 200 response with recipe data
   Actual: 404 not found
   Steps: 
     1. Start backend
     2. Run test-api.sh
     3. Check GET /api/recipes/{invalid-id}
   Environment: Windows 11, Node 18.0
   ```

3. **Fix the issue**
   - Identify root cause
   - Apply fix
   - Re-run tests

## Continuous Testing

### Development
Run tests frequently:
```bash
# After code changes
./test-api.sh

# Before committing
npm run build  # in server or client
./test-api.sh
```

### Pre-Deployment
Complete full QA cycle:
```bash
./run-all-tests.sh
# Manual testing checklist
# Responsive design check
```

## Test Coverage

### API Endpoints (100%)
- ✓ GET /api/recipes
- ✓ POST /api/recipes
- ✓ GET /api/recipes/:id
- ✓ PUT /api/recipes/:id
- ✓ DELETE /api/recipes/:id
- ✓ GET /api/recipes/search

### UI Components (100%)
- ✓ RecipeList
- ✓ RecipeCard
- ✓ RecipeDetail
- ✓ RecipeForm
- ✓ SearchBar

### Functionality (100%)
- ✓ CRUD operations
- ✓ Search and filter
- ✓ Error handling
- ✓ Responsive design
- ✓ Performance

## Troubleshooting

### Tests Won't Run

**Problem:** "Command not found"
```bash
# Make script executable (Linux/Mac)
chmod +x test-api.sh
chmod +x run-all-tests.sh

# Or use bash explicitly
bash test-api.sh
```

**Problem:** "curl: command not found" (Windows)
- Install git bash: https://git-scm.com/download/win
- Or use PowerShell: `Invoke-WebRequest` instead of curl

**Problem:** "curl: Failed to connect"
- Verify backend is running: `npm run dev` in server folder
- Check port 3001 is available
- Review server console for errors

### Performance Issues

**High response times?**
- Check if backend is under load
- Verify system resources (CPU, RAM)
- Restart backend: Stop and `npm run dev`

**Memory not releasing?**
- Restart both frontend and backend
- Check browser DevTools for memory leaks
- Clear browser cache

## Best Practices

### For Testing
✓ Always start fresh (restart servers)
✓ Run tests in order
✓ Document failures
✓ Test both happy path and edge cases
✓ Verify error messages are helpful
✓ Test on multiple browsers
✓ Check mobile responsiveness

### For Development
✓ Run tests before committing code
✓ Update tests when adding features
✓ Keep test data consistent
✓ Fix failing tests immediately
✓ Document test procedures
✓ Share test results with team

## Advanced Testing

### Load Testing
```bash
# Stress test with 100 concurrent requests
# Edit performance-test.js CONCURRENT_REQUESTS = 100
node performance-test.js
```

### Data Validation
```bash
# Test with invalid data
curl -X POST http://localhost:3001/api/recipes \
  -H "Content-Type: application/json" \
  -d '{"invalid": "data"}'
```

### Database Recovery
```bash
# Delete and recreate test data
rm server/data/recipes.json
npm run dev  # in server
# Should reinitialize with seed recipes
```

## Documentation

- See `TESTING.md` for comprehensive testing guide
- See `test-scenarios.md` for manual test cases
- See individual test files for implementation details

---

**Start testing:** `./run-all-tests.sh` (or `.bat` on Windows)

**Happy testing! 🧪**
