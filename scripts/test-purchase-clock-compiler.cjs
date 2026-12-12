// Run with Node24. Exercise the actual Expo/Babel production transform, not
// just the uncompiled helper: React Compiler can cache Date.now() in a render.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createRequire}=require('node:module'),assert=require('node:assert/strict'),{test}=require('node:test');
const root=path.resolve(__dirname,'..'),mobile=path.join(root,'artifacts/mobile'),req=createRequire(path.join(mobile,'package.json'));
require('./test-api-register.cjs');
const babel=createRequire(req.resolve('babel-preset-expo'))('@babel/core');
const {purchaseSummary,purchaseSnapshot}=require(path.join(mobile,'features/pricing/purchaseSummary.ts'));
const text=node=>typeof node==='string'||typeof node==='number'?String(node):Array.isArray(node)?node.map(text).join(' '):node?.props?text(node.props.children):'';
const partial=()=>({stages:[{lines:[{resolved:false,reason:'no-offer',quantity:1,unit:'szt',query:{ean:'5905637101074',normalizedName:'Wieszak',category:'drywall-accessory'},lineCostGrosze:0}],unresolvedCount:1}],consolidated:{lines:[],consolidatedTotalGrosze:0},deliveryComparison:{mode:'shipping',postalCode:'00-001',status:'partial',missingProductCount:1,best:null}});
function complete(now){
 const quote={costGrosze:2000,checkedAt:new Date(now).toISOString(),expiresAt:new Date(now+60000).toISOString(),destinationScope:'postal_code',postalCode:'00-001'};
 return{stages:[{lines:[{resolved:true}],unresolvedCount:0}],consolidated:{consolidatedTotalGrosze:10000,lines:[{product:{name:'Model testowy'},packages:[]}]},deliveryComparison:{mode:'shipping',postalCode:'00-001',status:'compared',missingProductCount:0,best:{materialsGrosze:10000,deliveryGrosze:2000,totalGrosze:12000,stores:[{store:'Sklep testowy',materialsGrosze:10000,deliveryGrosze:2000,totalGrosze:12000,source:'retailer',quote,lines:[{product:{name:'Model testowy'}}]}]}}};
}
for(const name of ['PurchaseOverview','ProjectPurchaseSummary'])test(name+' uses the render clock for new quotes and expiry between timer ticks after production compilation',()=>{
 let clock=Date.parse('2026-12-12T02:00:00Z'),state,cache;
 const react={useState:initial=>{if(state===undefined)state=typeof initial==='function'?initial():initial;return[state,value=>{state=typeof value==='function'?value(state):value;}];},useEffect:()=>{}};
 // Effects and interval ticks are deliberately not run. A quote can arrive,
 // or expire, between them; the first render must already describe it correctly.
 const jsx=(type,props)=>({type,props});
 const mocks={react,'react/compiler-runtime':{c:size=>cache??=Array(size).fill(Symbol.for('react.memo_cache_sentinel'))},'react-native':{View:'View',Keyboard:{dismiss(){}}},'react-native-css-interop/jsx-runtime':{jsx,jsxs:jsx,Fragment:'Fragment'},'@expo/vector-icons':{Feather:'Feather'},'@/components/ui/Txt':{Txt:'Txt'},'@/components/ui/Button':{Button:'Button'},'@/constants/colors':{Colors:{}},'@/context/LanguageContext':{useLanguage:()=>({language:'pl'})},'@/features/pricing':{formatGrosze:value=>'TEST_MONEY_'+value},'@/features/pricing/purchaseSummary':{purchaseSummary}};
 const filename=path.join(mobile,'components/project',name+'.tsx');
 const code=babel.transformFileSync(filename,{cwd:mobile,filename,compact:false,caller:{name:'metro',platform:'android',isDev:false,isServer:false,engine:'hermes',supportsStaticESM:false,supportsReactCompiler:true}}).code;
 const module={exports:{}},FakeDate=class extends Date{static now(){return clock;}};
 vm.runInNewContext(code,{require:id=>mocks[id]??req(id),module,exports:module.exports,Date:FakeDate,Symbol,setInterval:()=>1,clearInterval:()=>{}});
 const render=snapshot=>text(module.exports[name]({snapshot,onCompare(){}}));
 assert(!render(null).includes('TEST_MONEY_12000'));clock+=5000;
 const missing=purchaseSnapshot(partial(),null,clock),freshMissing=render(missing);
 assert.match(freshMissing,name==='PurchaseOverview'?/Koszyk jest niepełny/:/Niepełny koszyk/);
 assert(!freshMissing.includes('TEST_MONEY_12000'));
 clock+=2000;const payable=purchaseSnapshot(complete(clock),null,clock),freshComplete=render(payable);
 assert.match(freshComplete,/TEST_MONEY_12000/);
 clock=payable.validUntil+1;const expired=render(payable);
 assert(!expired.includes('TEST_MONEY_12000'));assert.match(expired,name==='PurchaseOverview'?/Wycena wygasła/:/wymaga odświeżenia/);
 assert(!render({...payable,observedAt:clock+1000,validUntil:clock+60000}).includes('TEST_MONEY_12000'));
});
