import type {Panel} from './model';
type Item=Panel['compatibility'][number];
type Check={label:string;result:'unknown'|'confirmed'|'conflict';message:string;sourceUrl:string;verifiedAt:string;manual:boolean};
export const CM17_SOURCE='https://datasheets.tdx.henkel.com/CERESIT-CM-17-PRO-pl_PL.pdf';
export const MAPEGUM_SOURCE='https://cdnmedia.mapei.com/docs/librariesprovider24/products-documents/1_02014_mapegum-wps_pl-pl_c23415893c8f451c83336efe6ac47091.pdf?sfvrsn=5f316dd1_0';
// CM17 PRO: manufacturer's current sheet CERESIT_CM 17 PRO_10_2026, pp.1–2.
// Mapegum: manufacturer's scope of use, pp.1–2. No inference for other products.
export function technicalChecks(item:Item):Check[]{
  if(item.profile==='unknown')return [];
  const sourceUrl=item.profile==='ceresit-cm17-pro-2026'?CM17_SOURCE:MAPEGUM_SOURCE;
  const out:Check[]=[];
  const add=(label:string,result:Check['result'],message:string,manual=false)=>out.push({label,result,message,sourceUrl,verifiedAt:'2026-11-30',manual});
  if(item.profile==='ceresit-cm17-pro-2026'){
    for(const [label,value] of [['Temperatura powietrza',item.airTemperature],['Temperatura podłoża',item.substrateTemperature]] as const)add(label,value===null?'unknown':value>=5&&value<=30?'confirmed':'conflict','Karta CM 17 PRO dopuszcza stosowanie od +5°C do +30°C w suchych warunkach.');
    if(['cement','anhydrite','gypsum'].includes(item.substrateType)){
      const maximum=item.substrateType==='anhydrite'?.5:item.substrateType==='gypsum'?1:4;
      add('Wilgotność podłoża',item.moisturePct===null?'unknown':item.moisturePct<maximum?'confirmed':'conflict',`Wymagana wilgotność poniżej ${maximum}%. Wynik dotyczy wpisanego pomiaru, nie oceny ze zdjęcia.`);
    }else if(item.substrateType==='unknown')add('Podłoże','unknown','Wybierz podłoże i sprawdź jego przygotowanie w karcie.');
    if(['anhydrite','gypsum'].includes(item.substrateType))add('Grunt dla podłoża',item.primer==='ct17profi'?'confirmed':item.primer==='unknown'?'unknown':'conflict','Karta z 10/2026 wskazuje CT 17 Profi dla podłoża gipsowego i anhydrytowego, po szlifowaniu i odpylaniu.');
    if(item.substrateType==='osb'){
      add('Grubość płyty',item.boardThickness===null?'unknown':item.boardThickness>=22?'confirmed':'conflict','Karta wskazuje płyty OSB / wiórowe o grubości co najmniej 22 mm.');
      add('Grunt na płycie',['cn94','ct19'].includes(item.primer)?'confirmed':item.primer==='unknown'?'unknown':'conflict','Wymagane mechaniczne przeszlifowanie oraz CN 94 lub CT 19.');
    }
    if(item.substrateType==='tiles'){
      add('Płytka na płytkę',item.place==='inside'?'confirmed':item.place==='unknown'?'unknown':'conflict','Ta karta dopuszcza istniejące okładziny tylko wewnątrz budynku.');
      add('Grunt na okładzinie',item.primer==='cn94'?'confirmed':item.primer==='unknown'?'unknown':'conflict','Istniejące płytki wymagają oczyszczenia, odtłuszczenia i CN 94.');
    }
    add('Pozostałe wymagania','unknown','Sprawdź nośność, dojrzałość podłoża, rodzaj płytek, przygotowanie warstw i warunki schnięcia w pełnej karcie. Automatyczna kontrola obejmuje tylko powyższe parametry.',true);
  }else{
    add('Miejsce zastosowania',item.place==='inside'?'confirmed':item.place==='unknown'?'unknown':'conflict','Mapegum WPS jest izolacją pod okładzinę wewnątrz budynku; nie stosuje się go na zewnątrz ani w stałym zanurzeniu.');
    add('Podciąganie wilgoci',item.risingDamp==='no'?'confirmed':item.risingDamp==='unknown'?'unknown':'conflict','Podłoże nie może być narażone na podciąganie wilgoci.');
    add('Pozostałe wymagania','unknown','Sprawdź grunt, suchość, taśmy i mankiety, grubość powłoki, czas schnięcia oraz klej do okładziny w pełnej karcie producenta.',true);
  }
  return out;
}
