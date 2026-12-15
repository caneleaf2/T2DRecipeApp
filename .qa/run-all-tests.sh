#!/bin/bash

# Diabetes Recipe App - Master Test Runner
# Runs all automated tests in sequence
# Usage: ./run-all-tests.sh (Linux/Mac)

set -e

SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}╔════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   Diabetes Recipe App - Full Test Suite ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════╝${NC}\n"

# Check prerequisites
echo -e "${YELLOW}[1/4] Checking Prerequisites...${NC}"
echo ""

# Check if backend is running
if ! curl -s http://localhost:3001/health > /dev/null; then
    echo -e "${RED}✗ Backend not running on http://localhost:3001${NC}"
    echo "Please start the backend:"
    echo "  cd server"
    echo "  npm run dev"
    exit 1
fi
echo -e "${GREEN}✓ Backend is running${NC}"

# Check if curl is available
if ! command -v curl &> /dev/null; then
    echo -e "${RED}✗ curl is not installed${NC}"
    echo "Please install curl or use the .bat version on Windows"
    exit 1
fi
echo -e "${GREEN}✓ curl is available${NC}\n"

# Run API Tests
echo -e "${YELLOW}[2/4] Running API Tests...${NC}"
echo ""
cd "$SCRIPT_DIR"

if bash test-api.sh; then
    echo -e "\n${GREEN}✓ API Tests Passed${NC}\n"
else
    echo -e "\n${RED}✗ API Tests Failed${NC}\n"
    exit 1
fi

# Run Performance Tests
echo -e "${YELLOW}[3/4] Running Performance Tests...${NC}"
echo ""

if node performance-test.js; then
    echo -e "\n${GREEN}✓ Performance Tests Passed${NC}\n"
else
    echo -e "\n${RED}✗ Performance Tests Failed${NC}\n"
    exit 1
fi

# Summary
echo -e "${YELLOW}[4/4] Test Summary${NC}"
echo ""
echo -e "${BLUE}╔════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║          All Tests Completed          ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════╝${NC}\n"

echo -e "${GREEN}✓ All automated tests passed!${NC}\n"

echo "Next Steps:"
echo "1. Review the test results above"
echo "2. Run manual UI tests (see test-scenarios.md)"
echo "3. Test responsive design on different devices"
echo "4. Cross-browser testing"
echo ""
echo "Documentation:"
echo "  - README.md: Full testing guide"
echo "  - test-scenarios.md: Manual test cases"
echo "  - TESTING.md: Comprehensive testing procedures"
echo ""

exit 0
