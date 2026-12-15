#!/usr/bin/env node

/**
 * Diabetes Recipe App - Performance Testing Script
 * Tests API performance metrics
 * Usage: node performance-test.js
 */

const http = require('http');

const API_URL = 'http://localhost:3001/api';
const ENDPOINT = '/recipes';
const NUM_REQUESTS = 50;
const CONCURRENT_REQUESTS = 10;

// Colors
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m'
};

console.log('\n' + '='.repeat(50));
console.log(`${colors.cyan}Diabetes Recipe API Performance Test${colors.reset}`);
console.log('='.repeat(50) + '\n');

console.log(`Configuration:`);
console.log(`  API URL: ${API_URL}${ENDPOINT}`);
console.log(`  Total Requests: ${NUM_REQUESTS}`);
console.log(`  Concurrent: ${CONCURRENT_REQUESTS}\n`);

let results = {
  times: [],
  sizes: [],
  errors: 0,
  success: 0,
  startTime: Date.now()
};

function makeRequest(callback) {
  const startTime = Date.now();

  const req = http.get(API_URL + ENDPOINT, (res) => {
    let data = '';
    let size = 0;

    res.on('data', (chunk) => {
      data += chunk;
      size += chunk.length;
    });

    res.on('end', () => {
      const duration = Date.now() - startTime;

      if (res.statusCode === 200) {
        results.times.push(duration);
        results.sizes.push(size);
        results.success++;
      } else {
        results.errors++;
      }

      callback();
    });
  });

  req.on('error', (error) => {
    results.errors++;
    callback();
  });

  req.setTimeout(5000, () => {
    req.destroy();
    results.errors++;
    callback();
  });
}

function runTests() {
  console.log(`${colors.yellow}Running ${NUM_REQUESTS} requests (${CONCURRENT_REQUESTS} concurrent)...${colors.reset}\n`);

  let completed = 0;
  let active = 0;

  function startNextRequest() {
    if (completed >= NUM_REQUESTS) {
      return;
    }

    if (active >= CONCURRENT_REQUESTS) {
      return;
    }

    active++;
    completed++;

    makeRequest(() => {
      active--;

      // Show progress
      if (completed % 10 === 0) {
        process.stdout.write(`  Completed: ${completed}/${NUM_REQUESTS}\r`);
      }

      startNextRequest();
    });

    startNextRequest();
  }

  // Start initial batch
  for (let i = 0; i < CONCURRENT_REQUESTS && i < NUM_REQUESTS; i++) {
    startNextRequest();
  }

  // Check if all requests are done
  const checkCompletion = setInterval(() => {
    if (results.success + results.errors >= NUM_REQUESTS) {
      clearInterval(checkCompletion);
      displayResults();
    }
  }, 100);
}

function displayResults() {
  console.log('\n\n' + '='.repeat(50));
  console.log(`${colors.cyan}Performance Results${colors.reset}`);
  console.log('='.repeat(50) + '\n');

  const totalTime = Date.now() - results.startTime;

  // Request metrics
  console.log(`${colors.cyan}Request Metrics:${colors.reset}`);
  console.log(`  Total Requests: ${results.success + results.errors}`);
  console.log(`  Successful: ${colors.green}${results.success}${colors.reset}`);
  console.log(`  Failed: ${results.errors > 0 ? colors.red : colors.green}${results.errors}${colors.reset}`);
  console.log(`  Success Rate: ${((results.success / (results.success + results.errors)) * 100).toFixed(2)}%\n`);

  // Response time metrics
  if (results.times.length > 0) {
    const avgTime = results.times.reduce((a, b) => a + b, 0) / results.times.length;
    const minTime = Math.min(...results.times);
    const maxTime = Math.max(...results.times);
    const medianTime = results.times.sort((a, b) => a - b)[Math.floor(results.times.length / 2)];

    console.log(`${colors.cyan}Response Times:${colors.reset}`);
    console.log(`  Min: ${colors.green}${minTime}ms${colors.reset}`);
    console.log(`  Max: ${colors.yellow}${maxTime}ms${colors.reset}`);
    console.log(`  Avg: ${colors.cyan}${avgTime.toFixed(2)}ms${colors.reset}`);
    console.log(`  Median: ${medianTime}ms\n`);

    // Performance evaluation
    console.log(`${colors.cyan}Performance Assessment:${colors.reset}`);
    if (avgTime < 100) {
      console.log(`  ✓ ${colors.green}Excellent${colors.reset} (< 100ms)`);
    } else if (avgTime < 500) {
      console.log(`  ✓ ${colors.green}Good${colors.reset} (< 500ms)`);
    } else if (avgTime < 1000) {
      console.log(`  ⚠ ${colors.yellow}Acceptable${colors.reset} (< 1000ms)`);
    } else {
      console.log(`  ✗ ${colors.red}Poor${colors.reset} (> 1000ms)`);
    }
  }

  // Data size metrics
  if (results.sizes.length > 0) {
    const avgSize = results.sizes.reduce((a, b) => a + b, 0) / results.sizes.length;
    const totalSize = results.sizes.reduce((a, b) => a + b, 0);

    console.log(`\n${colors.cyan}Response Size Metrics:${colors.reset}`);
    console.log(`  Total Data: ${(totalSize / 1024).toFixed(2)} KB`);
    console.log(`  Avg Size: ${(avgSize / 1024).toFixed(2)} KB`);
    console.log(`  Max Size: ${(Math.max(...results.sizes) / 1024).toFixed(2)} KB\n`);
  }

  // Throughput
  const throughput = (results.success / (totalTime / 1000)).toFixed(2);
  console.log(`${colors.cyan}Throughput:${colors.reset}`);
  console.log(`  ${throughput} requests/second\n`);

  // Total time
  console.log(`${colors.cyan}Test Duration:${colors.reset}`);
  console.log(`  ${totalTime}ms (${(totalTime / 1000).toFixed(2)}s)\n`);

  // Conclusion
  console.log('='.repeat(50));
  if (results.errors === 0 && results.times.length > 0) {
    const avgTime = results.times.reduce((a, b) => a + b, 0) / results.times.length;
    if (avgTime < 500) {
      console.log(`${colors.green}✓ PASS - Performance is acceptable${colors.reset}`);
    } else {
      console.log(`${colors.yellow}⚠ WARN - Performance could be improved${colors.reset}`);
    }
  } else if (results.errors > 0) {
    console.log(`${colors.red}✗ FAIL - Some requests failed${colors.reset}`);
  }
  console.log('='.repeat(50) + '\n');

  process.exit(results.errors > 0 ? 1 : 0);
}

// Check if backend is running
console.log(`${colors.yellow}Checking backend connection...${colors.reset}`);
http.get('http://localhost:3001/health', (res) => {
  if (res.statusCode === 200) {
    console.log(`${colors.green}✓ Backend is running${colors.reset}\n`);
    runTests();
  }
}).on('error', () => {
  console.log(`${colors.red}✗ Backend not running on http://localhost:3001${colors.reset}`);
  console.log(`Please start the backend: cd server && npm run dev\n`);
  process.exit(1);
});
