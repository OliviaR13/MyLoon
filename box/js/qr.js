// 极简二维码生成：字节模式、纠错级别 L、版本 1–5（最多 106 字节，够放登录链接）。固定掩码 0。
const DATA = [19, 34, 55, 80, 108];
const ECC = [7, 10, 15, 20, 26];

const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);
for (let i = 0, x = 1; i < 255; i++) {
  EXP[i] = EXP[i + 255] = x;
  LOG[x] = i;
  x = (x << 1) ^ (x & 128 ? 0x11d : 0);
}
const mul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);

function reedSolomon(data, n) {
  let gen = [1];
  for (let i = 0; i < n; i++) {
    const next = [...gen, 0];
    gen.forEach((c, j) => { next[j + 1] ^= mul(c, EXP[i]); });
    gen = next;
  }
  const rem = new Array(n).fill(0);
  for (const byte of data) {
    const f = byte ^ rem.shift();
    rem.push(0);
    for (let i = 0; i < n; i++) rem[i] ^= mul(gen[i + 1], f);
  }
  return rem;
}

// 返回 boolean[][]，true 为深色模块；放不下返回 null。
export function qrMatrix(text) {
  const bytes = new TextEncoder().encode(text);
  const v = DATA.findIndex((n) => bytes.length <= n - 2);
  if (v < 0) return null;
  const bits = [];
  const put = (value, len) => { for (let i = len - 1; i >= 0; i--) bits.push((value >> i) & 1); };
  put(4, 4);
  put(bytes.length, 8);
  for (const b of bytes) put(b, 8);
  put(0, Math.min(4, DATA[v] * 8 - bits.length));
  while (bits.length % 8) bits.push(0);
  const data = [];
  for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(""), 2));
  for (let pad = 0; data.length < DATA[v]; pad ^= 1) data.push(pad ? 0x11 : 0xec);
  const words = [...data, ...reedSolomon(data, ECC[v])];

  const size = 21 + v * 4;
  const m = Array.from({ length: size }, () => new Array(size).fill(null));
  const set = (r, c, on) => { if (r >= 0 && c >= 0 && r < size && c < size) m[r][c] = !!on; };
  for (const [top, left] of [[0, 0], [0, size - 7], [size - 7, 0]]) {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const d = Math.max(Math.abs(r - 3), Math.abs(c - 3));
        set(top + r, left + c, d !== 2 && d !== 4);
      }
    }
  }
  if (v > 0) {
    for (let r = -2; r <= 2; r++) for (let c = -2; c <= 2; c++) set(size - 7 + r, size - 7 + c, Math.max(Math.abs(r), Math.abs(c)) !== 1);
  }
  for (let i = 8; i < size - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }

  // 格式信息：级别 L（01）+ 掩码 0
  let rem = 8 << 10;
  for (let i = 14; i >= 10; i--) if ((rem >> i) & 1) rem ^= 0x537 << (i - 10);
  const fmt = ((8 << 10) | rem) ^ 0x5412;
  for (let i = 0; i < 15; i++) {
    const on = (fmt >> i) & 1;
    set(i < 6 ? i : i < 8 ? i + 1 : size - 15 + i, 8, on);
    set(8, i < 8 ? size - 1 - i : i === 8 ? 7 : 14 - i, on);
  }
  set(size - 8, 8, true);

  let k = 0;
  for (let right = size - 1, up = true; right > 0; right -= 2, up = !up) {
    if (right === 6) right--;
    for (let i = 0; i < size; i++) {
      const r = up ? size - 1 - i : i;
      for (const c of [right, right - 1]) {
        if (m[r][c] !== null) continue;
        const bit = k < words.length * 8 ? (words[k >> 3] >> (7 - (k & 7))) & 1 : 0;
        k++;
        m[r][c] = !!(bit ^ ((r + c) % 2 === 0 ? 1 : 0));
      }
    }
  }
  return m;
}

export function qrSvg(text) {
  const m = qrMatrix(text);
  if (!m) return null;
  const ns = "http://www.w3.org/2000/svg";
  const size = m.length + 8; // 四周各 4 格留白
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", `0 0 ${size} ${size}`);
  svg.setAttribute("shape-rendering", "crispEdges");
  const bg = document.createElementNS(ns, "rect");
  bg.setAttribute("width", size);
  bg.setAttribute("height", size);
  bg.setAttribute("fill", "#fff");
  const path = document.createElementNS(ns, "path");
  path.setAttribute("fill", "#000");
  path.setAttribute("d", m.flatMap((row, r) => row.map((on, c) => (on ? `M${c + 4} ${r + 4}h1v1h-1z` : ""))).join(""));
  svg.append(bg, path);
  return svg;
}
