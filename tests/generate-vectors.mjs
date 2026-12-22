// Writes tests/vectors/cobro.jsonl from the model. Run: node tests/generate-vectors.mjs
import { writeFileSync } from "node:fs";
import * as model from "./model.mjs";

const lines = [];
const add = (op, input, out, ...tags) => lines.push(JSON.stringify({ op, in: input, out, tags }));

const base = { titular: "Ana Pérez", banco: "BROU", cuenta: "110560606", moneda: "UYU" };
for (const [payload, tag] of [
  [base, "plain"],
  [{ ...base, titular: "José Ñandú 🙌", nota: "¡Gracias! “ok”" }, "unicode"],
  [{ ...base, nota: "???>>>~~~ÿÿÿ" }, "url-alphabet"],
  [{ ...base, nota: "a" }, "padding"],
  [{ ...base, nota: "ab" }, "padding"],
  [{ ...base, nota: "abc" }, "padding"],
  [{ ...base, nota: 'línea 1\nlínea 2 \\ "x" & #p=1' }, "escaping"],
]) add("encode", payload, model.encode(payload), tag);

for (const [s, tag] of [
  ["1", "whole"], ["445", "whole"], ["1500", "whole"], ["1.500", "thousands"], ["12.345.678", "thousands"],
  ["1500,5", "comma-cents"], ["1.500,50", "comma-cents"], ["0,50", "comma-cents"], ["1500.50", "dot-cents"], ["1500.5", "dot-cents"],
  ["", "empty"], ["0", "zero"], ["0,00", "zero"], ["0.00", "zero"], ["abc", "not-a-number"], ["$ 500", "not-a-number"], ["-5", "not-a-number"],
  ["1e5", "not-a-number"], ["1 500", "not-a-number"], ["٣", "not-a-number"], ["1,500.50", "wrong-separator"], ["1,500", "wrong-separator"], ["1,2,3", "wrong-separator"],
  ["1.50.000", "bad-group"], ["1500.000", "bad-group"], ["0.500", "bad-group"], ["1.500.50", "bad-group"], [".5", "bad-group"], ["5.", "bad-group"], ["5,", "bad-group"], [",5", "bad-group"], ["1,505", "bad-group"],
]) add("amount", s, model.amountOk(s), tag);

for (const [d, tag] of [
  [null, "not-an-object"], [5, "not-an-object"], ["abc", "not-an-object"], [[], "not-an-object"], [{}, "empty"],
  [Object.fromEntries(model.FIELDS.map((k) => [k, `value of ${k}`])), "all-fields"],
  [{ titular: "  Ana  ", cuenta: " 1 ", nota: "   " }, "trim"],
  [{ titular: "Ana", cuenta: 110560606 }, "number"],
  [{ titular: "Ana", cuenta: { a: 1 }, alias: ["x"], monto: true, nota: null }, "wrong-type"],
  [{ titular: "Ana", alias: "099123456", extra: "x" }, "unknown-field"],
  [{ cuenta: "1" }, "no-holder"], [{ titular: "Ana" }, "no-account"],
]) {
  const p = model.clean(d);
  add("clean", d, { payload: p, payable: model.payable(p), ready: model.ready(p) }, tag);
}

for (const [b, out, tag] of [
  ["https://i1ich.github.io/cobro-qr.html", true, "https"], ["http://localhost:4173/cobro-qr.html", true, "development"], ["http://127.0.0.1/x", true, "development"],
  ["http://example.com/x", false, "insecure"], ["http://localhost.example.com/x", false, "insecure"], ["file:///C:/x.html", false, "local-file"],
  ["javascript:alert(1)", false, "script"], ["", false, "empty"], ["example.com", false, "no-scheme"], ["https://", false, "no-host"],
]) add("base", b, out, tag);

for (const [h, out, tag] of [
  ["", null, "none"], ["#", null, "none"], ["#p=", null, "none"], ["#top", null, "none"], ["#xp=abc", null, "none"],
  ["#p=ab-_9", "ab-_9", "plain"], ["#a=1&p=abc&b=2", "abc", "extra-params"], ["#p=abc.", "abc", "glued-text"], ["#p=abc).", "abc", "glued-text"], ["#p=abc==", "abc", "glued-text"], ["#p=%%%", "", "garbage"],
]) add("hash", h, out, tag);

for (const b of ["https://example.com/c.html", " https://example.com/c.html ", "https://example.com/c.html#top", "https://example.com/c.html?a=1#p=old"])
  add("link", { base: b, payload: base }, `${b.trim().split("#")[0]}#p=${model.encode(base)}`, "link");

writeFileSync(new URL("./vectors/cobro.jsonl", import.meta.url), lines.join("\n") + "\n");
console.log(`${lines.length} vectors`);
