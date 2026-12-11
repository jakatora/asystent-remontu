// Test-only adapter for this mixed ESM API / CommonJS Expo workspace.
// Transpile the same TypeScript without changing any production package type.
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL,fileURLToPath}=require('node:url');
const Module=require('node:module');
const {createRequire}=Module;
const root=path.resolve(__dirname,'..');
const ts=createRequire(path.join(root,'package.json'))('typescript');
const originalResolve=Module._resolveFilename;
Module._resolveFilename=function(request,parent,...args){
  if(request.startsWith('file:'))request=fileURLToPath(request);
  return originalResolve.call(this,request.startsWith('@/')?path.join(root,'artifacts/mobile',request.slice(2)):request,parent,...args);
};
require.extensions['.ts']=(module,file)=>{
  const importMetaUrl=context=>source=>{
    const visit=node=>ts.isPropertyAccessExpression(node)&&node.name.text==='url'&&ts.isMetaProperty(node.expression)&&node.expression.keywordToken===ts.SyntaxKind.ImportKeyword
      ?ts.factory.createStringLiteral(pathToFileURL(file).href):ts.visitEachChild(node,visit,context);
    return ts.visitNode(source,visit);
  };
  const result=ts.transpileModule(fs.readFileSync(file,'utf8'),{fileName:file,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true},transformers:{before:[importMetaUrl]}});
  module._compile(result.outputText,file);
};
