const enc = new TextEncoder();
const dec = new TextDecoder();
const random = n => crypto.getRandomValues(new Uint8Array(n));
const hex = bytes => Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
const decode = str => Uint8Array.from(atob(str), c => c.charCodeAt(0));
function encode(bytes) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 8192)
    s += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(s);
}
export const newKey = () => hex(random(32));
export const newId = () => hex(random(12));

export async function importVault(secret, owner) {
  if (!/^[a-f0-9]{64}$/i.test(secret)) throw Error("Enter the complete 64-character vault key.");
  const raw = Uint8Array.from(secret.match(/../g), x => parseInt(x, 16));
  const key = await crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt","decrypt"]);
  const fingerprint = hex(new Uint8Array(await crypto.subtle.digest("SHA-256", raw)));
  raw.fill(0);
  return { owner, key, fingerprint };
}

async function seal(key, aad, value) {
  const iv = random(12);
  const data = enc.encode(JSON.stringify(value));
  // Bucket lengths to reduce how much the record size reveals.
  const padded = new Uint8Array(Math.ceil((data.length + 4) / 1024) * 1024);
  new DataView(padded.buffer).setUint32(0, data.length);
  padded.set(data, 4);
  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: enc.encode(aad) }, key, padded
  );
  return "v1." + encode(iv) + "." + encode(new Uint8Array(ciphertext));
}

async function open(key, aad, box) {
  const [version, nonce, body, extra] = box.split(".");
  if (version !== "v1" || extra !== undefined) throw Error("Invalid vault record.");
  const bytes = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: decode(nonce), additionalData: enc.encode(aad) }, key, decode(body)
  );
  return JSON.parse(dec.decode(new Uint8Array(bytes, 4, new DataView(bytes).getUint32(0))));
}

async function pinKey(code, salt) {
  if (!/^\d{4}$/.test(code)) throw Error("Enter four digits.");
  const key = await crypto.subtle.importKey("raw", enc.encode(code), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: 600000 }, key,
    { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]
  );
}
const context = (vault, id) => "prompt-v1/" + vault.owner + "/" + id;

export async function encryptPrompt(vault, id, form) {
  const { title, description = "", category = "General", content, lockCode = "" } = form;
  if (typeof title !== "string" || !title.trim() || title.length > 100 ||
      typeof content !== "string" || !content.trim() || content.length > 30000 ||
      typeof description !== "string" || description.length > 300 ||
      typeof category !== "string" || category.length > 40) throw Error("Check the prompt fields.");
  const aad = context(vault, id);
  const data = { title, description, category, content };
  if (lockCode) {
    const salt = random(16);
    data.salt = encode(salt);
    data.locked = await seal(await pinKey(lockCode, salt), aad + "/pin", content);
    data.content = null;
  }
  return seal(vault.key, aad, data);
}

export async function readPrompt(vault, record) {
  if (record.legacy) return record;
  try {
    const data = await open(vault.key, context(vault, record.id), record.box);
    return { ...data, id: record.id, createdAt: record.createdAt,
      updatedAt: record.updatedAt, isLocked: Boolean(data.locked) };
  } catch {
    throw Error("Cannot decrypt prompt. Check your key and record integrity.");
  }
}

export async function unlockContent(vault, prompt, code) {
  try {
    return await open(await pinKey(code, decode(prompt.salt)), context(vault, prompt.id) + "/pin", prompt.locked);
  } catch {
    throw Error("Incorrect code or damaged prompt.");
  }
}

export async function prepareWrite(vault, id, form) {
  const box = await encryptPrompt(vault, id, form);
  const check = await readPrompt(vault, {id, box});
  const content = check.isLocked ? await unlockContent(vault, check, form.lockCode) : check.content;
  if (content !== form.content || check.title !== form.title ||
      check.description !== form.description || check.category !== form.category ||
      check.isLocked !== Boolean(form.lockCode)) throw Error("Encryption verification failed.");
  return {id, box, fingerprint: vault.fingerprint};
}

// Wrap a random data key with the account password, or a temporary session key.
export async function wrapSecret(secret, owner, password, purpose) {
  const salt = random(16);
  const key = await wrappingKey(password, salt, purpose);
  return { salt: encode(salt), box: await seal(key, purpose + "/" + owner, secret) };
}

async function wrappingKey(password, salt, purpose) {
  if (purpose === "session") return (await importVault(password,"session")).key;
  const base = await crypto.subtle.importKey("raw",enc.encode(password),"PBKDF2",false,["deriveKey"]);
  return crypto.subtle.deriveKey(
    {name:"PBKDF2",hash:"SHA-256",salt,iterations:600000},base,
    {name:"AES-GCM",length:256},false,["encrypt","decrypt"]
  );
}

export async function unwrapSecret(envelope, owner, password, purpose) {
  const key = await wrappingKey(password,decode(envelope.salt),purpose);
  return open(key,purpose + "/" + owner,envelope.box);
}
