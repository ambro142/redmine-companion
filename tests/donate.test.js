// Адреса кошельков для поддержки проекта: защита от опечаток при правках README и интерфейса.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const TON = "UQCmAWTtmdtAfLcHr30ERyEvRn7cH9jau9tv1w__d7rQzajd";
const TRON = "TFpwqM1g5cQ9a4CsduqnguTNxwTbAVabds";
const ROOT = path.join(__dirname, "..");
const read = rel => fs.readFileSync(path.join(ROOT, rel), "utf8");

function tronValid(address) {
  const alphabet = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
  let n = 0n;
  for (const ch of address) { const i = alphabet.indexOf(ch); if (i < 0) return false; n = n * 58n + BigInt(i); }
  const bytes = Buffer.from(n.toString(16).padStart(50, "0"), "hex");
  if (bytes.length !== 25 || bytes[0] !== 0x41) return false;
  const sum = crypto.createHash("sha256").update(crypto.createHash("sha256").update(bytes.subarray(0, 21)).digest()).digest();
  return sum.subarray(0, 4).equals(bytes.subarray(21));
}

function tonValid(address) {
  const raw = Buffer.from(address.replace(/-/g, "+").replace(/_/g, "/"), "base64");
  if (raw.length !== 36) return false;
  let crc = 0;
  for (const byte of raw.subarray(0, 34)) {
    crc ^= byte << 8;
    for (let i = 0; i < 8; i++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return raw[34] === (crc >> 8) && raw[35] === (crc & 0xff);
}

test("адреса кошельков корректны (контрольные суммы сходятся)", () => {
  assert.ok(tonValid(TON), "TON");
  assert.ok(tronValid(TRON), "TRON");
});

test("README и окно настроек содержат именно эти адреса", () => {
  for (const file of ["README.md", "README.ru.md", "src/renderer/index.html"]) {
    const text = read(file);
    assert.ok(text.includes(TON), file + ": TON");
    assert.ok(text.includes(TRON), file + ": TRON");
  }
});

test("в README нет других адресов, похожих на кошельки TON и TRON", () => {
  const text = read("README.md") + read("README.ru.md");
  const ton = text.match(/\b[UE]Q[0-9A-Za-z_-]{46}\b/g) || [];
  const tron = text.match(/\bT[1-9A-HJ-NP-Za-km-z]{33}\b/g) || [];
  assert.deepStrictEqual([...new Set(ton)], [TON]);
  assert.deepStrictEqual([...new Set(tron)], [TRON]);
});
