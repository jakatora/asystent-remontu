import test from 'node:test';
import assert from 'node:assert/strict';
import {receiptSuggestion} from './receipt';
test('OCR nie księguje podatku ani nie zgaduje niejednoznacznej sumy',()=>{
  assert.equal(receiptSuggestion('Sklep\nSUMA PTU 23,00\nSUMA PLN 123,00\n2026-11-30').amount,12300);
  assert.equal(receiptSuggestion('SUMA PLN 123,00\nDO ZAPŁATY 125,00').amount,null);
  assert.equal(receiptSuggestion('VAT 23,00\nKARTA 123,00').amount,null);
  assert.equal(receiptSuggestion('DO ZAPŁATY\n150,25 PLN\n30.11.2026').date,'2026-11-30');
  assert.equal(receiptSuggestion('SUMA PLN 150,25').amount,15025);
});
