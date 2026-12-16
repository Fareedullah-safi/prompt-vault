import { getCurrentUser } from "@/lib/auth";
import User from "@/models/User";
import Prompt from "@/models/Prompt";

const reply = (data, status = 200) => Response.json(data, { status, headers: {"Cache-Control":"private, no-store"} });

export async function GET() {
  const session = await getCurrentUser(true);
  if (!session?.browserWrap) return reply({user:null},401);
  const {browserWrap,...user} = session;
  const record = await User.findById(user.id).select("+vaultFingerprint +vaultEnvelope").lean();
  return reply({user, browserWrap, fingerprint:record?.vaultFingerprint || null,
    envelope:record?.vaultEnvelope || null});
}

export async function POST(request) {
  const user = await getCurrentUser();
  if (!user) return reply({message:"Sign in again."},401);
  const {owner,fingerprint,envelope} = await request.json();
  if (owner !== user.id || typeof fingerprint !== "string" || !/^[a-f0-9]{64}$/.test(fingerprint) ||
      typeof envelope?.salt !== "string" || !/^[A-Za-z0-9+/]{22}==$/.test(envelope.salt) ||
      typeof envelope?.box !== "string" || !/^v1\.[A-Za-z0-9+/]{16}\.[A-Za-z0-9+/]{1387}=$/.test(envelope.box))
    return reply({message:"Invalid vault setup."},400);
  const current = await User.findById(owner).select("+vaultFingerprint").lean();
  if (!current?.vaultFingerprint && await Prompt.exists({userId:owner,box:{$exists:true}}))
    return reply({message:"Restore the original vault settings first."},409);
  const result = await User.updateOne({_id:owner,vaultEnvelope:null,
    vaultFingerprint:current?.vaultFingerprint ? fingerprint : null},
    {$set:{vaultFingerprint:fingerprint,vaultEnvelope:{salt:envelope.salt,box:envelope.box}}});
  return result.modifiedCount ? reply({ok:true}) : reply({message:"Account changed. Please sign in again."},409);
}
