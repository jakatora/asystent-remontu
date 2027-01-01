const { globSync } = require('node:fs');
const { spawnSync } = require('node:child_process');
const files = globSync('features/**/*.test.ts').filter(
  (f) => !f.replaceAll('\\', '/').startsWith('features/room-designer/')
);
if (!files.length) throw Error('No mobile tests found');
const result = spawnSync(process.execPath, ['--import', 'tsx', '--test', ...files], { stdio: 'inherit' });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
