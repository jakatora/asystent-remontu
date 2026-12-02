import {Directory,File,Paths} from 'expo-file-system';
import {shareAsync,isAvailableAsync} from 'expo-sharing';
import {newId} from './persistence';
export async function savePanelFile(raw:string,extension:'json'|'txt'|'html',name='panel-remontu'){
  if(!await isAvailableAsync())throw new Error('Udostępnianie plików jest niedostępne na tym urządzeniu.');
  const directory=new Directory(Paths.cache,'renovation-backup');directory.create({idempotent:true});
  const file=new File(directory,`${name}-${newId()}.${extension}`);file.create();file.write(raw);
  await shareAsync(file.uri,{mimeType:extension==='json'?'application/json':extension==='html'?'text/html':'text/plain'});
}
