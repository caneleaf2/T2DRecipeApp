@echo off
REM Diabetes Recipe App - Master Test Runner (Windows)
REM Usage: run-all-tests.bat

echo.
echo ==========================================
echo Diabetes Recipe App - Full Test Suite
echo ==========================================
echo.

REM Check if backend is running
echo [1/3] Checking Prerequisites...
echo.

powershell -Command "
try {
    $response = Invoke-WebRequest -Uri 'http://localhost:3001/health' -ErrorAction Stop
    Write-Host '[OK] Backend is running'
} catch {
    Write-Host '[ERROR] Backend not running'
    Write-Host 'Please start the backend: cd server ^&^& npm run dev'
    exit 1
}
" || exit /b 1

echo.

REM Run API Tests
echo [2/3] Running API Tests...
echo.

call test-api.bat
if errorlevel 1 (
    echo.
    echo [ERROR] API Tests Failed
    exit /b 1
)

echo.

REM Run Performance Tests
echo [3/3] Running Performance Tests...
echo.

node performance-test.js
if errorlevel 1 (
    echo.
    echo [ERROR] Performance Tests Failed
    exit /b 1
)

echo.
echo ==========================================
echo All Automated Tests Completed
echo ==========================================
echo.
echo [OK] Tests passed successfully!
echo.
echo Next Steps:
echo - Review the test results above
echo - Run manual UI tests (see test-scenarios.md)
echo - Test on different devices
echo - Cross-browser testing
echo.

exit /b 0
