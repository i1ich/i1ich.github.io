import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const root = new URL("../", import.meta.url);
const PAGES = ["index.html", "cobro-qr.html", "photolist/index.html"];
const read = (p) => readFileSync(new URL(p, root), "utf8");
const all = (s, re) => [...s.matchAll(re)].map((m) => m[1]);

for (const page of PAGES) {
  const html = read(page);
  // Links and ids that scripts create are checked in the browser, not here.
  const markup = html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<style[\s\S]*?<\/style>/g, "");

  test(`${page}: language, title and viewport`, () => {
    assert.match(html, /<html lang="[a-z]{2}">/);
    assert.match(html, /<title>[^<]+<\/title>/);
    assert.match(html, /<meta name="viewport"/);
  });

  test(`${page}: ids are unique and local links resolve`, () => {
    const ids = all(markup, /\sid="([^"]+)"/g);
    assert.deepEqual(ids, [...new Set(ids)]);
    for (const href of all(markup, /\shref="([^"]+)"/g)) {
      if (href.startsWith("#")) assert.ok(ids.includes(href.slice(1)), `missing anchor ${href}`);
      else if (!/^[a-z]+:/.test(href)) assert.ok(existsSync(new URL(href, new URL(page, root))), `missing file ${href}`);
      else assert.match(href, /^(https|mailto|data):/, `insecure link ${href}`);
    }
  });

  test(`${page}: inline scripts parse, external scripts have an integrity hash`, () => {
    for (const [, attrs, code] of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g))
      if (/\ssrc=/.test(attrs)) assert.match(attrs, /integrity="sha512-[^"]+"[\s\S]*crossorigin="anonymous"/);
      else new vm.Script(code, { filename: page });
  });

  test(`${page}: new tabs do not get access to this one`, () => {
    for (const [tag] of markup.matchAll(/<a [^>]*target="_blank"[^>]*>/g)) assert.match(tag, /rel="noopener"/);
  });
}

test("index.html: one h1 and no skipped heading levels", () => {
  const levels = all(read("index.html"), /<h([1-6])[\s>]/g).map(Number);
  assert.equal(levels.filter((l) => l === 1).length, 1);
  levels.reduce((prev, l) => (assert.ok(l <= prev + 1, `h${prev} is followed by h${l}`), l), 0);
});

test("index.html: icons are hidden from screen readers", () => {
  for (const [tag] of read("index.html").replace(/href="data:[^"]*"/g, "").matchAll(/<svg[^>]*>/g)) assert.match(tag, /aria-hidden="true"/);
});
