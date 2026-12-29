// ===== Dars jadvalini avtomatik tuzuvchi (sof hisob, bazaga tegmaydi) =====
// ses:  {kalit, oq, gr:[guruh id], kichik, n:talaba, tur, smena, kaf, yarim:true (ikki haftada bir), qulf:{kun,vaqt_id,hafta,xona_id}|null, band:[kun]}
// xon:  {id, sigim, tur, kafedra_id};  vaq: {id, smena, raqam, boshi, oxiri}
const TUZ = (() => {
  const mosXona = (s, x) => x.sigim >= s.n && (s.tur === 'lab' ? x.tur === 'lab' && (!x.kafedra_id || x.kafedra_id === s.kaf) : s.tur === 'maruza' ? x.tur !== 'lab' : x.tur !== 'lab');
  async function tuz(ses, xon, vaq, kunlar, { ms = 12000, holat = () => { }, urug = 7 } = {}) {
    let z = urug; const tas = () => (z = (z * 1103515245 + 12345) % 2147483648) / 2147483648;
    vaq = [...vaq].sort((a, b) => a.smena - b.smena || a.raqam - b.raqam); const V = vaq.length, K = kunlar, S = V * K, N = ses.length;
    const ust = vaq.map(a => vaq.map((b, j) => a.boshi < b.oxiri && b.boshi < a.oxiri ? j : -1).filter(j => j >= 0));   // vaqti kesishadigan juftliklar
    const ids = new Map(), res = k => { if (!ids.has(k)) ids.set(k, ids.size); return ids.get(k); };
    const X = [...xon].sort((a, b) => a.sigim - b.sigim || a.id - b.id), xr = X.map(x => res('x' + x.id));
    // tekshir — band bo‘lmasligi kerak; belgi — band qilinadi. Kichik guruhlar bir vaqtda o‘qiy oladi, butun guruh bilan emas.
    const P = ses.map((s, i) => { const t = [res('o' + s.oq)], b = [res('o' + s.oq)]; for (const g of s.gr) { if (s.kichik) { t.push(res(`g${g}:${s.kichik}`), res(`g${g}:W`)); b.push(res(`g${g}:${s.kichik}`), res(`g${g}:A`)); } else { t.push(res(`g${g}:A`)); b.push(res(`g${g}:A`), res(`g${g}:W`)); } }
      const joy = []; for (let k = 0; k < K; k++) if (!(s.band || []).includes(k + 1)) for (let v = 0; v < V; v++) if (vaq[v].smena === s.smena) joy.push(k * V + v);
      let xs = X.map((x, j) => j).filter(j => mosXona(s, X[j])); if (s.tur === 'maruza' && xs.some(j => X[j].tur === 'maruza')) xs.sort((a, c) => (X[a].tur === 'maruza' ? 0 : 1) - (X[c].tur === 'maruza' ? 0 : 1)); if (s.tur === 'lab') xs.sort((a, c) => (X[a].kafedra_id ? 0 : 1) - (X[c].kafedra_id ? 0 : 1)); else if (s.tur !== 'maruza') xs.sort((a, c) => (X[a].tur === 'amaliy' ? 0 : 1) - (X[c].tur === 'amaliy' ? 0 : 1));
      return { t, b, g: s.gr.map(g => res(`g${g}:A`)), o: res('o' + s.oq), joy, xs, oila: s.kalit.replace(/#\d+$/, '') }; });
    const occ = Array.from({ length: ids.size * S }), out = new Array(N).fill(null), tabu = new Int32Array(N);
    const kes = (h, j) => { const a = out[j].h; return !a || !h || a === h; };
    const yoz = (i, p) => { out[i] = p; const k = Math.floor(p.s / V), v = p.s % V; for (const u of ust[v]) { const q = k * V + u; for (const r of P[i].b) (occ[r * S + q] ||= []).push(i); if (p.x >= 0) (occ[xr[p.x] * S + q] ||= []).push(i); } };
    const och = i => { const p = out[i], k = Math.floor(p.s / V), v = p.s % V; for (const u of ust[v]) { const q = k * V + u; for (const r of [...P[i].b, ...(p.x >= 0 ? [xr[p.x]] : [])]) { const a = occ[r * S + q], n = a.indexOf(i); if (n >= 0) a.splice(n, 1); } } out[i] = null; };
    const zid = (r, s, h, to) => { const a = occ[r * S + s]; if (a) for (const j of a) if (kes(h, j)) to.add(j); };
    // yumshoq talablar: kunlik yuklama teng, oraliq bo‘sh qolmasin, bir fan bir kunga tushmasin
    const narx = (i, s, h) => { const k = Math.floor(s / V), v = s % V; let c = v * .3; const kuni = r => { const a = []; for (let u = 0; u < V; u++) { const x = occ[r * S + k * V + u]; if (x && x.some(j => kes(h, j))) a.push(u); } return a; };
      const osh = (r, w) => { const a = kuni(r); if (!a.length) return w * .5; let m = Infinity; for (const u of a) m = Math.min(m, Math.abs(u - v)); return w * (m - 1) * 3 + (a.length >= 4 ? 40 * w : a.length === 3 ? 6 * w : a.length); };
      for (const r of P[i].g) { c += osh(r, 1 / Math.sqrt(P[i].g.length)); for (let u = 0; u < V; u++) for (const j of occ[r * S + k * V + u] || []) if (P[j].oila === P[i].oila) c += 25; if (h) { const a = occ[r * S + s]; if (a && a.length) c -= 4; } }
      for (const j of sher(i)) if (out[j]) c += out[j].s === s && out[j].h === h ? -60 : 30;
      return c + osh(P[i].o, .4); };
    const haf = i => ses[i].yarim ? [1, 2] : [0];
    const qoy = i => { let e = null; for (const s of P[i].joy) for (const h of haf(i)) { let ok = true; for (const r of P[i].t) { const a = occ[r * S + s]; if (a && a.some(j => kes(h, j))) { ok = false; break; } } if (!ok) continue; let x = -1; for (const j of P[i].xs) { const a = occ[xr[j] * S + s]; if (!a || !a.some(q => kes(h, q))) { x = j; break; } } if (x < 0) continue; const c = narx(i, s, h) + tas() * .5; if (!e || c < e.c) e = { c, s, h, x }; } if (e) yoz(i, e); return !!e; };
    // juft: bitta guruhning kichik guruhlari — laboratoriyaga bir vaqtda, turli xona va o‘qituvchi bilan kirishi kerak
    const JF = new Map(); ses.forEach((s, i) => { if (s.juft) JF.set(s.juft, [...(JF.get(s.juft) || []), i]); });
    const sher = i => ses[i].juft ? JF.get(ses[i].juft).filter(j => j !== i) : [];
    const qoyJ = A => { if (A.length < 2 || new Set(A.map(i => ses[i].oq)).size < A.length || A.some(i => out[i] || !!ses[i].yarim !== !!ses[A[0]].yarim)) return false; let e = null; const J = P[A[0]].joy.filter(s => A.every(i => P[i].joy.includes(s)));
      for (const s of J) for (const h of haf(A[0])) { const X_ = []; let c = tas() * .5; for (const i of A) { if (P[i].t.some(r => { const a = occ[r * S + s]; return a && a.some(j => kes(h, j)); })) break; const x = P[i].xs.find(j => !X_.includes(j) && !(occ[xr[j] * S + s] || []).some(q => kes(h, q))); if (x === undefined) break; X_.push(x); c += narx(i, s, h); } if (X_.length === A.length && (!e || c < e.c)) e = { c, s, h, X_ }; }
      if (e) A.forEach((i, n) => yoz(i, { s: e.s, h: e.h, x: e.X_[n] })); return !!e; };
    const navbat = []; for (let i = 0; i < N; i++) { const q = ses[i].qulf; if (q) { const v = vaq.findIndex(x => x.id === q.vaqt_id); if (v >= 0) yoz(i, { s: (q.kun - 1) * V + v, h: q.hafta, x: X.findIndex(x => x.id === q.xona_id) }); } else navbat.push(i); }
    const og = new Map(); for (const i of navbat) og.set(ses[i].oq, (og.get(ses[i].oq) || 0) + 1);
    navbat.sort((a, b) => ses[b].gr.length - ses[a].gr.length || P[a].xs.length - P[b].xs.length || og.get(ses[b].oq) - og.get(ses[a].oq) || a - b);
    let qoldi = [], t0 = Date.now(), tt = t0; for (let n = 0; n < navbat.length; n++) { const i = navbat[n]; if (out[i] || !P[i].xs.length || !P[i].joy.length) continue; if (ses[i].juft && qoyJ(JF.get(ses[i].juft))) continue; if (!qoy(i)) qoldi.push(i); if (Date.now() - tt > 100) { holat(n / navbat.length); await new Promise(r => setTimeout(r)); tt = Date.now(); } }
    // tuzatish: joy topilmagan darsni qo‘yib, xalaqit berganini boshqa joyga ko‘chiramiz
    let eng = out.slice(), engN = qoldi.length, it = 0; t0 = Date.now();
    while (qoldi.length && Date.now() - t0 < ms && it < 40000) {
      it++; const i = qoldi.splice(Math.floor(tas() * qoldi.length), 1)[0]; if (qoy(i)) { if (qoldi.length < engN) { engN = qoldi.length; eng = out.slice(); } continue; }
      let e = null; for (const s of P[i].joy) for (const h of haf(i)) { const c = new Set(); for (const r of P[i].t) zid(r, s, h, c); let bx = null; for (const j of P[i].xs) { const d = new Set(c); zid(xr[j], s, h, d); if (!bx || d.size < bx.d.size) bx = { d, j }; if (d.size === c.size) break; } let w = tas() * .8; let bad = false; for (const j of bx.d) { if (ses[j].qulf) { bad = true; break; } w += 1 + tabu[j] * .7 + ses[j].gr.length * .15; } if (!bad && (!e || w < e.w)) e = { w, s, h, x: bx.j, d: bx.d }; }
      if (!e) { tabu[i]++; if (P[i].dead = (P[i].dead || 0) + 1, P[i].dead < 3) qoldi.push(i); continue; }
      for (const j of e.d) { och(j); tabu[j]++; } yoz(i, e); for (const j of e.d) if (!qoy(j)) qoldi.push(j);
      if (qoldi.length < engN) { engN = qoldi.length; eng = out.slice(); }
      if (Date.now() - tt > 120) { holat(1, engN); await new Promise(r => setTimeout(r)); tt = Date.now(); }
    }
    return ses.map((s, i) => { const p = eng[i]; if (!p) return { s, sabab: !P[i].xs.length ? (s.tur === 'lab' ? `${s.n} kishiga mos laboratoriya xonasi yo‘q` : `${s.n} kishiga sig‘adigan auditoriya yo‘q`) : !P[i].joy.length ? `${s.smena}-smena dars vaqtlari yoki o‘qituvchining bo‘sh kuni yo‘q` : 'bo‘sh vaqt topilmadi' }; return { s, kun: Math.floor(p.s / V) + 1, vaqt_id: vaq[p.s % V].id, hafta: p.h, xona_id: p.x >= 0 ? X[p.x].id : s.qulf?.xona_id }; });
  }
  return { tuz, mosXona };
})();
if (typeof module !== 'undefined') module.exports = TUZ;
