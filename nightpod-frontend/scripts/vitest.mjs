// Runs Vitest from a working directory with an upper-case drive letter.
// On Windows, a shell opened at "c:\..." (VS Code does this) makes Vitest load
// itself twice, and every suite fails with "Vitest failed to find the runner".
import { spawn } from 'node:child_process';
import path from 'node:path';

const cwd = process.cwd().replace(/^([a-z]):/, (_, d) => `${d.toUpperCase()}:`);
const bin = path.join(cwd, 'node_modules', 'vitest', 'vitest.mjs');

const child = spawn(process.execPath, [bin, ...process.argv.slice(2)], { cwd, stdio: 'inherit' });
child.on('exit', (code, signal) => process.exit(signal ? 1 : (code ?? 1)));
