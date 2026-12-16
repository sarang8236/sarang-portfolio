import {test} from 'node:test';
import assert from 'node:assert/strict';
import {safeUrl,publicKeyAllowed,validateUpload} from '../src/security.js';
import {normalizeContent,initial,applyV4Updates} from '../src/data.js';

test('safe HTTPS links survive',()=>assert.equal(safeUrl('https://example.com/path'),'https://example.com/path'));
for (const value of ['javascript:alert(1)','data:text/html,hello','http://example.com','https://user:pass@example.com','//example.com',null,{}]) test(`reject unsafe link ${String(value)}`,()=>assert.equal(safeUrl(value),''));
const jwt=role=>`x.${Buffer.from(JSON.stringify({role})).toString('base64url')}.x`;
test('publishable and legacy anon keys only',()=>{assert.ok(publicKeyAllowed('sb_publishable_example'));assert.ok(publicKeyAllowed(jwt('anon')));assert.equal(publicKeyAllowed(jwt('service_role')),false);assert.equal(publicKeyAllowed('sb_secret_example'),false);assert.equal(publicKeyAllowed('broken'),false);});
test('normalizes malformed database records',()=>{const c=normalizeContent({profile:{name:42,about:{}},projects:[null,{},'bad',{id:'same',title:5},{id:'same',title:'b'}],skills:{}});assert.equal(c.profile.name,'42');assert.equal(c.profile.about,undefined);assert.equal(c.projects.length,3);assert.equal(new Set(c.projects.map(x=>x.id)).size,3);assert.deepEqual(c.skills,[]);});
test('prototype keys and malformed root are handled',()=>{assert.equal(Object.hasOwn(normalizeContent(JSON.parse('{"profile":{"__proto__":"bad"}}')).profile,'__proto__'),false);assert.deepEqual(normalizeContent(null).projects,[]);});
test('seed content remains unchanged',()=>assert.deepEqual(normalizeContent(initial),initial));
test('content update remains idempotent',()=>assert.deepEqual(applyV4Updates(applyV4Updates(initial)),applyV4Updates(initial)));
test('reject invalid MIME and spoofed files',async()=>{await assert.rejects(validateUpload(new File(['not an image'],'fake.png',{type:'image/png'}),'image'));await assert.rejects(validateUpload(new File(['x'],'x.html',{type:'text/html'}),'file'));});
test('accept PDF and PNG signatures',async()=>{await validateUpload(new File(['%PDF-1.7'],'a.pdf',{type:'application/pdf'}),'pdf');await validateUpload(new File([Uint8Array.from([137,80,78,71,13,10,26,10])],'a.png',{type:'image/png'}),'image');});
