import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const backendDirectory = path.join(rootDirectory, 'backend');
const mobileDirectory = path.join(rootDirectory, 'mobile');
const expoCli = path.join(mobileDirectory, 'node_modules', 'expo', 'bin', 'cli');

if (!existsSync(expoCli)) {
  console.error('Expo is not installed. Run "npm install --prefix mobile" first.');
  process.exit(1);
}

const api = spawn(process.execPath, ['--watch-path=src', 'src/server.js'], {
  cwd: backendDirectory,
  stdio: ['ignore', 'pipe', 'pipe'],
});

function forwardApiOutput(stream, destination) {
  stream.on('data', (chunk) => {
    for (const line of chunk.toString().split(/\r?\n/)) {
      if (line) {
        destination.write(`[API] ${line}\n`);
      }
    }
  });
}

forwardApiOutput(api.stdout, process.stdout);
forwardApiOutput(api.stderr, process.stderr);

const expo = spawn(process.execPath, [expoCli, 'start', '--lan', '--go'], {
  cwd: mobileDirectory,
  stdio: 'inherit',
});

let stopping = false;
let apiExited = false;
let expoExited = false;
let exitCode = 0;

function finishIfStopped() {
  if (stopping && apiExited && expoExited) {
    process.exitCode = exitCode;
  }
}

function stop(code) {
  if (stopping) {
    return;
  }

  stopping = true;
  exitCode = code;
  if (api.exitCode === null && api.signalCode === null) {
    api.kill('SIGINT');
  }
  if (expo.exitCode === null && expo.signalCode === null) {
    expo.kill('SIGINT');
  }
}

api.on('error', (error) => {
  apiExited = true;
  console.error(`[API] ${error.message}`);
  stop(1);
  finishIfStopped();
});

api.on('exit', (code) => {
  apiExited = true;
  if (!stopping) {
    console.error('[API] The server stopped unexpectedly.');
    stop(code ?? 1);
  }
  finishIfStopped();
});

expo.on('error', (error) => {
  expoExited = true;
  console.error(`[EXPO] ${error.message}`);
  stop(1);
  finishIfStopped();
});

expo.on('exit', (code) => {
  expoExited = true;
  if (!stopping) {
    stop(code ?? 0);
  }
  finishIfStopped();
});

process.on('SIGINT', () => stop(0));
process.on('SIGTERM', () => stop(0));
