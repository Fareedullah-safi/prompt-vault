// Exercise the route handler with in-memory substitutes for auth and MongoDB.
import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import {importVault,newKey,newId,prepareWrite,readPrompt} from "../lib/vault.js";

test("locked migration checks ownership, PIN and version before replacing plaintext",async()=>{
  const source = await readFile(new URL("../lib/prompt-api.js",import.meta.url),"utf8");
  const owner = newId(), id = newId(), vault = await importVault(newKey(),owner);
  const fields = {title:"old prompt",content:"private",description:"test",category:"General"};
  const record = {...fields,isLocked:true,lockCodeHash:await bcrypt.hash("1234",4),updatedAt:new Date(),_id:id};
  const collection = {
    findOne:async filter=>String(filter.userId)===owner && String(filter._id)===id ? record:null,
    updateOne:async (filter,update)=>{
      assert.equal(filter.updatedAt,record.updatedAt);
      assert.equal(filter.box.$exists,false);
      for (const k of Object.keys(update.$unset)) delete record[k];
      Object.assign(record,update.$set);
      return {modifiedCount:1};
    }
  };
  const handle = Function("mongoose","bcrypt","getCurrentUser","Prompt","User",
    source.replace(/^import .*$/gm,"").replace("export async function","async function")+"\nreturn handle;")
    (mongoose,bcrypt,async()=>({id:owner}),{collection},{exists:async()=>true});
  const call = (body,action="update")=>handle({json:async()=>body},{params:{id}},action);
  const body = {...await prepareWrite(vault,id,{...fields,lockCode:"1234"}),migrate:true,updatedAt:record.updatedAt.toISOString(),code:"1234"};
  assert.equal((await call(fields,"create")).status,404);
  assert.equal((await call({...fields,id},"create")).status,400);
  assert.equal((await call({...body,code:"2222"})).status,403);
  assert.equal((await call({...body,updatedAt:"old"})).status,409);
  assert.equal((await call(body)).status,200);
  for(const key of [...Object.keys(fields),"lockCodeHash","isLocked"]) assert.ok(!(key in record));
  const result=await (await call({},"get")).json();
  assert.equal((await readPrompt(vault,result.prompt)).title,fields.title);
  assert.equal((await call(body)).status,409);
});
