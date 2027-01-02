// Used by the API and local Expo preview. A missing or incomplete index is not an empty result.
const lookup = require('./remont-product-facts.cjs').createLookup();
let index;
// Legacy databases have no separate label table. Retain the original query
// for those and for all non-numeric searches on newer contentless indexes.
function withCodes(db, page) {
  if (!db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='product_codes'").get()) return page;
  const labels=db.prepare('SELECT p.id AS cursor,p.store,p.sku,p.name,p.url,p.image FROM product_codes c JOIN products p ON p.id=c.productId AND p.url=c.url WHERE c.code=? AND c.productId>?');
  const next=db.prepare('SELECT rowid FROM idx WHERE idx MATCH ? AND rowid > ? ORDER BY rowid LIMIT 1');
  return {
    all(query, after) {
      const hits=page.all(query,after);
      if (!/"[0-9]{6,14}"/.test(query)) return hits;
      const terms=query.split(' AND ');
      const candidates=new Map();
      for (const term of new Set(terms)) {
        if (!/^"\d{6,14}"$/.test(term)) continue;
        for (const item of labels.all(term.slice(1,-1),after)) {
          if (!candidates.has(item.cursor)) candidates.set(item.cursor, {item, codes:new Set()});
          candidates.get(item.cursor).codes.add(term);
        }
      }
      for (const {item,codes} of candidates.values()) {
        if (hits.some(h=>h.cursor===item.cursor)) continue;
        const rest=terms.filter(t=>!codes.has(t));
        if (rest.length && next.get(rest.join(' AND '),item.cursor-1)?.rowid !== item.cursor) continue;
        hits.push(item);
      }
      return hits.sort((a,b)=>a.cursor-b.cursor).slice(0,21);
    }
  };
}
function openIndex(file) {
  const { DatabaseSync } = require('node:sqlite');
  const db = new DatabaseSync(file,{readOnly:true});
  if (db.prepare('PRAGMA user_version').get().user_version !== 1) {
    db.close();
    throw Error('Designer index unavailable');
  }
  return {
    card:db.prepare("SELECT sku,store,url FROM products WHERE store='merkurymarket' AND sku=?"),
    sources:db.prepare('SELECT * FROM sources WHERE products>0').all(),
    page:withCodes(db,db.prepare('SELECT products.id AS cursor, store, sku, name, url, image FROM idx JOIN products ON products.id=idx.rowid WHERE idx MATCH ? AND idx.rowid > ? ORDER BY idx.rowid LIMIT 21')),
  };
}

function searchProducts(req,res) {
  const send = (status, data) => {
    res.statusCode=status;
    res.setHeader('Content-Type','application/json; charset=utf-8');
    res.setHeader('Cache-Control',status===200 ? 'public, max-age=600':'no-store');
    res.end(JSON.stringify(data));
  };
  const file=process.env.REMONT_DESIGNER_DB || (process.env.RAILWAY_VOLUME_MOUNT_PATH === '/data' ? '/data/remont-designer-20270101-v1.sqlite' : null);
  if (!file) return send(503,{error:'unavailable'});
  const params = new URL(req.url,'http://localhost').searchParams;
  const store = params.get('store');
  if (params.has('facts')) {
    const sku=params.get('facts');
    if(store!=='merkurymarket'||!/^\d{1,10}$/.test(sku)||params.size!==2) return send(400,{error:'invalid'});
    try {
      index ??= openIndex(file);
      const card=index.card.get(sku);
      if(!card)return send(404,{error:'unknown'});
      lookup(card).then(({status,data})=>send(status,data??{error:status===429?'busy':'unavailable'}))
        .catch(()=>{if(!res.headersSent)send(503,{error:'unavailable'});});
    }catch{send(503,{error:'unavailable'});}
    return;
  }
  const terms = (params.get('terms')??'').split(' ');
  const after = Number(params.get('after')??'0');
  if (terms.length>12 || terms.some(t=>!/^[a-z0-9.]{1,60}$/.test(t)) ||
    !Number.isSafeInteger(after) || after<0 ||
    (store && !['leroymerlin','bricomarche','castorama','merkurymarket'].includes(store))) return send(400,{error:'invalid'});
  try {
    index ??= openIndex(file);
    const query = terms.map(t=>'"'+t.replaceAll('.','d')+'"').join(' AND ')+(store?' AND "shop'+store+'"':'');
    const hits = index.page.all(query,after);
    const items = hits.slice(0,20);
    return send(200,{items, after:hits.length>20?items.at(-1).cursor:null, sources:index.sources});
  } catch {
    return send(503,{error:'unavailable'});
  }
}
module.exports = { searchProducts };
