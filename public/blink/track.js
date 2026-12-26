// Finds the poster from its corner marks. Units: mm on the poster (x right, y up, z out of the wall).
// Pose = {R:[9], t:[3]} poster -> camera (camera: x right, y down, z forward).
export const LAYOUT = await (await fetch(new URL('./layout.json', import.meta.url))).json();
const OBJ = {}; for (const m of LAYOUT.markers) { const h = m.size / 2; OBJ[m.id] = [[m.x - h, m.y + h], [m.x + h, m.y + h], [m.x + h, m.y - h], [m.x - h, m.y - h]]; }
export const mul = (A, B) => { const C = Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) C[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j]; return C; };
export function rodr(x, y, z) { const a = Math.hypot(x, y, z); if (a < 1e-12) return [1, -z, y, z, 1, -x, -y, x, 1]; const s = Math.sin(a) / a, c = (1 - Math.cos(a)) / (a * a), k = Math.cos(a); return [k + c * x * x, c * x * y - s * z, c * x * z + s * y, c * x * y + s * z, k + c * y * y, c * y * z - s * x, c * x * z - s * y, c * y * z + s * x, k + c * z * z]; }
function solve(A, b) { const n = b.length; A = A.map((r, i) => [...r, b[i]]); for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r; [A[i], A[p]] = [A[p], A[i]]; if (Math.abs(A[i][i]) < 1e-14) return null; for (let r = 0; r < n; r++) if (r !== i) { const q = A[r][i] / A[i][i]; for (let c = i; c <= n; c++) A[r][c] -= q * A[i][c]; } } return A.map((r, i) => r[n] / r[i]); }
const px = (R, t, f, X, Y) => { const z = R[6] * X + R[7] * Y + t[2]; return [f * (R[0] * X + R[1] * Y + t[0]) / z, f * (R[3] * X + R[4] * Y + t[1]) / z]; };
export function rms(P, p, f) { let s = 0; for (const [X, Y, u, v] of P) { const q = px(p.R, p.t, f, X, Y); s += (q[0] - u) ** 2 + (q[1] - v) ** 2; } return Math.sqrt(s / P.length); }
function fromHomography(P, f) {
  const A = Array.from({ length: 8 }, () => Array(8).fill(0)), b = Array(8).fill(0), S = 200;
  for (const [X0, Y0, u0, v0] of P) { const X = X0 / S, Y = Y0 / S, u = u0 / f, v = v0 / f; for (const [r, k] of [[[X, Y, 1, 0, 0, 0, -u * X, -u * Y], u], [[0, 0, 0, X, Y, 1, -v * X, -v * Y], v]]) for (let i = 0; i < 8; i++) { b[i] += r[i] * k; for (let j = 0; j < 8; j++) A[i][j] += r[i] * r[j]; } }
  const h = solve(A, b); if (!h) return null; h.push(1);
  let a = [h[0] / S, h[3] / S, h[6] / S], c = [h[1] / S, h[4] / S, h[7] / S]; const na = Math.hypot(...a), nc = Math.hypot(...c); let l = 2 / (na + nc); if (l * h[8] < 0) l = -l;
  a = a.map(v => v * Math.sign(l) / na); c = c.map(v => v * Math.sign(l) / nc);
  const s = a.map((v, i) => v + c[i]), d = a.map((v, i) => v - c[i]), ns = Math.hypot(...s) * Math.SQRT2, nd = Math.hypot(...d) * Math.SQRT2;   // nearest pair of perpendicular axes
  a = s.map((v, i) => v / ns + d[i] / nd); c = s.map((v, i) => v / ns - d[i] / nd);
  const z = [a[1] * c[2] - a[2] * c[1], a[2] * c[0] - a[0] * c[2], a[0] * c[1] - a[1] * c[0]];
  return { R: [a[0], c[0], z[0], a[1], c[1], z[1], a[2], c[2], z[2]], t: [l * h[2], l * h[5], l * h[8]] };
}
// least squares on position + turn (+ lens when withF); returns also how well the lens is known
function refine(P, p, f, withF) {
  let { R, t } = p, lf = Math.log(f), lam = 1e-3, e0 = rms(P, p, f), N = withF ? 7 : 6, M;
  for (let it = 0; it < 12; it++) {
    const F = Math.exp(lf), A = Array.from({ length: N }, () => Array(N).fill(0)), b = Array(N).fill(0);
    for (const [X, Y, u, v] of P) {
      const x = R[0] * X + R[1] * Y, y = R[3] * X + R[4] * Y, w = R[6] * X + R[7] * Y, cx = x + t[0], cy = y + t[1], cz = w + t[2], g = F / cz, U = g * cx, V = g * cy;
      const D = (a, b_, c) => [g * a - U * c / cz, g * b_ - V * c / cz];           // picture move for a 3D move (a,b,c)
      const J = [D(0, -w, y), D(w, 0, -x), D(-y, x, 0), D(1, 0, 0), D(0, 1, 0), D(0, 0, 1)]; if (withF) J.push([U, V]);
      const ru = u - U, rv = v - V; for (let i = 0; i < N; i++) { b[i] += J[i][0] * ru + J[i][1] * rv; for (let j = 0; j < N; j++) A[i][j] += J[i][0] * J[j][0] + J[i][1] * J[j][1]; }
    }
    M = A; const d = solve(A.map((r, i) => r.map((v, j) => i === j ? v * (1 + lam) + 1e-12 : v)), b); if (!d) break;
    const q = { R: mul(rodr(d[0], d[1], d[2]), R), t: [t[0] + d[3], t[1] + d[4], t[2] + d[5]] }, l2 = withF ? lf + d[6] : lf, e = q.t[2] > 1 ? rms(P, q, Math.exp(l2)) : 1e9;
    if (e < e0) { R = q.R; t = q.t; lf = l2; lam *= .2; if (e0 - e < 1e-5) { e0 = e; break; } e0 = e; } else { lam *= 8; if (lam > 1e6) break; }
  }
  let vf = 1e9; if (withF && M) { const x = solve(M.map(r => [...r]), [0, 0, 0, 0, 0, 0, 1]); if (x && x[6] > 0) vf = x[6]; }
  return { R, t, err: e0, f: Math.exp(lf), vf };
}
// exact corners: fit a line on each side of the mark, then cross the lines
function sharpen(g, W, H, c) {
  const at = typeof g === 'function' ? (x, y) => x < 1 || y < 1 || x > W - 3 || y > H - 3 ? -1 : g(x, y) : (x, y) => { const i = x | 0, j = y | 0; if (i < 0 || j < 0 || i >= W - 1 || j >= H - 1) return -1; const a = x - i, b = y - j, k = j * W + i; return (g[k] * (1 - a) + g[k + 1] * a) * (1 - b) + (g[k + W] * (1 - a) + g[k + W + 1] * a) * b; };
  const L = [], mx = (c[0].x + c[1].x + c[2].x + c[3].x) / 4, my = (c[0].y + c[1].y + c[2].y + c[3].y) / 4;
  for (let k = 0; k < 4; k++) {
    const a = c[k], b = c[(k + 1) % 4], l = Math.hypot(b.x - a.x, b.y - a.y); let nx = (b.y - a.y) / l, ny = -(b.x - a.x) / l; if ((mx - a.x) * nx + (my - a.y) * ny > 0) { nx = -nx; ny = -ny; }
    const hw = Math.max(.5, Math.min(2.2, l / 40)), n = Math.min(24, Math.max(8, l / 2 | 0)), w = Math.min(4, Math.max(2, l / 9)), Q = [];
    for (let i = 0; i < n; i++) {
      const s = .12 + .76 * i / (n - 1), x = a.x + (b.x - a.x) * s, y = a.y + (b.y - a.y) * s, G = []; let best = 0, bi = -1;
      for (let d = -w; d <= w + .01; d += .5) { const o = at(x + nx * (d + hw), y + ny * (d + hw)), q = at(x + nx * (d - hw), y + ny * (d - hw)); if (o < 0 || q < 0) { G.push(0); continue; } G.push(o - q); if (o - q > best) { best = o - q; bi = G.length - 1; } }
      if (best < 5 || bi < 1 || bi > G.length - 2) continue; const u = G[bi - 1], v = G[bi + 1], z = u - 2 * best + v, d = -w + .5 * (bi + (z ? .5 * (u - v) / z : 0)); Q.push([x + nx * d, y + ny * d]);
    }
    if (Q.length < 5) return null; let S = Q, line;
    for (let r = 0; r < 3; r++) { let sx = 0, sy = 0; for (const q of S) { sx += q[0]; sy += q[1]; } sx /= S.length; sy /= S.length; let xx = 0, xy = 0, yy = 0; for (const q of S) { const u = q[0] - sx, v = q[1] - sy; xx += u * u; xy += u * v; yy += v * v; } const th = .5 * Math.atan2(2 * xy, xx - yy); line = [-Math.sin(th), Math.cos(th), 0]; line[2] = line[0] * sx + line[1] * sy; const T = Q.filter(q => Math.abs(line[0] * q[0] + line[1] * q[1] - line[2]) < Math.max(.6, l / 110)); if (T.length < 5) break; S = T; }
    L.push(line);
  }
  const o = []; for (let k = 0; k < 4; k++) { const [a, b, e] = L[(k + 3) % 4], [p, q, r] = L[k], d = a * q - b * p; if (Math.abs(d) < 1e-3) return null; const x = (e * q - b * r) / d, y = (a * r - e * p) / d; if (Math.hypot(x - c[k].x, y - c[k].y) > 6) return null; o.push({ x, y }); } return o;
}
// ---- edge tracking: once the poster is known, only look at the edges of the marks around the place where they should be.
// Fast (a few hundred points instead of the whole picture) and it survives blur, because nothing has to be read again.
const SAMP = []; for (const [x1, y1, x2, y2, nx, ny, id] of LAYOUT.edges) { const l = Math.hypot(x2 - x1, y2 - y1), n = Math.max(2, Math.round(l / 4.6)); for (let i = 0; i < n; i++) { const s = (i + .5) / n; SAMP.push([x1 + (x2 - x1) * s, y1 + (y2 - y1) * s, nx, ny, id]); } }
export const why = {}; const no = k => { why[k] = (why[k] || 0) + 1; return null; };      // counts the reasons a picture was refused
const CELL = LAYOUT.markers[0].size / 6;
const PAT = LAYOUT.markers.map(m => { const c = [], b = [...m.bits].map(Number), mean = b.reduce((x, y) => x + y) / 64; b.forEach((v, i) => c.push([m.x + ((i % 8) - 3.5) * CELL, m.y + (3.5 - (i >> 3)) * CELL, v - mean])); return { m, c, n: Math.sqrt(b.reduce((x, v) => x + (v - mean) ** 2, 0)) }; });
// how well a mark's pattern fits the picture when moved by dx,dy (1 = perfect)
const fits = (at, Q, n, dx, dy) => { let a = 0, b = 0, c = 0; for (const q of Q) { const v = at(q[0] + dx, q[1] + dy); a += v; b += v * v; c += v * q[2]; } return c / (n * Math.sqrt(Math.max(b - a * a / 64, 64 * 9))); };
function spots(im, p, f, room) { const cx = im.width / 2 - .5, cy = im.height / 2 - .5, o = []; for (const P of PAT) { const Q = P.c.map(([X, Y, w]) => { const q = px(p.R, p.t, f, X, Y); return [q[0] + cx, q[1] + cy, w]; }); if (Q.every(q => q[0] > room + 2 && q[1] > room + 2 && q[0] < im.width - room - 3 && q[1] < im.height - room - 3)) o.push([P, Q]); } return o; }
function place(im, at, p, f, near) {
  const cell = CELL * f / p.t[2], L = [];
  for (const reach of near ? [Math.max(3, cell * .9)] : [Math.min(26, Math.max(8, cell * 3)), 6, 0]) { const S = spots(im, p, f, reach); if (S.length < 1) continue; const st = Math.max(1, Math.min(3, cell * .33));
    for (const [P, Q] of S) { let b = -1, x = 0, y = 0; for (let i = -reach; i <= reach; i += st) for (let j = -reach; j <= reach; j += st) { const k = fits(at, Q, P.n, i, j) - .0006 * (Math.abs(i) + Math.abs(j)); if (k > b) { b = k; x = i; y = j; } } for (let h = st / 2; h > .3; h /= 2) for (const [i, j] of [[h, 0], [-h, 0], [0, h], [0, -h]]) { const k = fits(at, Q, P.n, x + i, y + j); if (k > b) { b = k; x += i; y += j; } } if (b > .62) L.push([P, x, y]); } break; }
  if (!L.length) return no('place'); const C = []; for (const [P, x, y] of L) for (const [X, Y] of OBJ[P.m.id]) { const q = px(p.R, p.t, f, X, Y); C.push([X, Y, q[0] + x, q[1] + y]); }
  if (L.length === 1) { const [, x, y] = L[0], z = p.t[2] / f; return { R: p.R, t: [p.t[0] + x * z, p.t[1] + y * z, p.t[2]] }; }
  const q = refine(C, p, f); return q.R[8] < -.12 ? q : no('tilt');
}
// hand moved fast: look for the whole pattern of marks far around, on a picture 4x smaller (cheap)
let tiny = null; function wide(im, p, f) {
  const S = 4, W = im.width / S | 0, H = im.height / S | 0, D = im.data; if (!tiny || tiny.length !== W * H) tiny = new Float32Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { let v = 0; for (const y of [0, 2]) for (const x of [0, 2]) v += D[((j * S + y) * im.width + i * S + x) * 4 + 1]; tiny[j * W + i] = v / 4; }
  const cx = im.width / 2 - .5, cy = im.height / 2 - .5, Q = PAT.map(P => P.c.map(([X, Y, w]) => { const q = px(p.R, p.t, f, X, Y); return [(q[0] + cx) / S, (q[1] + cy) / S, w]; })), reach = Math.min(40, Math.max(18, CELL * f / p.t[2] * 2.4)) | 0;
  const score = (i, j) => { let s = 0; for (let m = 0; m < Q.length; m++) { let a = 0, b = 0, c = 0; for (const q of Q[m]) { const x = q[0] + i | 0, y = q[1] + j | 0; if (x < 0 || y < 0 || x >= W || y >= H) { a = -1; break; } const v = tiny[y * W + x]; a += v; b += v * v; c += v * q[2]; } if (a >= 0) s += c / (PAT[m].n * Math.sqrt(Math.max(b - a * a / 64, 64 * 9))); } return s; };
  let b = 0, x = 0, y = 0; for (let i = -reach; i <= reach; i++) for (let j = -reach; j <= reach; j++) { const k = score(i, j); if (k > b) { b = k; x = i; y = j; } }
  if (b < .9) return null; const z = p.t[2] / f; return { R: p.R, t: [p.t[0] + x * S * z, p.t[1] + y * S * z, p.t[2]] };
}
// the same sheet tilted the other way: looks almost identical from the front, so both are tried
const flip = p => { const l = Math.hypot(...p.t), v = p.t.map(a => a / l * Math.PI), R = mul(rodr(...v), p.R); return { R: [-R[0], -R[1], R[2], -R[3], -R[4], R[5], -R[6], -R[7], R[8]], t: p.t }; };
let futile = 0, rest = 0;
function follow(im, p, f, withF) {
  const W = im.width, D = im.data, at = (x, y) => { const i = x | 0, j = y | 0, a = x - i, b = y - j, k = (j * W + i) * 4 + 1; return (D[k] * (1 - a) + D[k + 4] * a) * (1 - b) + (D[k + W * 4] * (1 - a) + D[k + W * 4 + 4] * a) * b; };
  let near = place(im, at, p, f); if (!near) { const w = wide(im, p, f); near = w && place(im, at, w, f); if (!near) return no('wide'); } for (let i = 0; i < 2; i++) near = place(im, at, near, f, true) || near;
  const C = [], H = im.height, cx = W / 2 - .5, cy = H / 2 - .5; let marks = 0, sure = null;            // fresh start from the exact corners, nothing carried over from the last picture
  for (const m of LAYOUT.markers) { const q = OBJ[m.id].map(([X, Y]) => { const a = px(near.R, near.t, f, X, Y); return { x: a[0] + cx, y: a[1] + cy }; }); const c = sharpen(at, W, H, q); if (c) { marks++; c.forEach((a, i) => C.push([...OBJ[m.id][i], a.x - cx, a.y - cy])); } }
  if (marks > 1) { const h = fromHomography(C, f), q = h && refine(C, h, f); if (q && q.R[8] < -.12 && q.err < 1.6) { near = q; if (marks > 2 || q.err < .6) sure = { ...q, n: marks, f, vf: 1e9, ok: 0, seen: 1 }; } }
  // is it really the poster? the printed pattern must be there, not just some corners
  if (sure) { const V = spots(im, sure, f, 0); if (!V.length || V.some(([P, Q]) => fits(at, Q, P.n, 0, 0) < .5)) sure = null; }
  // on some cameras the fine check never agrees: then stop spending time on it, and only try again now and then
  if (sure && futile > 5 && ++rest % 12) return sure;
  let best = edges(im, near, f, withF); futile = best ? 0 : futile + 1; if (best && best.ok > best.seen * (sure ? .85 : .97)) return best; if (sure) return sure;      // as good as a full search, 5x faster
  const better = q => { if (q && (!best || q.ok / q.seen > best.ok / best.seen + .01)) best = q; };
  let o = flip(best || near); for (let i = 0; i < 2; i++) o = place(im, at, o, f, true) || o; better(edges(im, o, f, withF)); if (best && best.ok < best.seen * .97) better(edges(im, best, f, withF));
  if (best && best.ok < best.seen * .95) for (const a of [.07, -.07]) for (const ax of [0, 1]) { if (best.ok > best.seen * .97) break; better(edges(im, { R: mul(best.R, ax ? rodr(a, 0, 0) : rodr(0, a, 0)), t: best.t }, f, withF)); }
  return best;
}
function edges(im, p, f, withF) {
  const W = im.width, H = im.height, D = im.data, cx0 = W / 2 - .5, cy0 = H / 2 - .5; let { R, t } = p, lf = Math.log(f), ok = 0, seen = 0, err = 9, ids = new Set(), vf = 1e9; 
  const at = (x, y) => { const i = x | 0, j = y | 0, a = x - i, b = y - j, k = (j * W + i) * 4 + 1; return (D[k] * (1 - a) + D[k + 4] * a) * (1 - b) + (D[k + W * 4] * (1 - a) + D[k + W * 4 + 4] * a) * b; };
  const Rn = R, tn = t; let lo = 255, hi = 0; for (const [, Q] of spots(im, p, f, 0)) for (const q of Q) { const v = at(q[0], q[1]); if (v < lo) lo = v; if (v > hi) hi = v; } const soft = Math.max(3.5, Math.min(9, (hi - lo) * .1)); let fNew = f; for (const pass of [.55, .3, .3, ...(withF ? [0] : [])]) {   // last round (0): position stays, only asks what the lens should be
    const F = Math.exp(lf), cell = CELL * F / t[2], r = Math.max(2, Math.min(14, cell * .62) * (pass || .3)), wide = Math.max(.6, Math.min(2.6, cell * .16)), M = [], lim = Math.max(1, cell * .16); seen = 0;
    for (const [X, Y, nx, ny, id] of SAMP) {
      const z = R[6] * X + R[7] * Y + t[2]; if (z < 20) continue; const u = F * (R[0] * X + R[1] * Y + t[0]) / z, v = F * (R[3] * X + R[4] * Y + t[1]) / z, px0 = u + cx0, py0 = v + cy0; if (px0 < r + 3 || py0 < r + 3 || px0 > W - r - 4 || py0 > H - r - 4) continue; seen++;
      const tx = F * ((R[0] * -ny + R[1] * nx) - (u / F) * (R[6] * -ny + R[7] * nx)), ty = F * ((R[3] * -ny + R[4] * nx) - (v / F) * (R[6] * -ny + R[7] * nx)); let a = -ty, b = tx; const l = Math.hypot(a, b); a /= l; b /= l;
      const sx = F * ((R[0] * nx + R[1] * ny) - (u / F) * (R[6] * nx + R[7] * ny)), sy = F * ((R[3] * nx + R[4] * ny) - (v / F) * (R[6] * nx + R[7] * ny)); if (a * sx + b * sy < 0) { a = -a; b = -b; }
      let best = 0, bi = 0, G = []; const st = r > 5 ? 1 : .5, n = Math.floor(r / st); for (let i = -n; i <= n; i++) { const d = i * st, g = at(px0 + a * (d + wide), py0 + b * (d + wide)) - at(px0 + a * (d - wide), py0 + b * (d - wide)); G.push(g); const w = g * (1 - .25 * Math.abs(i) / (n + 1)); if (w > best) { best = w; bi = i + n; } }
      if (G[bi] < soft || bi < 1 || bi > G.length - 2) continue; const g0 = G[bi - 1], g1 = G[bi], g2 = G[bi + 1], q = g0 - 2 * g1 + g2, d = (bi - n + (q < 0 ? Math.max(-.5, Math.min(.5, .5 * (g0 - g2) / q)) : 0)) * st; M.push([X, Y, a, b, u + a * d, v + b * d, id]);
    }
    if (M.length < 14 || M.length < seen * .4) return no('few');
    const N = pass ? 6 : 7; let c = pass > .5 ? r * 2.2 : Math.max(1.2, r * .8), A;
    for (let it = 0; it < (pass ? 4 : 1); it++) {
      const FF = Math.exp(lf); A = Array.from({ length: N }, () => Array(N).fill(0)); const B = Array(N).fill(0); ok = 0; let s = 0; ids = new Set();
      for (const [X, Y, a, b, mu, mv, id] of M) {
        const x = R[0] * X + R[1] * Y, y = R[3] * X + R[4] * Y, w = R[6] * X + R[7] * Y, z = w + t[2], g = FF / z, U = g * (x + t[0]), V = g * (y + t[1]), e = a * (mu - U) + b * (mv - V), k = Math.abs(e) / c; if (k >= 1) continue; const wt = (1 - k * k) ** 2; if (Math.abs(e) < lim) { ok++; s += e * e; ids.add(id); }
        const ga = a * g, gb = b * g, gc = -(a * U + b * V) / z, J = [gb * -w + gc * y, ga * w - gc * x, -ga * y + gb * x, ga, gb, gc]; if (N === 7) J.push(a * U + b * V);
        for (let i = 0; i < N; i++) { B[i] += wt * J[i] * e; for (let j = i; j < N; j++) A[i][j] += wt * J[i] * J[j]; }
      }
      for (let i = 0; i < N; i++) for (let j = 0; j < i; j++) A[i][j] = A[j][i]; err = ok ? Math.sqrt(s / ok) : 9;
      const d0 = [0, 0, 0, tn[0] - t[0], tn[1] - t[1], tn[2] - t[2]]; for (let i = 0; i < 6; i++) { const w = i < 3 ? 60 : .0004; A[i][i] += w; B[i] += w * d0[i]; }          // barely felt with 3 marks, steadies a single one
      const d = solve(A.map(q => [...q]), B); if (!d) { if (pass) return null; break; } if (N === 7) { fNew = f * Math.exp(Math.max(-.1, Math.min(.1, d[6]))); break; } R = mul(rodr(d[0], d[1], d[2]), R); t = [t[0] + d[3], t[1] + d[4], t[2] + d[5]]; if (t[2] < 40) return null; c = pass > .5 ? c * .85 : Math.max(1.2, c * .7);
    }
    if (N === 7) { const x = solve(A.map(q => [...q]), [0, 0, 0, 0, 0, 0, 1]); if (x && x[6] > 0) vf = x[6]; }
  }
  if (ok < 14 || ok < seen * .5 || R[8] > -.12) return no('ok'); const V = spots(im, { R, t }, Math.exp(lf), 0); if (!V.length || V.some(([P, Q]) => { const h = CELL * f / t[2] * .4, k = fits(at, Q, P.n, 0, 0); return k < .62 || [[h, 0], [-h, 0], [0, h], [0, -h]].some(([a, b]) => fits(at, Q, P.n, a, b) > k); })) return no('fit'); return { R, t, err, n: ids.size, f: fNew, vf, ok, seen };
}
export class Tracker {
  constructor() { this.det = new window.AR.Detector({ dictionaryName: 'ARUCO_4X4_1000', maxHammingDistance: 0 }); this.fr = .74; this.vf = .06 ** 2; this.last = null; this.vel = null; this.lost = 0; this.tick = 0; this.c = document.createElement('canvas'); this.x = this.c.getContext('2d', { willReadFrequently: true }); this.full = 0; }
  // search the whole picture for the marks; pose in pixels of a picture whose long side is `long`
  find(big, long) {
    const L = Math.max(big.width, big.height), s = Math.min(L, [400, 640, 400, 960, 640, 1280][this.tick++ % 6]) / L, W = Math.round(big.width * s), H = Math.round(big.height * s); if (this.c.width !== W || this.c.height !== H) { this.c.width = W; this.c.height = H; } this.x.drawImage(big, 0, 0, W, H); this.full++;
    const im = this.x.getImageData(0, 0, W, H); { const d = im.data; let m = 0; for (let i = 1; i < d.length; i += 404) if (d[i] > m) m = d[i]; if (m < 190) { const k = Math.min(4, 230 / Math.max(m, 20)); for (let i = 0; i < d.length; i++) d[i] *= k; } }   // dark room: brighten before searching
    const f = this.fr * Math.max(W, H), P = [], ids = [];
    for (const m of this.det.detect(im)) { const o = OBJ[m.id]; if (!o || ids.includes(m.id)) continue; const c = sharpen(this.det.grey.data, W, H, m.corners) || m.corners; ids.push(m.id); c.forEach((q, i) => P.push([o[i][0], o[i][1], q.x + .5 - W / 2, q.y + .5 - H / 2])); }
    if (ids.length < 2) return null; const h = fromHomography(P, f); if (!h) return null; const q = refine(P, h, f); return q.R[8] < -.12 && q.err < 1.5 + W / 700 ? { ...q, n: ids.length } : null;
  }
  // im = small ImageData used for tracking, big = canvas with the same picture
  step(im, big) {
    const long = Math.max(im.width, im.height), f = this.fr * long; let q = null;
    if (this.last) { const p = this.last, v = this.vel; if (v) q = follow(im, { R: mul(v.R, p.R), t: p.t.map((a, i) => a + v.t[i]) }, f, this.last.n === 3); if (!q) q = follow(im, p, f, this.last.n === 3); }
    if (!q) { const s = this.find(big, long); if (s) q = follow(im, s, f, false) || (s.err < .9 ? { ...s, n: s.n, vf: 1e9 } : null); this.vel = null; }
    if (q) {
      if (q.n === 3 && q.vf < 1 && q.R[8] > -.94 && q.err < .6 && q.f / long > .45 && q.f / long < 1.6) { const v = q.vf * 6 * Math.max(.1, q.err * q.err) + .006, k = this.vf / (this.vf + v); this.fr = Math.exp(Math.log(this.fr) + k * Math.log(q.f / long / this.fr)); this.fr = Math.min(.88, Math.max(.62, this.fr)); this.vf = Math.max(4e-6, (1 - k) * this.vf); }
      const p = this.last; if (p && !this.lost) { const T = [p.R[0], p.R[3], p.R[6], p.R[1], p.R[4], p.R[7], p.R[2], p.R[5], p.R[8]]; this.vel = { R: mul(q.R, T), t: q.t.map((a, i) => a - p.t[i]) }; } else this.vel = null;
      this.last = { R: q.R, t: q.t, n: q.n }; this.lost = 0;
    } else { this.vel = null; if (++this.lost > 4) this.last = null; }
    return q;
  }
}
