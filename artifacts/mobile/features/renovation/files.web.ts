export async function savePanelFile(raw:string,extension:'json'|'txt'|'html',name='panel-remontu'){
  const blob=new Blob([raw],{type:extension==='json'?'application/json;charset=utf-8':extension==='html'?'text/html;charset=utf-8':'text/plain;charset=utf-8'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`${name}-${new Date().toISOString().slice(0,10)}.${extension}`;
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30_000);
}
