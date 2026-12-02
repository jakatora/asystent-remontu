import {build} from 'esbuild';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
if(!process.argv[2])throw Error('Podaj ścieżkę pliku wynikowego.');
await build({entryPoints:[resolve(dirname(fileURLToPath(import.meta.url)),'src/renovation-panel.ts')],outfile:resolve(process.argv[2]),bundle:true,platform:'node',format:'cjs',target:'node22',external:['express'],logLevel:'info',banner:{js:'// Generated from Asystent Remontu panel source. Rebuild with build-panel-backend.mjs.'}});
