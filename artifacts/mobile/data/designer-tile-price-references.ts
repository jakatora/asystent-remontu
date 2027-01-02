import type { TileOffer } from '@/features/room-designer/tile-offers';

// Secondary evidence. Never feed these rows to the automatic pack price importer.
// The selling unit or the amount for the measured area needs confirmation.
export const TILE_PRICE_REFERENCES: readonly TileOffer[] = [
  // source: https://www.castorama.pl/glazura-borneo-32-8-x-89-8-cm-dekor/5059340725895_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/glazura-borneo-32-8-x-89-8-cm-dekor/5059340725895_CAPL.prd","fetchedAt":"2027-01-02","store":"castorama","sku":"5059340725895","currency":"PLN","pack":1.8,"count":6,"unit":"szt.","value":99.98},
  // source: https://www.castorama.pl/glazura-etnic-ceramika-paradyz-25-x-75-cm-bezowa-struktura/3663602306863_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/glazura-etnic-ceramika-paradyz-25-x-75-cm-bezowa-struktura/3663602306863_CAPL.prd","fetchedAt":"2027-01-02","store":"castorama","sku":"3663602306863","currency":"PLN","pack":1.3,"count":7,"unit":"szt.","value":23.98},
  // source: https://www.castorama.pl/glazura-frost-bianco-ceramika-paradyz-29-8-x-89-8-cm-dekor-polerowany/5063022533814_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/glazura-frost-bianco-ceramika-paradyz-29-8-x-89-8-cm-dekor-polerowany/5063022533814_CAPL.prd","fetchedAt":"2027-01-02","store":"castorama","sku":"5063022533814","currency":"PLN","pack":1.07,"count":4,"unit":"szt.","value":66.98},
  // source: https://www.castorama.pl/glazura-kalahari-ceramika-paradyz-25-x-75-cm-wood-dekor/3663602348481_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/glazura-kalahari-ceramika-paradyz-25-x-75-cm-wood-dekor/3663602348481_CAPL.prd","fetchedAt":"2027-01-02","store":"castorama","sku":"3663602348481","currency":"PLN","pack":1.3,"count":7,"unit":"szt.","value":25.98},
  // source: https://www.castorama.pl/gres-lumiere-60-x-120-cm-classic-leaf-dekor/5063022515650_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/gres-lumiere-60-x-120-cm-classic-leaf-dekor/5063022515650_CAPL.prd","fetchedAt":"2027-01-02","store":"castorama","sku":"5063022515650","currency":"PLN","pack":1.44,"count":2,"unit":"szt.","value":168},
  // source: https://www.castorama.pl/gres-lumiere-foglia-60-x-120-cm-doro-dekor/5063022515667_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/gres-lumiere-foglia-60-x-120-cm-doro-dekor/5063022515667_CAPL.prd","fetchedAt":"2027-01-02","store":"castorama","sku":"5063022515667","currency":"PLN","pack":1.44,"count":2,"unit":"szt.","value":168},
  // source: https://www.castorama.pl/gres-mrozoodporny-szkliwiony-puro-60-x-120-cm-black-lapato-1-44-m2/5902767924603_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/gres-mrozoodporny-szkliwiony-puro-60-x-120-cm-black-lapato-1-44-m2/5902767924603_CAPL.prd","fetchedAt":"2027-01-02","store":"castorama","sku":"5902767924603","currency":"PLN","pack":1.44,"count":2,"unit":"opak.","value":224.36,"priceM2":158},
  // source: https://www.castorama.pl/gres-mrozoodporny-szkliwiony-voltor-goodhome-33-x-33-cm-beige-1-415-m2/5036581058395_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/gres-mrozoodporny-szkliwiony-voltor-goodhome-33-x-33-cm-beige-1-415-m2/5036581058395_CAPL.prd","fetchedAt":"2027-01-02","store":"castorama","sku":"5036581058395","currency":"PLN","pack":1.41,"count":13,"unit":"opak.","value":84.87,"priceM2":59.98},
  // source: https://www.castorama.pl/gres-mrozoodporny-szkliwiony-voltor-goodhome-33-x-33-cm-brown-1-415-m2/5036581058357_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/gres-mrozoodporny-szkliwiony-voltor-goodhome-33-x-33-cm-brown-1-415-m2/5036581058357_CAPL.prd","fetchedAt":"2027-01-02","store":"castorama","sku":"5036581058357","currency":"PLN","pack":1.41,"count":13,"unit":"opak.","value":84.87,"priceM2":59.98},
  // source: https://www.castorama.pl/gres-mrozoodporny-szkliwiony-voltor-goodhome-33-x-33-cm-grafitowy-1-415-m2/5036581058333_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/gres-mrozoodporny-szkliwiony-voltor-goodhome-33-x-33-cm-grafitowy-1-415-m2/5036581058333_CAPL.prd","fetchedAt":"2027-01-02","store":"castorama","sku":"5036581058333","currency":"PLN","pack":1.41,"count":13,"unit":"opak.","value":84.87,"priceM2":59.98},
  // source: https://www.castorama.pl/gres-mrozoodporny-szkliwiony-voltor-goodhome-33-x-33-cm-ochra-1-415-m2/5036581058371_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/gres-mrozoodporny-szkliwiony-voltor-goodhome-33-x-33-cm-ochra-1-415-m2/5036581058371_CAPL.prd","fetchedAt":"2027-01-02","store":"castorama","sku":"5036581058371","currency":"PLN","pack":1.41,"count":13,"unit":"opak.","value":84.87,"priceM2":59.98},
  // source: https://www.leroymerlin.pl/produkty/glazura-cotton-white-20x60-cm-artens-82667279.html
  {"sourceUrl":"https://www.leroymerlin.pl/produkty/glazura-cotton-white-20x60-cm-artens-82667279.html","fetchedAt":"2027-01-02","store":"leroymerlin","sku":"82667279","currency":"PLN","pack":1.08,"count":9,"unit":"szt.","value":47.51,"priceM2":43.99},
];
