// Single tile or sheet reviewed on 2027-01-01. Match both id and image to invalidate a changed gallery.
// Clockwise quarter turns, centred zoom (%) before applying the layout direction.
// Optional detail image from the same gallery. Area = centre x, centre y,
// width as fractions of the source photo. Height follows the tile format.
type Framing = {image?:string;area?:readonly [number,number,number]};
export const TILE_PHOTOS = new Map<string, readonly [string, 0 | 1, number, Framing?]>([
  // source: https://www.merkurymarket.pl/produkt/gres-solace-black-high-glossy-rekt-6060,151995.html
  ["solace-black-60", ["https://www.merkurymarket.pl/gfx/merkurymarket/_thumbs/sklep_oferta/151995/gres_solace_black_high_glossy_rekt_6060_v1,a4p0v5ebqFTw4Yiqmplna7Jqi3x4mp2m-jpg.webp", 0, 101]],
  // source: https://www.bricomarche.pl/gres-szkliwiony-toronto-super-black-60-x-60-cm-egen
  ["brico-toronto-60", ["https://api.bricomarche.pl/api/images/gallery_545_400/thumbnails/images/58/587576/gres-szkliwiony-toronto-super-black-60-x-60-cm-egen-339006.jpg", 0, 102]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-toronto-super-black-60x60-egen-82800797.html
  ["leroy-toronto-60", ["https://media.adeo.com/media/2832795/media.png", 0, 101]],
  // source: https://www.castorama.pl/gres-galactic-ceramstic-60-x-60-cm-black-1-44-m2/5907180101051_CAPL.prd
  ["galactic-black-60", ["https://media2.castorama.pl/is/image/CastoramaPL/gres-galactic-ceramstic-60-x-60-cm-czarny-1-44-m2~5907180101051_02c_PL_CP?%24MOB_PREV%24=&%24height=600&%24width=600", 0, 114]],
  // source: https://www.castorama.pl/gres-mrozoodporny-szkliwiony-livourne-colours-60-x-60-cm-black-1-08-m2/3663602523185_CAPL.prd
  ["livourne-black-60", ["https://media2.castorama.pl/is/image/CastoramaPL/gres-mrozoodporny-szkliwiony-livourne-colours-60-x-60-cm-black-1-08-m2~3663602523185_02c?%24MOB_PREV%24=&%24height=600&%24width=600", 0, 120]],
  // source: https://www.bricomarche.pl/gres-szkliwiony-kazan-gold-black-60-x-120-cm-grit-granula-egen
  ["tile:store:bricomarche:gres-szkliwiony-kazan-gold-black-60-x-120-cm-grit-granula-egen", ["https://api.bricomarche.pl/api/images/gallery_545_400/thumbnails/images/11/1131101/gres-szkliwiony-kazan-gold-black-60-x-120-cm-grit-granula-egen-703062.jpg", 1, 103]],
  // source: https://www.bricomarche.pl/gres-szkliwiony-london-gold-black-60-x-60-cm-8-5-mm-rektyfikowany-egen
  ["tile:store:bricomarche:gres-szkliwiony-london-gold-black-60-x-60-cm-8-5-mm-rektyfikowany-egen", ["https://api.bricomarche.pl/api/images/gallery_545_400/thumbnails/images/11/1131087/gres-szkliwiony-london-gold-black-60-x-60-cm-8-5-mm-rektyfikowany-egen-703099.jpg", 0, 102]],
  // source: https://www.bricomarche.pl/gres-szkliwiony-mountain-stone-60-x-60-cm
  ["tile:store:bricomarche:gres-szkliwiony-mountain-stone-60-x-60-cm", ["https://api.bricomarche.pl/api/images/gallery_545_400/thumbnails/images/11/1102817/gres-szkliwiony-mountain-stone-60-x-60-cm-653754.jpg", 0, 102]],
  // source: https://www.castorama.pl/glazura-30-x-60-cm-czarna-blyszczaca-1-8-m2/5903943500536_CAPL.prd
  ["tile:store:castorama:5903943500536", ["https://media2.castorama.pl/is/image/CastoramaPL/glazura-30-x-60-cm-czarna-blyszczaca-1-8-m2~5903943500536_02c_CP?%24MOB_PREV%24=&%24height=600&%24width=600", 1, 140]],
  // source: https://www.castorama.pl/glazura-glina-goodhome-9-7-x-29-7-cm-black-0-98-m2/5036581063153_CAPL.prd
  ["tile:store:castorama:5036581063153", ["https://media2.castorama.pl/is/image/CastoramaPL/glazura-glina-goodhome-9-7-x-29-7-cm-black-0-98-m2~5036581063153_02c?%24MOB_PREV%24=&%24height=600&%24width=600", 1, 111]],
  // source: https://www.castorama.pl/glazura-marika-cersanit-39-8-x-119-8-cm-black-0-95-m2/5901771124719_CAPL.prd
  ["tile:store:castorama:5901771124719", ["https://media2.castorama.pl/is/image/CastoramaPL/glazura-marika-cersanit-39-8-x-119-8-cm-black-0-95-m2~5901771124719_02c?%24MOB_PREV%24=&%24height=600&%24width=600", 1, 101]],
  // source: https://www.castorama.pl/glazura-oazis-goodhome-33-3-x-90-cm-black-grey-1-2-m2/5063022639714_CAPL.prd
  ["tile:store:castorama:5063022639714", ["https://media2.castorama.pl/is/image/CastoramaPL/glazura-oazis-goodhome-33-3-x-90-cm-black-grey-1-2-m2~5063022639714_02c?%24MOB_PREV%24=&%24height=600&%24width=600", 1, 101]],
  // source: https://www.castorama.pl/glazura-trentie-goodhome-10-x-20-cm-black-glossy-1-m2/5063022656490_CAPL.prd
  ["tile:store:castorama:5063022656490", ["https://media2.castorama.pl/is/image/CastoramaPL/glazura-trentie-goodhome-10-x-20-cm-black-glossy-1-m2~5063022656490_02c?%24MOB_PREV%24=&%24height=600&%24width=600", 1, 114]],
  // source: https://www.castorama.pl/glazura-trentie-goodhome-10-x-20-cm-black-mat-1-m2/5063022656230_CAPL.prd
  ["tile:store:castorama:5063022656230", ["https://media2.castorama.pl/is/image/CastoramaPL/glazura-trentie-goodhome-10-x-20-cm-black-mat-1-m2~5063022656230_02c?%24MOB_PREV%24=&%24height=600&%24width=600", 1, 114]],
  // source: https://www.castorama.pl/glazura-trentie-goodhome-10-x-20-cm-black-merable-1-m2/5063022639349_CAPL.prd
  ["tile:store:castorama:5063022639349", ["https://media2.castorama.pl/is/image/CastoramaPL/glazura-trentie-goodhome-10-x-20-cm-black-merable-1-m2~5063022639349_02c?%24MOB_PREV%24=&%24height=600&%24width=600", 1, 116]],
  // source: https://www.castorama.pl/gres-cedi-60-x-60-cm-wood-pattern-black-1-44-m2/5063022639233_CAPL.prd
  ["tile:store:castorama:5063022639233", ["https://media2.castorama.pl/is/image/CastoramaPL/gres-cedi-60-x-60-cm-wood-pattern-black-1-44-m2~5063022639233_02c?%24MOB_PREV%24=&%24height=600&%24width=600", 0, 101]],
  // source: https://www.castorama.pl/gres-edera-20-x-120-cm-black-mat-1-2-m2/5904754161640_CAPL.prd
  ["tile:store:castorama:5904754161640", ["https://media2.castorama.pl/is/image/CastoramaPL/gres-edera-20-x-120-cm-black-mat-1-2-m2~5904754161640_02c_PL_CP?%24MOB_PREV%24=&%24height=600&%24width=600", 1, 101]],
  // source: https://www.castorama.pl/gres-edera-20-x-120-cm-black-matt-1-2-m2/5904754164030_CAPL.prd
  ["tile:store:castorama:5904754164030", ["https://media2.castorama.pl/is/image/CastoramaPL/gres-edera-20-x-120-cm-black-matt-1-2-m2~5904754164030_01c_PL_CP?%24MOB_PREV%24=&%24height=600&%24width=600", 1, 101]],
  // source: https://www.castorama.pl/gres-imperial-60-x-120-cm-black-gold-lapatto-1-44-m2/5902767925082_CAPL.prd
  ["tile:store:castorama:5902767925082", ["https://media2.castorama.pl/is/image/CastoramaPL/gres-imperial-60-x-120-cm-black-gold-lapatto-1-44-m2~5902767925082_02c_CP?%24MOB_PREV%24=&%24height=600&%24width=600", 1, 101]],
  // source: https://www.castorama.pl/gres-imperial-euroceramika-60-x-120-cm-black-gold-carving-1-44-m2/5902767925099_CAPL.prd
  ["tile:store:castorama:5902767925099", ["https://media2.castorama.pl/is/image/CastoramaPL/gres-imperial-euroceramika-60-x-120-cm-black-gold-carving-1-44-m2~5902767925099_02c_CP?%24MOB_PREV%24=&%24height=600&%24width=600", 1, 101]],
  // source: https://www.castorama.pl/gres-milestone-60-x-120-cm-black-dekor/5063022515674_CAPL.prd
  ["tile:store:castorama:5063022515674", ["https://media2.castorama.pl/is/image/CastoramaPL/gres-milestone-60-x-120-cm-black-dekor~5063022515674_02c_PL_CP?%24MOB_PREV%24=&%24height=600&%24width=600", 1, 101]],
  // source: https://www.castorama.pl/gres-monolook-cersanit-59-8-x-59-8-cm-black-mat-1-07-m2/5901771931942_CAPL.prd
  ["tile:store:castorama:5901771931942", ["https://media2.castorama.pl/is/image/CastoramaPL/gres-monolook-cersanit-59-8-x-59-8-cm-black-mat-1-07-m2~5901771931942_02c?%24MOB_PREV%24=&%24height=600&%24width=600", 0, 101]],
  // source: https://www.castorama.pl/gres-morozoodporny-atlet-goodhome-60-x-120-cm-czarny-1-43-m2/5063022738301_CAPL.prd
  ["tile:store:castorama:5063022738301", ["https://media2.castorama.pl/is/image/CastoramaPL/gres-morozoodporny-atlet-goodhome-60-x-120-cm-czarny-1-43-m2~5063022738301_02c?%24MOB_PREV%24=&%24height=600&%24width=600", 1, 104]],
  // source: https://www.castorama.pl/gres-mrozoodporny-athenas-59-6-x-59-6-cm-nero-lappato-1-44-m2/5902767923743_CAPL.prd
  ["tile:store:castorama:5902767923743", ["https://media2.castorama.pl/is/image/CastoramaPL/gres-mrozoodporny-athenas-59-6-x-59-6-cm-nero-lappato-1-44-m2~5902767923743_02c_PL_CP?%24MOB_PREV%24=&%24height=600&%24width=600", 0, 101]],
  // source: https://www.castorama.pl/gres-mrozoodporny-london-egen-60-x-60-cm-gold-black-carving-1-44-m2/5901750727344_CAPL.prd
  ["tile:store:castorama:5901750727344", ["https://media2.castorama.pl/is/image/CastoramaPL/gres-mrozoodporny-london-egen-60-x-60-cm-gold-black-carving-1-44-m2~5901750727344_02c_PL_CP?%24MOB_PREV%24=&%24height=600&%24width=600", 0, 101]],
  // source: https://www.castorama.pl/gres-mrozoodporny-olimpia-60-x-60-cm-czarny-1-44-m2/5902767921329_CAPL.prd
  ["tile:store:castorama:5902767921329", ["https://media2.castorama.pl/is/image/CastoramaPL/gres-mrozoodporny-euroceramika-tiles-olimpia-60-x-60-cm-czarny-1-44-m2-4-szt-~5902767921329_02c_PL_CP?%24MOB_PREV%24=&%24height=600&%24width=600", 0, 101]],
  // source: https://www.castorama.pl/gres-mrozoodporny-szkliwiony-artesano-cerrad-59-7-x-59-7-x-2-cm-black-0-71-m2/5902683179316_CAPL.prd
  ["tile:store:castorama:5902683179316", ["https://media2.castorama.pl/is/image/CastoramaPL/gres-mrozoodporny-szkliwiony-artesano-cerrad-59-7-x-59-7-x-2-cm-black-0-71-m2~5902683179316_02c_PL_CP?%24MOB_PREV%24=&%24height=600&%24width=600", 0, 101]],
  // source: https://www.castorama.pl/gres-mrozoodporny-szkliwiony-atlet-goodhome-60-x-60-cm-black-1-78-m2/5063022738295_CAPL.prd
  ["tile:store:castorama:5063022738295", ["https://media2.castorama.pl/is/image/CastoramaPL/gres-mrozoodporny-szkliwiony-atlet-goodhome-60-x-60-cm-black-1-78-m2~5063022738295_02c?%24MOB_PREV%24=&%24height=600&%24width=600", 0, 101]],
  // source: https://www.castorama.pl/gres-mrozoodporny-szkliwiony-darwin-egen-60-x-120-cm-nero-2-16-m2/5901750728174_CAPL.prd
  ["tile:store:castorama:5901750728174", ["https://media2.castorama.pl/is/image/CastoramaPL/gres-mrozoodporny-szkliwiony-darwin-egen-60-x-120-cm-nero-2-16-m2~5901750728174_02c_PL_CP?%24MOB_PREV%24=&%24height=600&%24width=600", 1, 101]],
  // source: https://www.castorama.pl/gres-mrozoodporny-szkliwiony-darwin-egen-60-x-60-cm-nero-1-44-m2/5901750728167_CAPL.prd
  ["tile:store:castorama:5901750728167", ["https://media2.castorama.pl/is/image/CastoramaPL/gres-mrozoodporny-szkliwiony-darwin-egen-60-x-60-cm-nero-1-44-m2~5901750728167_02c_PL_CP?%24MOB_PREV%24=&%24height=600&%24width=600", 0, 101]],
  // source: https://www.castorama.pl/gres-mrozoodporny-szkliwiony-morphite-egen-60-x-120-cm-black-1-44-m2/5901750726095_CAPL.prd
  ["tile:store:castorama:5901750726095", ["https://media2.castorama.pl/is/image/CastoramaPL/gres-mrozoodporny-szkliwiony-morphite-egen-60-x-120-cm-black-1-44-m2~5901750726095_02c_PL_CP?%24MOB_PREV%24=&%24height=600&%24width=600", 1, 101]],
  // source: https://www.castorama.pl/gres-mrozoodporny-szkliwiony-preto-60-x-120-cm-nero-mat-1-44-m2/5902767923811_CAPL.prd
  ["tile:store:castorama:5902767923811", ["https://media2.castorama.pl/is/image/CastoramaPL/gres-mrozoodporny-szkliwiony-preto-60-x-120-cm-nero-mat-1-44-m2~5902767923811_02c_PL_CP?%24MOB_PREV%24=&%24height=600&%24width=600", 1, 101]],
  // source: https://www.castorama.pl/gres-mrozoodporny-szkliwiony-puro-60-x-120-cm-black-lapato-1-44-m2/5902767924603_CAPL.prd
  ["tile:store:castorama:5902767924603", ["https://media2.castorama.pl/is/image/CastoramaPL/gres-mrozoodporny-szkliwiony-puro-60-x-120-cm-black-lapato-1-44-m2~5902767924603_02c_PL_CP?%24MOB_PREV%24=&%24height=600&%24width=600", 1, 101]],
  // source: https://www.castorama.pl/gres-mrozoodporny-szkliwiony-riva-60-x-120-cm-nero-carving-1-44-m2/5902767924719_CAPL.prd
  ["tile:store:castorama:5902767924719", ["https://media2.castorama.pl/is/image/CastoramaPL/gres-mrozoodporny-szkliwiony-riva-60-x-120-cm-nero-carving-1-44-m2~5902767924719_02c_PL_CP?%24MOB_PREV%24=&%24height=600&%24width=600", 1, 101]],
  // source: https://www.castorama.pl/gres-mrozoodporny-szkliwiony-vanilla-arte-59-8-x-119-8-cm-black-mat/5900199231290_CAPL.prd
  ["tile:store:castorama:5900199231290", ["https://media2.castorama.pl/is/image/CastoramaPL/gres-mrozoodporny-szkliwiony-vanilla-arte-59-8-x-119-8-cm-black-mat~5900199231290_02c_PL_CP?%24MOB_PREV%24=&%24height=600&%24width=600", 1, 101]],
  // source: https://www.castorama.pl/gres-mrozoodporny-szkliwiony-vanilla-arte-59-8-x-59-8-cm-black-mat-1-79-m2/5900199231238_CAPL.prd
  ["tile:store:castorama:5900199231238", ["https://media2.castorama.pl/is/image/CastoramaPL/gres-mrozoodporny-szkliwiony-vanilla-arte-59-8-x-59-8-cm-black-mat-1-79-m2~5900199231238_02c_PL_CP?%24MOB_PREV%24=&%24height=600&%24width=600", 0, 101]],
  // source: https://www.castorama.pl/gres-mrozoodporny-szkliwiony-veneto-arte-59-8-x-119-8-cm-black-1-43-m2/5900199259300_CAPL.prd
  ["tile:store:castorama:5900199259300", ["https://media2.castorama.pl/is/image/CastoramaPL/gres-mrozoodporny-szkliwiony-veneto-arte-59-8-x-119-8-cm-black-1-43-m2~5900199259300_02c_PL_CP?%24MOB_PREV%24=&%24height=600&%24width=600", 0, 101]],
  // source: https://www.castorama.pl/gres-mrozoodporny-szkliwiony-veneto-arte-59-8-x-59-8-cm-black-1-79-m2/5900199259270_CAPL.prd
  ["tile:store:castorama:5900199259270", ["https://media2.castorama.pl/is/image/CastoramaPL/gres-mrozoodporny-szkliwiony-veneto-arte-59-8-x-59-8-cm-black-1-79-m2~5900199259270_02c_PL_CP?%24MOB_PREV%24=&%24height=600&%24width=600", 0, 101]],
  // source: https://www.castorama.pl/gres-mrozoodporny-techniczny-antao-cerrad-30-x-30-cm-black-1-35-m2/5902683179576_CAPL.prd
  ["tile:store:castorama:5902683179576", ["https://media2.castorama.pl/is/image/CastoramaPL/gres-mrozoodporny-techniczny-antao-cerrad-30-x-30-cm-black-1-35-m2~5902683179576_02c_PL_CP?%24MOB_PREV%24=&%24height=600&%24width=600", 0, 101]],
  // source: https://www.castorama.pl/gres-mrozoodporny-vanilla-arte-119-8-x-119-8-cm-black-1-44-m2/5900199231351_CAPL.prd
  ["tile:store:castorama:5900199231351", ["https://media2.castorama.pl/is/image/CastoramaPL/gres-mrozoodporny-vanilla-arte-119-8-x-119-8-cm-black-1-44-m2~5900199231351_02c_PL_CP?%24MOB_PREV%24=&%24height=600&%24width=600", 0, 101]],
  // source: https://www.castorama.pl/gres-tile-60-x-120-cm-tomorrowland-dark-1-44-m2/5904754164009_CAPL.prd
  ["tile:store:castorama:5904754164009", ["https://media2.castorama.pl/is/image/CastoramaPL/gres-tile-60-x-120-cm-tomorrowland-dark-1-44-m2~5904754164009_02c_PL_CP?%24MOB_PREV%24=&%24height=600&%24width=600", 1, 101]],
  // source: https://www.castorama.pl/gres-tile-basalt-60-x-120-cm-basalt-black-1-44-m2/5904754164078_CAPL.prd
  ["tile:store:castorama:5904754164078", ["https://media2.castorama.pl/is/image/CastoramaPL/gres-tile-basalt-60-x-120-cm-basalt-black-1-44-m2~5904754164078_25c_PL_CP?%24MOB_PREV%24=&%24height=600&%24width=600", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/glazura-alphaville-nero-25x40-ceramika-paradyz-83120565.html
  ["tile:store:leroymerlin:83120565", ["https://media.adeo.com/media/2840427/media.png", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/glazura-alphaville-nero-25x40-ceramika-paradyz-94728177.html
  ["tile:store:leroymerlin:94728177", ["https://media.adeo.com/media/5194469/media.jpg", 0, 101]],
  // source: https://www.leroymerlin.pl/produkty/glazura-alphaville-nero-30x60-ceramika-paradyz-85019051.html
  ["tile:store:leroymerlin:85019051", ["https://media.adeo.com/media/3194374/media.png", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/glazura-andaluzja-black-25x36-arte-88487005.html
  ["tile:store:leroymerlin:88487005", ["https://media.adeo.com/media/3702414/media.png", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/glazura-braid-forest-czarno-biala-59-8x119-8-arte-97532261.html
  ["tile:store:leroymerlin:97532261", ["https://media.adeo.com/media/5302631/media.png", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/glazura-elba-black-30-8x60-8-arte-91024950.html
  ["tile:store:leroymerlin:91024950", ["https://media.adeo.com/media/3987710/media.png", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/glazura-mystery-univers-graphit-black-struktura-39-8x119-8-cersanit-92726773.html
  ["tile:store:leroymerlin:92726773", ["https://media.adeo.com/media/4277663/media.png", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/glazura-senza-blac-29-8x74-8-tubadzin-arte-45950632.html
  ["tile:store:leroymerlin:45950632", ["https://media.adeo.com/media/2776130/media.png", 0, 101]],
  // source: https://www.leroymerlin.pl/produkty/glazura-tamoe-nero-9-8x19-8-ceramika-paradyz-44631741.html
  ["tile:store:leroymerlin:44631741", ["https://media.adeo.com/media/2874670/media.png", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-60x120-cm-ceramstic-nesgraf-vein-71227171.html
  ["tile:store:leroymerlin:71227171", ["https://media.adeo.com/media/5506571/media.png", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-alaska-black-60x60-egen-86853183.html
  ["tile:store:leroymerlin:86853183", ["https://media.adeo.com/media/3350061/media.jpg", 0, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-alaska-black-hight-glosy-60x120-egen-86853185.html
  ["tile:store:leroymerlin:86853185", ["https://media.adeo.com/media/3350056/media.jpg", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-albara-black-sugar-60x120-egen-98286209.html
  ["tile:store:leroymerlin:98286209", ["https://media.adeo.com/media/5232910/media.png", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-alice-black-gem-60x120-marmara-89219401.html
  ["tile:store:leroymerlin:89219401", ["https://media.adeo.com/media/3714322/media.png", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-antrax-nero-mat-60x120-saturn-97172974.html
  ["tile:store:leroymerlin:97172974", ["https://media.adeo.com/media/4940294/media.png", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-astro-stella-carving-60x120-ceramstic-92499601.html
  ["tile:store:leroymerlin:92499601", ["https://media.adeo.com/media/4643844/media.png", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-aurora-black-carving-60x120-egen-97120814.html
  ["tile:store:leroymerlin:97120814", ["https://media.adeo.com/media/4940267/media.png", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-belgium-stone-60x120-marmara-82801443.html
  ["tile:store:leroymerlin:82801443", ["https://media.adeo.com/media/3874070/media.png", 0, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-biga-anthracite-59-7x119-7-marmara-82675628.html
  ["tile:store:leroymerlin:82675628", ["https://media.adeo.com/media/2827335/media.png", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-black-golden-poler-60x60-84242863.html
  ["tile:store:leroymerlin:84242863", ["https://media.adeo.com/media/2924962/media.png", 0, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-blackwall-black-59-8x119-8-arte-86921425.html
  ["tile:store:leroymerlin:86921425", ["https://media.adeo.com/media/3362195/media.png", 0, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-blush-black-59-7x119-7-artens-94511920.html
  ["tile:store:leroymerlin:94511920", ["https://media.adeo.com/media/4865434/media.png", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-blush-black-59-7x59-7-86273195.html
  ["tile:store:leroymerlin:86273195", ["https://media.adeo.com/media/3548567/media.png", 0, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-blush-black-59-7x59-7-artens-94511921.html
  ["tile:store:leroymerlin:94511921", ["https://media.adeo.com/media/4867156/media.png", 0, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-combin-arde-poler-60x120-ceramstic-83049364.html
  ["tile:store:leroymerlin:83049364", ["https://media.adeo.com/media/2906157/media.png", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-coria-black-carving-60x120-86512179.html
  ["tile:store:leroymerlin:86512179", ["https://media.adeo.com/media/3241799/media.png", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-eda-nero-60x120-egen-95486001.html
  ["tile:store:leroymerlin:95486001", ["https://media.adeo.com/media/4702527/media.png", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-galactic-black-high-glossy-60x120-gat-i-s015-cersanit-78156422.html
  ["tile:store:leroymerlin:78156422", ["https://media.adeo.com/mkp/01b275e51c8aa97fb7813ef79347b25d/media.jpg", 1, 104]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-gemmari-nero-mat-60x60-ceramstic-91897414.html
  ["tile:store:leroymerlin:91897414", ["https://media.adeo.com/media/4108970/media.png", 0, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-georgia-black-high-glossy-60x120-keros-92719971.html
  ["tile:store:leroymerlin:92719971", ["https://media.adeo.com/media/4354029/media.png", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-hiszpanski-prissmacer-halley-argent-mat-100x100-gat-i-65459197.html
  ["tile:store:leroymerlin:65459197", ["https://media.adeo.com/mkp/cc0d3c9faf300000505367344eaa1f92/media.jpg", 0, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-hiszpanski-prissmacer-halley-argent-mat-60x120-gat-i-94544772.html
  ["tile:store:leroymerlin:94544772", ["https://media.adeo.com/mkp/c8ca5f57b1408a75d47eb4030b2c8932/media.jpg", 1, 103]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-home-2-black-59-8-x-59-8-marazzi-polska-84855441.html
  ["tile:store:leroymerlin:84855441", ["https://media.adeo.com/media/3000260/media.png", 0, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-home-black-60x120-marazzi-polska-92497260.html
  ["tile:store:leroymerlin:92497260", ["https://media.adeo.com/media/4269363/media.png", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-imperia-black-lappato-60x120-92468275.html
  ["tile:store:leroymerlin:92468275", ["https://media.adeo.com/media/5740929/media.png", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-klaro-black-59-7x119-7-artens-85017161.html
  ["tile:store:leroymerlin:85017161", ["https://media.adeo.com/media/3872861/media.png", 0, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-klaro-black-59-7x59-7-artens-85017160.html
  ["tile:store:leroymerlin:85017160", ["https://media.adeo.com/media/3872857/media.png", 0, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-livi-como-black-mat-carving-60x120-gat-i-72080941.html
  ["tile:store:leroymerlin:72080941", ["https://media.adeo.com/mkp/5630e2d82679953e074b2ff3f5e6c08e/media.jpg", 1, 103]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-livi-phenol-nero-mat-carving-60x120-gat-i-72080430.html
  ["tile:store:leroymerlin:72080430", ["https://media.adeo.com/mkp/6eb6516f31f25510ffa5c76df92215df/media.jpg", 1, 103]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-marie-show-black-mat-59-8x119-8-gat-i-cersanit-78158486.html
  ["tile:store:leroymerlin:78158486", ["https://media.adeo.com/mkp/4a2d9c5981592b15bbe30099ecf35f27/media.jpg", 1, 103]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-marie-show-black-mat-59-8x59-8-gat-i-cersanit-78155564.html
  ["tile:store:leroymerlin:78155564", ["https://media.adeo.com/mkp/cb8d1a30ea1658064188a1c085523e60/media.jpg", 0, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-medea-granula-nero-mat-60x120-95554278.html
  ["tile:store:leroymerlin:95554278", ["https://media.adeo.com/media/4745318/media.png", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-mia-black-carving-60x60-egen-98286210.html
  ["tile:store:leroymerlin:98286210", ["https://media.adeo.com/media/5232857/media.png", 0, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-mia-gold-black-60x120-egen-95485999.html
  ["tile:store:leroymerlin:95485999", ["https://media.adeo.com/media/4702559/media.png", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-monolook-black-lappato-119-8x119-8-cersanit-95501256.html
  ["tile:store:leroymerlin:95501256", ["https://media.adeo.com/media/4742967/media.png", 0, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-monolook-black-lappato-59-8x119-8-cersanit-95501257.html
  ["tile:store:leroymerlin:95501257", ["https://media.adeo.com/media/4742966/media.png", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-monolook-black-mat-119-8x119-8-cersanit-95501260.html
  ["tile:store:leroymerlin:95501260", ["https://media.adeo.com/media/4742973/media.png", 0, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-naica-black-mat-60x120-keros-92719968.html
  ["tile:store:leroymerlin:92719968", ["https://media.adeo.com/media/4343796/media.png", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-namibia-black-sugar-60x120-saturn-91337118.html
  ["tile:store:leroymerlin:91337118", ["https://media.adeo.com/media/4031477/media.png", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-nuvia-nero-mat-granilla-60x120-eurocermika-97162855.html
  ["tile:store:leroymerlin:97162855", ["https://media.adeo.com/media/5007055/media.jpg", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-obsidia-black-endless-60x120-eurocermika-97162850.html
  ["tile:store:leroymerlin:97162850", ["https://media.adeo.com/media/5007041/media.jpg", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-olimpia-nero-poler-60x120-82990904.html
  ["tile:store:leroymerlin:82990904", ["https://media.adeo.com/media/2836391/media.png", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-omami-arabeska-33x33-marmara-92638618.html
  ["tile:store:leroymerlin:92638618", ["https://media.adeo.com/media/4288206/media.png", 0, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-onyks-black-high-glossy-60x120-gat-i-s005-cersanit-78156591.html
  ["tile:store:leroymerlin:78156591", ["https://media.adeo.com/mkp/640fd501cfcf3877f2af0cef3d937069/media.jpg", 1, 103]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-onyks-black-high-glossy-60x60-gat-i-cersanit-78138387.html
  ["tile:store:leroymerlin:78138387", ["https://media.adeo.com/mkp/b9d56ac10907c2256ac98c8d386d2cfd/media.jpg", 0, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-palau-poler-59-7x119-7-marmara-84284809.html
  ["tile:store:leroymerlin:84284809", ["https://media.adeo.com/media/3010951/media.png", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-parma-nero-carving-120x120-egen-70577135.html
  ["tile:store:leroymerlin:70577135", ["https://media.adeo.com/media/5465767/media.png", 0, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-parma-nero-carving-60x120-egen-91509438.html
  ["tile:store:leroymerlin:91509438", ["https://media.adeo.com/media/4040215/media.png", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-parma-nero-carving-60x60-egen-89733793.html
  ["tile:store:leroymerlin:89733793", ["https://media.adeo.com/media/3804568/media.jpg", 0, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-pure-black-mat-60-x-120-marmara-92638621.html
  ["tile:store:leroymerlin:92638621", ["https://media.adeo.com/media/4286973/media.png", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-quebo-nero-mat-60x120-95554275.html
  ["tile:store:leroymerlin:95554275", ["https://media.adeo.com/media/4743008/media.png", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-rivier-nero-60x119-5-marmara-86856448.html
  ["tile:store:leroymerlin:86856448", ["https://media.adeo.com/media/3351433/media.png", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-sophie-black-60x120-cm-1-44-m2-prime-ceramics-73578474.html
  ["tile:store:leroymerlin:73578474", ["https://media.adeo.com/media/5652800/media.jpg", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-super-black-60x120-cm-1-44-m2-prime-ceramics-90465236.html
  ["tile:store:leroymerlin:90465236", ["https://media.adeo.com/media/3911137/media.jpg", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-toronto-black-mat-60x60-egen-82693423.html
  ["tile:store:leroymerlin:82693423", ["https://media.adeo.com/media/2898846/media.png", 0, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-unique-black-60x120-egen-87195022.html
  ["tile:store:leroymerlin:87195022", ["https://media.adeo.com/media/3415946/media.jpg", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-univero-black-29-8x29-8-cersanit-82184204.html
  ["tile:store:leroymerlin:82184204", ["https://media.adeo.com/media/2787974/media.png", 0, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-windy-natural-hg-60x120-cm-2-16-m2-prime-ceramics-92194353.html
  ["tile:store:leroymerlin:92194353", ["https://media.adeo.com/media/4217421/media.jpg", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-wloski-antica-ceramica-rubiera-iroc-black-mat-60x120-gat-i-71434769.html
  ["tile:store:leroymerlin:71434769", ["https://media.adeo.com/mkp/b3d236253987d00a6f044bc210a7acaf/media.jpg", 1, 103]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-wloski-dado-ceramica-argos-black-mat-60x120-gat-i-71434750.html
  ["tile:store:leroymerlin:71434750", ["https://media.adeo.com/mkp/fdb037434561ff2d9ee5152b37940c14/media.jpg", 0, 103]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-wloski-dado-ceramica-argos-black-mat-60x60-gat-i-74356466.html
  ["tile:store:leroymerlin:74356466", ["https://media.adeo.com/mkp/0889d6d5f01a0a44feae4c84fe23ecfa/media.jpg", 0, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-wloski-dado-ceramica-charme-black-mat-60x120-gat-i-78511026.html
  ["tile:store:leroymerlin:78511026", ["https://media.adeo.com/mkp/6e8452e1febc5fecafe9406f8b69bf8f/media.jpg", 0, 103]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-wloski-dado-ceramica-charme-black-mat-60x60-gat-i-74340823.html
  ["tile:store:leroymerlin:74340823", ["https://media.adeo.com/mkp/fa01cfc8d3d57cee41b2e1171aa1c243/media.jpg", 0, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-x-stone-black-60x120-cm-1-44-m2-prime-ceramics-73578426.html
  ["tile:store:leroymerlin:73578426", ["https://media.adeo.com/media/5652767/media.jpg", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-x-stone-black-60x120-cm-1-44-m2-prime-ceramics-73578435.html
  ["tile:store:leroymerlin:73578435", ["https://media.adeo.com/media/5652768/media.jpg", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-yaman-negro-lapatto-60x120-keros-95512249.html
  ["tile:store:leroymerlin:95512249", ["https://media.adeo.com/media/4743282/media.png", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-yaman-negro-lappato-carving-60x120-hisatu-95577354.html
  ["tile:store:leroymerlin:95577354", ["https://media.adeo.com/mkp/8840446e4044bdb27dd85e4502e1ba18/media.jpg", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/plytka-scienna-hiszpanska-gayafores-deco-heritage-black-mat-32x62-5-gat-i-17376282.html
  ["tile:store:leroymerlin:17376282", ["https://media.adeo.com/mkp/f690d0dd0e3b99c2c8852f4bcbf58862/media.jpg", 1, 117]],
  // source: https://www.castorama.pl/mozaika-prasowana-altea-ceramika-paradyz-29-8-x-29-8-cm-nero/3663602238423_CAPL.prd
  ["tile:store:castorama:3663602238423", ["https://media2.castorama.pl/is/image/CastoramaPL/mozaika-ceramiczna-paradyz-altea-nero-czarna-29-8-x-29-8-cm-blyszczaca~3663602238423_02c_CP?%24MOB_PREV%24=&%24height=600&%24width=600", 0, 101]],
  // source: https://www.castorama.pl/mozaika-milaino-colours-30-x-30-cm-black/3663602994190_CAPL.prd
  ["tile:store:castorama:3663602994190", ["https://media2.castorama.pl/is/image/CastoramaPL/mozaika-metalowo-szklana-colours-milaino-czarna-30-x-30-cm-blyszczaca~3663602994190_02c?%24MOB_PREV%24=&%24height=600&%24width=600", 0, 128]],
  // source: https://www.castorama.pl/mozaika-rio-negro-30-x-30-cm/5059340637167_CAPL.prd
  ["tile:store:castorama:5059340637167", ["https://media2.castorama.pl/is/image/CastoramaPL/mozaika-szklana-iryda-rio-negro-czarna-30-x-30-cm-blyszczaca~5059340637167_02c_PL_CP?%24MOB_PREV%24=&%24height=600&%24width=600", 0, 101]],
  // source: https://www.castorama.pl/glazura-sabaudia-32-8-x-89-8-cm-black-1-77-m2/5900199215627_CAPL.prd
  ["tile:store:castorama:5900199215627", ["https://media2.castorama.pl/is/image/CastoramaPL/glazura-sabaudia-32-8-x-89-8-cm-black-1-77-m2~5900199215627_02c_PL_CP?%24MOB_PREV%24=&%24height=600&%24width=600", 1, 101]],
  // source: https://www.merkurymarket.pl/produkt/gres-sahara-noir-high-glossy-rekt-60120,101391.html
  ["tile:store:merkurymarket:101391", ["https://www.merkurymarket.pl/gfx/merkurymarket/_thumbs/sklep_oferta/101391/gres_sahara_noir_high_glossy_rekt_60120_v1,a4p0v5ebqFTw4Yiqmplna7JqhX18lJ6j-jpg.webp", 1, 103]],
  // source: https://www.merkurymarket.pl/produkt/gres-maxigen-black-high-glossy-rekt-60120,101392.html
  ["tile:store:merkurymarket:101392", ["https://www.merkurymarket.pl/gfx/merkurymarket/_thumbs/sklep_oferta/101392/gres_maxigen_black_high_glossy_rekt_60120_v1,a4p0v5ebqFTw4Yiqmplna7JqhX18lJ6n-jpg.webp", 1, 103]],
  // source: https://www.merkurymarket.pl/produkt/gres-luxury-negro-59119,108305.html
  ["tile:store:merkurymarket:108305", ["https://www.merkurymarket.pl/gfx/merkurymarket/_thumbs/sklep_oferta/108305/gres_luxury_negro_59119_v1,a4p0v5ebqFTw4Yiqmplna7Jqhnp-kZWo-jpg.webp", 1, 103]],
  // source: https://www.merkurymarket.pl/produkt/gres-maxigen-black-high-glossy-rekt-6060,108329.html
  ["tile:store:merkurymarket:108329", ["https://www.merkurymarket.pl/gfx/merkurymarket/_thumbs/sklep_oferta/108329/gres_maxigen_black_high_glossy_rekt_6060_v1,a4p0v5ebqFTw4Yiqmplna7Jqhnp-kZiq-jpg.webp", 0, 101]],
  // source: https://www.merkurymarket.pl/produkt/gres-black-gold-high-glossy-rekt-6060,108332.html
  ["tile:store:merkurymarket:108332", ["https://www.merkurymarket.pl/gfx/merkurymarket/_thumbs/sklep_oferta/108332/gres_black_gold_high_glossy_rekt_6060_v1,a4p0v5ebqFTw4Yiqmplna7Jqhnp-kZqk-jpg.webp", 0, 101]],
  // source: https://www.merkurymarket.pl/produkt/gres-black-gold-high-glossy-rekt-60120,108333.html
  ["tile:store:merkurymarket:108333", ["https://www.merkurymarket.pl/gfx/merkurymarket/_thumbs/sklep_oferta/108333/gres_black_gold_high_glossy_rekt_60120_v1,a4p0v5ebqFTw4Yiqmplna7Jqhnp-kZqs-jpg.webp", 1, 103]],
  // source: https://www.merkurymarket.pl/produkt/gres-sahara-noir-high-glossy-rekt-6060,108334.html
  ["tile:store:merkurymarket:108334", ["https://www.merkurymarket.pl/gfx/merkurymarket/_thumbs/sklep_oferta/108334/gres_sahara_noir_high_glossy_rekt_6060_v1,a4p0v5ebqFTw4Yiqmplna7Jqhnp-kZum-jpg.webp", 0, 101]],
  // source: https://www.merkurymarket.pl/produkt/gres-kenya-negro-grande-pol-rekt-80160,113663.html
  ["tile:store:merkurymarket:113663", ["https://www.merkurymarket.pl/gfx/merkurymarket/_thumbs/sklep_oferta/113663/gres_kenya_negro_grande_pol_rekt_80160_v1,a4p0v5ebqFTw4Yiqmplna7Jqhnx4kZqj-jpg.webp", 1, 104]],
  // source: https://www.merkurymarket.pl/produkt/gres-tierra-black-60120,114459.html
  ["tile:store:merkurymarket:114459", ["https://www.merkurymarket.pl/gfx/merkurymarket/_thumbs/sklep_oferta/114459/gres_tierra_black_60120_v1,a4p0v5ebqFTw4Yiqmplna7Jqhnx5l5qp-jpg.webp", 0, 101]],
  // source: https://www.merkurymarket.pl/produkt/glazura-floris-black-30-860-8,118174.html
  ["tile:store:merkurymarket:118174", ["https://www.merkurymarket.pl/gfx/merkurymarket/_thumbs/sklep_oferta/118174/glazura_floris_black_30_860_8_v1,a4p0v5ebqFTw4Yiqmplna7Jqhn15kpyr-jpg.webp", 1, 104]],
  // source: https://www.merkurymarket.pl/produkt/glazura-salvia-negro-2060,12210.html
  ["tile:store:merkurymarket:12210", ["https://www.merkurymarket.pl/gfx/merkurymarket/_thumbs/sklep_oferta/12210/glazura_salvia_negro_2060_v1,a4p0v5ebqFTw4Yiqmplna7Jpinp8lper-jpg.webp", 1, 108]],
  // source: https://www.merkurymarket.pl/produkt/glazura-carmen-nero-2550,12586.html
  ["tile:store:merkurymarket:12586", ["https://www.merkurymarket.pl/gfx/merkurymarket/_thumbs/sklep_oferta/12586/glazura_carmen_nero_2550_v1,a4p0v5ebqFTw4Yiqmplna7Jpinp8mJij-jpg.webp", 1, 104]],
  // source: https://www.merkurymarket.pl/produkt/terakota-carmen-nero-29-529-5,12590.html
  ["tile:store:merkurymarket:12590", ["https://www.merkurymarket.pl/gfx/merkurymarket/_thumbs/sklep_oferta/12590/terakota_carmen_nero_29_529_5_v1,a4p0v5ebqFTw4Yiqmplna7Jpinp8mJms-jpg.webp", 0, 104]],
  // source: https://www.merkurymarket.pl/produkt/gres-metropoli-negro-rekt-8080,13628.html
  ["tile:store:merkurymarket:13628", ["https://www.merkurymarket.pl/gfx/merkurymarket/_thumbs/sklep_oferta/13628/gres_metropoli_negro_rekt_8080_v1,a4p0v5ebqFTw4Yiqmplna7Jpinp9mpum-jpg.webp", 0, 101]],
  // source: https://www.merkurymarket.pl/produkt/glazura-aries-negro-2060,13631.html
  ["tile:store:merkurymarket:13631", ["https://www.merkurymarket.pl/gfx/merkurymarket/_thumbs/sklep_oferta/13631/glazura_aries_negro_2060_v1,a4p0v5ebqFTw4Yiqmplna7Jpinp9mpyj-jpg.webp", 1, 108]],
  // source: https://www.merkurymarket.pl/produkt/glazura-medina-negro-2060,13634.html
  ["tile:store:merkurymarket:13634", ["https://www.merkurymarket.pl/gfx/merkurymarket/_thumbs/sklep_oferta/13634/glazura_medina_negro_2060_v1,a4p0v5ebqFTw4Yiqmplna7Jpinp9mpyo-jpg.webp", 1, 108]],
  // source: https://www.merkurymarket.pl/produkt/glazura-carmina-nero-3060,138237.html
  ["tile:store:merkurymarket:138237", ["https://www.merkurymarket.pl/gfx/merkurymarket/_thumbs/sklep_oferta/138237/glazura_carmina_nero_3060_v1,a4p0v5ebqFTw4Yiqmplna7JqiHmAmpij-jpg.webp", 1, 104]],
  // source: https://www.merkurymarket.pl/produkt/gres-nero-pul-119119,150768.html
  ["tile:store:merkurymarket:150768", ["https://www.merkurymarket.pl/gfx/merkurymarket/_thumbs/sklep_oferta/150768/gres_nero_pul_119119_v1,a4p0v5ebqFTw4Yiqmplna7Jqi3t_l5ep-jpg.webp", 0, 111]],
  // source: https://www.merkurymarket.pl/produkt/plytka-elewacyjna-aitana-jet-nero-33-350,152480.html
  ["tile:store:merkurymarket:152480", ["https://www.merkurymarket.pl/gfx/merkurymarket/_thumbs/sklep_oferta/152480/plytka_elewacyjna_aitana_jet_nero_33_350_v1,a4p0v5ebqFTw4Yiqmplna7Jqi3x6l5is-jpg.webp", 1, 112]],
  // source: https://www.merkurymarket.pl/produkt/gres-solace-black-high-glossy-rekt-60120,152876.html
  ["tile:store:merkurymarket:152876", ["https://www.merkurymarket.pl/gfx/merkurymarket/_thumbs/sklep_oferta/152876/gres_solace_black_high_glossy_rekt_60120_v1,a4p0v5ebqFTw4Yiqmplna7Jqi3x7mpWr-jpg.webp", 1, 105]],
  // source: https://www.merkurymarket.pl/produkt/gres-metropoli-negro-rekt-lap-60120,17183.html
  ["tile:store:merkurymarket:17183", ["https://www.merkurymarket.pl/gfx/merkurymarket/_thumbs/sklep_oferta/17183/gres_metropoli_negro_rekt_lap_60120_v1,a4p0v5ebqFTw4Yiqmplna7Jpint4kp2m-jpg.webp", 1, 106]],
  // source: https://www.merkurymarket.pl/produkt/gres-black-marquina-high-glossy-rekt-6060,176859.html
  ["tile:store:merkurymarket:176859", ["https://www.merkurymarket.pl/gfx/merkurymarket/_thumbs/sklep_oferta/176859/gres_black_marquina_high_glossy_rekt_6060_v6,a4p0v5ebqFTw4YiqmplnbKplhnt6mZ2r-jpg.webp", 0, 101]],
  // source: https://www.merkurymarket.pl/produkt/terakota-balmoral-black-6060-pei-2,25140.html
  ["tile:store:merkurymarket:25140", ["https://www.merkurymarket.pl/gfx/merkurymarket/_thumbs/sklep_oferta/25140/terakota_balmoral_black_6060_pei_2_v1,a4p0v5ebqFTw4Yiqmplna7Jpinx5mZyl-jpg.webp", 0, 101]],
  // source: https://www.merkurymarket.pl/produkt/gres-black-marquina-high-glossy-rekt-60120,30018.html
  ["tile:store:merkurymarket:30018", ["https://www.merkurymarket.pl/gfx/merkurymarket/_thumbs/sklep_oferta/30018/gres_black_marquina_high_glossy_rekt_60120_v1,a4p0v5ebqFTw4Yiqmplna7Jpin13k5am-jpg.webp", 1, 104]],
  // source: https://www.merkurymarket.pl/produkt/glazura-hardy-negro-2575,43277.html
  ["tile:store:merkurymarket:43277", ["https://www.merkurymarket.pl/gfx/merkurymarket/_thumbs/sklep_oferta/43277/glazura_hardy_negro_2575_v1,a4p0v5ebqFTw4Yiqmplna7Jpi3mAl5ys-jpg.webp", 1, 105]],
  // source: https://www.merkurymarket.pl/produkt/gres-metropoli-negro-6060,47339.html
  ["tile:store:merkurymarket:47339", ["https://www.merkurymarket.pl/gfx/merkurymarket/_thumbs/sklep_oferta/47339/gres_metropoli_negro_6060_v1,a4p0v5ebqFTw4Yiqmplna7Jpi3p8mJqj-jpg.webp", 0, 101]],
  // source: https://www.merkurymarket.pl/produkt/gres-slab-negro-60120,47344.html
  ["tile:store:merkurymarket:47344", ["https://www.merkurymarket.pl/gfx/merkurymarket/_thumbs/sklep_oferta/47344/gres_slab_negro_60120_v1,a4p0v5ebqFTw4Yiqmplna7Jpi3p8mJuj-jpg.webp", 1, 104]],
  // source: https://www.merkurymarket.pl/produkt/glazura-slab-negro-3090,51480.html
  ["tile:store:merkurymarket:51480", ["https://www.merkurymarket.pl/gfx/merkurymarket/_thumbs/sklep_oferta/51480/glazura_slab_negro_3090_v1,a4p0v5ebqFTw4Yiqmplna7Jpi3t4mpWs-jpg.webp", 1, 104]],
  // source: https://www.merkurymarket.pl/produkt/glazura-gamma-czarna-blyszczaca-19-819-8,6595.html
  ["tile:store:merkurymarket:6595", ["https://www.merkurymarket.pl/gfx/merkurymarket/_thumbs/sklep_oferta/6595/glazura_gamma_czarna_blyszczaca_19_819_8_v1,a4p0v5ebqFTw4Yiqmplna7Jpinp4kZ2p-jpg.webp", 0, 101]],
  // source: https://www.merkurymarket.pl/produkt/gres-patchwork-clover-black-pattern-29-829-8,69446.html
  ["tile:store:merkurymarket:69446", ["https://www.merkurymarket.pl/gfx/merkurymarket/_thumbs/sklep_oferta/69446/gres_patchwork_clover_black_pattern_29_829_8_v1,a4p0v5ebqFTw4Yiqmplna7JpjHl6l5Wq-jpg.webp", 0, 101]],
  // source: https://www.merkurymarket.pl/produkt/gres-patchwork-vertigo-black-29-829-8,69448.html
  ["tile:store:merkurymarket:69448", ["https://www.merkurymarket.pl/gfx/merkurymarket/_thumbs/sklep_oferta/69448/gres_patchwork_vertigo_black_29_829_8_v1,a4p0v5ebqFTw4Yiqmplna7JpjHl6l5ap-jpg.webp", 0, 101]],
  // source: https://www.merkurymarket.pl/produkt/gres-patchwork-naomi-black-29-829-8,69449.html
  ["tile:store:merkurymarket:69449", ["https://www.merkurymarket.pl/gfx/merkurymarket/_thumbs/sklep_oferta/69449/gres_patchwork_naomi_black_29_829_8_v1,a4p0v5ebqFTw4Yiqmplna7JpjHl6l5el-jpg.webp", 0, 101]],
  // source: https://www.leroymerlin.pl/produkty/mexen-blaze-nero-gres-szkliwiony-rekt-g1-plytka-podlogowo-scienna-120-x-60-cm-carving-tl420-120-060-01-97094202.html
  ["tile:store:leroymerlin:97094202", ["https://media.adeo.com/mkp/fa3df3d3747330cfe179e43024f78965/media.jpg", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/bauhome-czarna-20x20-cm-plytka-podlogowa-z-efektem-hydrauliki-w-nowoczesnym-stylu-94993749.html
  ["tile:store:leroymerlin:94993749", ["https://media.adeo.com/mkp/8b014237c464ec9b0674a1f839161d55/media.jpg", 0, 101]],
  // source: https://www.leroymerlin.pl/produkty/mexen-vennisa-nero-gres-szkliwiony-rekt-g1-plytka-podlogowo-scienna-120-x-60-cm-carving-tl426-120-060-03-97094725.html
  ["tile:store:leroymerlin:97094725", ["https://media.adeo.com/mkp/f0a02a058ad5ae610902721a025edc7b/media.jpg", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/mexen-dimona-nero-gres-szkliwiony-rekt-g1-plytka-podlogowo-scienna-120-x-60-cm-mat-tl321-120-060-00-97093141.html
  ["tile:store:leroymerlin:97093141", ["https://media.adeo.com/mkp/a2d20b377b565bf5a0fee631607cc805/media.jpg", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/mexen-flamingo-black-gres-szkliwiony-rekt-g1-plytka-podlogowo-scienna-120-x-60-cm-wysoki-polysk-tl215-120-060-00-97094947.html
  ["tile:store:leroymerlin:97094947", ["https://media.adeo.com/mkp/68223df7d0f9167a50998c806e31a8e2/media.jpg", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/mexen-netiva-nero-gres-szkliwiony-rekt-g1-plytka-podlogowo-scienna-120-x-60-cm-mat-tl316-120-060-04-97093708.html
  ["tile:store:leroymerlin:97093708", ["https://media.adeo.com/mkp/5d66784134da1f34474750e840088e05/media.jpg", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/mexen-eminet-black-gres-szkliwiony-rekt-g1-plytka-podlogowo-scienna-120-x-60-cm-wysoki-polysk-tl201-120-060-00-97094313.html
  ["tile:store:leroymerlin:97094313", ["https://media.adeo.com/mkp/5e007f4b678af6fc7d0167ccedfcb8c5/media.jpg", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/mexen-quetta-nero-gres-szkliwiony-rekt-g1-plytka-podlogowo-scienna-120-x-60-cm-polysk-tl136-120-060-03-97094822.html
  ["tile:store:leroymerlin:97094822", ["https://media.adeo.com/mkp/24128bdb20f7bd09a1328ed6278f8652/media.jpg", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/mexen-orlo-black-gres-szkliwiony-rekt-g1-plytka-podlogowo-scienna-120-x-60-cm-wysoki-polysk-tl211-120-060-00-97094632.html
  ["tile:store:leroymerlin:97094632", ["https://media.adeo.com/mkp/e1111ba67ff6dff9badc391ffc11f8f0/media.jpg", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/mexen-leeds-nero-gres-szkliwiony-rekt-g1-plytka-podlogowo-scienna-120-x-60-cm-carving-tl410-120-060-03-97094030.html
  ["tile:store:leroymerlin:97094030", ["https://media.adeo.com/mkp/efb06e74be8ecad7022025ffebb8b411/media.jpg", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/mexen-brazilian-black-gres-szkliwiony-rekt-g1-plytka-podlogowo-scienna-120-x-60-cm-wysoki-polysk-tl209-120-060-00-97094676.html
  ["tile:store:leroymerlin:97094676", ["https://media.adeo.com/mkp/f24db812b8deb1822292fc5c39ac37df/media.jpg", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/mexen-megnum-black-gres-szkliwiony-rekt-g1-plytka-podlogowo-scienna-120-x-60-cm-carving-tl342-120-060-01-97093312.html
  ["tile:store:leroymerlin:97093312", ["https://media.adeo.com/mkp/f0d5d9ef84501f9f99cee48cca2e4762/media.jpg", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/mexen-simba-black-gres-szkliwiony-rekt-g1-plytka-podlogowo-scienna-120-x-60-cm-wysoki-polysk-tl210-120-060-00-97093866.html
  ["tile:store:leroymerlin:97093866", ["https://media.adeo.com/mkp/f33272fbd5ff0e8b7370985eaff20f8a/media.jpg", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/mexen-sintra-black-gres-szkliwiony-rekt-g1-plytka-podlogowo-scienna-120-x-60-cm-wysoki-polysk-tl204-120-060-00-97092930.html
  ["tile:store:leroymerlin:97092930", ["https://media.adeo.com/mkp/c1f7f97e971846c09f7a652a2f49e5cd/media.jpg", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/mexen-inspira-nero-gres-szkliwiony-rekt-g1-plytka-podlogowo-scienna-120-x-60-cm-mat-tl303-120-060-06-97094345.html
  ["tile:store:leroymerlin:97094345", ["https://media.adeo.com/mkp/07a6cf534df7e72a90d4661d0946197f/media.jpg", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/mexen-egeo-nero-gres-szkliwiony-rekt-g1-plytka-podlogowo-scienna-120-x-60-cm-carving-tl415-120-060-00-97094596.html
  ["tile:store:leroymerlin:97094596", ["https://media.adeo.com/mkp/ebbe34bd63ca236caacb8e69456c767d/media.jpg", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/mexen-tunisia-nero-gres-szkliwiony-rekt-g1-plytka-podlogowo-scienna-120-x-60-cm-mat-tl307-120-060-03-97094772.html
  ["tile:store:leroymerlin:97094772", ["https://media.adeo.com/mkp/ce8eac0d2e2f491721eb0d46296e465b/media.jpg", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/mexen-merison-black-gres-szkliwiony-rekt-g1-plytka-podlogowo-scienna-120-x-60-cm-wysoki-polysk-tl203-120-060-00-97094790.html
  ["tile:store:leroymerlin:97094790", ["https://media.adeo.com/mkp/ca2dcbe88663225cc57173defcdd88f2/media.jpg", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/mexen-kamen-nero-gres-szkliwiony-rekt-g1-plytka-podlogowo-scienna-120-x-60-cm-mat-tl335-120-060-03-97093536.html
  ["tile:store:leroymerlin:97093536", ["https://media.adeo.com/mkp/35236034f5f6cc706125990ea27ce4a6/media.jpg", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/mexen-district-nero-gres-szkliwiony-rekt-g1-plytka-podlogowo-scienna-120-x-60-cm-mat-tl308-120-060-03-97094840.html
  ["tile:store:leroymerlin:97094840", ["https://media.adeo.com/mkp/132eaf3d4ce71159e32b01058eb997bf/media.jpg", 1, 101]],
  // source: https://www.leroymerlin.pl/produkty/plytki-zellige-bejmat-15-5-cm-marokanskie-plytki-w-kolorze-czarnym-1-m2-plytki-scienne-podlogowe-95329548.html
  ["tile:store:leroymerlin:95329548", ["https://media.adeo.com/mkp/c54a5e4c194da2b739cc464f14bcf241/media.jpg", 1, 127]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-eco-fantastic-anthracite-mat-59-8x119-8-gat-i-74356045.html
  ["tile:store:leroymerlin:74356045", ["https://media.adeo.com/mkp/5a4bbf83454136632d9dca53a663f5d1/media.jpg", 1, 104]],
  // source: https://www.castorama.pl/mozaika-genovia-colours-30-x-30-cm-czarna/3663602994237_CAPL.prd
  ["genovia-mosaic", ["https://media2.castorama.pl/is/image/CastoramaPL/mozaika-szklana-colours-genovia-czarna-szara-29-5-x-29-5-cm-blyszczaca~3663602994237_02c?%24MOB_PREV%24=&%24height=600&%24width=600", 0, 136]],
  // source: https://www.castorama.pl/glazura-scarlet-ceramika-paradyz-29-8-x-89-8-cm-nero-1-07-m2/5902610514098_CAPL.prd
  ["tile:store:castorama:5902610514098", ["https://media2.castorama.pl/is/image/CastoramaPL/glazura-scarlet-ceramika-paradyz-29-8-x-89-8-cm-nero-1-07-m2~5902610514098_02i_CP?%24MOB_PREV%24=&%24height=600&%24width=600", 1, 114, {"image":"https://media2.castorama.pl/is/image/CastoramaPL/glazura-scarlet-ceramika-paradyz-29-8-x-89-8-cm-nero-1-07-m2~5902610514098_21c_CP?%24MOB_PREV%24=&%24height=600&%24width=600"}]],
  // source: https://www.leroymerlin.pl/produkty/glazura-premium-z-efektem-zellige-polysk-10x10-cm-manacor-czarny-75304648.html
  ["tile:store:leroymerlin:75304648", ["https://media.adeo.com/mkp/f154207faf9d19a415d0a47c35b241a0/media.jpg", 0, 100, {"image":"https://media.adeo.com/mkp/fc3a3f98be38e9bfe18bb60731e34dcd/media.jpg","area":[0.5,0.596,0.178]}]],
  // source: https://www.leroymerlin.pl/produkty/glazura-premium-z-efektem-zellige-spekana-powierzchnia-polysk-10x10-cm-menorca-black-95072334.html
  ["tile:store:leroymerlin:95072334", ["https://media.adeo.com/mkp/9925504b747aa44ca4746025050c6dc4/media.jpg", 0, 100, {"image":"https://media.adeo.com/mkp/2463494b66b89379e6cbbf8ecadbcf8c/media.jpg","area":[0.872,0.5,0.224]}]],
  // source: https://www.leroymerlin.pl/produkty/glazura-premium-z-satynowym-wykonczeniem-10x10-cm-mallorca-czarny-75681937.html
  ["tile:store:leroymerlin:75681937", ["https://media.adeo.com/mkp/0271747e21ed20ed98070b4460291432/media.jpg", 0, 100, {"image":"https://media.adeo.com/mkp/55e5a0af5032f59968abf5ed0fcea960/media.jpg","area":[0.556,0.35,0.226]}]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-hiszpanski-gayafores-heritage-black-mat-33-15x33-15-gat-i-17376240.html
  ["tile:store:leroymerlin:17376240", ["https://media.adeo.com/mkp/15497284de204b084f93a4863d96ce69/media.jpg", 0, 101, {"image":"https://media.adeo.com/mkp/2d4654fa907b7047aa281dea96e622d9/media.jpg"}]],
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-vesario-patchwork-black-mat-42x42-gat-i-cersanit-78157791.html
  ["tile:store:leroymerlin:78157791", ["https://media.adeo.com/mkp/61042268b5e98e2c5056f3fe4c3c0168/media.jpg", 0, 101]],
  // source: https://www.leroymerlin.pl/produkty/plytka-scienna-do-wnetrz-format-wydluzony-czarna-blyszczaca-5x40-cm-bali-black-hat-95072302.html
  ["tile:store:leroymerlin:95072302", ["https://media.adeo.com/mkp/6dc2e7a3129da8da2ad383ec51cbf21c/media.jpg", 0, 100, {"image":"https://media.adeo.com/mkp/c9a35dfbb349e24392b017d37f6886a3/media.jpg","area":[0.318,0.22,0.038]}]],
  // source: https://www.leroymerlin.pl/produkty/plytka-scienna-do-wnetrz-z-reliefem-matowa-czarna-11-5x23-cm-jaipur-storm-72318669.html
  ["tile:store:leroymerlin:72318669", ["https://media.adeo.com/mkp/0def80c6773e0aba5d0c52b5f24aec92/media.jpg", 0, 103, {"image":"https://media.adeo.com/mkp/27a1f4ca91e68c7a33844ea153983e96/media.jpg"}]],
  // source: https://www.merkurymarket.pl/produkt/gres-avigion-black-white-5858,209887.html
  ["tile:store:merkurymarket:209887", ["https://www.merkurymarket.pl/gfx/merkurymarket/_thumbs/sklep_oferta/209887/gres_avigion_black_white_5858_v1,a4p0v5ebqFTw4YiqmplnbK9li3Z5mpir-jpg.webp", 0, 101]],
  // source: https://www.leroymerlin.pl/produkty/plytki-hydrauliczne-cementowe-jasmin-bialo-czarne-20-x-20-cm-opakowanie-24-sztuki-0-96-m2-91904459.html
  ["tile:store:leroymerlin:91904459", ["https://media.adeo.com/mkp/eb78d5f8d1c1f41c038eb530e7cebb7b/media.jpg", 0, 100, {"area":[0.503,0.29,0.42]}]],
  // source: https://www.leroymerlin.pl/produkty/matowa-plytka-porcelanowa-o-efekcie-hydraulicznych-wzorow-district-figures-black-20x20-cm-91664440.html
  ["tile:store:leroymerlin:91664440", ["https://media.adeo.com/mkp/c54d9c7b7b6ba0986dfd5b07d1d7e855/media.jpg", 0, 101, {"image":"https://media.adeo.com/mkp/1caa716abe2e10510c0cbce8164d4f29/media.jpg"}]],
  // source: https://www.leroymerlin.pl/produkty/plytki-hydrauliczne-cementowe-coal-czarny-20-x-20-cm-opakowanie-24-sztuki-0-96-m2-91904421.html
  ["tile:store:leroymerlin:91904421", ["https://media.adeo.com/mkp/51c2beaf83e787739c279500d7be5e84/media.jpg", 0, 100, {"area":[0.503,0.29,0.42]}]],
  // source: https://www.leroymerlin.pl/produkty/plytki-hydrauliczne-cementowe-lines-bialo-czarne-20-x-20-cm-opakowanie-24-sztuki-0-96-m2-91904423.html
  ["tile:store:leroymerlin:91904423", ["https://media.adeo.com/mkp/80456667d48b7e8e7b20ce4a81134dbd/media.jpg", 0, 100, {"area":[0.503,0.29,0.42]}]],
  // source: https://www.leroymerlin.pl/produkty/plytki-hydrauliczne-cementowe-stem-czarne-szare-pomaranczowo-czerwone-20-x-20-cm-opakowanie-24-sztuki-0-96-m2-91904449.html
  ["tile:store:leroymerlin:91904449", ["https://media.adeo.com/mkp/e224db9ceb49e9b98318d399a352ba60/media.jpg", 0, 100, {"area":[0.503,0.29,0.42]}]],
  // source: https://www.leroymerlin.pl/produkty/plytki-hydrauliczne-cementowe-victoria-szaro-czarne-20-x-20-cm-opakowanie-24-sztuki-0-96-m2-91904450.html
  ["tile:store:leroymerlin:91904450", ["https://media.adeo.com/mkp/d5509caf04b73d816966fb768153fae9/media.jpg", 0, 100, {"area":[0.503,0.29,0.42]}]],
  // source: https://www.leroymerlin.pl/produkty/plytka-podlogowa-hiszpanska-superceramica-hidraulicos-poole-black-mat-45x45-gat-i-78510271.html
  ["tile:store:leroymerlin:78510271", ["https://media.adeo.com/mkp/a74ec88d1cbb0a503861a0e92db0a2ab/media.jpg", 0, 101]],
  // source: https://www.leroymerlin.pl/produkty/plytki-hydrauliczne-cementowe-geometry-szaro-czarne-20-x-20-cm-opakowanie-24-sztuki-0-96-m2-91904407.html
  ["tile:store:leroymerlin:91904407", ["https://media.adeo.com/mkp/51f8bebb3fdf607c4ca0ddba159885a2/media.jpg", 0, 100, {"area":[0.503,0.29,0.42]}]],
  // source: https://www.leroymerlin.pl/produkty/plytki-hydrauliczne-cementowe-victoria-zlamana-biel-czarny-i-szary-20-x-20-cm-opakowanie-24-sztuki-0-96-m2-91904409.html
  ["tile:store:leroymerlin:91904409", ["https://media.adeo.com/mkp/176f42bdd538d020f14a8e2f231f0546/media.jpg", 0, 100, {"area":[0.503,0.29,0.42]}]],
  // source: https://www.leroymerlin.pl/produkty/plytki-hydrauliczne-cementowe-lattice-ciemnoniebieskie-biale-i-czarne-20-x-20-cm-opakowanie-24-sztuki-0-96-m2-91904433.html
  ["tile:store:leroymerlin:91904433", ["https://media.adeo.com/mkp/e97dee6810fa2c62ecc793270a3bf6c7/media.jpg", 0, 100, {"area":[0.503,0.29,0.42]}]],
  // source: https://www.leroymerlin.pl/produkty/plytki-hydrauliczne-cementowe-retro-szaro-czarne-20-x-20-cm-opakowanie-24-sztuki-0-96-m2-91904411.html
  ["tile:store:leroymerlin:91904411", ["https://media.adeo.com/mkp/14b5ba53dc4531913c61c7807afbe971/media.jpg", 0, 100, {"area":[0.503,0.29,0.42]}]],
  // source: https://www.leroymerlin.pl/produkty/plytka-premium-z-gresu-porcelanowego-w-jednolitym-czarnym-kolorze-o-efekcie-hydraulicznej-dekoracji-matowa-black-20x20-cm-91038550.html
  ["tile:store:leroymerlin:91038550", ["https://media.adeo.com/mkp/831fe49c0cdb43e94d0ec5658ca50ee1/media.jpg", 0, 101, {"image":"https://media.adeo.com/mkp/fa9b175ec1e59c2f09c1303e340238de/media.jpg"}]],
  // source: https://www.leroymerlin.pl/produkty/plytki-hydrauliczne-cementowe-chess-szaro-czarne-20-x-20-cm-opakowanie-24-sztuki-0-96-m2-91904406.html
  ["tile:store:leroymerlin:91904406", ["https://media.adeo.com/mkp/9c38aebad68320bc49310c085070d765/media.jpg", 0, 100, {"area":[0.503,0.29,0.42]}]],
  // source: https://www.leroymerlin.pl/produkty/plytka-porcelanowa-premium-o-efekcie-hydraulicznych-wzorow-forma-black-20x20-cm-92231872.html
  ["tile:store:leroymerlin:92231872", ["https://media.adeo.com/mkp/785c4680eced291d1f47fd49e2749533/media.jpg", 0, 101, {"image":"https://media.adeo.com/mkp/67474572b0711e57dc35f26434db95f2/media.jpg"}]],
  // source: https://www.leroymerlin.pl/produkty/zellige-blackberry-patchwork-plytek-zellige-w-kolorze-nere-10-10-cm-100-szt-1-m2-plytki-scienne-do-lazienek-i-kuchni-95264265.html
  ["tile:store:leroymerlin:95264265", ["https://media.adeo.com/mkp/c79bb43aadc0dbf477bb0ffd2bfe0979/media.jpg", 0, 100, {"area":[0.496,0.497,0.303]}]],
  // source: https://www.leroymerlin.pl/produkty/plytka-mini-metro-premium-z-gresu-porcelanowego-do-wnetrz-i-na-zewnatrz-beret-coal-5x15-cm-mat-94537459.html
  ["tile:store:leroymerlin:94537459", ["https://media.adeo.com/mkp/94a1d6da60d6c12746e1d99d648580ff/media.png", 1, 100, {"image":"https://media.adeo.com/mkp/6d4aac723047df8d66516a5a37764528/media.png","area":[0.499,0.447,0.307]}]],
]);
