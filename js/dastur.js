// ===== Fan dasturlari: ro‘yxat, muharrir, tasdiqlash zanjiri =====
const ZANJIR = [['biriktirilgan', 'Biriktirildi'], ['tayyorlanmoqda', 'O‘qituvchi yozadi'], ['topshirildi', 'Kafedra mudiri ko‘radi'], ['kafedra_tasdiq', 'O‘quv bo‘limi ko‘radi'], ['tasdiqlangan', 'Tasdiqlangan, chop etiladi']];
const TAHRIR = ['biriktirilgan', 'tayyorlanmoqda', 'qaytarildi'];
SAHIFA.dasturlar = () => {
  const rl = S.men.rol, talaba = rl === 'talaba', oq = rl === 'oqituvchi', f = S.fil, s = hk(f.dq), h = f.dh || '';
  let a = S.reja.filter(r => r.xil === 'fan').filter(r => talaba ? r.das : bolimmi() || (rl === 'mudir' && r.kafedra_id === mening().kafedra_id) || r.das);
  const yon = talaba ? '' : f.dy || '';
  a = a.filter(r => faslMi(r, f.fasl) && (!yon || r.yonalish_id === +yon) && (!f.dk || r.kafedra_id === +f.dk) && (!s || hk([fanN(r), yonN(r), top_('oqituvchilar', r.das?.tuzuvchi_id).fio].join(' ')).includes(s)));
  const soni = guruhla(a, r => r.das?.holat || 'yoq'), menga = oq || S.men.oqituvchi_id ? a.filter(r => r.das?.tuzuvchi_id === S.men.oqituvchi_id) : [];
  const b = a.filter(r => (!h || (r.das?.holat || 'yoq') === h) && (f.dm !== 'm' || menga.includes(r))).sort((x, y) => fanN(x).localeCompare(fanN(y)));
  const yangi = S.men.oqituvchi_id ? S.reja.filter(r => !r.das && r.xil === 'fan' && r.taq.some(t => t.oqituvchi_id === S.men.oqituvchi_id)) : [];
  return `<div class="ust"><h1>Fan dasturlari</h1>${yilTanla()}${talaba ? '' : '<button class="btn" data-do="dasX">Excel</button>'}${S.men.oqituvchi_id ? '<button class="btn pri" data-do="dasYangi">Dastur tuzish</button>' : ''}</div>
  ${oq && yangi.length ? `<p class="ogoh">Sizga dars berilgan ${yangi.length} ta fanning dasturi hali hech kimga biriktirilmagan. “Dastur tuzish” orqali o‘zingiz boshlashingiz mumkin.</p>` : ''}
  <div class="fil">${filQ('dq', talaba ? 'Fan yoki yo‘nalish' : 'Fan, yo‘nalish yoki tuzuvchi')}${talaba ? '' : filS('dy', opt(S.yonalishlar, yon, y => y.shifr + ' ' + y.nom, 'Barcha yo‘nalishlar'), 'Yo‘nalish')}${bolimmi() ? filS('dk', opt(S.kafedralar, f.dk, x => x.nom, 'Barcha kafedralar'), 'Kafedra') : ''}${faslFil()}
    ${talaba ? '' : filS('dh', `<option value="">Barcha holatlar (${a.length})</option>` + Object.keys(HOL).filter(k => soni[k]).map(k => `<option value="${k}"${k === h ? ' selected' : ''}>${HOL[k][0]} (${soni[k].length})</option>`).join(''), 'Holat')}${S.men.oqituvchi_id ? filS('dm', `<option value="">Hammasi</option><option value="m"${f.dm === 'm' ? ' selected' : ''}>Faqat meniki (${menga.length})</option>`, 'Kimniki') : ''}</div>
  ${b.length ? `<div class="jad"><table><thead><tr><th>Fan<th class="n">Kredit<th>Kafedra${talaba ? '' : '<th>Tuzuvchi<th>Holat'}<th></tr></thead><tbody>${b.slice(0, 500).map(r => { const d = r.das, k = d?.muddat && TAHRIR.includes(d.holat) && new Date(d.muddat + 'T23:59') < new Date(); return `<tr><td><b>${esc(fanN(r))}</b><small>${rejaIz(r)}</small><td class="n">${r.kredit ?? ''}<td>${esc(top_('kafedralar', r.kafedra_id).nom || '—')}${talaba ? '' : `<td>${d ? esc(top_('oqituvchilar', d.tuzuvchi_id).fio) : '—'}${d?.muddat ? `<small${k ? ' style="color:var(--red)"' : ''}>muddat ${d.muddat.split('-').reverse().join('.')}</small>` : ''}<td>${holB(d?.holat)}${d?.holat === 'tasdiqlangan' && !d.chop ? '<small>chop etish yopiq</small>' : ''}${d?.izoh ? `<small style="max-width:260px">${esc(d.izoh.slice(0, 120))}</small>` : ''}`}<td>${d ? `<a class="btn sm" href="#/dastur/${d.id}">${talaba ? 'O‘qish' : d.tuzuvchi_id === S.men.oqituvchi_id && TAHRIR.includes(d.holat) ? 'Yozish' : 'Ochish'}</a>` : r.kafedra_id && !talaba && !oq ? `<button class="btn sm" data-do="dasBer" data-r="${r.id}">Biriktirish</button>` : ''}`; }).join('')}</tbody></table></div>` : `<p class="bosh">${talaba ? guruhimiz().id ? 'Sizning fanlaringiz bo‘yicha tasdiqlangan dastur hali yo‘q.' : 'Avval “Fanlarim” bo‘limida guruhingizni tanlang.' : 'Dastur topilmadi.'}</p>`}`;
};
DO.dasBer = d => { const r = ID.reja.get(+d.r); oyna(`<h2>${esc(fanN(r))} dasturini biriktirish</h2><label class="f">Tuzuvchi o‘qituvchi<select name="o" required>${opt(S.oqituvchilar.filter(o => o.faol && o.kafedra_id === r.kafedra_id), '', o => o.fio, 'Tanlang')}</select></label><label class="f">Topshirish muddati<input type="date" name="m"></label>${oxir('Biriktirish')}`, async f => { await q(sb.rpc('dastur_biriktir', { rid: r.id, oq: +f.o, m: f.m || null })); await yangila(); }); };
DO.dasX = () => excel('Fan_dasturlari', { Dasturlar: [['Fan', 'Yo‘nalish', 'Shakl', 'Semestr', 'Kafedra', 'Tuzuvchi', 'Holat', 'Muddat', 'Topshirilgan', 'Kafedra tasdig‘i', 'O‘quv bo‘limi tasdig‘i'], ...S.reja.filter(r => bolimmi() || r.das || r.kafedra_id === mening().kafedra_id).map(r => [fanN(r), yonN(r), r.shakl, r.semestr, top_('kafedralar', r.kafedra_id).nom, top_('oqituvchilar', r.das?.tuzuvchi_id).fio, HOL[r.das?.holat || 'yoq'][0], r.das?.muddat, sanaT(r.das?.topshirilgan), sanaT(r.das?.mudir_vaqt), sanaT(r.das?.bolim_vaqt)])] });
DO.dasBoshla = async d => { const i = await q(sb.rpc('dastur_biriktir', { rid: +d.r, oq: S.men.oqituvchi_id })); await yilMalumot(); location.hash = '#/dastur/' + i; };
// Fakultet → yo‘nalish → fan ketma-ket tanlanadi; qolgani registratordan olinadi
DO.dasYangi = () => {
  const mud = S.men.rol === 'mudir', a = S.reja.filter(r => !r.das && r.xil === 'fan' && (r.taq.some(t => t.oqituvchi_id === S.men.oqituvchi_id) || (mud && r.kafedra_id === mening().kafedra_id)));
  if (!a.length) throw new Error('Dasturi biriktirilmagan faningiz yo‘q. Sizga biriktirilgan dasturlar ro‘yxatda turibdi.');
  const fk = r => top_('yonalishlar', r.yonalish_id).fakultet_id || 0;
  oyna(`<h2>Dastur tuzish</h2><label class="f">Fakultet<select id="yF"></select></label><label class="f">Ta’lim yo‘nalishi<select id="yY"></select></label><label class="f">Fan<select id="yR" name="r" required></select></label><p class="mut" id="yI"></p>${oxir('Dasturni ochish')}`, f => DO.dasBoshla({ r: f.r }));
  const u = (x, f) => [...new Map(x.map(r => [f(r), r])).values()];
  const c = () => { const r = ID.reja.get(+$('yR').value); $('yI').textContent = r ? `Dekan: ${(f => f.dekan ? unvonli(f.dekan_unvon, f.dekan) : 'kiritilmagan')(top_('fakultetlar', fk(r)))}. Soatlar: ma’ruza ${r.maruza}, amaliy ${r.amaliy}, seminar ${r.seminar}, laboratoriya ${r.lab}, mustaqil ${r.mustaqil}.` : ''; };
  const b = () => { $('yR').innerHTML = a.filter(r => r.yonalish_id === +$('yY').value).map(r => `<option value="${r.id}">${esc(fanN(r))} (${esc(r.shakl)}, ${r.semestr}-semestr)</option>`).join(''); c(); };
  const y = () => { $('yY').innerHTML = u(a.filter(r => fk(r) === +$('yF').value), r => r.yonalish_id).map(r => `<option value="${r.yonalish_id}">${esc(yonN(r))}</option>`).join(''); b(); };
  $('yF').innerHTML = u(a, fk).map(r => `<option value="${fk(r)}">${esc(top_('fakultetlar', fk(r)).nom || 'Fakultet ko‘rsatilmagan')}</option>`).join(''); y();
  $('yF').onchange = y; $('yY').onchange = b; $('yR').onchange = c;
};

// ---------- MUHARRIR ----------
const ROY = {
  tuzuvchilar: ['person', 'Tuzuvchilar', 'Tuzuvchi'], taqrizchilar: ['person', 'Taqrizchilar', 'Taqrizchi'], pre: ['str', 'Zarur boshlang‘ich bilimlar', 'Fan'],
  tnK: ['str', 'Kasbiy kompetensiyalar', 'Kompetensiya', 'TN'], tnN: ['str', 'Ko‘nikmalar', 'Ko‘nikma', 'TN'],
  M: ['topic', 'Ma’ruza', 'Mavzu', 'M'], A: ['task', 'Amaliy mashg‘ulot', 'Mashg‘ulot', 'A'], L: ['task', 'Laboratoriya', 'Laboratoriya ishi', 'L'], KI: ['ki', 'Kurs ishi mavzulari', 'Mavzu', 'KI'], MT: ['mt', 'Mustaqil ta’lim topshiriqlari', 'Topshiriq'],
  tex: ['str', 'Ta’lim texnologiyalari va metodlari', 'Metod'], b5: ['str', '“5” baho mezoni', 'Mezon'], b4: ['str', '“4” baho mezoni', 'Mezon'], b3: ['str', '“3” baho mezoni', 'Mezon'], b2: ['str', '“2” baho mezoni', 'Mezon'],
  adA: ['str', 'Asosiy adabiyotlar', 'Adabiyot'], adQ: ['str', 'Qo‘shimcha adabiyotlar', 'Adabiyot'], adM: ['str', 'Axborot manbalari', 'Havola']
};
const bosh = k => ({ str: '', person: { fio: '', tavsif: '' }, topic: { t: '', c: '', ref: '', h: 2 }, task: { t: '', h: 2 }, ki: { t: '' }, mt: { t: '', h: '', g: false } }[k]);
const tola = a => (a || []).filter(x => typeof x === 'string' ? x.trim() : String(x?.t || x?.fio || '').trim());
const soatY = a => yig(tola(a), x => x.h);
let E = null;                                     // {d: dastur qatori, D: mazmun, C: muqova, ozi, yoz}
const rejaS = C => ({ M: son(C.maruza), A: son(C.amaliy) + son(C.seminar), L: son(C.lab), MT: son(C.mustaqil) });
function boshMazmun(C) {
  const R = rejaS(C), o = mening(), D = { til: 'O‘zbek', haftalik: '', maqsad: '', vazifa: '', ...JSON.parse(JSON.stringify(NAMUNA)) };
  const lv = (o.lavozim || 'o‘qituvchi').toLowerCase().replace(/^kafedra /, ''), lavN = /ri$/.test(lv) ? lv : lv + (/[aeiou‘]$/.test(lv) ? 'si' : 'i');
  const bol = (n, x) => { const a = []; for (let q = n; q > 0; q -= 2) a.push({ ...x, h: Math.min(2, q) }); return a; };
  D.M = bol(R.M, bosh('topic')); D.A = bol(R.A, bosh('task')); D.L = bol(R.L, bosh('task')); D.MT = R.MT ? [{ ...bosh('mt'), h: R.MT }] : [];
  D.tuzuvchilar = [{ fio: o.fio || '', tavsif: `${o.daraja ? o.daraja + ', ' : ''}${C.otmQ || ''} “${qisqa(C.kafedra)}” kafedrasi ${lavN}.` }];
  return D;
}
SAHIFA.dastur = async id => {
  if (E?.d.id !== id) {
    const d = await q(sb.from('dasturlar').select('*').eq('id', id).maybeSingle()); if (!d) { E = null; return '<p class="bosh">Dastur topilmadi yoki uni ko‘rishga ruxsat yo‘q. <a href="#/dasturlar">Dasturlar ro‘yxati</a></p>'; }
    const C = d.muqova || await q(sb.rpc('reja_muqova', { rid: d.reja_id })), yoz = d.tuzuvchi_id === S.men.oqituvchi_id && TAHRIR.includes(d.holat);
    const yangi = !Object.keys(d.data).length, D = yangi && yoz ? boshMazmun(C) : d.data; for (const k in ROY) if (!Array.isArray(D[k])) D[k] = [];
    E = { d, D, C, yoz, yangi, iflos: false, tar: [], kel: [], oxir: JSON.stringify(D), r: await q(sb.from('reja').select('*').eq('id', d.reja_id).single()) };
    SAQLOV = async () => { await dasSaqla(); if (!location.hash.startsWith('#/dastur/' + id)) { E = null; SAQLOV = null; await yilMalumot(); } };
  }
  const { d, C, D, yoz } = E, men = S.men, mud = men.rol === 'mudir' && E.r.kafedra_id === mening().kafedra_id, bol = bolimmi(), R = rejaS(C), z = ZANJIR.findIndex(x => x[0] === (d.holat === 'qaytarildi' ? 'tayyorlanmoqda' : d.holat));
  const F = (k, l, w, tag = 'input') => `<label class="f${w ? ' w' : ''}">${l}${tag === 'input' ? `<input data-f="${k}" value="${esc(D[k] ?? '')}">` : `<textarea data-f="${k}" rows="3">${esc(D[k] ?? '')}</textarea>`}</label>`;
  const sana = (k, l) => `<label class="f">${l}<input type="date" data-f="${k}" value="${esc(D[k] ?? '')}"></label>`;
  const B = k => `<h2>${esc(k === 'A' && !son(C.amaliy) && son(C.seminar) ? 'Seminar mashg‘ulot' : ROY[k][1])}${k in R ? `<span id="s_${k}"></span>` : ''}</h2><div data-list="${k}"></div>`;
  const tg = (a, t, c = '') => `<button class="btn ${c}" data-do="amal" data-a="${a}">${t}</button>`;
  return `<div class="ust"><div style="margin-right:auto"><small><a href="#/dasturlar">Fan dasturlari</a></small><h1>${esc(C.fan)}</h1></div>${yoz ? '<button class="btn" data-do="wordOl">Word’dan olish</button><button class="btn" data-do="nusxa">Boshqa dasturdan olish</button>' : ''}<button class="btn" data-do="word">${d.holat === 'tasdiqlangan' && d.chop ? 'Chop etish uchun Word' : 'Loyihani Word’da ko‘rish'}</button>
    ${yoz ? tg('topshir', 'Kafedra mudiriga topshirish', 'pri') : ''}${d.tuzuvchi_id === men.oqituvchi_id && d.holat === 'topshirildi' ? tg('qaytarib_ol', 'Qaytarib olish') : ''}
    ${(mud && d.holat === 'topshirildi') || (bol && ['topshirildi', 'kafedra_tasdiq', 'tasdiqlangan'].includes(d.holat)) ? tg('qaytar', 'Qaytarish', 'xav') : ''}${mud && d.holat === 'topshirildi' ? tg('kafedra_tasdiq', 'Tasdiqlab, o‘quv bo‘limiga yuborish', 'pri') : ''}
    ${bol && d.holat === 'kafedra_tasdiq' ? tg('tasdiq', 'Tasdiqlash va chop etishga ruxsat', 'pri') : ''}${bol && d.holat === 'tasdiqlangan' ? tg(d.chop ? 'chop_yop' : 'chop_och', d.chop ? 'Chop etishni yopish' : 'Chop etishga ruxsat') : ''}</div>
  ${men.rol === 'talaba' ? '' : `<ol class="zan">${ZANJIR.map(([, t], i) => `<li class="${i < z || d.holat === 'tasdiqlangan' ? 'd' : i === z ? 'h' : ''}">${t}</li>`).join('')}</ol>`}
  ${d.izoh ? `<p class="ogoh r"><b>Qaytarilgan.</b> ${esc(d.izoh)}</p>` : ''}${d.muddat && yoz ? `<p class="ogoh">Topshirish muddati: ${d.muddat.split('-').reverse().join('.')}</p>` : ''}
  <div class="dst"><div><div class="muq" aria-label="Registratordan olingan ma’lumotlar">${[['Fakultet', C.fakultet], ['Dekan', unvonli(C.dekanUnvon, C.dekan)], ['Kafedra', C.kafedra], ['Yo‘nalish', `${C.yonKod || ''} ${C.yonNom || ''}`], ['Bilim sohasi', `${C.bilimKod || ''} ${C.bilimNom || ''}`], ['Ta’lim sohasi', `${C.sohaKod || ''} ${C.sohaNom || ''}`], ['Ta’lim shakli', C.shakl], ['O‘quv yili, semestr', `${C.oquvYili}, ${C.semestr}-semestr`], ['Kredit', C.kredit], ['Fan kodi, turi', `${C.kod || '—'}, ${C.tur || ''}`]].map(([l, v]) => `<div>${l}<b>${esc(String(v ?? '').trim() || 'kiritilmagan')}</b></div>`).join('')}</div>
    <p class="mut" style="margin:6px 0 0">Bu ma’lumotlar registratordan olinadi. Xato bo‘lsa, o‘quv bo‘limi tuzatadi.</p>
  <fieldset id="forma" ${yoz ? '' : 'disabled'}>
    <section class="b"><h2>Mavzular</h2>${R.M || D.M.length ? B('M') : ''}${R.A || D.A.length ? B('A') : ''}${R.L || D.L.length ? B('L') : ''}${B('MT')}${B('KI')}</section>
    <section class="b"><h2>Fanning mazmuni</h2><div class="g">${F('maqsad', 'Fanning maqsadi', 1, 't')}${F('vazifa', 'Fanning vazifalari', 1, 't')}</div>${B('pre')}</section>
    <section class="b">${B('tnK')}${B('tnN')}</section>
    <section class="b">${B('adA')}${B('adQ')}${B('adM')}</section>
    <section class="b"><h2>Muallif va bayonlar</h2><div class="g">${sana('kafSana', 'Kafedra yig‘ilishi sanasi')}${F('kafRaqam', 'Kafedra bayoni raqami')}${sana('fakSana', 'Fakultet kengashi sanasi')}${F('fakRaqam', 'Fakultet bayoni raqami')}${F('til', 'Ta’lim tili')}${F('haftalik', 'Haftadagi dars soatlari')}</div>${B('tuzuvchilar')}${B('taqrizchilar')}</section>
    <section class="b">${B('tex')}<h2>Kredit olish talablari</h2><div class="g">${F('kredTalab', 'Matn', 1, 't')}</div></section>
    <section class="b">${B('b5')}${B('b4')}${B('b3')}${B('b2')}</section></fieldset></div>
  <aside>${yoz ? '<div class="fil" style="margin:0"><button class="btn sm" data-do="orqaga" id="bOrq" title="Ctrl+Z" aria-label="Oxirgi o‘zgarishni bekor qilish">↶ Orqaga</button><button class="btn sm" data-do="oldinga" id="bOld" title="Ctrl+Y" aria-label="Bekor qilinganini qaytarish">↷ Oldinga</button></div>' : ''}<div><h3 style="margin-top:0">Soatlar reja bo‘yicha</h3><div class="so" id="soat"></div></div><div><h3>Tekshiruv</h3><ul class="tek" id="tek"></ul></div><small id="saqH">${yoz ? 'O‘zgarishlar avtomatik saqlanadi' : ''}</small></aside></div>`;
};
SAHIFA.dastur.keyin = () => {
  if (!E) return; Object.keys(ROY).forEach(royChiz); hisob(); if (E.yoz) tarTugma(); const f = $('forma'); if (!E.yoz) return;
  if (E.yangi) { E.iflos = true; E.yangi = false; saqKech(); }
  f.oninput = ev => { const e = ev.target, D = E.D; if (e.dataset.f) D[e.dataset.f] = e.value; else if (e.dataset.l) { const a = D[e.dataset.l], i = +e.dataset.i, p = e.dataset.p; if (!p) a[i] = e.value; else a[i][p] = e.type === 'checkbox' ? e.checked : p === 'h' ? (e.value === '' ? '' : +e.value) : e.value; } else return; ozgardi(); };
  f.onclick = ev => { const b = ev.target.closest('[data-x]'); if (!b) return; const { x, l, i } = b.dataset, a = E.D[l], n = +i;
    if (x === 'add') { a.push(bosh(ROY[l][0])); royChiz(l); document.querySelector(`[data-list="${l}"] .li:last-of-type`)?.querySelector('input,textarea')?.focus(); }
    if (x === 'kop') return kopQator(l); if (x === 'del') a.splice(n, 1); if (x === 'up' && n) [a[n - 1], a[n]] = [a[n], a[n - 1]];
    if (x !== 'add') royChiz(l); if (l === 'tnK') royChiz('tnN'); ozgardi(true); };
};
const ozgardi = tez => { E.iflos = true; hisob(); saqKech(); clearTimeout(eslT); tez === true ? eslab() : eslT = setTimeout(eslab, 700); };
// muharrir tarixi: orqaga / oldinga
let eslT; function eslab() { clearTimeout(eslT); if (!E?.yoz) return; const j = JSON.stringify(E.D); if (j !== E.oxir) { E.tar.push(E.oxir); if (E.tar.length > 100) E.tar.shift(); E.kel = []; E.oxir = j; } tarTugma(); }
const tarTugma = () => { if ($('bOrq')) { $('bOrq').disabled = !E.tar.length && JSON.stringify(E.D) === E.oxir; $('bOld').disabled = !E.kel.length; } };
async function tarix(dan, ga) { eslab(); if (!E?.[dan].length) return xabar(dan === 'tar' ? 'Bekor qilinadigan o‘zgarish yo‘q' : 'Qaytariladigan o‘zgarish yo‘q'); E[ga].push(E.oxir); E.oxir = E[dan].pop(); E.D = JSON.parse(E.oxir); E.iflos = true; const y = scrollY; await chiz(); scrollTo(0, y); hisob(); saqKech(); }
DO.orqaga = () => tarix('tar', 'kel'); DO.oldinga = () => tarix('kel', 'tar');
addEventListener('keydown', e => { if (!E?.yoz || !$('forma') || !$('dlg').hidden || !(e.ctrlKey || e.metaKey)) return; const z = e.code === 'KeyZ' && !e.shiftKey, y = e.code === 'KeyY' || (e.code === 'KeyZ' && e.shiftKey); if (z || y) { e.preventDefault(); band(z ? DO.orqaga : DO.oldinga); } });
let saqT; const saqKech = () => { clearTimeout(saqT); if ($('saqH')) $('saqH').textContent = 'Saqlanmagan o‘zgarish bor…'; saqT = setTimeout(() => band(dasSaqla), 1200); };
let saqZ = Promise.resolve();                      // saqlashlar navbat bilan
function dasSaqla() {
  clearTimeout(saqT); const X = E; if (!X?.yoz) return Promise.resolve();
  return saqZ = saqZ.catch(() => { }).then(async () => { if (!X.iflos) return; X.iflos = false; try { X.d.ver = await q(sb.rpc('dastur_saqla', { did: X.d.id, d: X.D, v: X.d.ver })); if (X.d.holat === 'biriktirilgan') X.d.holat = 'tayyorlanmoqda'; if (E === X && $('saqH')) $('saqH').textContent = 'Saqlandi: ' + new Date().toLocaleTimeString('ru-RU'); } catch (e) { X.iflos = true; if (E === X && $('saqH')) $('saqH').textContent = 'SAQLANMADI: ' + xatoMatn(e); throw e; } });
}
addEventListener('beforeunload', e => { if (E?.iflos) e.preventDefault(); });
function royChiz(k) {
  const box = document.querySelector(`[data-list="${k}"]`); if (!box) return; const [tur, , bir, pre] = ROY[k], a = E.D[k], sem = k === 'A' && !son(E.C.amaliy) && son(E.C.seminar), off = k === 'tnN' ? tola(E.D.tnK).length : 0;
  box.innerHTML = a.map((x, i) => {
    const n = (sem ? 'S' : pre || '') + (off + i + 1) + (pre ? '' : '.'), A = p => `data-l="${k}" data-i="${i}" data-p="${p}"`, T = (p, ph) => `<textarea rows="1" ${A(p)} placeholder="${ph}" aria-label="${n} ${ph}">${esc(x[p])}</textarea>`, H = `<input type="number" min="0" step="any" ${A('h')} value="${esc(x.h)}" aria-label="${n} soat" title="Soat">`;
    const b = tur === 'str' ? `<textarea rows="1" ${A('')} aria-label="${n} ${bir}">${esc(x)}</textarea>` : tur === 'person' ? `<div class="q t"><input ${A('fio')} value="${esc(x.fio)}" placeholder="F.I.O." aria-label="F.I.O.">${T('tavsif', 'Ilmiy darajasi, ish joyi, lavozimi')}</div>`
      : tur === 'topic' ? `<div class="q u">${T('t', 'Mavzu nomi')}<input ${A('ref')} value="${esc(x.ref)}" placeholder="Adab.: 1,2" aria-label="${n} adabiyot raqamlari">${H}</div>${T('c', 'Asosiy masalalar')}` : tur === 'ki' ? T('t', 'Kurs ishi mavzusi')
        : `<div class="q">${T('t', tur === 'mt' ? 'Topshiriq' : 'Mavzu')}${H}</div>${tur === 'mt' ? `<label class="c"><input type="checkbox" ${A('g')} ${x.g ? 'checked' : ''}> <small>kichik guruhda bajariladi</small></label>` : ''}`;
    return `<div class="li"><b>${n}</b><div class="bd">${b}</div><div class="as"><button type="button" class="ic" data-x="up" data-l="${k}" data-i="${i}" aria-label="Yuqoriga">↑</button><button type="button" class="ic" data-x="del" data-l="${k}" data-i="${i}" aria-label="O‘chirish">✕</button></div></div>`;
  }).join('') + (a.length || E.yoz ? '' : '<p class="mut">Kiritilmagan</p>') + `<div class="qsh"><button type="button" class="btn sm" data-x="add" data-l="${k}">+ ${bir}</button>${tur === 'person' ? '' : `<button type="button" class="btn sm" data-x="kop" data-l="${k}">Ro‘yxatni nusxalab qo‘yish</button>`}</div>`;
}
function tekshir() {
  const { D, C } = E, R = rejaS(C), T = [], e = t => T.push(['e', t]), w = t => T.push(['w', t]), ok = t => T.push(['', t]), nom = { M: 'Ma’ruza', A: 'Amaliy/seminar', L: 'Laboratoriya', MT: 'Mustaqil ta’lim' };
  let teng = true; for (const k in R) { const v = soatY(D[k]); if (v !== R[k]) { teng = false; e(`${nom[k]}: ${fmt(Math.abs(R[k] - v))} soat ${v < R[k] ? 'yetishmayapti' : 'ortiqcha'}`); } } if (teng) ok('Hamma soat rejaga teng');
  const nomsiz = ['M', 'A', 'L', 'MT'].reduce((s, k) => s + D[k].length - tola(D[k]).length, 0); if (nomsiz) w(`${nomsiz} ta mavzu nomi yozilmagan (soati hisobga olinmaydi)`);
  const kr = son(C.kredit), j = R.M + R.A + R.L + R.MT; if (kr && j !== kr * 30) w(`Rejada ${j} soat, ${kr} kredit × 30 = ${kr * 30}. O‘quv bo‘limiga xabar bering`);
  const y = [['maqsad', 'fan maqsadi'], ['vazifa', 'fan vazifalari']].filter(([k]) => !String(D[k] || '').trim()).map(x => x[1]); for (const [k, t] of [['tuzuvchilar', 'tuzuvchi'], ['taqrizchilar', 'taqrizchi'], ['tnK', 'kompetensiyalar'], ['tnN', 'ko‘nikmalar'], ['adA', 'asosiy adabiyotlar']]) if (!tola(D[k]).length) y.push(t); y.length ? w('Yozilmagan: ' + y.join(', ')) : ok('Asosiy bo‘limlar to‘ldirilgan');
  const mu = [['fakultet', 'fakultet'], ['dekan', 'dekan'], ['bilimNom', 'bilim sohasi'], ['sohaNom', 'ta’lim sohasi'], ['kod', 'fan kodi']].filter(([k]) => !C[k]).map(x => x[1]); if (mu.length) w('Registratorda kiritilmagan: ' + mu.join(', '));
  if (!D.kafSana || !D.kafRaqam || !D.fakSana || !D.fakRaqam) w('Bayon sanasi yoki raqami to‘liq emas');
  const nA = tola(D.adA).length + tola(D.adQ).length + tola(D.adM).length, ref = tola(D.M).flatMap(x => (String(x.ref || '').match(/\d+/g) || []).map(Number)).filter(n => n > nA); if (ref.length) e(`Ro‘yxatda yo‘q adabiyot raqami: ${[...new Set(ref)].join(', ')}`);
  const a = tola(D.adA).length; if (a && (a < 3 || a > 5)) w(`Asosiy adabiyot ${a} ta, 3–5 ta tavsiya etiladi`);
  const mt = tola(D.MT), g = mt.filter(x => x.g).length; if (mt.length && g * 3 < mt.length) w(`Kichik guruhdagi topshiriqlar 1/3 dan kam (${g}/${mt.length})`);
  return T.sort((a, b) => 'ew'.indexOf(a[0]) - 'ew'.indexOf(b[0]) || 0).sort((a, b) => ({ e: 0, w: 1, '': 2 })[a[0]] - ({ e: 0, w: 1, '': 2 })[b[0]]);
}
function hisob() {
  const R = rejaS(E.C); $('soat').innerHTML = [['M', 'Ma’ruza'], ['A', son(E.C.amaliy) || !son(E.C.seminar) ? 'Amaliy' : 'Seminar'], ['L', 'Laboratoriya'], ['MT', 'Mustaqil']].map(([k, t]) => { const v = soatY(E.D[k]), s = $('s_' + k); if (s) { s.textContent = v === R[k] ? `${fmt(v)} soat ✓` : `${fmt(v)} / ${R[k]} soat`; s.style.color = v === R[k] ? 'var(--ok)' : 'var(--red)'; } return `<div>${t}<div class="min"><i class="${v > R[k] ? 'o' : ''}" style="width:${R[k] ? Math.min(100, v / R[k] * 100) : v ? 100 : 0}%"></i></div><b class="n">${fmt(v)} / ${R[k]}</b></div>`; }).join('');
  $('tek').innerHTML = tekshir().map(([k, t]) => `<li class="${k}">${esc(t)}</li>`).join('');
}
function kopQator(k) {
  const tur = ROY[k][0]; let el = [];
  oyna(`<h2>${esc(ROY[k][1])}: ro‘yxatni qo‘yish</h2><p>Word yoki Excel’dan nusxa oling va shu yerga qo‘ying. Har qator bitta element bo‘ladi. Raqamlar o‘zi olib tashlanadi, soat oxirgi ustundan yoki “(2 soat)” yozuvidan olinadi.</p><textarea id="kT" rows="9" style="min-height:200px;field-sizing:fixed" aria-label="Matn"></textarea><label class="c"><input type="checkbox" name="alm" ${tola(E.D[k]).length ? '' : 'checked'}> Mavjud ro‘yxat o‘rniga qo‘yish</label><p id="kP" class="mut">Hali matn yo‘q</p>${oxir('Qo‘shish')}`, f => {
    if (!el.length) throw new Error('Matn topilmadi'); E.D[k] = f.alm ? el : tola(E.D[k]).concat(el); royChiz(k); if (k === 'tnK') royChiz('tnN'); ozgardi(true); }, true);
  const t = $('kT'), u = () => { el = IMP.fromText(tur, t.value); $('kP').textContent = el.length ? `${el.length} ta topildi${el[0]?.h !== undefined ? `, jami ${fmt(soatY(el))} soat` : ''}. Birinchisi: ${typeof el[0] === 'string' ? el[0] : el[0].t}` : 'Hali matn yo‘q'; }; t.oninput = u;
  t.onpaste = e => { const h = e.clipboardData?.getData('text/html'); if (!h || !/<t[dr][\s>]/i.test(h)) return; const x = IMP.htmlToText(h, tur); if (!x) return; e.preventDefault(); t.setRangeText(x, t.selectionStart, t.selectionEnd, 'end'); u(); };
}
// Mavzular soatini boshqa rejaga moslash (2 soatlik bo‘laklarda)
function yoy(a, jami, bolak) {
  const w = a.map(x => son(x.h) || bolak), sw = yig(w, x => x), n = Math.floor(jami / bolak), o = a.map(() => 0); if (!a.length || !jami) return o;
  const u = w.map(v => v / sw * n), b = u.map(Math.floor); let q_ = n - yig(b, x => x); u.map((v, i) => [v - b[i], i]).sort((x, y) => y[0] - x[0] || x[1] - y[1]).forEach(([, i]) => { if (q_-- > 0) b[i]++; });
  b.forEach((v, i) => o[i] = v * bolak); const r = jami - n * bolak; if (r) o[Math.max(0, o.findIndex(v => v > 0))] += r; return o;
}
function mazmunQoy(src, nom, bayon) {
  eslab();
  const D = JSON.parse(JSON.stringify(src)), R = rejaS(E.C), joriy = E.D, kochgan = [];
  for (const k in ROY) if (Array.isArray(D[k]) && tola(D[k]).length) joriy[k] = tola(D[k]);
  for (const k of ['maqsad', 'vazifa', 'kredTalab', 'til', 'haftalik', ...(bayon ? ['kafSana', 'kafRaqam', 'fakSana', 'fakRaqam'] : [])]) if (String(D[k] ?? '').trim()) joriy[k] = String(D[k]);
  let mos = 0; for (const k of ['M', 'A', 'L']) { const a = tola(joriy[k]); if (soatY(a) === R[k]) continue; mos++; const h = yoy(a, R[k], 2); joriy[k] = a.map((x, i) => ({ ...x, h: h[i] })).filter(x => x.h > 0 || (kochgan.push({ t: 'Mustaqil o‘rganish: ' + x.t, h: 2, g: false }), false)); }
  const mt = tola(joriy.MT).concat(kochgan); if (soatY(mt) !== R.MT || kochgan.length) { const h = yoy(mt, R.MT, 1); joriy.MT = mt.map((x, i) => ({ ...x, h: h[i] })); mos++; }
  E.iflos = true; eslab(); return dasSaqla().then(() => chiz()).then(() => xabar(`${nom} olindi${mos ? '. Soatlar rejaga moslandi, tekshirib chiqing' : ''}${kochgan.length ? `; ${kochgan.length} ta mavzu mustaqil ta’limga o‘tdi` : ''}`));
}
DO.nusxa = async () => {
  await dasSaqla(); const a = await q(sb.from('dasturlar').select('id,reja(semestr,shakl,fanlar(nom),yonalishlar(shifr,nom),yillar(nom))').neq('id', E.d.id).neq('data', '{}').limit(1000));
  if (!a.length) throw new Error('Nusxa olish mumkin bo‘lgan boshqa dastur hali yo‘q');
  const n = x => `${x.reja.fanlar.nom} — ${x.reja.yonalishlar.shifr}, ${x.reja.shakl}, ${x.reja.semestr}-semestr, ${x.reja.yillar.nom}`, shu = x => hk(x.reja.fanlar.nom) === hk(E.C.fan) ? 0 : 1; a.sort((x, y) => shu(x) - shu(y) || n(x).localeCompare(n(y)));
  oyna(`<h2>Boshqa dasturdan olish</h2><p>O‘tgan yil, boshqa yo‘nalish yoki boshqa ta’lim shakli dasturining mavzu va matnlari ko‘chiriladi. Soatlar shu fan rejasiga moslanadi, muqova o‘zgarmaydi. Hozir yozilganlar almashadi.</p><label class="f">Dastur<select name="i" size="10" required style="height:260px">${a.map(x => `<option value="${x.id}">${esc(n(x))}</option>`).join('')}</select></label>${oxir('Ko‘chirish')}`, async f => { const s = await q(sb.from('dasturlar').select('data').eq('id', f.i).single()); delete s.data.tuzuvchilar; await mazmunQoy(s.data, 'Tanlangan dasturdan'); }, true);
};
DO.wordOl = async () => {
  const f = await faylOl('.docx'); if (!f) return; if (!/\.docx$/i.test(f.name)) throw new Error('Eski .doc faylni Word’da .docx qilib saqlang'); const { d, rep } = IMP.parse(await IMP.docxRows(await f.arrayBuffer(), JSZip));
  oyna(`<h2>Word’dan olish</h2><p>${esc(f.name)} faylidan topildi:</p><ul style="columns:2;margin:0">${rep.filter(x => x[1]).map(([n, c]) => `<li>${esc(n)}: ${c}`).join('')}</ul>${rep.some(x => !x[1]) ? `<p class="mut">Topilmadi: ${esc(rep.filter(x => !x[1]).map(x => x[0]).join(', '))}</p>` : ''}${d.fan && hk(d.fan) !== hk(E.C.fan) ? `<p class="ogoh">Fayldagi fan nomi: “${esc(d.fan)}”. Bu dastur esa “${esc(E.C.fan)}” uchun.</p>` : ''}<p>Topilgan bo‘limlar hozirgilarining o‘rniga qo‘yiladi, soatlar rejaga moslanadi. Muqova registratordan olinaveradi.</p>${oxir('Qo‘yish')}`, () => mazmunQoy(d, 'Word faylidan'));
};
const dasNom = C => `${String(C.fan).replace(/[^\p{L}\p{N}]+/gu, '_')}_${C.yonKod}_${C.semestr}-semestr`;
function dasWord(D, C, rasmiy) {
  const y = String(C.oquvYili || '').split('/'), X = { ...D, ...Object.fromEntries(Object.entries(C).map(([k, v]) => [k, v ?? ''])), kafedra: qisqa(C.kafedra), fakultet: qisqa(C.fakultet), oquvYili: y.join('-'), yil: y[0], kursIshi: C.kursIshi || (tola(D.KI).length ? 'bor' : '-'), aTur: son(C.seminar) && !son(C.amaliy) ? 'Seminar' : 'Amaliy', loyiha: !rasmiy, tasdiqSana: '' };
  for (const k in ROY) if (!Array.isArray(X[k])) X[k] = []; return DX.build(X, JSZip).generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
}
DO.word = async () => { const { D, C, d } = E, r = d.holat === 'tasdiqlangan' && d.chop; saqla(`${r ? '' : 'LOYIHA_'}${dasNom(C)}.docx`, await dasWord(D, C, r)); xabar(r ? 'Word fayli tayyor' : 'Loyiha yuklandi. “LOYIHA” yozuvi tasdiqlangandan keyin yo‘qoladi'); };
DO.amal = async d => {
  const a = d.a, bajar = async m => { await q(sb.rpc('dastur_amal', { did: E.d.id, amal: a, matn: m || null })); E = null; await yilMalumot(); await chiz(); xabar({ topshir: 'Kafedra mudiriga topshirildi', kafedra_tasdiq: 'O‘quv bo‘limiga yuborildi', tasdiq: 'Tasdiqlandi, chop etish mumkin', qaytar: 'O‘qituvchiga qaytarildi' }[a] || 'Bajarildi'); };
  if (a === 'qaytar') return oyna(`<h2>Dasturni qaytarish</h2><label class="f">O‘qituvchi nimani tuzatishi kerak<textarea name="m" rows="4" required></textarea></label>${oxir('Qaytarish', true)}`, f => bajar(f.m));
  await dasSaqla(); const x = tekshir(); if (a === 'topshir' && x.some(t => t[0] === 'e')) throw new Error('Topshirib bo‘lmaydi: ' + x.filter(t => t[0] === 'e').map(t => t[1]).join('; '));
  const w = x.filter(t => t[0] === 'w'); if (w.length && a !== 'qaytarib_ol' && !a.startsWith('chop')) return oyna(`<h2>Davom etilsinmi?</h2><p>Tekshiruvda ogohlantirish bor:</p><ul>${w.map(t => `<li>${esc(t[1])}`).join('')}</ul>${oxir('Baribir davom etish')}`, () => bajar());
  await bajar();
};
