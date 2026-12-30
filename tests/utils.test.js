import test from 'node:test';
import assert from 'node:assert/strict';
import { escapeHtml, generateUniqueId, highlightArabicText, normalizeArabic, sanitizeForFirestore } from '../src/js/utils.js';

test('normalizes Arabic spelling and diacritics', () => {
  assert.equal(normalizeArabic('إِمْتِحَانَى'), 'امتحاني');
  assert.equal(normalizeArabic('مدرسة'), 'مدرسه');
});
test('escapes HTML special characters', () => {
  assert.equal(escapeHtml('<script>alert("x")</script>'), '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
});
test('highlights matches without HTML injection', () => {
  assert.equal(highlightArabicText('<script>مُراجعة</script>', 'مراجعه'), '&lt;script&gt;<mark>مُراجعة</mark>&lt;/script&gt;');
});
test('removes undefined recursively for Firestore', () => {
  assert.deepEqual(sanitizeForFirestore({a:1,b:undefined,n:{x:undefined,y:2},list:[1,undefined,null]}), {a:1,n:{y:2},list:[1,null]});
});
test('creates unique prefixed identifiers', () => {
  const a = generateUniqueId('test'), b = generateUniqueId('test');
  assert.match(a, /^test-/);
  assert.notEqual(a,b);
});
