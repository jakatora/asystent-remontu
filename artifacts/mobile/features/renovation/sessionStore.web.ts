// Session-only persistence in the browser; never included in project backups.
const key='remont.session.refresh.v1';
export async function readRefreshToken(){return typeof sessionStorage==='undefined'?null:sessionStorage.getItem(key);}
export async function saveRefreshToken(token:string){sessionStorage.setItem(key,token);}
export async function clearRefreshToken(){sessionStorage.removeItem(key);}
