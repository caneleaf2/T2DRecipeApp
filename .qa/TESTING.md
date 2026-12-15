# 🧪 Complete Testing Guide

## Table of Contents
1. [Setup](#setup)
2. [API Testing](#api-testing)
3. [Performance Testing](#performance-testing)
4. [Manual UI Testing](#manual-ui-testing)
5. [Responsive Design Testing](#responsive-design-testing)
6. [Error Handling Testing](#error-handling-testing)
7. [Test Reporting](#test-reporting)

## Setup

### Prerequisites
```bash
# 1. Node.js 16+ installed
node --version

# 2. Backend running
cd server
npm run build
npm run dev

# 3. Frontend running (in another terminal)
cd client
npm install
npm run dev

# 4. For API tests, curl must be available
# Windows: Use Git Bash or PowerShell
# Mac/Linux: Usually pre-installed
curl --version
```

### Verify Setup
```bash
# Test backend connection
curl http://localhost:3001/health
# Expected: {"success":true,"message":"Server is running"}

# Test frontend
# Open http://localhost:3000 in browser
# Should see recipe list
```

---

## API Testing

### What to Test
✓ All CRUD operations
✓ Search functionality
✓ Error responses
✓ Data validation
✓ Response formats

### How to Run

#### Automated Tests
```bash
cd .qa
./test-api.sh      # Linux/Mac
test-api.bat       # Windows
```

#### Manual API Testing

**Test 1: Get All Recipes**
```bash
curl -X GET http://localhost:3001/api/recipes

# Expected:
# - Status: 200
# - Response: Array of recipes
# - Count should be 10 (or more if added)
```

**Test 2: Get Single Recipe**
```bash
# First, get a recipe ID from the GET all recipes response
# Replace {id} with actual recipe ID

curl -X GET http://localhost:3001/api/recipes/{id}

# Expected:
# - Status: 200
# - Response: Single recipe object
# - Has all required fields
```

**Test 3: Create Recipe**
```bash
curl -X POST http://localhost:3001/api/recipes \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Recipe",
    "description": "A test recipe",
    "ingredients": ["ingredient1", "ingredient2"],
    "instructions": ["step1", "step2"],
    "servings": 2,
    "prepTime": 10,
    "cookTime": 20,
    "difficulty": "easy",
    "tags": ["test"],
    "nutritionInfo": {
      "calories": 200,
      "carbs": 20,
      "protein": 20,
      "fat": 5,
      "fiber": 2,
      "sugar": 1
    },
    "diabetesFriendly": true
  }'

# Expected:
# - Status: 201
# - Response: Created recipe with ID
# - Has timestamps (createdAt, updatedAt)
```

**Test 4: Update Recipe**
```bash
# Replace {id} with actual recipe ID

curl -X PUT http://localhost:3001/api/recipes/{id} \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Updated Test Recipe",
    "description": "Updated description"
  }'

# Expected:
# - Status: 200
# - Response: Updated recipe
# - updatedAt timestamp changed
```

**Test 5: Search Recipes**
```bash
# Search by keyword
curl "http://localhost:3001/api/recipes/search?keyword=chicken"

# Search by tags
curl "http://localhost:3001/api/recipes/search?tags=low-carb,protein"

# Search by both
curl "http://localhost:3001/api/recipes/search?keyword=chicken&tags=low-carb"

# Expected:
# - Status: 200
# - Response: Filtered recipes matching criteria
```

**Test 6: Delete Recipe**
```bash
# Replace {id} with actual recipe ID

curl -X DELETE http://localhost:3001/api/recipes/{id}

# Expected:
# - Status: 200
# - Response: Success message
# - Recipe no longer exists (verify with GET)
```

**Test 7: Error Cases**
```bash
# Try to get non-existent recipe
curl -X GET http://localhost:3001/api/recipes/invalid-id
# Expected: Status 404

# Try invalid request
curl -X POST http://localhost:3001/api/recipes
# Expected: Status 500 or 400 (bad request)

# Try malformed JSON
curl -X POST http://localhost:3001/api/recipes \
  -H "Content-Type: application/json" \
  -d '{invalid json}'
# Expected: Status 400 or 500
```

---

## Performance Testing

### What to Test
✓ Response times
✓ Throughput
✓ Memory usage
✓ Request/response sizes
✓ Concurrent request handling

### How to Run

```bash
cd .qa
node performance-test.js
```

### Metrics to Check

**Expected Results:**
- GET /api/recipes: < 100ms
- POST /api/recipes: < 500ms
- GET /api/recipes/:id: < 100ms
- PUT /api/recipes/:id: < 500ms
- DELETE /api/recipes/:id: < 500ms
- Average throughput: > 100 requests/second

### Manual Performance Test

```bash
# Time a single request
time curl http://localhost:3001/api/recipes

# Should complete in < 1 second

# Load test (Linux/Mac)
for i in {1..100}; do
  curl http://localhost:3001/api/recipes > /dev/null &
done
wait

# Monitor memory usage
# macOS: Activity Monitor
# Windows: Task Manager
# Linux: top or htop

# Check for memory leaks
# Should return to baseline after tests complete
```

---

## Manual UI Testing

### Test Checklist

#### 1. Recipe List Page
- [ ] Recipes load on page open
- [ ] Recipe count displays correctly
- [ ] All recipes show in grid layout
- [ ] Recipe cards show correct information
- [ ] Difficulty badges have correct colors
- [ ] Hover effects work on cards
- [ ] View Recipe button is clickable

#### 2. Recipe Detail Page
- [ ] Can click "View Recipe" to see details
- [ ] All recipe information displays
- [ ] Nutrition facts show correctly
- [ ] Ingredients list is formatted properly
- [ ] Instructions display numbered correctly
- [ ] Edit button works
- [ ] Delete button works with confirmation
- [ ] Back button returns to list

#### 3. Add Recipe Form
- [ ] Can click "+ Add Recipe" button
- [ ] Form displays all required fields
- [ ] Can enter recipe information
- [ ] Can add/remove ingredients
- [ ] Can add/remove instructions
- [ ] Can add/remove tags
- [ ] Can select difficulty level
- [ ] Can set servings and times
- [ ] Can enter nutrition information
- [ ] Can check "Diabetes Friendly"
- [ ] Submit button creates recipe
- [ ] New recipe appears in list
- [ ] Can cancel without saving

#### 4. Edit Recipe Form
- [ ] Can click Edit on recipe detail
- [ ] Form pre-populates with recipe data
- [ ] Can modify all fields
- [ ] Submit button updates recipe
- [ ] Updated recipe shows new info
- [ ] Can cancel without saving

#### 5. Search Functionality
- [ ] Search input field works
- [ ] Can type recipe names
- [ ] Results filter in real-time
- [ ] Shows recipe count
- [ ] Can clear search
- [ ] Empty search shows all recipes

#### 6. Filter by Tags
- [ ] Filter button opens tag list
- [ ] Can select multiple tags
- [ ] Recipes filter by selected tags
- [ ] Multiple selections work together
- [ ] Can clear all filters
- [ ] "Clear All Filters" button works

#### 7. Responsive Design
- [ ] Mobile layout (see next section)
- [ ] Tablet layout (see next section)
- [ ] Desktop layout works
- [ ] No horizontal scrolling
- [ ] All buttons clickable on all sizes

#### 8. Error Handling
- [ ] Error messages display clearly
- [ ] Can dismiss error messages
- [ ] Can retry after error
- [ ] Validation messages show for forms
- [ ] No crashes on bad data

#### 9. Performance
- [ ] Page loads quickly
- [ ] Scrolling is smooth
- [ ] Buttons respond immediately
- [ ] Search is responsive
- [ ] No freezing or lag

#### 10. Accessibility
- [ ] Can navigate with keyboard
- [ ] Tab order makes sense
- [ ] Buttons have clear labels
- [ ] Colors provide sufficient contrast
- [ ] Text is readable

---

## Responsive Design Testing

### Browser DevTools Method

1. **Open DevTools**
   - Windows/Linux: F12
   - Mac: Cmd + Option + I

2. **Enable Device Toolbar**
   - Click device icon (top-left of DevTools)
   - Or press Ctrl+Shift+M

3. **Test Devices**

#### Mobile (375x667)
- [ ] Text is readable
- [ ] Buttons are touchable (> 44px)
- [ ] No horizontal scroll
- [ ] Form is usable
- [ ] Search works
- [ ] Navigation works
- [ ] Single column layout

#### Tablet (768x1024)
- [ ] Two-column layout (if applicable)
- [ ] Form fields properly sized
- [ ] Touch targets adequate
- [ ] Grid adjusts
- [ ] All content visible

#### Desktop (1920x1080)
- [ ] Multi-column grid
- [ ] Sidebar if applicable
- [ ] Full width utilized
- [ ] No excessive whitespace
- [ ] Professional appearance

### Physical Device Testing

Test on actual devices:
- [ ] iPhone (iOS)
- [ ] Android phone
- [ ] iPad/Tablet
- [ ] Laptop (Windows/Mac)

### Viewport Testing

```javascript
// In browser console
console.log('Viewport:', window.innerWidth, 'x', window.innerHeight)

// Resize and repeat for different sizes
// 320x568 (Mobile XS)
// 375x667 (Mobile S)
// 768x1024 (Tablet)
// 1920x1080 (Desktop)
```

---

## Error Handling Testing

### Backend Errors

**Test Invalid Requests**
```bash
# Missing required fields
curl -X POST http://localhost:3001/api/recipes \
  -H "Content-Type: application/json" \
  -d '{"name": "Test"}'

# Invalid JSON
curl -X POST http://localhost:3001/api/recipes \
  -H "Content-Type: application/json" \
  -d '{invalid}'

# Non-existent resource
curl http://localhost:3001/api/recipes/invalid-id

# Invalid method
curl -X PATCH http://localhost:3001/api/recipes
```

### Frontend Errors

**UI Error Handling Tests**
1. Close backend while using app
   - [ ] Error message displays
   - [ ] Can refresh or retry
   - [ ] No complete crashes

2. Network interruption
   - [ ] Error banner appears
   - [ ] Can dismiss error
   - [ ] Can retry operation

3. Invalid form submission
   - [ ] Validation messages show
   - [ ] Can fix and resubmit
   - [ ] Form retains data

4. Insufficient permissions (simulated)
   - [ ] Appropriate error message
   - [ ] User can take action
   - [ ] Graceful failure

---

## Test Reporting

### Create Test Report

**File: test-report-YYYY-MM-DD.md**

```markdown
# Test Report - [Date]

## Summary
- Tests Run: X
- Tests Passed: X
- Tests Failed: X
- Success Rate: X%

## API Tests
- [✓/✗] GET /api/recipes
- [✓/✗] POST /api/recipes
- [✓/✗] GET /api/recipes/:id
- [✓/✗] PUT /api/recipes/:id
- [✓/✗] DELETE /api/recipes/:id
- [✓/✗] Search functionality

## Performance Tests
- Average Response Time: X ms
- Throughput: X req/s
- Memory Usage: X MB
- Status: [PASS/FAIL]

## UI Tests
- Recipe List: [PASS/FAIL]
- Recipe Detail: [PASS/FAIL]
- Add/Edit Form: [PASS/FAIL]
- Search/Filter: [PASS/FAIL]

## Responsive Design
- Mobile: [PASS/FAIL]
- Tablet: [PASS/FAIL]
- Desktop: [PASS/FAIL]

## Issues Found
1. Issue: [Description]
   Severity: [Critical/High/Medium/Low]
   Status: [Open/Fixed]

## Sign-off
- Tested by: [Name]
- Date: [Date]
- Approved: [Yes/No]
```

### Issue Template

```
## Issue: [Brief Title]

**Description:** [Detailed description]

**Steps to Reproduce:**
1. Step 1
2. Step 2
3. Step 3

**Expected Behavior:** [What should happen]

**Actual Behavior:** [What actually happens]

**Severity:** Critical / High / Medium / Low

**Browser/Device:** [System info]

**Screenshots:** [If applicable]

**Status:** Open / In Progress / Fixed / Closed
```

---

## Quick Test Checklist

### Before Release
- [ ] All API tests pass
- [ ] Performance tests acceptable
- [ ] Manual UI tests complete
- [ ] Responsive design verified
- [ ] Error handling tested
- [ ] No critical issues
- [ ] Browser compatibility checked
- [ ] Mobile tested
- [ ] Documentation updated

### Time Estimates
- API Tests: 2 minutes
- Performance Tests: 1 minute
- Manual UI Tests: 15 minutes
- Responsive Tests: 10 minutes
- Error Testing: 5 minutes
- **Total: ~35 minutes**

---

## Resources

- Test files in `.qa/` folder
- API documentation in main README.md
- Component documentation in source code
- Browser DevTools for debugging

---

**Testing is complete when all tests pass and issues are resolved!** ✅

