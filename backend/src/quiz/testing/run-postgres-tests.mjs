import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const backendDirectory = fileURLToPath(new URL('../../../', import.meta.url));
const composeFile = fileURLToPath(new URL('./compose.yaml', import.meta.url));
let image = process.env.QUIZ_POSTGRES_IMAGE || 'postgres:16-alpine';
let allowCompatibility = false;
for (let index = 2; index < process.argv.length; index++) {
  const argument = process.argv[index];
  if (argument === '--allow-schema-compatibility') allowCompatibility = true;
  else if (argument === '--image') {
    image = process.argv[++index];
    if (!image || image.startsWith('--')) throw new Error('--image requires an image reference.');
  } else if (argument.startsWith('--image=')) {
    image = argument.slice('--image='.length);
    if (!image) throw new Error('--image requires an image reference.');
  } else if (argument === '--help') {
    console.log('npm run test:integration -- [--image postgres:16-alpine] [--allow-schema-compatibility]');
    process.exit(0);
  } else throw new Error(`Unknown integration-test argument: ${argument}`);
}

// Child-only environment: never replace the application's .env or the caller's variables.
const environment = {
  ...process.env,
  QUIZ_POSTGRES_IMAGE: image,
  QUIZ_TEST_DATABASE_URL: 'postgresql://quiz_test:quiz_test_only@127.0.0.1:55432/lms_quiz_test',
};
if (allowCompatibility) environment.QUIZ_TEST_ALLOW_SCHEMA_COMPATIBILITY = '1';
else delete environment.QUIZ_TEST_ALLOW_SCHEMA_COMPATIBILITY;

let activeChild;
let interrupted = false;
const interrupt = (signal) => {
  interrupted = true;
  activeChild?.kill(signal);
};
const onInterrupt = () => interrupt('SIGINT');
const onTerminate = () => interrupt('SIGTERM');
process.on('SIGINT', onInterrupt);
process.on('SIGTERM', onTerminate);

function run(command, args, cleanup = false) {
  if (interrupted && !cleanup) return Promise.reject(new Error('Integration tests interrupted.'));
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd: backendDirectory, env: environment, stdio: 'inherit', shell: false });
    activeChild = child;
    child.once('error', reject);
    child.once('exit', (code, signal) => {
      activeChild = undefined;
      if (code === 0) resolve();
      else reject(new Error(`${command} failed (${signal || `exit ${code}`}).`));
    });
  });
}

const composeArgs = ['compose', '-f', composeFile];
let composeAttempted = false;
try {
  console.log('Building backend for integration tests...');
  await run(process.execPath, ['node_modules/typescript/bin/tsc', '-p', 'tsconfig.json']);
  await run('docker', ['compose', 'version']);
  composeAttempted = true;
  await run('docker', [...composeArgs, 'up', '-d', '--wait', '--wait-timeout', '120']);
  await run(process.execPath, [
    '--test', '--test-concurrency=1',
    'dist/quiz/quiz-postgres.test.js',
    'dist/quiz/quiz-schema.test.js',
    'dist/quiz/quiz-upgrade-e2e.test.js',
  ]);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  if (composeAttempted) {
    try {
      await run('docker', [...composeArgs, 'down'], true);
    } catch (error) {
      console.error(`Quiz Docker cleanup failed: ${error.message}`);
      process.exitCode = 1;
    }
  }
  process.off('SIGINT', onInterrupt);
  process.off('SIGTERM', onTerminate);
}
