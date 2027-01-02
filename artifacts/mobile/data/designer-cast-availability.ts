// Reviewed primary offers only. A missing buy button is not a withdrawal.
// A new import or an incompatible carton takes precedence over a stale check.
import type { TileOffer } from '@/features/room-designer/tile-offers';

export const CAST_PRICE_CHECKS: readonly TileOffer[] = [
  // source: https://www.castorama.pl/glazura-trentie-goodhome-10-x-20-cm-black-glossy-1-m2/5063022656490_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/glazura-trentie-goodhome-10-x-20-cm-black-glossy-1-m2/5063022656490_CAPL.prd","sku":"5063022656490","store":"castorama","fetchedAt":"2027-01-02","value":59.98,"priceM2":59.98,"pack":1,"count":50,"unit":"opak.","currency":"PLN"},
  // source: https://www.castorama.pl/glazura-trentie-goodhome-10-x-20-cm-black-merable-1-m2/5063022639349_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/glazura-trentie-goodhome-10-x-20-cm-black-merable-1-m2/5063022639349_CAPL.prd","sku":"5063022639349","store":"castorama","fetchedAt":"2027-01-02","value":59.98,"priceM2":59.98,"pack":1,"count":50,"unit":"opak.","currency":"PLN"},
  // source: https://www.castorama.pl/glazura-birr-25-x-40-cm-white-1-5-m2/5063022639226_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/glazura-birr-25-x-40-cm-white-1-5-m2/5063022639226_CAPL.prd","sku":"5063022639226","store":"castorama","fetchedAt":"2027-01-02","value":74.97,"priceM2":49.98,"pack":1.5,"count":15,"unit":"opak.","currency":"PLN"},
  // source: https://www.castorama.pl/glazura-goodhome-hopi-29-8-x-59-8-cm-white-1-25-m2/5059340766638_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/glazura-goodhome-hopi-29-8-x-59-8-cm-white-1-25-m2/5059340766638_CAPL.prd","sku":"5059340766638","store":"castorama","fetchedAt":"2027-01-02","value":82.48,"priceM2":65.98,"pack":1.25,"count":7,"unit":"opak.","currency":"PLN"},
  // source: https://www.castorama.pl/glazura-montano-29-8-x-59-8-cm-biala-1-25-m2/5063022039446_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/glazura-montano-29-8-x-59-8-cm-biala-1-25-m2/5063022039446_CAPL.prd","sku":"5063022039446","store":"castorama","fetchedAt":"2027-01-02","value":81.23,"priceM2":64.98,"pack":1.25,"count":7,"unit":"opak.","currency":"PLN"},
  // source: https://www.castorama.pl/gres-rava-goodhome-30-x-30-cm-brown-1-35-m2/5063022581655_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/gres-rava-goodhome-30-x-30-cm-brown-1-35-m2/5063022581655_CAPL.prd","sku":"5063022581655","store":"castorama","fetchedAt":"2027-01-02","value":70.17,"priceM2":51.98,"pack":1.35,"count":15,"unit":"opak.","currency":"PLN"},
  // source: https://www.castorama.pl/gres-rava-goodhome-30-x-30-cm-grafit-1-35-m2/5063022581426_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/gres-rava-goodhome-30-x-30-cm-grafit-1-35-m2/5063022581426_CAPL.prd","sku":"5063022581426","store":"castorama","fetchedAt":"2027-01-02","value":70.17,"priceM2":51.98,"pack":1.35,"count":15,"unit":"opak.","currency":"PLN"},
  // source: https://www.castorama.pl/gres-rava-goodhome-30-x-30-cm-grey-1-35-m2/5063022581211_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/gres-rava-goodhome-30-x-30-cm-grey-1-35-m2/5063022581211_CAPL.prd","sku":"5063022581211","store":"castorama","fetchedAt":"2027-01-02","value":70.17,"priceM2":51.98,"pack":1.35,"count":15,"unit":"opak.","currency":"PLN"},
  // source: https://www.castorama.pl/gres-mrozoodporny-fauno-goodhome-braz-mat-1-6-m2/5063022849052_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/gres-mrozoodporny-fauno-goodhome-braz-mat-1-6-m2/5063022849052_CAPL.prd","sku":"5063022849052","store":"castorama","fetchedAt":"2027-01-02","value":84.77,"priceM2":52.98,"pack":1.6,"count":9,"unit":"opak.","currency":"PLN"},
  // source: https://www.castorama.pl/gres-marjo-goodhome-30-x-30-cm-beige-1-62-m2/5063022581150_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/gres-marjo-goodhome-30-x-30-cm-beige-1-62-m2/5063022581150_CAPL.prd","sku":"5063022581150","store":"castorama","fetchedAt":"2027-01-02","value":89.07,"priceM2":54.98,"pack":1.62,"count":18,"unit":"opak.","currency":"PLN"},
  // source: https://www.castorama.pl/gres-marjo-goodhome-30-x-30-cm-brown-1-62-m2/5063022581631_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/gres-marjo-goodhome-30-x-30-cm-brown-1-62-m2/5063022581631_CAPL.prd","sku":"5063022581631","store":"castorama","fetchedAt":"2027-01-02","value":89.07,"priceM2":54.98,"pack":1.62,"count":18,"unit":"opak.","currency":"PLN"},
  // source: https://www.castorama.pl/gres-cory-goodhome-59-8-x-59-8-cm-graphit-1-07-m2/5063022883117_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/gres-cory-goodhome-59-8-x-59-8-cm-graphit-1-07-m2/5063022883117_CAPL.prd","sku":"5063022883117","store":"castorama","fetchedAt":"2027-01-02","value":66.32,"priceM2":61.98,"pack":1.07,"count":3,"unit":"opak.","currency":"PLN"},
  // source: https://www.castorama.pl/gres-mrozoodporny-szkliwiony-goro-goodhome-30-x-60-cm-bezowy-1-62-m2/5063022039392_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/gres-mrozoodporny-szkliwiony-goro-goodhome-30-x-60-cm-bezowy-1-62-m2/5063022039392_CAPL.prd","sku":"5063022039392","store":"castorama","fetchedAt":"2027-01-02","value":102.03,"priceM2":62.98,"pack":1.62,"count":9,"unit":"opak.","currency":"PLN"},
  // source: https://www.castorama.pl/gres-mrozoodporny-szkliwiony-goro-goodhome-30-x-60-cm-brazowy-1-62-m2/5063022039385_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/gres-mrozoodporny-szkliwiony-goro-goodhome-30-x-60-cm-brazowy-1-62-m2/5063022039385_CAPL.prd","sku":"5063022039385","store":"castorama","fetchedAt":"2027-01-02","value":102.03,"priceM2":62.98,"pack":1.62,"count":9,"unit":"opak.","currency":"PLN"},
  // source: https://www.castorama.pl/gres-mrozoodporny-szkliwiony-goro-goodhome-30-x-60-cm-szary-1-62-m2/5063022039378_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/gres-mrozoodporny-szkliwiony-goro-goodhome-30-x-60-cm-szary-1-62-m2/5063022039378_CAPL.prd","sku":"5063022039378","store":"castorama","fetchedAt":"2027-01-02","value":102.03,"priceM2":62.98,"pack":1.62,"count":9,"unit":"opak.","currency":"PLN"},
  // source: https://www.castorama.pl/gres-mrozoodporny-szkliwiony-goro-goodhome-15-5-x-62-cm-brazowy-1-34-m2/5063022039361_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/gres-mrozoodporny-szkliwiony-goro-goodhome-15-5-x-62-cm-brazowy-1-34-m2/5063022039361_CAPL.prd","sku":"5063022039361","store":"castorama","fetchedAt":"2027-01-02","value":85.73,"priceM2":63.98,"pack":1.34,"count":14,"unit":"opak.","currency":"PLN"},
  // source: https://www.castorama.pl/gres-mrozoodporny-szkliwiony-goro-goodhome-15-5-x-62-cm-szary-1-34-m2/5063022039354_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/gres-mrozoodporny-szkliwiony-goro-goodhome-15-5-x-62-cm-szary-1-34-m2/5063022039354_CAPL.prd","sku":"5063022039354","store":"castorama","fetchedAt":"2027-01-02","value":85.73,"priceM2":63.98,"pack":1.34,"count":14,"unit":"opak.","currency":"PLN"},
  // source: https://www.castorama.pl/gres-mrozoodporny-ilia-goodhome-59-8-x-9-8-cm-brown-mat-0-94-m2/5063022849175_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/gres-mrozoodporny-ilia-goodhome-59-8-x-9-8-cm-brown-mat-0-94-m2/5063022849175_CAPL.prd","sku":"5063022849175","store":"castorama","fetchedAt":"2027-01-02","value":72.36,"priceM2":76.98,"pack":0.94,"count":16,"unit":"opak.","currency":"PLN"},
  // source: https://www.castorama.pl/gres-taba-goodhome-40-x-40-cm-beige-1-6-m2/5063022581204_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/gres-taba-goodhome-40-x-40-cm-beige-1-6-m2/5063022581204_CAPL.prd","sku":"5063022581204","store":"castorama","fetchedAt":"2027-01-02","value":126.37,"priceM2":78.98,"pack":1.6,"count":10,"unit":"opak.","currency":"PLN"},
  // source: https://www.castorama.pl/gres-mrozoodporny-szkliwiony-ashford-goodhome-59-8-x-59-8-cm-grey-1-07-m2/5057741437249_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/gres-mrozoodporny-szkliwiony-ashford-goodhome-59-8-x-59-8-cm-grey-1-07-m2/5057741437249_CAPL.prd","sku":"5057741437249","store":"castorama","fetchedAt":"2027-01-02","value":102.7,"priceM2":95.98,"pack":1.07,"count":3,"unit":"opak.","currency":"PLN"},
  // source: https://www.castorama.pl/gres-mrozoodporny-szkliwiony-goro-goodhome-20-x-120-cm-brazowy-1-2-m2/5063022039408_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/gres-mrozoodporny-szkliwiony-goro-goodhome-20-x-120-cm-brazowy-1-2-m2/5063022039408_CAPL.prd","sku":"5063022039408","store":"castorama","fetchedAt":"2027-01-02","value":109.18,"priceM2":90.98,"pack":1.2,"count":5,"unit":"opak.","currency":"PLN"},
  // source: https://www.castorama.pl/gres-mrozoodporny-szkliwiony-goro-goodhome-20-x-120-cm-kremowy-1-2-m2/5063022089083_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/gres-mrozoodporny-szkliwiony-goro-goodhome-20-x-120-cm-kremowy-1-2-m2/5063022089083_CAPL.prd","sku":"5063022089083","store":"castorama","fetchedAt":"2027-01-02","value":109.18,"priceM2":90.98,"pack":1.2,"count":5,"unit":"opak.","currency":"PLN"},
  // source: https://www.castorama.pl/gres-mrozoodporny-szkliwiony-litchou-goodhome-79-7-x-79-7-cm-anthracite-1-27-m2/5063022567864_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/gres-mrozoodporny-szkliwiony-litchou-goodhome-79-7-x-79-7-cm-anthracite-1-27-m2/5063022567864_CAPL.prd","sku":"5063022567864","store":"castorama","fetchedAt":"2027-01-02","value":114.27,"priceM2":89.98,"pack":1.27,"count":2,"unit":"opak.","currency":"PLN"},
  // source: https://www.castorama.pl/gres-edera-saturn-20-x-120-cm-honey-mat-1-2-m2/5904754164047_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/gres-edera-saturn-20-x-120-cm-honey-mat-1-2-m2/5904754164047_CAPL.prd","sku":"5904754164047","store":"castorama","fetchedAt":"2027-01-02","value":119.98,"priceM2":99.98,"pack":1.2,"count":5,"unit":"opak.","currency":"PLN"},
  // source: https://www.castorama.pl/glazura-trentie-goodhome-10-x-20-cm-blue-glossy-1-m2/5063022644695_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/glazura-trentie-goodhome-10-x-20-cm-blue-glossy-1-m2/5063022644695_CAPL.prd","sku":"5063022644695","store":"castorama","fetchedAt":"2027-01-02","value":59.98,"priceM2":59.98,"pack":1,"count":50,"unit":"opak.","currency":"PLN"},
  // source: https://www.castorama.pl/glazura-trentie-goodhome-10-x-20-cm-light-grey-1-m2/5063022639394_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/glazura-trentie-goodhome-10-x-20-cm-light-grey-1-m2/5063022639394_CAPL.prd","sku":"5063022639394","store":"castorama","fetchedAt":"2027-01-02","value":59.98,"priceM2":59.98,"pack":1,"count":50,"unit":"opak.","currency":"PLN"},
  // source: https://www.castorama.pl/glazura-urca-goodhome-29-7-x-60-cm-bezowa-1-25-m2/5036581067465_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/glazura-urca-goodhome-29-7-x-60-cm-bezowa-1-25-m2/5036581067465_CAPL.prd","sku":"5036581067465","store":"castorama","fetchedAt":"2027-01-02","value":87.48,"priceM2":69.98,"pack":1.25,"count":7,"unit":"opak.","currency":"PLN"},
  // source: https://www.castorama.pl/glazura-urca-goodhome-29-7-x-60-cm-jasnoszara-1-25-m2/5036581067496_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/glazura-urca-goodhome-29-7-x-60-cm-jasnoszara-1-25-m2/5036581067496_CAPL.prd","sku":"5036581067496","store":"castorama","fetchedAt":"2027-01-02","value":87.48,"priceM2":69.98,"pack":1.25,"count":7,"unit":"opak.","currency":"PLN"},
  // source: https://www.castorama.pl/glazura-bhilai-30-x-60-cm-szary-1-44-m2/5036581067649_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/glazura-bhilai-30-x-60-cm-szary-1-44-m2/5036581067649_CAPL.prd","sku":"5036581067649","store":"castorama","fetchedAt":"2027-01-02","value":86.37,"priceM2":59.98,"pack":1.44,"count":8,"unit":"opak.","currency":"PLN"},
];

export const CAST_AVAILABILITY: readonly { sourceUrl: string; sku: string; store: 'castorama'; fetchedAt: string; status: 'retired' | 'local' | 'check' }[] = [
  // source: https://www.castorama.pl/gres-mrozoodporny-vanilla-arte-119-8-x-119-8-cm-black-1-44-m2/5900199231351_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/gres-mrozoodporny-vanilla-arte-119-8-x-119-8-cm-black-1-44-m2/5900199231351_CAPL.prd","sku":"5900199231351","store":"castorama","fetchedAt":"2027-01-02","status":"local"},
  // source: https://www.castorama.pl/glazura-glina-goodhome-9-7-x-29-7-cm-black-0-98-m2/5036581063153_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/glazura-glina-goodhome-9-7-x-29-7-cm-black-0-98-m2/5036581063153_CAPL.prd","sku":"5036581063153","store":"castorama","fetchedAt":"2027-01-02","status":"retired"},
  // source: https://www.castorama.pl/glazura-cecina-30-x-60-cm-white-beige/5063022022554_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/glazura-cecina-30-x-60-cm-white-beige/5063022022554_CAPL.prd","sku":"5063022022554","store":"castorama","fetchedAt":"2027-01-02","status":"retired"},
  // source: https://www.castorama.pl/gres-lomero-ceramstic-60-x-60-cm-bialy-mat-1-44-m2-30-kg/5907180100610_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/gres-lomero-ceramstic-60-x-60-cm-bialy-mat-1-44-m2-30-kg/5907180100610_CAPL.prd","sku":"5907180100610","store":"castorama","fetchedAt":"2027-01-02","status":"check"},
  // source: https://www.castorama.pl/gres-mrozoodporny-szkliwiony-prince-60-x-60-cm-white-lappato-1-44-m2/5059340818672_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/gres-mrozoodporny-szkliwiony-prince-60-x-60-cm-white-lappato-1-44-m2/5059340818672_CAPL.prd","sku":"5059340818672","store":"castorama","fetchedAt":"2027-01-02","status":"retired"},
  // source: https://www.castorama.pl/gres-montana-egen-60-x-120-cm-white-poler-2-16-m2/5901750724954_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/gres-montana-egen-60-x-120-cm-white-poler-2-16-m2/5901750724954_CAPL.prd","sku":"5901750724954","store":"castorama","fetchedAt":"2027-01-02","status":"check"},
  // source: https://www.castorama.pl/glazura-viesta-30-x-60-cm-bialy-polysk-1-44-m2/5902610503702_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/glazura-viesta-30-x-60-cm-bialy-polysk-1-44-m2/5902610503702_CAPL.prd","sku":"5902610503702","store":"castorama","fetchedAt":"2027-01-02","status":"check"},
  // source: https://www.castorama.pl/gres-mrozoodporny-techniczny-h200-30-x-30-cm-szary-1-62-m2/5057741444230_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/gres-mrozoodporny-techniczny-h200-30-x-30-cm-szary-1-62-m2/5057741444230_CAPL.prd","sku":"5057741444230","store":"castorama","fetchedAt":"2027-01-02","status":"check"},
  // source: https://www.castorama.pl/gres-mrozoodporny-szkliwiony-kancoun-goodhome-59-8-x-119-8-cm-light-grey-2-14m2/5059340950969_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/gres-mrozoodporny-szkliwiony-kancoun-goodhome-59-8-x-119-8-cm-light-grey-2-14m2/5059340950969_CAPL.prd","sku":"5059340950969","store":"castorama","fetchedAt":"2027-01-02","status":"check"},
  // source: https://www.castorama.pl/gres-mrozoodporny-konkrete-goodhome-29-7-x-59-8-cm-anthracite-1-24-m2/3663602850076_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/gres-mrozoodporny-konkrete-goodhome-29-7-x-59-8-cm-anthracite-1-24-m2/3663602850076_CAPL.prd","sku":"3663602850076","store":"castorama","fetchedAt":"2027-01-02","status":"retired"},
  // source: https://www.castorama.pl/gres-mrozoodporny-hektor-60-x-60-cm-taupe-0-72-m2/5901503217979_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/gres-mrozoodporny-hektor-60-x-60-cm-taupe-0-72-m2/5901503217979_CAPL.prd","sku":"5901503217979","store":"castorama","fetchedAt":"2027-01-02","status":"retired"},
  // source: https://www.castorama.pl/gres-mrozoodporny-szkliwiony-hydrolic-design-4-colours-20-x-20-cm-circle4-b-w-1-m2/3663602677680_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/gres-mrozoodporny-szkliwiony-hydrolic-design-4-colours-20-x-20-cm-circle4-b-w-1-m2/3663602677680_CAPL.prd","sku":"3663602677680","store":"castorama","fetchedAt":"2027-01-02","status":"retired"},
  // source: https://www.castorama.pl/gres-mrozoodporny-szkliwiony-voltor-goodhome-33-x-33-cm-ochra-1-415-m2/5036581058371_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/gres-mrozoodporny-szkliwiony-voltor-goodhome-33-x-33-cm-ochra-1-415-m2/5036581058371_CAPL.prd","sku":"5036581058371","store":"castorama","fetchedAt":"2027-01-02","status":"check"},
  // source: https://www.castorama.pl/glazura-vernisse-goodhome-10-x-10-cm-cloud-0-84-m2/5036581063450_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/glazura-vernisse-goodhome-10-x-10-cm-cloud-0-84-m2/5036581063450_CAPL.prd","sku":"5036581063450","store":"castorama","fetchedAt":"2027-01-02","status":"local"},
  // source: https://www.castorama.pl/glazura-vernisse-goodhome-7-5-x-15-cm-mal-blue-0-9-m2/5036581063429_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/glazura-vernisse-goodhome-7-5-x-15-cm-mal-blue-0-9-m2/5036581063429_CAPL.prd","sku":"5036581063429","store":"castorama","fetchedAt":"2027-01-02","status":"local"},
  // source: https://www.castorama.pl/glazura-vernisse-goodhome-7-5-x-15-cm-mine-red-0-9-m2/5036581063405_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/glazura-vernisse-goodhome-7-5-x-15-cm-mine-red-0-9-m2/5036581063405_CAPL.prd","sku":"5036581063405","store":"castorama","fetchedAt":"2027-01-02","status":"local"},
  // source: https://www.castorama.pl/glazura-vernisse-goodhome-10-x-10-cm-mal-blue-0-84-m2/5036581063481_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/glazura-vernisse-goodhome-10-x-10-cm-mal-blue-0-84-m2/5036581063481_CAPL.prd","sku":"5036581063481","store":"castorama","fetchedAt":"2027-01-02","status":"local"},
  // source: https://www.castorama.pl/glazura-vernisse-goodhome-10-x-10-cm-mine-red-0-84-m2/5036581063467_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/glazura-vernisse-goodhome-10-x-10-cm-mine-red-0-84-m2/5036581063467_CAPL.prd","sku":"5036581063467","store":"castorama","fetchedAt":"2027-01-02","status":"local"},
  // source: https://www.castorama.pl/glazura-vernisse-goodhome-10-x-10-cm-silve-gray-0-84-m2/5036581063474_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/glazura-vernisse-goodhome-10-x-10-cm-silve-gray-0-84-m2/5036581063474_CAPL.prd","sku":"5036581063474","store":"castorama","fetchedAt":"2027-01-02","status":"local"},
  // source: https://www.castorama.pl/glazura-vernisse-goodhome-7-5-x-30-1-cm-cloud-0-92-m2/5036581063283_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/glazura-vernisse-goodhome-7-5-x-30-1-cm-cloud-0-92-m2/5036581063283_CAPL.prd","sku":"5036581063283","store":"castorama","fetchedAt":"2027-01-02","status":"local"},
  // source: https://www.castorama.pl/glazura-vernisse-goodhome-7-5-x-30-1-cm-chalk-0-92-m2/5036581063290_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/glazura-vernisse-goodhome-7-5-x-30-1-cm-chalk-0-92-m2/5036581063290_CAPL.prd","sku":"5036581063290","store":"castorama","fetchedAt":"2027-01-02","status":"local"},
  // source: https://www.castorama.pl/glazura-vernisse-goodhome-7-5-x-30-1-cm-mis-blue-0-92-m2/5036581063306_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/glazura-vernisse-goodhome-7-5-x-30-1-cm-mis-blue-0-92-m2/5036581063306_CAPL.prd","sku":"5036581063306","store":"castorama","fetchedAt":"2027-01-02","status":"local"},
];
