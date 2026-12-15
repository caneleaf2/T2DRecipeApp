@echo off
REM Diabetes Recipe App - API Testing Script (Windows)
REM Usage: test-api.bat

setlocal enabledelayedexpansion

set "API_URL=http://localhost:3001/api"
set "PASS=0"
set "FAIL=0"

echo.
echo =====================================
echo Diabetes Recipe API Test Suite
echo =====================================
echo.

echo Checking backend connection...
powershell -Command "try { $response = Invoke-WebRequest -Uri 'http://localhost:3001/health' -ErrorAction Stop; Write-Host 'Backend is running' } catch { exit 1 }" >nul 2>&1

if errorlevel 1 (
    echo [ERROR] Backend not running on %API_URL%
    echo Please start the backend: cd server ^&^& npm run dev
    exit /b 1
)

echo [OK] Backend is running
echo.

REM Test 1: GET all recipes
echo Test 1: GET /api/recipes
powershell -Command "
try {
    $response = Invoke-RestMethod -Uri '%API_URL%/recipes' -Method Get
    $count = $response.Count
    if ($response -is [object]) { $count = 1 }
    Write-Host '[PASS] Retrieved ' $count ' recipes'
} catch {
    Write-Host '[FAIL] Error retrieving recipes'
    Write-Host $_.Exception.Message
}
"
echo.

REM Test 2: POST - Create new recipe
echo Test 2: POST /api/recipes - Create Recipe
powershell -Command "
$body = @{
    name = 'QA Test Recipe'
    description = 'Automated test recipe'
    ingredients = @('ingredient1', 'ingredient2')
    instructions = @('step1', 'step2')
    servings = 2
    prepTime = 10
    cookTime = 20
    difficulty = 'easy'
    tags = @('test')
    nutritionInfo = @{
        calories = 200
        carbs = 20
        protein = 20
        fat = 5
        fiber = 2
        sugar = 1
    }
    diabetesFriendly = $true
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri '%API_URL%/recipes' -Method Post -Body $body -ContentType 'application/json'
    $recipeId = $response.data.id
    Write-Host '[PASS] Created recipe with ID:' $recipeId
    Invoke-RestMethod -Uri ('%API_URL%/recipes/' + $recipeId) -Method Delete | Out-Null
    Write-Host '[CLEANUP] Deleted test recipe'
} catch {
    Write-Host '[FAIL] Error creating recipe'
    Write-Host $_.Exception.Message
}
"
echo.

REM Test 3: GET search - By keyword
echo Test 3: GET /api/recipes/search - Search by Keyword
powershell -Command "
try {
    $response = Invoke-RestMethod -Uri '%API_URL%/recipes/search?keyword=chicken' -Method Get
    $count = $response.Count
    if ($response -is [object]) { $count = 1 }
    Write-Host '[PASS] Found' $count 'results for chicken'
} catch {
    Write-Host '[FAIL] Error searching recipes'
    Write-Host $_.Exception.Message
}
"
echo.

REM Test 4: GET search - By tags
echo Test 4: GET /api/recipes/search - Search by Tags
powershell -Command "
try {
    $response = Invoke-RestMethod -Uri '%API_URL%/recipes/search?tags=low-carb' -Method Get
    Write-Host '[PASS] Tag search successful'
} catch {
    Write-Host '[FAIL] Error searching by tags'
    Write-Host $_.Exception.Message
}
"
echo.

REM Test 5: Error Handling - Non-existent Recipe
echo Test 5: Error Handling - Non-existent Recipe
powershell -Command "
try {
    $response = Invoke-RestMethod -Uri '%API_URL%/recipes/invalid-id' -Method Get
    Write-Host '[FAIL] Should have returned 404'
} catch {
    if ($_.Exception.Response.StatusCode -eq 404) {
        Write-Host '[PASS] Correctly returned 404'
    } else {
        Write-Host '[WARN] Unexpected status code'
    }
}
"
echo.

echo =====================================
echo Test Complete
echo =====================================
echo.
echo Note: Run this in PowerShell for best results
echo Or install curl for Windows and modify this script to use curl commands
echo.
