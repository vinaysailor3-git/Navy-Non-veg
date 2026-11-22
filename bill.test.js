import test from 'node:test';
import assert from 'node:assert/strict';
import {customerWhatsAppNumber} from './bill.js';

test('customer WhatsApp accepts local, leading-zero and India international mobile numbers',()=>{
 for(const input of ['9081219157','09081219157','+91 90812 19157','919081219157']){
  assert.equal(customerWhatsAppNumber(input),'919081219157');
 }
});
test('customer WhatsApp rejects missing, malformed and non-mobile destinations',()=>{
 for(const input of ['', '123', '1234567890', '9081219157?text=test', 'abc9081219157', '+1 234 567 8901']){
  assert.equal(customerWhatsAppNumber(input),null);
 }
});
