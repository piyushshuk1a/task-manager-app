import crypto from "crypto";
const ALGO = "aes-256-cbc";
const SECRET = process.env.CRYPTO_SECRET || "please-change-me-32chars!"; // 32+ chars
const KEY = crypto.createHash("sha256").update(String(SECRET)).digest();

export function encrypt(text) {
  if (!text) return "";
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ALGO, KEY, iv);
  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");
  return iv.toString("hex") + ":" + encrypted;
}

export function decrypt(encryptedText) {
  if (!encryptedText) return "";
  const [ivHex, data] = encryptedText.split(":");
  const iv = Buffer.from(ivHex, "hex");
  const decipher = crypto.createDecipheriv(ALGO, KEY, iv);
  let dec = decipher.update(data, "hex", "utf8");
  dec += decipher.final("utf8");
  return dec;
}