import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { core, plain } from "./load-core.mjs";
import * as model from "./model.mjs";

const jsonl = (name) =>
  readFileSync(new URL(`./vectors/${name}`, import.meta.url), "utf8").trim().split(/\r?\n/).map((l) => JSON.parse(l));

const ops = {
  encode: core.encodePayload,
  amount: core.isAmount,
  base: core.isPublicBase,
  hash: core.payloadFromHash,
  link: ({ base, payload }) => core.buildLink(base, payload),
  clean: (d) => {
    const p = core.cleanPayload(d);
    return { payload: plain(p), payable: core.isPayable(p), ready: core.isReady(p) };
  },
};

test("vectors: the page agrees with the model", () => {
  for (const { op, in: input, out, tags } of jsonl("cobro.jsonl"))
    assert.deepEqual(ops[op](input), out, `${op} ${JSON.stringify(input)} [${tags}]`);
});

test("published links keep opening", () => {
  for (const { hash, payload } of jsonl("published-links.jsonl")) {
    assert.deepEqual(plain(core.decodePayload(core.payloadFromHash(hash))), payload);
    assert.equal("#p=" + core.encodePayload(payload), hash, "a new link must be identical to the old one");
  }
});

// Small seeded generator, so a failure can be reproduced from the printed input.
function random(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}
const SEED = Number(process.env.SEED ?? 1);
const pick = (rnd, list) => list[Math.floor(rnd() * list.length)];
const text = (rnd, alphabet, max) => Array.from({ length: Math.floor(rnd() * max) }, () => pick(rnd, alphabet)).join("");

test("differential: encoding equals the model and decodes back", () => {
  const rnd = random(SEED);
  const alphabet = [..."abcXYZ019 ñáÜ¿€~?>/+=&#%\"\\\n🙌🇺🇾漢\u0000\u200b"];
  for (let i = 0; i < 20_000; i++) {
    const payload = Object.fromEntries(model.FIELDS.filter(() => rnd() < 0.7).map((k) => [k, text(rnd, alphabet, 30)]));
    const encoded = core.encodePayload(payload);
    assert.equal(encoded, model.encode(payload), `seed ${SEED}: ${JSON.stringify(payload)}`);
    assert.match(encoded, /^[A-Za-z0-9_-]+$/);
    const url = new URL(core.buildLink("https://example.com/c.html#old", payload));
    assert.deepEqual(plain(core.decodePayload(core.payloadFromHash(url.hash))), payload);
  }
});

test("differential: amount rule equals the model", () => {
  const rnd = random(SEED);
  const seen = { true: 0, false: 0 };
  for (let i = 0; i < 200_000; i++) {
    const s = text(rnd, [..."0015.,.,5 -"], 11);
    const expected = model.amountOk(s);
    seen[expected]++;
    assert.equal(core.isAmount(s), expected, `seed ${SEED}: ${JSON.stringify(s)}`);
  }
  assert.ok(seen.true > 1000 && seen.false > 1000, "both outcomes must be exercised");
});

test("longest allowed form still fits in a QR code", () => {
  // Capacity of a version 40 code at level M is 2331 bytes. ñ takes 2 bytes, like most non-ASCII Spanish text.
  const full = Object.fromEntries(Object.entries(core.MAX_LENGTH).map(([k, n]) => [k, "ñ".repeat(n)]));
  const link = core.buildLink("https://i1ich.github.io/cobro-qr.html", { ...full, banco: "Banco Bandes", moneda: "UYU" });
  assert.ok(link.length < 2331, `${link.length} bytes`);
});
