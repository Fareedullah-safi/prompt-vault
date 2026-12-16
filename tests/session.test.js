import test from "node:test";
import assert from "node:assert/strict";
import { startVault, resumeVault, forgetVault } from "../lib/browser-session.js";
import { newKey, importVault, prepareWrite, readPrompt, newId } from "../lib/vault.js";
function account() {
  const session = {user:{id:newId()},browserWrap:newKey(),fingerprint:null,envelope:null};
  globalThis.window = {crypto};
  const cache = new Map();
  globalThis.localStorage = {getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k)};
  globalThis.fetch = async (url,options)=>{
    assert.equal(url,"/api/auth/me");
    if (options.method === "POST") {
      const {owner,envelope,fingerprint} = JSON.parse(options.body);
      assert.equal(session.user.id,owner);
      assert.match(envelope.box,/^v1\.[A-Za-z0-9+/]{16}\.[A-Za-z0-9+/]{1387}=$/);
      assert.match(envelope.salt,/^[A-Za-z0-9+/]{22}==$/);
      Object.assign(session,{envelope,fingerprint});
    }
    return Response.json(session);
  };
  return session;
}
test("signup, reload, logout and new session preserve encrypted prompts",async()=>{
  const s=account(), id=s.user.id, pass=newKey();
  assert.ok(await startVault(pass,id));
  const fields={title:"Example title",content:"Example text",description:"Demo",category:"Tests"};
  const stored=await prepareWrite(await resumeVault(),newId(),fields);
  assert.equal((await readPrompt(await resumeVault(),stored)).title,fields.title);
  s.browserWrap=newKey();
  await assert.rejects(resumeVault());
  forgetVault();
  await assert.rejects(resumeVault());
  await assert.rejects(startVault("wrong",id));
  assert.ok(await startVault(pass,id));
  assert.equal((await readPrompt(await resumeVault(),stored)).content,fields.content);
});
test("one-time upgrade of previous private key",async()=>{
  const s=account(), id=s.user.id, pass=newKey(), old=newKey();
  s.fingerprint=(await importVault(old,id)).fingerprint;
  assert.equal(await startVault(pass,id),false);
  await assert.rejects(startVault(pass,id,newKey()));
  assert.ok(await startVault(pass,id,old));
  forgetVault();
  assert.ok(await startVault(pass,id));
  assert.equal((await resumeVault()).fingerprint,s.fingerprint);
});
