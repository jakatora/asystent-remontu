import assert from 'node:assert/strict';
import {test} from 'node:test';
import {formatCurrency, formatCurrencyShort, roundMoney} from '../../shared/lib/currency';
import {formatGrosze} from './priceDisplay';
import {buildShareText} from '../../components/project/helpers';

const plain = (value:string) => value.replace(/\s/g, ' ');

test('missing or invalid estimate amounts never look like confirmed zero costs',()=>{
  for(const value of [null, undefined, NaN, Infinity, -Infinity, '12', false]) {
    assert.equal(formatCurrency(value as number), '—');
    assert.equal(formatCurrencyShort(value as number), '—');
  }
  assert.equal(plain(formatCurrency(0)), '0,00 zł');
  assert.equal(formatCurrencyShort(0), '0 zł');
});

test('reference costs and confirmed retailer prices share Polish notation without dropping grosze',()=>{
  for(const grosze of [0, 1, 123, 50784, 150784, 1234567, -123]) {
    assert.equal(formatCurrency(grosze/100), formatGrosze(grosze));
  }
  assert.equal(plain(formatCurrency(12345.67)), '12 345,67 zł');
});

test('English formatting keeps the PLN currency and uses the selected notation',()=>{
  assert.equal(plain(formatCurrency(1507.84, 'PLN', 'en-GB')), 'PLN 1,507.84');
  assert.equal(plain(formatCurrency(-1.23, 'PLN', 'en-GB')), '-PLN 1.23');
  assert.equal(plain(formatCurrency(10, 'EUR', 'pl-PL')), '10,00 €');
});

test('compact Polish amounts preserve their sign and comma and cannot hide invalid values',()=>{
  assert.equal(formatCurrencyShort(1500), '1,5 tys. zł');
  assert.equal(formatCurrencyShort(-1500), '-1,5 tys. zł');
  assert.equal(formatCurrencyShort(99), '99 zł');
});

test('presentation does not change calculation rounding or stored numeric amounts',()=>{
  const cost=123.456;
  formatCurrency(cost);
  assert.equal(cost,123.456);
  assert.equal(roundMoney(cost),123.46);
  assert.equal(roundMoney(-123.456),-123.46);
});

test('shared shopping totals follow the chosen language and keep a missing total unknown',()=>{
  const translate=(_key:string,params?:Record<string,string|number>)=>String(params?.total??'');
  const pl=plain(buildShareText('Remont',[],[],1234.56,0,0,translate,'pl'));
  const en=plain(buildShareText('Renovation',[],[],1234.56,0,0,translate,'en'));
  assert.ok(pl.includes('1234,56 zł'));
  assert.ok(en.includes('PLN 1,234.56'));
  assert.ok(buildShareText('Remont',[],[],NaN,0,0,translate,'pl').includes('—'));
});
