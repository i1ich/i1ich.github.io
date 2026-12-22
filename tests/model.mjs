// The model: what the Cobro QR rules must do, written independently of cobro-qr.html.
// It uses Node's own base64url codec and plain string splitting instead of the
// page's btoa/regex code, so the same mistake is unlikely to appear in both.

export const FIELDS = ["titular", "banco", "cuenta", "sucursal", "moneda", "alias", "monto", "concepto", "nota"];

export const encode = (payload) => Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");

const digits = (s) => s.length > 0 && [...s].every((c) => c >= "0" && c <= "9");
const cents = (s) => digits(s) && s.length <= 2;

function wholePart(s) {
  if (!s.includes(".")) return digits(s);
  const [first, ...groups] = s.split(".");
  return digits(first) && first.length <= 3 && first[0] !== "0" && groups.every((g) => digits(g) && g.length === 3);
}

export function amountOk(s) {
  if (![...s].some((c) => c >= "1" && c <= "9")) return false; // zero or no digits
  const comma = s.split(",");
  if (comma.length === 2) return wholePart(comma[0]) && cents(comma[1]);
  if (comma.length > 2) return false;
  const dot = s.split(".");
  if (dot.length === 2 && digits(dot[0]) && cents(dot[1])) return true;
  return wholePart(s);
}

export function clean(d) {
  if (d === null || typeof d !== "object") return {};
  return Object.fromEntries(
    FIELDS.filter((k) => ["string", "number"].includes(typeof d[k]))
      .map((k) => [k, String(d[k]).trim()])
      .filter(([, v]) => v !== ""),
  );
}

export const payable = (p) => "cuenta" in p || "alias" in p;
export const ready = (p) => "titular" in p && payable(p);
