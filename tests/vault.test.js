import test from "node:test";
import assert from "node:assert/strict";
import { newKey, newId, importVault, prepareWrite, readPrompt, unlockContent } from "../lib/vault.js";

const secret = newKey();
const vault = await importVault(secret, "owner");
const id = newId();
const fields = {title:"My secret title", description:"Hidden notes", category:"private category", content:"دری 🟢\nsecret prompt"};
const payload = await prepareWrite(vault, id, fields);

test("all text stays out of the request and survives a fresh key import", async () => {
  for (const text of Object.values(fields)) assert.ok(!JSON.stringify(payload).includes(text));
  assert.ok(!JSON.stringify(payload).includes(secret));
  const out = await readPrompt(await importVault(secret,"owner"),payload);
  for (const k in fields) assert.equal(out[k],fields[k]);
  assert.notEqual(payload.box,(await prepareWrite(vault,id,fields)).box);
});
test("reject a different key, owner, id or modified ciphertext",async()=>{
  await assert.rejects(readPrompt(await importVault(newKey(),"owner"),payload));
  await assert.rejects(readPrompt(await importVault(secret,"other"),payload));
  await assert.rejects(readPrompt(vault,{...payload,id:newId()}));
  const box = payload.box.slice(0,24)+(payload.box[24]==="a"?"b":"a")+payload.box.slice(25);
  await assert.rejects(readPrompt(vault,{...payload,box}));
});
test("PIN survives reload and bad PIN fails",async()=>{
  const body = await prepareWrite(vault,id,{...fields,lockCode:"0234"});
  assert.deepEqual(Object.keys(body),["id","box","fingerprint"]);
  const out = await readPrompt(vault,body);
  assert.equal(out.content,null);
  await assert.rejects(unlockContent(vault,out,"1234"));
  assert.equal(await unlockContent(vault,out,"0234"),fields.content);
});
test("max length Unicode with PIN fits API",async()=>{
  const body = await prepareWrite(vault,id,{...fields,content:"د".repeat(30000),lockCode:"0303"});
  assert.ok(body.box.length < 400000);
});
