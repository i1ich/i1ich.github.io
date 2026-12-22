// Runs the code between core:start and core:end of cobro-qr.html, exactly as shipped.
import { readFileSync } from "node:fs";
import vm from "node:vm";

const html = readFileSync(new URL("../cobro-qr.html", import.meta.url), "utf8");
const block = html.match(/\/\* core:start[\s\S]*?\/\* core:end \*\//);
if (!block) throw new Error("cobro-qr.html: core:start / core:end markers not found");

const names = ["FIELDS", "MAX_LENGTH", "encodePayload", "decodePayload", "cleanPayload", "isPayable", "isReady", "isAmount", "isPublicBase", "buildLink", "payloadFromHash"];
export const core = vm.runInNewContext(`${block[0]}\n({${names.join(",")}})`, { btoa, atob, escape, unescape, URL });

// Objects from the vm have another realm's prototypes; compare them as JSON data.
export const plain = (v) => JSON.parse(JSON.stringify(v));
