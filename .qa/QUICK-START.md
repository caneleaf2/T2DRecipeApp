# ⚡ QA Quick Start Guide

## 🎯 Run Tests in 3 Steps

### Step 1: Start Backend
```bash
cd server
npm run build
npm run dev
```
Expected: `✓ Diabetes Recipe Server running on http://localhost:3001`

### Step 2: Navigate to QA Folder
```bash
cd .qa
```

### Step 3: Run All Tests

**On Windows:**
```bash
run-all-tests.bat
```

**On Linux/Mac:**
```bash
chmod +x *.sh      # Make scripts executable (first time only)
./run-all-tests.sh
```

## ⏱️ Time Required
- Automated tests: **~2-3 minutes**
- Manual UI testing: **~15 minutes** (optional)
- Full QA cycle: **~45 minutes** (complete)

## 📊 Test Results

You'll see:
- ✓ Green checkmarks for PASS
- ✗ Red X for FAIL
- Summary with success rate

**Expected Result:** All tests should PASS ✓

## 🔧 Individual Test Commands

### API Testing Only
```bash
# Linux/Mac
./test-api.sh

# Windows
test-api.bat
```
Time: ~30 seconds

### Performance Testing Only
```bash
node performance-test.js
```
Time: ~1 minute

## 🧪 Manual UI Testing

For comprehensive testing beyond automation:

```bash
1. Open .qa/test-scenarios.md
2. Follow each scenario step-by-step
3. Mark ✓ PASS or ✗ FAIL for each test
4. Document any issues
5. Total time: ~30 minutes
```

## 📁 QA Files Overview

| File | Purpose | Run Command |
|------|---------|-------------|
| `README.md` | Complete QA overview | Reference |
| `QUICK-START.md` | This file | Quick reference |
| `TESTING.md` | Full testing guide | Reference for details |
| `test-api.sh/.bat` | API endpoint tests | Auto-run, also manual |
| `performance-test.js` | Performance metrics | `node performance-test.js` |
| `test-scenarios.md` | Manual test cases | Follow checklist |
| `run-all-tests.sh/.bat` | Master test runner | Main command |

## ✅ What Gets Tested

### Automated Tests
- ✓ All API endpoints (CRUD)
- ✓ Response times
- ✓ Error handling
- ✓ Search functionality
- ✓ Throughput & performance

### Manual Tests (Optional)
- ✓ UI rendering
- ✓ User interactions
- ✓ Form validation
- ✓ Responsive design
- ✓ Cross-browser compatibility

## 🚨 If Tests Fail

1. **Check Backend Status**
   ```bash
   curl http://localhost:3001/health
   ```
   Should return: `{"success":true,"message":"Server is running"}`

2. **Review Error Messages**
   - Look for specific test failures
   - Check response codes (200, 201, 404, etc.)
   - Review any error details

3. **Common Issues**
   - Backend not running → Start with `npm run dev` in server
   - Port 3001 in use → Change PORT environment variable
   - curl not found → Use PowerShell or install Git Bash on Windows

4. **Debug Steps**
   ```bash
   # Check if backend responds
   curl http://localhost:3001/api/recipes
   
   # Check database file
   cat server/data/recipes.json
   
   # View server logs
   # Look at terminal where backend is running
   ```

## 📈 Performance Benchmarks

Expected results:
- **Response Time**: < 500ms average
- **Throughput**: > 50 requests/second
- **Success Rate**: 100% (0 failures)
- **Page Load**: < 2 seconds

## 🔄 Test Workflow

### Before Each Development Session
```bash
./test-api.sh  # ~30 seconds
```

### Before Committing Code
```bash
./run-all-tests.sh  # ~2-3 minutes
```

### Pre-Release Testing
```bash
./run-all-tests.sh
# Then follow manual test scenarios
# Test on multiple devices/browsers
# Total: ~45 minutes
```

## 💡 Pro Tips

1. **Run from QA folder** - All paths are relative
2. **Keep backend running** - Don't close the terminal
3. **Clear cache if testing** - Browser DevTools → Network → Disable cache
4. **Test on multiple browsers** - Chrome, Firefox, Safari
5. **Check mobile responsiveness** - DevTools device mode

## 🔍 Verification

After running tests:

**✓ Success Indicators:**
- All test script outputs show green ✓
- API tests complete without errors
- Performance test shows acceptable times
- No failed requests

**✗ Failure Indicators:**
- Red ✗ marks in output
- HTTP error codes (404, 500, etc.)
- Performance > 1000ms
- Errors in console

## 📞 Troubleshooting

**Question:** Backend tests fail but server seems running?
**Answer:** 
- Verify port 3001 is available: `netstat -an | grep 3001`
- Check server console for errors
- Restart server: Stop and `npm run dev`

**Question:** Performance test takes too long?
**Answer:**
- Backend might be slow
- Check system resources (CPU, RAM)
- Close other applications
- Restart both backend and frontend

**Question:** How to run tests in Windows without PowerShell?
**Answer:**
- Use Git Bash instead: `bash run-all-tests.sh`
- Or use the .bat version: `run-all-tests.bat`

## 📊 Test Report

After successful tests, you can create a report:

```
Test Report - 2026-12-12
✓ API Tests: 8/8 PASSED
✓ Performance Tests: PASSED
  - Avg Response: 125ms
  - Throughput: 150 req/s
  - Success Rate: 100%
✓ All systems operational
```

## 🎉 Next Steps

1. ✓ Run automated tests
2. ✓ Review results
3. ✓ Run manual UI tests (optional)
4. ✓ Fix any issues
5. ✓ Document and sign off

---

**Everything ready? Run this command:**

```bash
./run-all-tests.sh   # Linux/Mac
run-all-tests.bat    # Windows
```

**Happy testing! 🧪**
