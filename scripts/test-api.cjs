// Run from any directory: node scripts/test-api.cjs [path/to/example.test.ts ...]
// Node's isolated test processes avoid cross-file clocks, caches and servers.
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const {spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),testRoot=path.join(root,'artifacts/api-server/test');
const discover=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(entry=>entry.isDirectory()?discover(path.join(dir,entry.name)):entry.name.endsWith('.test.ts')?[path.join(dir,entry.name)]:[]);
const selected=process.argv.slice(2).map(p=>path.resolve(root,p));
const files=selected.length?selected:discover(testRoot).sort();
for(const file of files){
  if(!file.startsWith(testRoot+path.sep)||!file.endsWith('.test.ts')||!fs.statSync(file).isFile())throw Error('Expected an API test file within '+testRoot);
}
if(!files.length)throw Error('No API tests found');
const temporaryRoot=path.join(root,'.local');fs.mkdirSync(temporaryRoot,{recursive:true});
const directory=fs.mkdtempSync(path.join(temporaryRoot,'api-tests-'));
try{
  const wrappers=files.map((file,i)=>{
    const wrapper=path.join(directory,String(i).padStart(3,'0')+'-'+path.basename(file,'.ts')+'.cjs');
    fs.writeFileSync(wrapper,`require(${JSON.stringify(path.join(__dirname,'test-api-register.cjs'))});\nrequire(${JSON.stringify(file)});\n`);return wrapper;
  });
  const result=spawnSync(process.execPath,['--test','--test-concurrency='+Math.min(4,os.availableParallelism()),...wrappers],{cwd:root,stdio:'inherit'});
  if(result.error)throw result.error;process.exitCode=result.status??1;
}finally{
  // Only remove this run's generated wrappers after resolving the Windows path.
  const resolved=fs.realpathSync(directory),base=fs.realpathSync(temporaryRoot);
  if(!resolved.startsWith(base+path.sep)||!path.basename(resolved).startsWith('api-tests-'))throw Error('Unsafe test cleanup path');
  fs.rmSync(resolved,{recursive:true,force:true});
}
