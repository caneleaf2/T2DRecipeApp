#!/usr/bin/env node
/**
 * free-ports.mjs
 *
 * Stops leftover processes that are still listening on the app's dev ports
 * (default: 3000 for the Vite frontend, 3001 for the API server).
 *
 * Usage:
 *   node scripts/free-ports.mjs             # frees ports 3000 and 3001
 *   node scripts/free-ports.mjs 4000 4001   # frees explicit ports
 *
 * Works on Windows, macOS, and Linux with no npm dependencies.
 */

import { execFileSync } from 'node:child_process';

const DEFAULT_PORTS = [3000, 3001];

const args = process.argv.slice(2);
const ports = args.length > 0 ? args.map(Number) : DEFAULT_PORTS;

if (
  ports.length === 0 ||
  ports.some((port) => !Number.isInteger(port) || port < 1 || port > 65535)
) {
  console.error('Usage: node scripts/free-ports.mjs [port ...]');
  process.exit(1);
}

function exec(command, cmdArgs) {
  try {
    return execFileSync(command, cmdArgs, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      windowsHide: true,
    });
  } catch {
    return '';
  }
}

function sleepSync(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

/** Returns the set of PIDs currently listening on a TCP port. */
function findListeningPids(port) {
  const pids = new Set();

  if (process.platform === 'win32') {
    // Example netstat lines:
    //   TCP    0.0.0.0:3001    0.0.0.0:0    LISTENING    12345
    //   TCP    [::1]:3000      [::]:0       LISTENING    12345
    const output = exec('netstat', ['-ano', '-p', 'TCP']);
    for (const line of output.split(/\r?\n/)) {
      const parts = line.trim().split(/\s+/);
      if (parts.length < 5 || parts[0].toUpperCase() !== 'TCP') continue;
      const [, localAddress, , state, pidText] = parts;
      if (!/^LISTENING$/i.test(state)) continue;
      if (!localAddress.endsWith(`:${port}`)) continue;
      const pid = Number(pidText);
      if (Number.isInteger(pid) && pid > 0) pids.add(pid);
    }
    return pids;
  }

  // lsof is available on macOS and most Linux distributions.
  const lsofOutput = exec('lsof', ['-nP', `-iTCP:${port}`, '-sTCP:LISTEN', '-t']);
  for (const line of lsofOutput.split(/\r?\n/)) {
    const pid = Number(line.trim());
    if (Number.isInteger(pid) && pid > 0) pids.add(pid);
  }
  if (pids.size > 0) return pids;

  // Fallback for Linux systems without lsof.
  const ssOutput = exec('ss', ['-ltnp']);
  const pattern = new RegExp(`:${port}\\s+\\S+\\s+.*pid=(\\d+)`);
  for (const line of ssOutput.split(/\r?\n/)) {
    const match = line.match(pattern);
    if (match) pids.add(Number(match[1]));
  }

  return pids;
}

function killPid(pid) {
  if (process.platform === 'win32') {
    exec('taskkill', ['/PID', String(pid), '/T', '/F']);
    return;
  }

  try {
    process.kill(pid, 'SIGTERM');
  } catch {
    return;
  }

  // Give the process a moment to exit, then force it if needed.
  for (let i = 0; i < 10; i += 1) {
    sleepSync(100);
    try {
      process.kill(pid, 0);
    } catch {
      return;
    }
  }
  try {
    process.kill(pid, 'SIGKILL');
  } catch {
    // Already gone.
  }
}

let failed = false;

for (const port of ports) {
  const pids = [...findListeningPids(port)].filter(
    (pid) => pid !== process.pid && pid !== process.ppid,
  );

  if (pids.length === 0) {
    console.log(`✓ Port ${port} is free`);
    continue;
  }

  for (const pid of pids) {
    console.log(`• Port ${port} is in use by PID ${pid} — stopping it...`);
    killPid(pid);
  }

  // Wait up to 3 seconds for the port to be released.
  const deadline = Date.now() + 3000;
  while (Date.now() < deadline && findListeningPids(port).size > 0) {
    sleepSync(150);
  }

  if (findListeningPids(port).size > 0) {
    console.error(`✗ Could not free port ${port}. Stop the process manually and try again.`);
    failed = true;
  } else {
    console.log(`✓ Port ${port} is now free`);
  }
}

if (failed) process.exit(1);
