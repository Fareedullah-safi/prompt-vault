import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { getCurrentUser } from "@/lib/auth";
import Prompt from "@/models/Prompt";
import User from "@/models/User";

const reply = (value, status = 200) => Response.json(value, {status, headers:{"Cache-Control":"private, no-store"}});
const fail = (message, status = 400) => reply({message}, status);
const missing = () => fail("Prompt not found.",404);

function present(doc, detail = false) {
  const record = {id:String(doc._id), createdAt:doc.createdAt, updatedAt:doc.updatedAt};
  if (Object.hasOwn(doc,"box")) return {...record, box:doc.box};
  const isLocked = Boolean(doc.isLocked || doc.lockCodeHash);
  return {...record, legacy:true, title:doc.title, description:doc.description ?? "",
    category:doc.category ?? "General", isLocked, content:detail && !isLocked ? doc.content : null};
}

export async function handle(request, context, action) {
  try {
    const user = await getCurrentUser();
    if (!user) return fail("Please sign in.",401);
    const userId = new mongoose.Types.ObjectId(user.id);
    const db = Prompt.collection;
    if (action === "list") {
      const docs = await db.find({userId},{projection:{content:0}}).sort({updatedAt:-1}).toArray();
      return reply({prompts:docs.map(doc=>present(doc))});
    }
    const body = ["create","update","unlock"].includes(action) ? await request.json() : {};
    const id = action === "create" ? body?.id : (await context.params).id;
    if (typeof id !== "string" || !/^[a-f0-9]{24}$/.test(id)) return missing();
    const filter = {_id:new mongoose.Types.ObjectId(id),userId};
    if (action === "delete") {
      return (await db.deleteOne(filter)).deletedCount ? reply({ok:true}) : missing();
    }
    const doc = action === "create" ? null : await db.findOne(filter);
    if (action !== "create" && !doc) return missing();
    if (action === "get") return reply({prompt:present(doc,true)});
    const legacy = doc && !Object.hasOwn(doc,"box");
    if (action === "unlock" && !legacy) return fail("Unlock encrypted prompts in your browser.");
    if (legacy && (doc.isLocked || doc.lockCodeHash)) {
      if (typeof body?.code !== "string" || !/^\d{4}$/.test(body.code) || !doc.lockCodeHash ||
          !(await bcrypt.compare(body.code,doc.lockCodeHash))) return fail("Incorrect code.",403);
    }
    if (action === "unlock") return reply({content:doc.content});
    const box = body?.box;
    if (typeof box !== "string" || box.length > 400000 ||
        !/^v1\.[A-Za-z0-9+/]{16}\.[A-Za-z0-9+/]+={0,2}$/.test(box) ||
        Buffer.from(box.split(".")[2],"base64").length < 1040)
      return fail("Encrypted prompt required.");
    if (typeof body.fingerprint !== "string" || !/^[a-f0-9]{64}$/.test(body.fingerprint) ||
        !await User.exists({_id:userId,vaultFingerprint:body.fingerprint}))
      return fail("Vault changed. Reload before saving.",409);
    if (action === "create") {
      await Prompt.create({...filter,box});
      return reply({prompt:{id}},201);
    }
    if (legacy && (body.migrate !== true || !doc.updatedAt ||
        body.updatedAt !== doc.updatedAt.toISOString())) return fail("Refresh the original prompt first.",409);
    if (!legacy && body.migrate) return fail("Already encrypted. Refresh.",409);
    const result = await db.updateOne(
      {...filter,updatedAt:doc.updatedAt,box:legacy ? {$exists:false} : doc.box},
      {$set:{box,updatedAt:new Date()},$unset:{title:"",content:"",description:"",category:"",isLocked:"",lockCodeHash:""}}
    );
    return result.modifiedCount ? reply({prompt:{id}}) : fail("Prompt changed. Reload.",409);
  } catch (e) {
    if (e?.code === 11000) return fail("ID already exists. Retry.",409);
    return fail("Could not process this prompt.",500);
  }
}
