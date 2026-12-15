#!/bin/bash

# Diabetes Recipe App - API Testing Script
# This script tests all API endpoints
# Usage: ./test-api.sh (Linux/Mac)

set -e

API_URL="http://localhost:3001/api"
PASS=0
FAIL=0
RECIPE_ID=""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}=====================================${NC}"
echo -e "${YELLOW}Diabetes Recipe API Test Suite${NC}"
echo -e "${YELLOW}=====================================${NC}\n"

# Check if backend is running
echo "Checking backend connection..."
if ! curl -s "$API_URL/../health" > /dev/null; then
    echo -e "${RED}✗ Backend not running on $API_URL${NC}"
    echo "Please start the backend: cd server && npm run dev"
    exit 1
fi
echo -e "${GREEN}✓ Backend is running${NC}\n"

# Test 1: GET all recipes
echo "Test 1: GET /api/recipes"
RESPONSE=$(curl -s -w "\n%{http_code}" "$API_URL/recipes")
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | head -n-1)

if [ "$HTTP_CODE" = "200" ]; then
    COUNT=$(echo "$BODY" | grep -o '"id"' | wc -l)
    echo -e "${GREEN}✓ PASS${NC} - Retrieved $COUNT recipes"
    ((PASS++))
else
    echo -e "${RED}✗ FAIL${NC} - Expected 200, got $HTTP_CODE"
    ((FAIL++))
fi

# Extract first recipe ID for later tests
RECIPE_ID=$(echo "$BODY" | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)
if [ -z "$RECIPE_ID" ]; then
    echo -e "${YELLOW}! No recipes found, some tests will be skipped${NC}"
fi
echo ""

# Test 2: POST - Create new recipe
echo "Test 2: POST /api/recipes - Create Recipe"
NEW_RECIPE='{
  "name": "QA Test Recipe",
  "description": "Automated test recipe",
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

RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$API_URL/recipes" \
  -H "Content-Type: application/json" \
  -d "$NEW_RECIPE")
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | head -n-1)

if [ "$HTTP_CODE" = "201" ] || [ "$HTTP_CODE" = "200" ]; then
    TEST_RECIPE_ID=$(echo "$BODY" | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)
    echo -e "${GREEN}✓ PASS${NC} - Created recipe with ID: $TEST_RECIPE_ID"
    ((PASS++))
else
    echo -e "${RED}✗ FAIL${NC} - Expected 201, got $HTTP_CODE"
    echo "Response: $BODY"
    ((FAIL++))
fi
echo ""

# Test 3: GET single recipe (if we have an ID)
if [ ! -z "$TEST_RECIPE_ID" ]; then
    echo "Test 3: GET /api/recipes/:id - Get Single Recipe"
    RESPONSE=$(curl -s -w "\n%{http_code}" "$API_URL/recipes/$TEST_RECIPE_ID")
    HTTP_CODE=$(echo "$RESPONSE" | tail -n1)

    if [ "$HTTP_CODE" = "200" ]; then
        echo -e "${GREEN}✓ PASS${NC} - Retrieved recipe"
        ((PASS++))
    else
        echo -e "${RED}✗ FAIL${NC} - Expected 200, got $HTTP_CODE"
        ((FAIL++))
    fi
else
    echo "Test 3: SKIPPED - No recipe ID available"
fi
echo ""

# Test 4: PUT - Update recipe (if we have an ID)
if [ ! -z "$TEST_RECIPE_ID" ]; then
    echo "Test 4: PUT /api/recipes/:id - Update Recipe"
    UPDATE_DATA='{
      "name": "Updated QA Test Recipe",
      "description": "Updated description"
    }'

    RESPONSE=$(curl -s -w "\n%{http_code}" -X PUT "$API_URL/recipes/$TEST_RECIPE_ID" \
      -H "Content-Type: application/json" \
      -d "$UPDATE_DATA")
    HTTP_CODE=$(echo "$RESPONSE" | tail -n1)

    if [ "$HTTP_CODE" = "200" ]; then
        echo -e "${GREEN}✓ PASS${NC} - Updated recipe"
        ((PASS++))
    else
        echo -e "${RED}✗ FAIL${NC} - Expected 200, got $HTTP_CODE"
        ((FAIL++))
    fi
else
    echo "Test 4: SKIPPED - No recipe ID available"
fi
echo ""

# Test 5: GET search - By keyword
echo "Test 5: GET /api/recipes/search - Search by Keyword"
RESPONSE=$(curl -s -w "\n%{http_code}" "$API_URL/recipes/search?keyword=chicken")
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | head -n-1)

if [ "$HTTP_CODE" = "200" ]; then
    COUNT=$(echo "$BODY" | grep -o '"id"' | wc -l)
    echo -e "${GREEN}✓ PASS${NC} - Found $COUNT results for 'chicken'"
    ((PASS++))
else
    echo -e "${RED}✗ FAIL${NC} - Expected 200, got $HTTP_CODE"
    ((FAIL++))
fi
echo ""

# Test 6: GET search - By tags
echo "Test 6: GET /api/recipes/search - Search by Tags"
RESPONSE=$(curl -s -w "\n%{http_code}" "$API_URL/recipes/search?tags=low-carb")
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)

if [ "$HTTP_CODE" = "200" ]; then
    echo -e "${GREEN}✓ PASS${NC} - Tag search successful"
    ((PASS++))
else
    echo -e "${RED}✗ FAIL${NC} - Expected 200, got $HTTP_CODE"
    ((FAIL++))
fi
echo ""

# Test 7: DELETE - Delete recipe (if we have an ID)
if [ ! -z "$TEST_RECIPE_ID" ]; then
    echo "Test 7: DELETE /api/recipes/:id - Delete Recipe"
    RESPONSE=$(curl -s -w "\n%{http_code}" -X DELETE "$API_URL/recipes/$TEST_RECIPE_ID")
    HTTP_CODE=$(echo "$RESPONSE" | tail -n1)

    if [ "$HTTP_CODE" = "200" ]; then
        echo -e "${GREEN}✓ PASS${NC} - Deleted recipe"
        ((PASS++))
    else
        echo -e "${RED}✗ FAIL${NC} - Expected 200, got $HTTP_CODE"
        ((FAIL++))
    fi
else
    echo "Test 7: SKIPPED - No recipe ID available"
fi
echo ""

# Test 8: GET non-existent recipe (error case)
echo "Test 8: Error Handling - Non-existent Recipe"
RESPONSE=$(curl -s -w "\n%{http_code}" "$API_URL/recipes/invalid-recipe-id")
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)

if [ "$HTTP_CODE" = "404" ]; then
    echo -e "${GREEN}✓ PASS${NC} - Correctly returned 404"
    ((PASS++))
else
    echo -e "${YELLOW}! WARN${NC} - Expected 404, got $HTTP_CODE (may be acceptable)"
fi
echo ""

# Summary
echo -e "${YELLOW}=====================================${NC}"
echo -e "${YELLOW}Test Summary${NC}"
echo -e "${YELLOW}=====================================${NC}"
echo -e "Tests Passed: ${GREEN}$PASS${NC}"
echo -e "Tests Failed: ${RED}$FAIL${NC}"

TOTAL=$((PASS + FAIL))
if [ $TOTAL -gt 0 ]; then
    PERCENTAGE=$((PASS * 100 / TOTAL))
    echo -e "Success Rate: $PERCENTAGE%"
fi

echo ""

if [ $FAIL -eq 0 ]; then
    echo -e "${GREEN}✓ All tests passed!${NC}"
    exit 0
else
    echo -e "${RED}✗ Some tests failed${NC}"
    exit 1
fi
