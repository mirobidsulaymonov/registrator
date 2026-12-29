// ===== Soatlar nazorati, reja, taqsimot, ma’lumotnomalar, import =====

// ---------- 1. NAZORAT ----------
const FASL = { '': 'Butun yil', k: 'Kuzgi semestr', b: 'Bahorgi semestr' };
const faslMi = (r, f) => !f || (r.semestr % 2 ? 'k' : 'b') === f;
const faslFil = () => filS('fasl', Object.entries(FASL).map(([k, v]) => `<option value="${k}"${(S.fil.fasl || '') === k ? ' selected' : ''}>${v}</option>`).join(''), 'Semestr');
const korinadigan = () => S.reja.filter(r => bolimmi() || r.kafedra_id === mening().kafedra_id);
const HOL = { yoq: ['Biriktirilmagan', ''], biriktirilgan: ['Boshlanmagan', 'r'], tayyorlanmoqda: ['Yozilmoqda', 'a'], qaytarildi: ['Qaytarildi', 'r'], topshirildi: ['Mudir ko‘rmoqda', 'b'], kafedra_tasdiq: ['O‘quv bo‘limida', 'b'], tasdiqlangan: ['Tasdiqlangan', 'g'] };
const holB = h => `<span class="bel ${HOL[h || 'yoq'][1]}">${HOL[h || 'yoq'][0]}</span>`;
SAHIFA.nazorat = () => {
  const y = top_('yillar', S.yil), bol = bolimmi(), a = korinadigan().filter(r => faslMi(r, S.fil.fasl));
  if (!S.yil) return `<div class="ust"><h1>Soatlar nazorati</h1></div>${boshlash()}`;
  const jami = yig(a, r => r.jami), kut = yig(a.filter(r => !r.kafedra_id), r => r.jami), qol = yig(a.filter(r => r.kafedra_id), r => r.qoldi), ber = jami - kut - qol;
  const p = v => jami ? v / jami * 100 : 0;
  const kaf = S.kafedralar.map(k => ({ k, a: a.filter(r => r.kafedra_id === k.id) })).filter(x => x.a.length);
  const naz = son(y.nazorat_soat), hisob = yig(S.reja, r => r.jami);
  const ochiq = a.filter(r => r.kafedra_id ? r.qoldi > 0 : r.jami > 0).sort((x, z) => (x.kafedra_id ? 1 : 0) - (z.kafedra_id ? 1 : 0) || z.qoldi - x.qoldi);
  const nol = a.filter(r => r.jami === 0 && !r.oqim_bosh);
  const kont = bol ? S.kontingent.filter(k => k.yil_id === S.yil).map(k => ({ k, g: yig(S.guruhlar.filter(g => g.yil_id === S.yil && g.yonalish_id === k.yonalish_id && g.shakl === k.shakl && g.kurs === k.kurs), g => g.talaba_soni) })).filter(x => x.g !== x.k.soni) : [];
  return `<div class="ust"><h1>Soatlar nazorati</h1>${faslFil()}${yilTanla()}<button class="btn" data-do="nazXl">Excel</button></div>
  ${a.length ? '' : boshlash()}
  <div class="bal"><div class="kat">${fmt(jami)} <small>soat ${bol ? 'universitet bo‘yicha' : 'kafedra bo‘yicha'}</small></div>
    <div class="lenta" role="img" aria-label="Taqsimlangan ${fmt(ber)}, o‘qituvchi kutmoqda ${fmt(qol)}, kafedra kutmoqda ${fmt(kut)} soat">${ber ? `<i class="g" style="width:${p(ber)}%"></i>` : ''}${qol ? `<i class="a" style="width:${p(qol)}%"></i>` : ''}${kut ? `<i class="r" style="width:${p(kut)}%"></i>` : ''}</div>
    <div class="uch"><div><span class="nq g"></span>O‘qituvchiga berilgan<b>${fmt(ber)}</b></div><div><span class="nq a"></span>O‘qituvchi kutmoqda<b>${fmt(qol)}</b></div>${bol ? `<div><span class="nq r"></span>Kafedra kutmoqda<b>${fmt(kut)}</b></div>` : ''}<div>Fanlar soni<b>${a.length}</b></div></div></div>
  ${bol && naz ? (Math.abs(naz - hisob) < .05 ? `<p class="ogoh g" style="margin-top:14px">Yil bo‘yicha kiritilgan ${fmt(hisob)} soat universitetga kelgan nazorat soatiga teng.</p>` : `<p class="ogoh r" style="margin-top:14px">Universitetga ${fmt(naz)} soat kelgan, rejaga ${fmt(hisob)} soat kiritilgan. Farq: <b>${fmt(Math.abs(naz - hisob))} soat ${naz > hisob ? 'yetishmayapti' : 'ortiqcha'}</b>.</p>`) : ''}
  ${bol && !naz && S.reja.length ? '<p class="mut" style="margin-top:12px">Universitetga kelgan umumiy soatni “Yillar va sozlamalar” bo‘limiga yozsangiz, tizim rejaga kiritilgan soat bilan solishtirib turadi.</p>' : ''}
  ${!a.length ? '' : jami && !kut && !qol ? '<p class="ogoh g" style="margin-top:14px"><b>Hamma soat taqsimlangan, bir soat ham qolmagan.</b></p>' : ''}
  ${kont.length ? `<p class="ogoh" style="margin-top:14px">${kont.length} ta kursda guruhlardagi talabalar kontingentga teng emas: ${esc(kont.slice(0, 4).map(({ k, g }) => `${top_('yonalishlar', k.yonalish_id).shifr} ${k.kurs}-kurs (${g} / ${k.soni})`).join(', '))}${kont.length > 4 ? '…' : ''}. <a href="#/malumot/guruhlar">Guruhlar</a></p>` : ''}
  ${nol.length ? `<p class="ogoh" style="margin-top:14px">${nol.length} ta fanda soat nolga teng: ${esc(nol.slice(0, 5).map(fanN).join(', '))}${nol.length > 5 ? '…' : ''}. Rejadagi soat va guruh sonini tekshiring.</p>` : ''}
  ${kaf.length ? `<h2>Kafedralar</h2><div class="jad"><table><thead><tr><th>Kafedra<th class="n">Fan<th class="n">Jami soat<th class="n">Berilgan<th class="n">Qoldi<th>Bajarilishi<th class="n">Dastur tasdiqlangan</tr></thead><tbody>
    ${kaf.map(({ k, a }) => { const j = yig(a, r => r.jami), o = yig(a, r => r.qoldi), t = a.filter(r => r.das?.holat === 'tasdiqlangan').length, df = a.filter(r => r.xil === 'fan').length; return `<tr><td><a href="#/oqituvchiga/${k.id}">${esc(k.nom)}</a> ${kholB(k.id)}<td class="n">${a.length}<td class="n">${fmt(j)}<td class="n">${fmt(j - o)}<td class="n">${o ? `<span class="bel a">${fmt(o)}</span>` : '0'}<td><div class="min"><i style="width:${j ? (j - o) / j * 100 : 0}%"></i></div><td class="n">${t} / ${df}`; }).join('')}
    </tbody><tfoot><tr><td>Jami<td class="n">${yig(kaf, x => x.a.length)}<td class="n">${fmt(jami - kut)}<td class="n">${fmt(ber)}<td class="n">${fmt(qol)}<td><td class="n">${a.filter(r => r.kafedra_id && r.das?.holat === 'tasdiqlangan').length} / ${yig(kaf, x => x.a.filter(r => r.xil === 'fan').length)}</tr></tfoot></table></div>` : ''}
  ${ochiq.length ? `<h2>Qolib ketayotgan soatlar</h2><div class="jad"><table><thead><tr><th>Fan<th>Nima kutilmoqda<th class="n">Qolgan soat</tr></thead><tbody>${ochiq.slice(0, 100).map(r => `<tr><td><b>${esc(fanN(r))}</b><small>${rejaIz(r)}</small><td>${r.kafedra_id ? `<a href="#/oqituvchiga/${r.kafedra_id}">${esc(top_('kafedralar', r.kafedra_id).nom)}</a><small>${TURLAR.filter(k => r.q[k] > 0).map(k => `${TUR[k]} ${fmt(r.q[k])}`).join(', ')}</small>` : '<span class="bel r">Kafedra biriktirilmagan</span>'}<td class="n">${fmt(r.qoldi)}`).join('')}</tbody></table></div>${ochiq.length > 100 ? `<p class="mut">Yana ${ochiq.length - 100} ta fan bor. To‘liq ro‘yxat Excel faylida.</p>` : ''}` : ''}`;
};
const boshlash = () => bolimmi() ? `<div class="ogoh b"><b>Boshlash tartibi:</b> 1) <a href="#/sozlama">o‘quv yilini</a> qo‘shing; 2) <a href="#/malumot/fakultetlar">fakultet, kafedra, yo‘nalish va o‘qituvchilarni</a> kiriting yoki Excel’dan yuklang; 3) <a href="#/reja">o‘quv rejani</a> yuklang; 4) fanlarni <a href="#/kafedraga">kafedralarga</a> taqsimlang yoki mudirlar o‘zi tanlasin.</div>` : '<p class="ogoh b">Bu yil uchun kafedrangizda hali fan yo‘q. <a href="#/fantanla">Umumiy bazadan fan tanlang</a>.</p>';
DO.nazXl = () => { const a = korinadigan(); excel('Soatlar_nazorati_' + top_('yillar', S.yil).nom.replace('/', '-'), {
  Fanlar: [['Kafedra', 'Fan', 'Yo‘nalish', 'Shakl', 'Semestr', 'Jami soat', 'Berilgan', 'Qoldi', ...TURLAR.map(k => TUR[k] + ' qoldi')], ...a.map(r => [top_('kafedralar', r.kafedra_id).nom || 'BIRIKTIRILMAGAN', fanN(r), yonN(r), r.shakl, r.semestr, r.jami, r.jami - r.qoldi, r.qoldi, ...TURLAR.map(k => r.q[k])])],
  Taqsimot: taqXl(a), 'Darsdan tashqari': ishXl(o => bolimmi() || o.kafedra_id === mening().kafedra_id) }); };
const ishXl = f => [['Kafedra', 'O‘qituvchi', 'Ish turi', 'Izoh', 'Soat', 'Yuklamaga kiradi', 'Boshlanishi', 'Tugashi'], ...S.ish.filter(i => f(top_('oqituvchilar', i.oqituvchi_id))).map(i => { const o = top_('oqituvchilar', i.oqituvchi_id); return [top_('kafedralar', o.kafedra_id).nom, o.fio, ishN(i), i.izoh, son(i.soat), ishS(i), i.dan, i.gacha]; })];
const taqXl = a => [['Kafedra', 'O‘qituvchi', 'Lavozim', 'Fan', 'Yo‘nalish', 'Shakl', 'Kurs', 'Semestr', ...TURLAR.map(k => TUR[k]), 'Jami'],
  ...a.flatMap(r => Object.values(guruhla(r.taq, t => t.oqituvchi_id)).map(z => { const o = top_('oqituvchilar', z[0].oqituvchi_id), s = k => yig(z.filter(t => t.tur === k), t => t.soat); return [top_('kafedralar', r.kafedra_id).nom, o.fio, o.lavozim, fanN(r), yonN(r), r.shakl, r.kurs, r.semestr, ...TURLAR.map(s), yig(z, t => t.soat)]; })).sort((x, y) => String(x[0]).localeCompare(y[0]) || String(x[1]).localeCompare(y[1]))];

// ---------- 2. O‘QUV REJA VA KAFEDRALARGA TAQSIMLASH ----------
const belgilangan = new Set();
function rejaFil(faqatOchiq) {
  const f = S.fil, s = hk(f.rq);
  return S.reja.filter(r => (!f.ryon || r.yonalish_id === +f.ryon) && (!f.rsh || r.shakl === f.rsh) && faslMi(r, f.fasl)
    && (f.rkaf === undefined ? !faqatOchiq || !r.kafedra_id : f.rkaf === '' || (f.rkaf === '0' ? !r.kafedra_id : r.kafedra_id === +f.rkaf))
    && (!s || hk(fanN(r) + ' ' + (top_('fanlar', r.fan_id).kod || '') + ' ' + yonN(r)).includes(s)));
}
function rejaSahifa(taqsim) {
  const a = rejaFil(taqsim), kf = S.fil.rkaf ?? (taqsim ? '0' : ''); for (const i of belgilangan) if (!ID.reja?.has(i)) belgilangan.delete(i);
  const tanlangan = a.filter(r => belgilangan.has(r.id)), pg = sahifala(taqsim ? 'kafg' : 'reja', a);
  return `<div class="ust"><h1>${taqsim ? 'Kafedralarga taqsimlash' : 'O‘quv reja'}</h1>${yilTanla()}
    ${taqsim ? '<button class="btn" data-do="avtoKaf">Fan kafedrasi bo‘yicha avtomatik</button>' : `<button class="btn" data-do="hisobla">Talaba sonidan hisoblash</button><button class="btn" data-do="yuklash" data-t="reja">Fayldan yuklash</button><button class="btn" data-do="rejaXl">Excel</button><button class="btn pri" data-do="rejaT">Fan qo‘shish</button>`}</div>
  ${taqsim ? `<p>${y0().tanlov ? 'Kafedra mudirlari fanlarni umumiy bazadan o‘zi tanlaydi. Tanlanmay qolganlarini shu yerda o‘zingiz biriktirasiz yoki noto‘g‘ri olinganini bekor qilasiz.' : 'Mudirlar uchun fan tanlash yopiq. Fanlarni belgilang, kafedrani tanlab “Biriktirish”ni bosing.'} <button class="btn sm" data-do="tanlovA">${y0().tanlov ? 'Mudirlar tanlashini yopish' : 'Mudirlarga tanlashni ochish'}</button></p>` : ''}
  <div class="fil">${filQ('rq', 'Fan, kod yoki yo‘nalish')}${filS('ryon', opt(S.yonalishlar, S.fil.ryon, y => y.shifr + ' ' + y.nom, 'Barcha yo‘nalishlar'), 'Yo‘nalish')}${filS('rsh', opt(SHAKL, S.fil.rsh, null, 'Barcha shakllar'), 'Ta’lim shakli')}${faslFil()}
    ${filS('rkaf', `<option value="">Barcha kafedralar</option><option value="0"${kf === '0' ? ' selected' : ''}>Biriktirilmaganlar</option>` + opt(S.kafedralar, kf), 'Kafedra')}</div>
  ${taqsim ? `<div class="fil ogoh b"><b>${tanlangan.length} ta fan, ${fmt(yig(tanlangan, r => r.jami))} soat belgilandi</b><select id="kafT" aria-label="Kafedra" class="o">${opt(S.kafedralar, '', x => x.nom, 'Kafedrani tanlang')}</select><button class="btn pri" data-do="kafBer">Biriktirish</button><button class="btn" data-do="kafOl">Biriktirishni bekor qilish</button></div>` : ''}
  ${a.length ? `<div class="jad"><table><thead><tr>${taqsim ? `<th><input type="checkbox" data-do="belHam" aria-label="Hammasini belgilash" ${tanlangan.length === a.length ? 'checked' : ''}>` : ''}<th>Fan<th class="n">Kredit<th class="n" title="Talaba uchun, o‘quv rejadagi soat. MT (mustaqil ta’lim) o‘qituvchi yuklamasiga kirmaydi">M / A / S / L / MT<th class="n">Oqim / guruh / kichik<th class="n">Yuklama<th>Kafedra${taqsim ? '' : '<th>'}</tr></thead><tbody>
    ${pg.a.map(r => `<tr class="${belgilangan.has(r.id) && taqsim ? 'tan' : ''}">${taqsim ? `<td><input type="checkbox" data-do="bel" data-i="${r.id}" aria-label="${esc(fanN(r))}" ${belgilangan.has(r.id) ? 'checked' : ''}>` : ''}<td><b>${esc(fanN(r))}</b> ${r.tur === 'Tanlov' ? '<span class="bel">tanlov</span>' : ''}${r.xil !== 'fan' ? `<span class="bel b">${XIL[r.xil]}</span>` : ''}<small>${rejaIz(r)}</small>${oqimIz(r)}<td class="n">${r.kredit ?? ''}<td class="n">${r.maruza} / ${r.amaliy} / ${r.seminar} / ${r.lab} / ${r.mustaqil}<td class="n">${r.oqim_bosh ? 'birga' : r.oqim} / ${r.guruh} / ${r.kichik}<td class="n"><b>${fmt(r.jami)}</b><td>${r.kafedra_id ? esc(top_('kafedralar', r.kafedra_id).nom) : '<span class="bel r">yo‘q</span>'}${r.kafedra_id && r.qoldi ? `<small>${fmt(r.qoldi)} soat taqsimlanmagan</small>` : ''}${taqsim ? '' : `<td><button class="ic" data-do="rejaT" data-i="${r.id}">Tahrirlash</button>`}`).join('')}
    </tbody><tfoot><tr>${taqsim ? '<td>' : ''}<td>Jami ${a.length} ta fan<td class="n">${fmt(yig(a, r => r.kredit))}<td><td><td class="n">${fmt(yig(a, r => r.jami))}<td>${taqsim ? '' : '<td>'}</tr></tfoot></table></div>${pg.html}`
      : `<p class="bosh">${S.reja.length ? (taqsim && kf === '0' ? 'Hamma fan kafedralarga biriktirilgan.' : 'Filtrga mos fan yo‘q.') : 'Bu yil uchun reja hali kiritilmagan. Excel yoki Word fayldan yuklang, yoki qo‘lda qo‘shing.'}</p>`}`;
}
const oqimIz = r => r.oqim_bosh ? `<small>Ma’ruza ${esc(top_('yonalishlar', ID.reja.get(r.oqim_bosh)?.yonalish_id).shifr || '')} oqimi bilan birga o‘tiladi, soati o‘sha yerda</small>` : r.maruza && S.reja.some(x => x.oqim_bosh === r.id) ? `<small>Oqimga qo‘shilgan: ${esc(S.reja.filter(x => x.oqim_bosh === r.id).map(x => top_('yonalishlar', x.yonalish_id).shifr).join(', '))}</small>` : '';
// Kontingent → guruh → kichik guruh → oqim → soat
DO.hisobla = () => {
  if (!S.yil) throw new Error('Avval o‘quv yilini qo‘shing'); const m = k => meyor(k) ?? 'kiritilmagan', bosh = k => meyor(k) === null;
  oyna(`<h2>Talaba sonidan hisoblash</h2>
    <label class="c"><input type="checkbox" name="g" checked> Kontingentdan guruhlar tuzish (guruhda ${m('guruh_max')} tagacha; bor guruhlarga tegilmaydi)</label>
    <label class="c"><input type="checkbox" name="y" checked> Guruh va kichik guruhlar soni (laboratoriya ${m('lab_max')} tadan oshsa bo‘linadi), kurs ishi, nazorat, bitiruv soatlari</label>
    <label class="c"><input type="checkbox" name="o" checked> Ma’ruza oqimlari: bir xil fan va soatli yo‘nalishlar birlashadi${bosh('oqim_max') ? '' : ` (${m('oqim_max')} talabagacha)`}</label>
    ${bosh('oqim_max') ? '<p class="ogoh">Oqimdagi talabalar chegarasi kiritilmagan: bir xil fanli hamma yo‘nalish bitta oqimga birlashadi. Eng katta zal sig‘imini me’yorlarga yozish tavsiya etiladi.</p>' : ''}
    ${['kurs_ishi_norma', 'bitiruv_norma', 'nazorat_norma'].some(bosh) ? '<p class="ogoh">Kurs ishi, bitiruv yoki nazorat uchun bir talabaga soat me’yori to‘liq kiritilmagan. Kiritilmaganlari hisoblanmaydi.</p>' : ''}
    <p class="mut">Me’yorlar “Yillar va sozlamalar” bo‘limida. O‘qituvchiga berilgan soatdan kam bo‘lib qoladigan fanlar o‘zgarmaydi va ro‘yxatda ko‘rsatiladi.</p>${oxir('Hisoblash')}`, async f => {
    const n = [], x = []; if (f.g) { const r = await q(sb.rpc('guruh_tuz', { y: S.yil })); n.push(`${r.yangi} ta guruh tuzildi`); x.push(...r.farq); }
    if (f.y) { const r = await q(sb.rpc('yuklama_hisobla', { y: S.yil })); n.push(`${r.n} ta fan hisoblandi`); x.push(...r.xato); }
    if (f.o) n.push(`${await q(sb.rpc('oqim_tuz', { y: S.yil }))} ta fanda oqim o‘zgardi`);
    await yangila('guruhlar'); setTimeout(() => oyna(`<h2>Hisoblandi</h2><p>${esc(n.join(', '))}. Jami yuklama: <b>${fmt(yig(S.reja, r => r.jami))} soat</b>.</p>${x.length ? `<p class="ogoh">E’tibor bering (${x.length}):</p><ul style="max-height:240px;overflow:auto">${x.slice(0, 100).map(t => `<li>${esc(t)}`).join('')}</ul>` : ''}<div class="oxir"><button class="btn pri">Yopish</button></div>`), 0);
  });
};
SAHIFA.reja = () => rejaSahifa(false);
SAHIFA.kafedraga = () => rejaSahifa(true);
DO.bel = (d, b) => { b.checked ? belgilangan.add(+d.i) : belgilangan.delete(+d.i); return chiz(); };
DO.belHam = (_, b) => { rejaFil(true).forEach(r => b.checked ? belgilangan.add(r.id) : belgilangan.delete(r.id)); return chiz(); };
async function kafQoy(idlar, k) {
  const xato = []; let n = 0;
  for (let i = 0; i < idlar.length; i += 200) {
    const b = idlar.slice(i, i + 200);
    try { await q(sb.from('reja').update({ kafedra_id: k }).in('id', b)); n += b.length; }
    catch { for (const x of b) try { await q(sb.from('reja').update({ kafedra_id: k }).eq('id', x)); n++; } catch (e) { xato.push(fanN(ID.reja.get(x)) + ': ' + xatoMatn(e)); } }
  }
  belgilangan.clear(); await yangila();
  xato.length ? oyna(`<h2>${n} ta fan o‘zgardi, ${xato.length} tasi o‘zgarmadi</h2><ul>${xato.slice(0, 30).map(x => `<li>${esc(x)}`).join('')}</ul><div class="oxir"><button class="btn pri">Yopish</button></div>`) : xabar(`${n} ta fan o‘zgardi`);
}
const tanlab = () => { const t = rejaFil(true).filter(r => belgilangan.has(r.id)).map(r => r.id); if (!t.length) throw new Error('Avval fanlarni belgilang'); return t; };
DO.kafBer = () => { const t = tanlab(), k = +$('kafT').value; if (!k) throw new Error('Kafedrani tanlang'); return kafQoy(t, k); };
DO.kafOl = () => kafQoy(tanlab(), null);
DO.avtoKaf = async () => {
  const a = S.reja.filter(r => !r.kafedra_id && top_('fanlar', r.fan_id).kafedra_id); if (!a.length) throw new Error('Kafedrasi oldindan ko‘rsatilgan, lekin biriktirilmagan fan yo‘q. Fanlar ma’lumotnomasida kafedrani belgilang.');
  for (const [k, z] of Object.entries(guruhla(a, r => top_('fanlar', r.fan_id).kafedra_id))) await q(sb.from('reja').update({ kafedra_id: +k }).in('id', z.map(r => r.id)));
  await yangila(); xabar(`${a.length} ta fan kafedrasiga biriktirildi`);
};
DO.rejaXl = () => excel('Oquv_reja_' + top_('yillar', S.yil).nom.replace('/', '-'), { 'Oquv reja': [REJA_USTUN.map(c => c[1]), ...rejaFil(false).map(r => { const y = top_('yonalishlar', r.yonalish_id), f = top_('fanlar', r.fan_id); return REJA_USTUN.map(([k]) => ({ yon_shifr: y.shifr, yon_nom: y.nom, fan_nom: f.nom, fan_kod: f.kod, kafedra: top_('kafedralar', r.kafedra_id).nom })[k] ?? r[k] ?? ''); })] });
DO.rejaT = d => {
  if (!S.yil) throw new Error('Avval o‘quv yilini qo‘shing');
  const r = d.i ? ID.reja.get(+d.i) : { yil_id: S.yil, shakl: 'kunduzgi', oqim: 1, guruh: 1, kichik: 1, yonalish_id: d.y, tur: 'Majburiy', semestr: 1, xil: 'fan' };
  const sherik = d.i ? S.reja.filter(x => x.id !== r.id && !x.oqim_bosh && x.fan_id === r.fan_id && x.shakl === r.shakl && x.semestr === r.semestr && x.maruza === r.maruza && r.maruza) : [];
  const N = (k, l, st = 1) => `<label class="f">${l}<input type="number" name="${k}" min="0" step="${st}" value="${esc(r[k] ?? '')}"></label>`;
  oyna(`<h2>${d.i ? 'Fanni tahrirlash' : 'Rejaga fan qo‘shish'}</h2>
    <div class="g"><label class="f w">Yo‘nalish<select name="yonalish_id" required>${opt(S.yonalishlar, r.yonalish_id, y => y.shifr + ' ' + y.nom, 'Tanlang')}</select></label>
    <label class="f w">Fan (yangi bo‘lsa, nomini yozing)<input name="fan" list="fanL" required value="${esc(d.i ? fanN(r) : '')}"><datalist id="fanL">${S.fanlar.map(f => `<option value="${esc(f.nom)}">`).join('')}</datalist></label>
    <label class="f">Ta’lim shakli<select name="shakl">${opt(SHAKL, r.shakl)}</select></label>${N('kurs', 'Kurs')}${N('semestr', 'Semestr')}${N('kredit', 'Kredit', .5)}
    <label class="f">Fan turi<select name="tur">${opt(['Majburiy', 'Tanlov'], r.tur)}</select></label><label class="f">Rejadagi tartib raqami<input name="tartib" value="${esc(r.tartib || '')}"></label><label class="f">Mashg‘ulot xili<select name="xil">${opt(Object.keys(XIL).map(k => ({ id: k, nom: XIL[k] })), r.xil)}</select></label><label class="f">Kurs ishi<select name="kurs_ishi"><option value="-">yo‘q</option><option value="bor" ${r.kurs_ishi && r.kurs_ishi !== '-' ? 'selected' : ''}>bor</option></select></label></div>
    <h3>Talaba uchun soatlar</h3><div class="g" style="grid-template-columns:repeat(auto-fill,minmax(110px,1fr))">${N('maruza', 'Ma’ruza')}${N('amaliy', 'Amaliy')}${N('seminar', 'Seminar')}${N('lab', 'Laboratoriya')}${N('mustaqil', 'Mustaqil')}</div><p class="mut">Mustaqil ta’lim talaba soati va kreditiga kiradi, o‘qituvchi yuklamasiga qo‘shilmaydi.</p>
    <h3>O‘qituvchi yuklamasi uchun</h3><div class="g" style="grid-template-columns:repeat(auto-fill,minmax(130px,1fr))">${N('oqim', 'Ma’ruza oqimlari')}${N('guruh', 'Guruhlar')}${N('kichik', 'Laboratoriya kichik guruhlari')}${N('kurs_soat', 'Kurs ishi', .1)}${N('nazorat_soat', 'Yakuniy nazorat', .1)}${N('bitiruv_soat', 'Bitiruv ishi', .1)}${N('boshqa', 'Boshqa soatlar', .1)}</div>
    ${sherik.length || r.oqim_bosh ? `<label class="f">Ma’ruza oqimi<select name="oqim_bosh">${opt(sherik, r.oqim_bosh, x => 'Birga: ' + yonN(x), 'Alohida o‘tiladi')}</select></label>` : ''}
    <p class="mut">Bu sonlar “Talaba sonidan hisoblash” tugmasi bilan ham to‘ldiriladi. <b id="yukH"></b></p>
    <label class="f">Kafedra<select name="kafedra_id">${opt(S.kafedralar, r.kafedra_id, x => x.nom, 'Keyin biriktiriladi')}</select></label>
    <div class="oxir">${d.i ? `<button type="button" class="btn xav chap" data-do="rejaOch" data-i="${r.id}">O‘chirish</button>` : `<button type="button" class="btn chap" data-do="guruhSana">Guruhlarni sanash</button>`}<button type="button" class="btn" data-do="yop">Bekor qilish</button><button class="btn pri">Saqlash</button></div>`,
    async f => {
      const o = { yil_id: r.yil_id, tur: f.tur, shakl: f.shakl, tartib: f.tartib || null, yonalish_id: +f.yonalish_id, kafedra_id: +f.kafedra_id || null };
      for (const k of ['maruza', 'amaliy', 'seminar', 'lab', 'mustaqil', 'boshqa', 'oqim', 'guruh', 'kichik', 'kurs_soat', 'nazorat_soat', 'bitiruv_soat']) o[k] = son(f[k]);
      o.xil = f.xil; o.kurs_ishi = f.kurs_ishi; if ('oqim_bosh' in f) o.oqim_bosh = +f.oqim_bosh || null;
      o.semestr = son(f.semestr); o.kurs = son(f.kurs) || Math.ceil(o.semestr / 2); o.kredit = f.kredit === '' ? null : son(f.kredit);
      let fan = S.fanlar.find(x => hk(x.nom) === hk(f.fan)); if (!fan) fan = await q(sb.from('fanlar').insert({ nom: f.fan.trim(), kafedra_id: o.kafedra_id }).select().single());
      o.fan_id = fan.id; if (!o.kafedra_id && !d.i) o.kafedra_id = fan.kafedra_id;
      await q(d.i ? sb.from('reja').update(o).eq('id', r.id) : sb.from('reja').insert(o)); await yangila('fanlar'); xabar('Saqlandi');
    }, true);
  const h = () => { const v = k => son($('dlgBox').elements[k].value); $('yukH').textContent = `Jami yuklama: ${fmt(v('maruza') * v('oqim') + (v('amaliy') + v('seminar')) * v('guruh') + v('lab') * v('kichik') + v('kurs_soat') + v('nazorat_soat') + v('bitiruv_soat') + v('boshqa'))} soat`; };
  $('dlgBox').oninput = h; h();
};
DO.guruhSana = () => { const e = $('dlgBox').elements, k = son(e.kurs.value) || Math.ceil(son(e.semestr.value) / 2), n = S.guruhlar.filter(g => g.yil_id === S.yil && g.yonalish_id === +e.yonalish_id.value && g.shakl === e.shakl.value && g.kurs === k).length; if (!n) throw new Error('Bu yo‘nalish va kursda guruh topilmadi — guruhlar ma’lumotnomasini to‘ldiring'); e.guruh.value = n; e.kichik.value = Math.max(n, son(e.kichik.value)); $('dlgBox').oninput(); xabar(`${n} ta guruh topildi`); };
DO.rejaOch = d => { const r = ID.reja.get(+d.i); return ochirSora('reja', d.i, `${fanN(r)}, ${fmt(r.jami)} soat`); };

DO.tanlovA = async () => { if (!S.yil) throw new Error('Avval o‘quv yilini qo‘shing'); await q(sb.from('yillar').update({ tanlov: !y0().tanlov }).eq('id', S.yil)); await yangila('yillar'); };

// ---------- 2b. MUDIR: UMUMIY BAZADAN FAN TANLASH ----------
const tanFil = () => { const f = S.fil, k = mening().kafedra_id, h = f.th ?? 'b', s = hk(f.tq); return S.reja.filter(r => (h === 'b' ? !r.kafedra_id : h === 'm' ? r.kafedra_id === k : true) && (!f.ty || r.yonalish_id === +f.ty) && (!f.tsh || r.shakl === f.tsh) && faslMi(r, f.fasl) && (!s || hk(fanN(r) + ' ' + (top_('fanlar', r.fan_id).kod || '') + ' ' + yonN(r)).includes(s))).sort((x, y) => fanN(x).localeCompare(fanN(y)) || x.semestr - y.semestr); };
const tanQator = r => belgilangan.has(r.id) && (!r.kafedra_id || r.kafedra_id === mening().kafedra_id);
SAHIFA.fantanla = () => {
  const k = mening().kafedra_id, h = S.fil.th ?? 'b', a = tanFil(), ochiq = y0().tanlov && !y0().yopiq, mum = r => ochiq && (!r.kafedra_id || r.kafedra_id === k), t = a.filter(tanQator), bosh = t.filter(r => !r.kafedra_id), ozi = t.filter(r => r.kafedra_id === k), soni = x => S.reja.filter(x).length, pg = sahifala('fant', a);
  return `<div class="ust"><h1>Fan tanlash</h1>${yilTanla()}</div><p>O‘quv bo‘limi kiritgan umumiy bazadan kafedrangizga tegishli fanlarni oling. Siz olgan fanni boshqa kafedra ololmaydi. Keyin ularni <a href="#/oqituvchiga">o‘qituvchilarga taqsimlaysiz</a>.</p>
  ${ochiq ? '' : '<p class="ogoh">Bu yil uchun fan tanlash yopiq. O‘zgartirish kerak bo‘lsa, o‘quv bo‘limiga murojaat qiling.</p>'}
  <div class="fil">${filS('th', [['b', `Bo‘sh fanlar (${soni(r => !r.kafedra_id)})`], ['m', `Bizning fanlar (${soni(r => r.kafedra_id === k)})`], ['h', `Hammasi (${S.reja.length})`]].map(([v, n]) => `<option value="${v}"${v === h ? ' selected' : ''}>${n}</option>`).join(''), 'Holat')}${filQ('tq', 'Fan, kod yoki yo‘nalish')}${filS('ty', opt(S.yonalishlar, S.fil.ty, y => y.shifr + ' ' + y.nom, 'Barcha yo‘nalishlar'), 'Yo‘nalish')}${filS('tsh', opt(SHAKL, S.fil.tsh, null, 'Barcha shakllar'), 'Ta’lim shakli')}${faslFil()}</div>
  ${ochiq ? `<div class="fil ogoh b"><b>${t.length} ta fan, ${fmt(yig(t, r => r.jami))} soat belgilandi</b><button class="btn pri o" data-do="fanOl" ${bosh.length ? '' : 'disabled'}>Kafedramga olish${bosh.length ? ` (${bosh.length})` : ''}</button><button class="btn" data-do="fanQ" ${ozi.length ? '' : 'disabled'}>Bazaga qaytarish${ozi.length ? ` (${ozi.length})` : ''}</button></div>` : ''}
  ${a.length ? `<div class="jad"><table><thead><tr><th><input type="checkbox" data-do="tanHam" aria-label="Hammasini belgilash" ${a.some(mum) && a.filter(mum).every(tanQator) ? 'checked' : ''} ${a.some(mum) ? '' : 'disabled'}><th>Fan<th class="n">Kredit<th class="n">M / A / S / L / MT<th class="n">Oqim / guruh / kichik<th class="n">Yuklama<th>Kafedra</tr></thead><tbody>${pg.a.map(r => `<tr class="${tanQator(r) ? 'tan' : ''}"><td><input type="checkbox" data-do="bel" data-i="${r.id}" aria-label="${esc(fanN(r))}" ${tanQator(r) ? 'checked' : ''} ${mum(r) ? '' : 'disabled'}><td><b>${esc(fanN(r))}</b><small>${rejaIz(r)}</small>${oqimIz(r)}<td class="n">${r.kredit ?? ''}<td class="n">${r.maruza} / ${r.amaliy} / ${r.seminar} / ${r.lab} / ${r.mustaqil}<td class="n">${r.oqim_bosh ? 'birga' : r.oqim} / ${r.guruh} / ${r.kichik}<td class="n"><b>${fmt(r.jami)}</b><td>${!r.kafedra_id ? '<span class="bel g">bo‘sh</span>' : r.kafedra_id === k ? '<span class="bel b">bizniki</span>' : `<span class="bel">band</span><small>${esc(top_('kafedralar', r.kafedra_id).nom)}</small>`}`).join('')}</tbody></table></div>${pg.html}` : `<p class="bosh">${!S.reja.length ? 'O‘quv bo‘limi bu yil uchun rejani hali kiritmagan.' : h === 'b' ? 'Bo‘sh fan qolmagan: hammasi kafedralarga olingan.' : 'Fan topilmadi.'}</p>`}`;
};
DO.tanHam = (_, b) => { const k = mening().kafedra_id; tanFil().filter(r => !r.kafedra_id || r.kafedra_id === k).forEach(r => b.checked ? belgilangan.add(r.id) : belgilangan.delete(r.id)); return chiz(); };
DO.fanOl = async () => { const i = tanFil().filter(r => tanQator(r) && !r.kafedra_id).map(r => r.id); try { const r = await q(sb.rpc('fan_ol', { idlar: i })); belgilangan.clear(); if (r.band.length) setTimeout(() => oyna(`<h2>${r.olindi} ta fan olindi</h2><p class="ogoh">Quyidagilarni sizdan oldin boshqa kafedra olgan:</p><ul>${r.band.slice(0, 40).map(x => `<li>${esc(x)}`).join('')}</ul><div class="oxir"><button class="btn pri">Yopish</button></div>`), 0); else xabar(`${r.olindi} ta fan kafedrangizga olindi`); } finally { await yangila(); } };
DO.fanQ = async () => { const n = await q(sb.rpc('fan_qaytar', { idlar: tanFil().filter(r => tanQator(r) && r.kafedra_id).map(r => r.id) })); belgilangan.clear(); await yangila(); xabar(`${n} ta fan umumiy bazaga qaytarildi`); };

// ---------- 3. O‘QITUVCHILARGA TAQSIMLASH ----------
const ishS = i => son(i.hisob ?? i.soat), ishi = id => yig(S.ish.filter(t => t.oqituvchi_id === id), ishS);   // muqobil va masofaviy malaka: 0
const yuklamasi = id => yig(S.taq.filter(t => t.oqituvchi_id === id), t => t.soat) + ishi(id);
const normasi = o => son(top_('lavozimlar', o.lavozim).norma) * son(o.stavka);
SAHIFA.oqituvchiga = kid => {
  const k = bolimmi() ? +kid || +S.fil.okaf || S.kafedralar.find(x => S.reja.some(r => r.kafedra_id === x.id && r.qoldi > 0))?.id || S.kafedralar[0]?.id : mening().kafedra_id;
  S.okaf = k; const f = S.fil, s = hk(f.oq);
  const ham = S.reja.filter(r => r.kafedra_id === k && faslMi(r, f.fasl)), hol = f.ohol ?? (ham.some(r => r.qoldi > 0) ? 'q' : 'h'), tolA = ham.filter(r => r.qoldi <= 0).length, a = ham.filter(r => (hol !== 'q' || r.qoldi > 0) && (hol !== 'd' || (!r.das && r.xil === 'fan')) && (!s || hk(fanN(r) + ' ' + yonN(r)).includes(s))).sort((x, y) => fanN(x).localeCompare(fanN(y)) || x.semestr - y.semestr);
  const oq = S.oqituvchilar.filter(o => o.kafedra_id === k && (o.faol || yuklamasi(o.id))), faol = oq.filter(o => o.faol), qol = yig(ham, r => r.qoldi), yopiq = top_('yillar', S.yil).yopiq || kafQulf(k);
  return `<div class="ust"><h1>O‘qituvchilarga taqsimlash</h1>${bolimmi() ? `<select data-do="okaf" aria-label="Kafedra">${opt(S.kafedralar, k)}</select>` : ''}${yilTanla()}<button class="btn" data-do="taqX">Excel</button></div>
  <p class="ogoh ${qol ? '' : 'g'}">${!ham.length ? S.men.rol === 'mudir' ? 'Kafedrangizda hali fan yo‘q. <a href="#/fantanla">Umumiy bazadan fan tanlang</a>.' : 'Bu kafedraga hali fan biriktirilmagan.' : qol ? `<b>${fmt(qol)} soat</b> hali o‘qituvchiga berilmagan (${ham.filter(r => r.qoldi > 0).length} ta fan). Kafedra jami: ${fmt(yig(ham, r => r.jami))} soat.` : `Kafedraning ${fmt(yig(ham, r => r.jami))} soati to‘liq taqsimlangan.`}</p>
  ${ham.length ? tasdiqQator(k) : ''}
  <div class="taq"><div><div class="fil">${filQ('oq', 'Fan yoki yo‘nalish')}${faslFil()}${filS('ohol', [['q', 'Soati qolganlar'], ['h', 'Barcha fanlar'], ['d', 'Dasturi biriktirilmagan']].map(([v, t]) => `<option value="${v}"${v === hol ? ' selected' : ''}>${t}</option>`).join(''), 'Holat')}</div>
    ${a.slice(0, 200).map(r => `<article class="fan ${r.qoldi ? '' : 'tol'}" id="f${r.id}"><div class="bs"><div><b>${esc(fanN(r))}</b><br><small>${rejaIz(r)}</small>${oqimIz(r)}</div><div class="n" style="flex:none"><b>${fmt(r.jami - r.qoldi)} / ${fmt(r.jami)}</b><br><small>soat</small></div></div>
      <div class="tk">${TURLAR.filter(t => r.y[t]).map(t => `<span class="${r.q[t] ? 'q' : 't'}">${TUR[t]}: ${r.q[t] ? fmt(r.q[t]) + ' qoldi / ' + fmt(r.y[t]) : fmt(r.y[t]) + ' ✓'}</span>`).join('')}</div>
      ${r.taq.length ? `<div class="ega">${Object.entries(guruhla(r.taq, t => t.oqituvchi_id)).map(([i, z]) => `<div><span><b>${esc(top_('oqituvchilar', +i).fio)}</b> ${z.map(t => `${TUR[t.tur].toLowerCase()} ${fmt(t.soat)}`).join(', ')}</span>${yopiq ? '' : `<span class="amal"><button type="button" class="btn sm" data-do="fanAl" data-r="${r.id}" data-o="${i}">Almashtirish</button><button type="button" class="btn sm xav" data-do="fanAl" data-a="ol" data-r="${r.id}" data-o="${i}">Olib tashlash</button></span>`}</div>`).join('')}</div>` : ''}
      ${r.qoldi && !yopiq ? `<form class="ber" data-r="${r.id}"><select name="tur" aria-label="Mashg‘ulot turi"><option value="*">Hamma qolgani</option>${TURLAR.filter(t => r.q[t] > 0).map(t => `<option value="${t}">${TUR[t]}</option>`).join('')}</select><select name="oq" required aria-label="O‘qituvchi">${opt(faol, '', o => o.fio + ' (' + fmt(yuklamasi(o.id)) + ')', 'O‘qituvchini tanlang')}</select><input name="soat" type="number" min="0.1" step="0.1" value="${r.qoldi}" disabled aria-label="Soat"><button class="btn pri">Berish</button></form>` : ''}
      ${r.xil !== 'fan' ? '' : `<div class="fil" style="margin:8px 0 0"><small>Fan dasturi: </small>${holB(r.das?.holat)}${!r.das || ['biriktirilgan', 'tayyorlanmoqda', 'qaytarildi'].includes(r.das.holat) ? `<select data-do="tuzuvchi" data-r="${r.id}" aria-label="Dastur tuzuvchisi">${opt(faol, r.das?.tuzuvchi_id, o => o.fio, 'Tuzuvchini tanlang')}</select>` : `<span>${esc(top_('oqituvchilar', r.das.tuzuvchi_id).fio)}</span>`}${r.das ? `<a href="#/dastur/${r.das.id}">Ochish</a>` : ''}</div>`}</article>`).join('') || (ham.length ? '<p class="bosh">Bu filtrda fan yo‘q.</p>' : '')}${hol === 'q' && tolA ? `<p class="mut">To‘liq taqsimlangan ${tolA} ta fan yashirilgan. Adashib berilganini tuzatish uchun: <button type="button" class="btn sm" data-do="holH">Barcha fanlarni ko‘rsatish</button></p>` : ''}</div>
  <aside><h3 style="margin-top:0">O‘qituvchilar yuklamasi</h3><ul class="yuk">${oq.map(o => { const y = yuklamasi(o.id), n = normasi(o); return `<li><div class="x"><a href="#/yuklamam/${o.id}">${esc(o.fio)}</a><b class="n">${fmt(y)}${n ? ' / ' + fmt(n) : ''}</b></div>${n ? `<div class="min"><i class="${y > n ? 'o' : ''}" style="width:${Math.min(100, y / n * 100)}%"></i></div>${y > n ? `<small style="color:var(--red)">${fmt(y - n)} soat ortiqcha</small>` : ''}` : ''}</li>`; }).join('') || '<li>O‘qituvchi kiritilmagan. <a href="#/malumot/oqituvchilar">Kiritish</a></li>'}</ul>${S.lavozimlar.some(l => l.norma) ? '' : '<p class="mut" style="margin-top:10px">Lavozim normalari kiritilsa, ortiqcha yuklama ko‘rinadi.</p>'}</aside></div>`;
};
DO.holH = () => { S.fil.ohol = 'h'; return chiz(); };
DO.okaf = (_, b) => { S.fil.okaf = b.value; const h = '#/oqituvchiga/' + b.value; if (location.hash === h) return chiz(); location.hash = h; };
SAHIFA.oqituvchiga.keyin = () => document.querySelectorAll('form.ber').forEach(f => {
  const r = ID.reja.get(+f.dataset.r), e = f.elements;
  e.tur.onchange = () => { const h = e.tur.value === '*'; e.soat.disabled = h; e.soat.max = h ? '' : r.q[e.tur.value]; e.soat.value = h ? r.qoldi : r.q[e.tur.value]; };
  f.onsubmit = ev => { ev.preventDefault(); band(async () => {
    const o = +e.oq.value, t = e.tur.value === '*' ? TURLAR.filter(k => r.q[k] > 0).map(k => [k, r.q[k]]) : [[e.tur.value, son(e.soat.value)]];
    const qator = t.map(([tur, soat]) => { const bor = r.taq.find(z => z.oqituvchi_id === o && z.tur === tur); return { reja_id: r.id, oqituvchi_id: o, tur, soat: soat + son(bor?.soat), bor }; });
    f.querySelector('button').disabled = true;
    try { for (const { bor, ...z } of qator) await q(bor ? sb.from('taqsimot').update({ soat: z.soat }).eq('id', bor.id) : sb.from('taqsimot').insert(z)); }
    finally { await yangila(); }
    xabar('Soat berildi');
  }); };
});
// Adashib berilgan fan: boshqa o‘qituvchiga o‘tkazish yoki butunlay olib tashlash
DO.fanAl = d => {
  const r = ID.reja.get(+d.r), o = top_('oqituvchilar', +d.o), T = r.taq.filter(t => t.oqituvchi_id === o.id), ol = d.a === 'ol', ds = r.das?.tuzuvchi_id === o.id ? r.das : null, tas = ds && ['kafedra_tasdiq', 'tasdiqlangan'].includes(ds.holat), yoz = ds && ds.holat !== 'biriktirilgan', bol = bolimmi();
  if (!T.length) throw new Error('Bu soat allaqachon olib tashlangan');
  const D = [['qol', `${o.fio}da qolsin`], ...(ol || tas ? [] : [['ber', 'Yangi o‘qituvchiga o‘tsin']]), ...(tas && !bol ? [] : [['ochir', 'Biriktirish bekor bo‘lsin' + (yoz ? ', matni o‘chsin' : '')]])], bosh = tas ? 'qol' : ol ? (yoz ? 'qol' : 'ochir') : 'ber';
  oyna(`<h2>${ol ? 'Fanni o‘qituvchidan olib tashlash' : 'Boshqa o‘qituvchiga o‘tkazish'}</h2><p><b>${esc(fanN(r))}</b><br><small>${rejaIz(r)}</small></p><p>Hozir: <b>${esc(o.fio)}</b>, ${T.map(t => `${TUR[t.tur].toLowerCase()} ${fmt(t.soat)}`).join(', ')} soat.</p>
    <div class="g">${T.length > 1 ? `<label class="f w">Qaysi soatlar<select name="t"><option value="">Hammasi, ${fmt(yig(T, t => t.soat))} soat</option>${T.map(t => `<option value="${t.tur}">Faqat ${TUR[t.tur].toLowerCase()}, ${fmt(t.soat)} soat</option>`).join('')}</select></label>` : ''}
    ${ol ? '' : `<label class="f w">Endi kim o‘qitadi<select name="ga" required>${opt(S.oqituvchilar.filter(x => x.faol && x.kafedra_id === r.kafedra_id && x.id !== o.id), '', x => x.fio + ' (' + fmt(yuklamasi(x.id)) + ' soat)', 'O‘qituvchini tanlang')}</select></label>`}
    ${ds ? `<label class="f w">Fan dasturi (${HOL[ds.holat][0].toLowerCase()})<select name="ds">${D.map(([v, t]) => `<option value="${v}"${v === bosh ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>` : ''}</div>
    ${tas ? `<p class="mut">Dastur tasdiqlangan, u o‘z kuchida qoladi.${bol ? '' : ' Uni o‘zgartirish kerak bo‘lsa, o‘quv bo‘limi qaytaradi.'}</p>` : ''}<p class="mut">${ol ? 'Soatlar “taqsimlanmagan” bo‘lib qaytadi, keyin to‘g‘ri o‘qituvchiga berasiz. ' : ''}Xato bo‘lsa, “↶ Bekor qilish” bilan qaytarasiz.</p>${oxir(ol ? 'Olib tashlash' : 'O‘tkazish', ol)}`, async f => {
    const j = await q(sb.rpc('fan_almashtir', { rid: r.id, dan: o.id, ga: +f.ga || null, turi: f.t || null, dastur: f.ds || 'qol' })); await yangila();
    xabar((ol ? `${fmt(j.soat)} soat olib tashlandi` : `${fmt(j.soat)} soat ${top_('oqituvchilar', +f.ga).fio}ga o‘tdi`) + (j.dars_ochdi ? `. ${j.dars_ochdi} ta dars jadvaldan olindi, jadvalni qayta tuzish kerak` : '')); });
  const e = $('dlgBox').elements; if (e.t && e.ds) e.t.onchange = () => { e.ds.value = e.t.value ? 'qol' : bosh; };
};
DO.tuzuvchi = async (d, b) => { const r = ID.reja.get(+d.r); try { if (b.value) await q(sb.rpc('dastur_biriktir', { rid: r.id, oq: +b.value })); else if (r.das) await q(sb.rpc('dastur_bekor', { did: r.das.id })); xabar(b.value ? 'Dastur o‘qituvchiga biriktirildi' : 'Biriktirish bekor qilindi'); } finally { await yangila(); } };
DO.taqX = () => { const a = S.reja.filter(r => r.kafedra_id === S.okaf), oq = S.oqituvchilar.filter(o => o.kafedra_id === S.okaf); excel('Yuklama_' + (top_('kafedralar', S.okaf).nom || '').replace(/[^\p{L}\p{N}]+/gu, '_'), { 'Taqsimot': taqXl(a), 'O‘qituvchilar': [['F.I.O.', 'Lavozim', 'Stavka', 'Norma', 'Berilgan', 'Farq'], ...oq.map(o => [o.fio, o.lavozim, o.stavka, normasi(o) || '', yuklamasi(o.id), normasi(o) ? yuklamasi(o.id) - normasi(o) : ''])], 'Darsdan tashqari': ishXl(o => o.kafedra_id === S.okaf) }); };

// ---------- 4. O‘QITUVCHI YUKLAMASI ----------
SAHIFA.yuklamam = id => {
  const o = top_('oqituvchilar', id ? +id : S.men.oqituvchi_id); if (!o.id) return '<p class="bosh">O‘qituvchi topilmadi.</p>';
  const a = S.reja.filter(r => r.taq.some(t => t.oqituvchi_id === o.id) && faslMi(r, S.fil.fasl)).sort((x, y) => x.semestr % 2 - y.semestr % 2 || fanN(x).localeCompare(fanN(y))), s = (r, k) => yig(r.taq.filter(t => t.oqituvchi_id === o.id && (!k || t.tur === k)), t => t.soat), n = normasi(o), j = yig(a, r => s(r)), ish = S.ish.filter(i => i.oqituvchi_id === o.id), yoza = (bolimmi() || (S.men.rol === 'mudir' && o.kafedra_id === mening().kafedra_id)) && !top_('yillar', S.yil).yopiq, TL = TURLAR.filter(k => ['maruza', 'amaliy', 'lab'].includes(k) || a.some(r => s(r, k)));
  const qulf = kafQulf(o.kafedra_id), alm = yoza && !qulf;
  return `<div class="ust"><h1>${o.id === S.men.oqituvchi_id ? 'Mening yuklamam' : esc(o.fio)}</h1>${faslFil()}${yilTanla()}<button class="btn" data-do="chop">Chop etish</button><button class="btn" data-do="yukX" data-i="${o.id}">Excel</button></div>
  <p>${esc(o.fio)}, ${esc(o.lavozim || 'lavozimi ko‘rsatilmagan')}, ${o.stavka} stavka. ${esc(qisqa(top_('kafedralar', o.kafedra_id).nom))} kafedrasi.${n ? ` Yillik norma ${fmt(n)} soat.` : ''}</p>
  <p class="ogoh b"><b>Jami ${fmt(j + (S.fil.fasl ? 0 : yig(ish, ishS)))} soat</b>${S.fil.fasl || !ish.length ? '' : `: darslar ${fmt(j)}, darsdan tashqari ${fmt(yig(ish, ishS))}`}</p>
  ${tanishBlok(o)}
  ${yoza && qulf && a.length ? `<p class="ogoh">Kafedra yuklamasi tasdiqlashga yuborilgan, shuning uchun fanlar qulflangan. ${khol(o.kafedra_id)?.holat === 'tasdiqlandi' ? bolimmi() ? 'O‘zgartirish uchun <a href="#/oqituvchiga/' + o.kafedra_id + '">taqsimotni qaytaring</a>.' : 'Adashib berilgan bo‘lsa, o‘quv bo‘limidan taqsimotni qaytarishni so‘rang.' : 'O‘zgartirish uchun avval <a href="#/oqituvchiga/' + o.kafedra_id + '">' + (bolimmi() ? 'taqsimotni qaytaring' : 'uni qaytarib oling') + '</a>.'}</p>` : ''}
  ${a.length ? `<div class="jad"><table><thead><tr><th>Fan${TL.map(k => `<th class="n">${TUR[k]}`).join('')}<th class="n">Jami<th>Fan dasturi${alm ? '<th>' : ''}</tr></thead><tbody>${a.map(r => `<tr><td><b>${esc(fanN(r))}</b><small>${rejaIz(r)}</small><small>${(g => g.length ? 'Guruhlar: ' + esc(g.map(x => x.nom).join(', ')) + '. ' : '')(S.guruhlar.filter(g => g.yil_id === S.yil && g.yonalish_id === r.yonalish_id && g.shakl === r.shakl && g.kurs === r.kurs))}Mustaqil ta’lim: ${r.mustaqil} soat (yuklamaga kirmaydi)</small>${TL.map(k => `<td class="n">${s(r, k) ? fmt(s(r, k)) : ''}`).join('')}<td class="n"><b>${fmt(s(r))}</b><td>${r.xil !== 'fan' ? '—' : r.das ? `${holB(r.das.holat)} ${r.das.tuzuvchi_id === S.men.oqituvchi_id ? `<a href="#/dastur/${r.das.id}">Ochish</a>` : ''}` : o.id === S.men.oqituvchi_id ? `<button class="btn sm" data-do="dasBoshla" data-r="${r.id}">Dastur tuzish</button>` : holB()}${alm ? `<td><span class="amal"><button type="button" class="btn sm" data-do="fanAl" data-r="${r.id}" data-o="${o.id}">Almashtirish</button><button type="button" class="btn sm xav" data-do="fanAl" data-a="ol" data-r="${r.id}" data-o="${o.id}">Olib tashlash</button></span>` : ''}`).join('')}</tbody><tfoot><tr><td>Jami${TL.map(k => `<td class="n">${fmt(yig(a, r => s(r, k)))}`).join('')}<td class="n">${fmt(j)}<td>${alm ? '<td>' : ''}</tr></tfoot></table></div>` : '<p class="bosh">Bu davr uchun soat berilmagan.</p>'}
  <h2>Darsdan tashqari yuklama</h2>${ish.length ? `<div class="jad"><table><thead><tr><th>Ish turi<th>Izoh<th>Muddat<th class="n">Soat<th class="n">Yuklamaga${yoza ? '<th>' : ''}</tr></thead><tbody>${ish.map(i => `<tr><td>${ishN(i)}<td>${esc(i.izoh || '')}<td>${i.dan ? `${i.dan.split('-').reverse().join('.')}${i.gacha ? ' – ' + i.gacha.split('-').reverse().join('.') : ''}` : ''}<td class="n">${fmt(i.soat)}<td class="n">${ishS(i) ? `<b>${fmt(ishS(i))}</b>` : '<span class="mut">kirmaydi</span>'}${yoza ? `<td><button class="ic" data-do="ishT" data-o="${o.id}" data-i="${i.id}">Tahrirlash</button>` : ''}`).join('')}</tbody></table></div>` : '<p class="mut">Malaka oshirish yoki ochiq dars kiritilmagan.</p>'}${yoza ? `<p style="margin-top:10px"><button class="btn" data-do="ishT" data-o="${o.id}" data-t="malaka">Malaka oshirish qo‘shish</button> <button class="btn" data-do="ishT" data-o="${o.id}" data-t="ochiq_dars">Ochiq dars qo‘shish</button> <button class="btn" data-do="ishT" data-o="${o.id}" data-t="boshqa">Boshqa ish</button></p>` : ''}`;
};
DO.chop = () => print();
DO.ishT = d => {
  const x = d.i ? S.ish.find(i => i.id === +d.i) : { tur: d.t, shakl: 'bevosita', soat: d.t === 'malaka' ? meyor('malaka_soat') ?? 144 : d.t === 'ochiq_dars' ? meyor('ochiq_dars_norma') : '' }, mal = x.tur === 'malaka';
  oyna(`<h2>${ISH[x.tur]}</h2><p>${esc(top_('oqituvchilar', +d.o).fio)}</p><div class="g">${mal ? `<label class="f w">Malaka oshirish turi<select name="shakl">${opt(Object.keys(MAL).map(id => ({ id, nom: MAL[id] + (id === 'bevosita' ? ' (yuklamaga kiradi)' : ' (yuklamaga kirmaydi)') })), x.shakl || 'bevosita')}</select></label>` : ''}<label class="f">Soat<input name="soat" type="number" min="0.1" step="0.1" required value="${esc(x.soat ?? '')}"></label><label class="f">Boshlanishi<input name="dan" type="date" value="${esc(x.dan || '')}"></label><label class="f">Tugashi<input name="gacha" type="date" value="${esc(x.gacha || '')}"></label><label class="f w">Izoh<input name="izoh" value="${esc(x.izoh || '')}" placeholder="${mal ? 'Qayerda, buyruq raqami' : 'Fan va mavzu'}"></label></div>${mal ? '<p class="mut" id="malI"></p>' : ''}<div class="oxir">${d.i ? `<button type="button" class="btn xav chap" data-do="ishO" data-i="${d.i}">O‘chirish</button>` : ''}<button type="button" class="btn" data-do="yop">Bekor qilish</button><button class="btn pri">Saqlash</button></div>`, async f => {
    const o = { soat: +f.soat, dan: f.dan || null, gacha: f.gacha || null, izoh: f.izoh || null, ...(mal ? { shakl: f.shakl } : {}) }; await q(d.i ? sb.from('ishlar').update(o).eq('id', x.id) : sb.from('ishlar').insert({ ...o, tur: x.tur, yil_id: S.yil, oqituvchi_id: +d.o })); await yangila(); xabar('Saqlandi'); });
  if (mal) { const e = $('dlgBox').elements, c = () => { $('malI').textContent = e.shakl.value === 'bevosita' ? 'Bu soat o‘qituvchining yillik yuklamasiga qo‘shiladi.' : 'Faqat ma’lumot uchun qayd etiladi, yuklamaga 0 soat qo‘shiladi.'; }; e.shakl.onchange = c; c(); }
};
DO.ishO = async d => { await q(sb.from('ishlar').delete().eq('id', +d.i)); yop(); await yangila(); };
DO.yukX = d => { const o = top_('oqituvchilar', +d.i); excel('Yuklama_' + o.fio.replace(/[^\p{L}\p{N}]+/gu, '_'), { Yuklama: taqXl(S.reja.map(r => ({ ...r, taq: r.taq.filter(t => t.oqituvchi_id === o.id) }))) }); };

// ---------- 5. MA’LUMOTNOMALAR ----------
// ustun: [maydon, sarlavha, tur, qo‘shimcha]; tur: ref:<jadval>, tanla:[..], son, belgi
// kafedra mudiri: kafedrada yozilgani, bo‘lmasa ro‘yxatdagi “Kafedra mudiri” rolidagi o‘qituvchi
const mudirK = k => { const x = top_('kafedralar', k), o = S.oqituvchilar.find(o => o.kafedra_id === k && o.kirish_rol === 'mudir' && o.faol) || {}; return x.mudir ? { fio: x.mudir, unvon: x.mudir_unvon || (hk(x.mudir) === hk(o.fio) ? o.daraja : '') || '' } : { fio: o.fio || '', unvon: x.mudir_unvon || o.daraja || '' }; };
const unvonli = (u, f) => [u, f].filter(Boolean).join(' ');
const UNVON = ['dotsent', 'professor', 'PhD', 'PhD, dotsent', 'v.f.n., dotsent', 'v.f.d., professor', 'b.f.n., dotsent', 'b.f.d., professor', 'p.f.n., dotsent', 'p.f.d., professor', 'f.-m.f.n., dotsent', 'i.f.n., dotsent', 'q.x.f.d., professor', 'akademik'];
const JAD = {
  fakultetlar: { t: 'Fakultetlar', bir: 'Fakultet', kalit: ['nom'], u: [['nom', 'Fakultet nomi', '*'], ['dekan', 'Dekan F.I.O.'], ['dekan_unvon', 'Dekanning ilmiy darajasi, unvoni', 'unvon']] },
  kafedralar: { t: 'Kafedralar', bir: 'Kafedra', kalit: ['nom'], u: [['nom', 'Kafedra nomi', '*'], ['fakultet_id', 'Fakultet', 'ref:fakultetlar'], ['mudir', 'Kafedra mudiri F.I.O.'], ['mudir_unvon', 'Mudirning ilmiy darajasi, unvoni', 'unvon']] },
  yonalishlar: { t: 'Yo‘nalishlar', bir: 'Yo‘nalish', kalit: ['shifr'], u: [['shifr', 'Shifr', '*'], ['nom', 'Yo‘nalish nomi', '*'], ['fakultet_id', 'Fakultet', 'ref:fakultetlar'], ['bilim_kod', 'Bilim sohasi kodi'], ['bilim_nom', 'Bilim sohasi nomi'], ['soha_kod', 'Ta’lim sohasi kodi'], ['soha_nom', 'Ta’lim sohasi nomi'], ['muddat', 'O‘qish muddati (yil)', 'son']] },
  fanlar: { t: 'Fanlar', bir: 'Fan', kalit: ['nom'], u: [['nom', 'Fan nomi', '*'], ['kod', 'Fan kodi'], ['kafedra_id', 'Kafedra', 'ref:kafedralar']] },
  oqituvchilar: { t: 'O‘qituvchilar', bir: 'O‘qituvchi', kalit: ['fio', 'kafedra_id'], u: [['fio', 'F.I.O.', '*'], ['kafedra_id', 'Kafedra', 'ref*:kafedralar'], ['lavozim', 'Lavozim', 'ref:lavozimlar'], ['daraja', 'Ilmiy daraja, unvon', 'unvon'], ['stavka', 'Stavka', 'son'], ['email', 'Email'], ['kirish_rol', 'Tizimdagi roli', 'tanla'], ['telefon', 'Telefon'], ['faol', 'Ishlayapti', 'belgi'], ['band_kunlar', 'Dars qo‘yilmaydigan kunlar', 'kunlar']] },
  kontingent: { t: 'Kontingent', bir: 'Qator', kalit: ['yonalish_id', 'shakl', 'kurs'], yil: true, u: [['yonalish_id', 'Yo‘nalish shifri', 'ref*:yonalishlar'], ['shakl', 'Ta’lim shakli', 'tanla'], ['kurs', 'Kurs', 'son*'], ['soni', 'Talabalar soni', 'son*']] },
  guruhlar: { t: 'Guruhlar', bir: 'Guruh', kalit: ['yonalish_id', 'shakl', 'nom'], yil: true, u: [['nom', 'Guruh', '*'], ['yonalish_id', 'Yo‘nalish shifri', 'ref*:yonalishlar'], ['shakl', 'Ta’lim shakli', 'tanla'], ['kurs', 'Kurs', 'son*'], ['til', 'Ta’lim tili'], ['talaba_soni', 'Talabalar soni', 'son']] },
  lavozimlar: { t: 'Lavozim normalari', bir: 'Lavozim', kalit: ['nom'], u: [['nom', 'Lavozim', '*'], ['norma', 'Yillik norma (1 stavka, soat)', 'son'], ['tartib', 'Tartib', 'son']] },
  xonalar: { t: 'Auditoriyalar', bir: 'Auditoriya', kalit: ['nom'], u: [['nom', 'Auditoriya', '*'], ['bino', 'Bino'], ['sigim', 'Sig‘imi', 'son*'], ['tur', 'Turi', 'tanla'], ['kafedra_id', 'Kafedra (faqat shu kafedra uchun bo‘lsa)', 'ref:kafedralar'], ['faol', 'Ishlatiladi', 'belgi']] },
  vaqtlar: { t: 'Dars vaqtlari', bir: 'Juftlik', kalit: ['smena', 'raqam'], u: [['smena', 'Smena', 'son*'], ['raqam', 'Juftlik', 'son*'], ['boshi', 'Boshlanishi', 'vaqt*'], ['oxiri', 'Tugashi', 'vaqt*']] }
};
const KUN = ['Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'];
const xturi = v => { const s = hk(v); return !s ? 'amaliy' : /lab/.test(s) ? 'lab' : /maruza|zal|oqim|lek/.test(s) ? 'maruza' : /amal|semin|oddiy|kompy/.test(s) ? 'amaliy' : null; };
const katak = (t, [k, , tur = ''], x) => t === 'kafedralar' && k === 'mudir' ? mudirK(x.id).fio : t === 'kafedralar' && k === 'mudir_unvon' ? mudirK(x.id).unvon : /^ref/.test(tur) ? refN(tur, x[k]) : tur === 'kunlar' ? (x[k] || []).map(i => KUN[i - 1].slice(0, 3)).join(', ') : t === 'xonalar' && k === 'tur' ? XTUR[x[k]] : k === 'kirish_rol' ? ROL[x[k]] : /^vaqt/.test(tur) ? String(x[k] || '').slice(0, 5) : x[k];
const refN = (tur, v) => { const t = tur.split(':')[1]; if (t === 'lavozimlar') return v || ''; const x = top_(t, v); return t === 'yonalishlar' && x.id ? `${x.shifr} ${x.nom}` : x.nom || ''; };
SAHIFA.malumot = t => {
  const bol = bolimmi(); if (!JAD[t] || JAD[t].yashirin || !bol) t = bol ? 'fakultetlar' : 'oqituvchilar';
  const J = JAD[t], s = hk(S.fil.mq); let pg; let a = S[t]; if (J.yil) a = a.filter(x => x.yil_id === S.yil); if (!bol) a = a.filter(x => x.kafedra_id === mening().kafedra_id);
  a = a.filter(x => !s || J.u.some(u => hk(katak(t, u, x)).includes(s)));
  const oq = t === 'oqituvchilar';
  return `<div class="ust"><h1>${bol ? 'Ma’lumotnomalar' : 'O‘qituvchilar'}</h1>${J.yil ? yilTanla() : ''}${oq ? '<button class="btn" data-do="kodlar">Tizimga taklif qilish</button>' : ''}<button class="btn" data-do="yuklash" data-t="${t}">Fayldan yuklash</button><button class="btn pri" data-do="yoz" data-t="${t}">${J.bir} qo‘shish</button></div>
  ${bol ? `<div class="tab">${Object.entries(JAD).filter(([, j]) => !j.yashirin).map(([k, j]) => `<a href="#/malumot/${k}" class="${k === t ? 'on' : ''}">${j.t} <small>${j.yil ? S[k].filter(x => x.yil_id === S.yil).length : S[k].length}</small></a>`).join('')}</div>` : ''}
  <div class="fil">${filQ('mq', 'Qidirish')}${t === 'vaqtlar' ? '<button class="btn" data-do="vaqtT">Vaqtlarni avtomatik to‘ldirish</button>' : t === 'kontingent' || t === 'guruhlar' ? '<button class="btn" data-do="hisobla">Guruhlarni tuzish va hisoblash</button>' : ''}</div>
  ${a.length ? `<div class="jad"><table><thead><tr>${J.u.map(u => `<th>${u[1]}`).join('')}<th></tr></thead><tbody>${(pg = sahifala('m_' + t, a)).a.map(x => `<tr>${J.u.map(([k, , tur]) => `<td>${tur === 'belgi' ? (x[k] ? 'Ha' : '<span class="bel">Yo‘q</span>') : esc(katak(t, [k, '', tur], x))}`).join('')}<td><button class="ic" data-do="yoz" data-t="${t}" data-i="${esc(x.id ?? x.nom)}">Tahrirlash</button>${t === 'yonalishlar' ? `<a class="ic" href="#/yonalish/${x.id}">Sahifasi</a>` : ''}`).join('')}</tbody></table></div>${pg.html}` : `<p class="bosh">${s ? 'Topilmadi.' : `Hozircha bo‘sh. Qo‘lda qo‘shing yoki Excel, CSV, Word fayldan yuklang.`}</p>`}`;
};
DO.yoz = d => {
  const J = JAD[d.t], pk = d.t === 'lavozimlar' ? 'nom' : 'id', x = d.i ? ID[d.t].get(pk === 'id' ? +d.i : d.i) : { stavka: 1, faol: true, tur: 'amaliy', kirish_rol: 'oqituvchi', shakl: 'kunduzgi', kafedra_id: bolimmi() ? null : mening().kafedra_id };
  if (J.yil && !S.yil) throw new Error('Avval o‘quv yilini qo‘shing');
  oyna(`<h2>${J.bir}${d.i ? '' : ' qo‘shish'}</h2><div class="g">${J.u.map(([k, l, tur = '']) => { const t = tur.replace('*', '').split(':'), r = tur.includes('*') ? 'required' : '';
    if (t[0] === 'belgi') return `<label class="c"><input type="checkbox" name="${k}" ${x[k] ? 'checked' : ''}> ${l}</label>`;
    if (t[0] === 'ref') { const a = k === 'kafedra_id' && !bolimmi() ? S.kafedralar.filter(z => z.id === mening().kafedra_id) : S[t[1]]; return `<label class="f">${l}<select name="${k}" ${r}>${opt(a, x[k], z => (z.shifr ? z.shifr + ' ' : '') + z.nom, 'Tanlanmagan')}</select></label>`; }
    if (k === 'kirish_rol') return bolimmi() ? `<label class="f">${l}<select name="${k}">${opt([{ id: 'oqituvchi', nom: 'O‘qituvchi' }, { id: 'mudir', nom: 'Kafedra mudiri' }], x[k])}</select></label>` : '';
    if (t[0] === 'tanla') return `<label class="f">${l}<select name="${k}">${k === 'tur' ? opt(Object.keys(XTUR).map(z => ({ id: z, nom: XTUR[z] })), x[k]) : opt(SHAKL, x[k])}</select></label>`;
    if (t[0] === 'vaqt') return `<label class="f">${l}<input type="time" name="${k}" required value="${esc(String(x[k] || '').slice(0, 5))}"></label>`;
    if (t[0] === 'kunlar') return `<div class="w"><small>${l}</small><div class="fil" style="margin:4px 0 0">${KUN.map((n, i) => `<label class="c"><input type="checkbox" name="kun${i + 1}" ${(x[k] || []).includes(i + 1) ? 'checked' : ''}> ${n.slice(0, 3)}</label>`).join('')}</div></div>`;
    return `<label class="f${k === 'nom' ? ' w' : ''}">${l}<input name="${k}" ${r} value="${esc(x[k] ?? '')}" ${t[0] === 'son' ? 'type="number" min="0" step="any"' : t[0] === 'unvon' ? 'list="unvL"' : ''}${d.t === 'kafedralar' && d.i && /^mudir/.test(k) && !x[k] ? ` placeholder="${esc(mudirK(x.id)[k === 'mudir' ? 'fio' : 'unvon'])}"` : ''}></label>`; }).join('')}</div><datalist id="unvL">${UNVON.map(u => `<option value="${u}">`).join('')}</datalist>
    <div class="oxir">${d.i ? `<button type="button" class="btn xav chap" data-do="och" data-t="${d.t}" data-i="${esc(d.i)}">O‘chirish</button>` : ''}<button type="button" class="btn" data-do="yop">Bekor qilish</button><button class="btn pri">Saqlash</button></div>`, async f => {
    const o = J.yil && !d.i ? { yil_id: S.yil } : {};
    for (const [k, , tur = ''] of J.u) { const v = String(f[k] ?? '').trim(); o[k] = tur === 'kunlar' ? KUN.map((_, i) => i + 1).filter(i => f['kun' + i]) : tur === 'belgi' ? !!f[k] : v === '' ? null : /^son/.test(tur) || (/^ref/.test(tur) && k !== 'lavozim') ? +v : v; }
    if (d.t === 'yonalishlar') o.muddat ||= 4;
    if (o.stavka === null) o.stavka = 1; if (d.t === 'oqituvchilar') { if (!o.kirish_rol) delete o.kirish_rol; if (o.email && !EMAIL.test(o.email)) throw new Error('Email noto‘g‘ri yozilgan'); } if (d.t === 'lavozimlar' && o.tartib === null) o.tartib = 0;
    await q(d.i ? sb.from(d.t).update(o).eq(pk, d.i) : sb.from(d.t).insert(o)); await yangila(d.t, ...(d.t === 'lavozimlar' ? ['oqituvchilar'] : [])); xabar('Saqlandi');
  });
};
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// O‘chirish: avval baza nima o‘chishini aytadi, rozilikdan keyin bog‘liq yozuvlari bilan o‘chiradi
const NIMA = { taqsimot: 'soat taqsimoti yozuvi', dars: 'jadvaldagi dars', reja: 'o‘quv rejadagi fan', dasturlar: 'fan dasturi', oqituvchilar: 'o‘qituvchi', ishlar: 'darsdan tashqari ish', topshiriqlar: 'topshiriq', guruhlar: 'guruh', kontingent: 'kontingent qatori', tahsil: 'talaba', kafedra_holat: 'kafedra tasdig‘i' };
async function ochirSora(t, i, nom, keyin) {
  const j = await q(sb.rpc('ochir', { t, i: String(i), sinov: true })), n = (k, a) => (j.find(x => x.j === k && x.a === a) || {}).n || 0, D = [], U = [];
  for (const [k, l] of Object.entries(NIMA)) { const c = n(k, 'D') - (k === t ? 1 : 0); if (c > 0) D.push(`<b>${fmt(c)}</b> ta ${l}`); }
  const yoz = (j.find(x => x.j === 'dasturlar' && x.a === 'D') || {}).y || 0;
  if (n('reja', 'U') && t === 'kafedralar') U.push(`${n('reja', 'U')} ta fan rejada qoladi, lekin kafedrasiz bo‘ladi`); if (t === 'fakultetlar') { if (n('kafedralar', 'U')) U.push(`${n('kafedralar', 'U')} ta kafedra fakultetsiz qoladi`); if (n('yonalishlar', 'U')) U.push(`${n('yonalishlar', 'U')} ta yo‘nalish fakultetsiz qoladi`); }
  if (t === 'lavozimlar' && n('oqituvchilar', 'U')) U.push(`${n('oqituvchilar', 'U')} ta o‘qituvchi lavozimsiz qoladi`); if (t === 'guruhlar' && n('tahsil', 'U')) U.push(`${n('tahsil', 'U')} ta talaba guruhsiz qoladi`);
  if (n('kafedra_holat', 'U') && t !== 'kafedralar') U.push('kafedraning tasdiqlangan yuklamasi qayta ko‘rib chiqishga qaytadi'); if (n('profillar', 'U')) U.push(`${n('profillar', 'U')} ta foydalanuvchining xodim huquqi olinadi, hisobi “Foydalanuvchilar”da qoladi`);
  oyna(`<h2>O‘chirish</h2><p>“${esc(nom)}” o‘chiriladi.</p>${D.length ? `<div class="ogoh r"><b>Shu bilan birga o‘chadi:</b><ul>${D.map(x => `<li>${x}`).join('')}</ul>${yoz ? `<p>${yoz} ta fan dasturining matni yozilgan. Kerak bo‘lsa, avval Word’da yuklab oling.</p>` : ''}</div>` : ''}${U.length ? `<div class="ogoh"><ul>${U.map(x => `<li>${esc(x)}`).join('')}</ul></div>` : ''}<p class="mut">Xato bo‘lsa, yuqoridagi “↶ Bekor qilish” bilan 2 kun ichida qaytarasiz.</p>${oxir(D.length ? 'Hammasini o‘chirish' : 'O‘chirish', true)}`, async () => { await q(sb.rpc('ochir', { t, i: String(i), sinov: false })); belgilangan.delete(+i); await yangila(...REFS); xabar('O‘chirildi'); });
}
DO.och = d => ochirSora(d.t, d.i, (x => x.nom || x.fio || JAD[d.t].u.slice(0, 3).map(u => katak(d.t, u, x)).join(', '))(ID[d.t].get(d.t === 'lavozimlar' ? d.i : +d.i)));

// ---------- 6. FAYLDAN YUKLASH (Excel, CSV, Word) ----------
const REJA_USTUN = [['yon_shifr', 'Yo‘nalish shifri', '*'], ['yon_nom', 'Yo‘nalish nomi'], ['shakl', 'Ta’lim shakli'], ['kurs', 'Kurs', 'son'], ['semestr', 'Semestr', 'son*'], ['fan_nom', 'Fan nomi', '*'], ['fan_kod', 'Fan kodi'], ['tur', 'Fan turi'], ['tartib', 'Tartib raqami'], ['kredit', 'Kredit', 'son'],
  ['maruza', 'Ma’ruza', 'son'], ['amaliy', 'Amaliy', 'son'], ['seminar', 'Seminar', 'son'], ['lab', 'Laboratoriya', 'son'], ['mustaqil', 'Mustaqil ta’lim', 'son'], ['oqim', 'Oqimlar soni', 'son'], ['guruh', 'Guruhlar soni', 'son'], ['kichik', 'Kichik guruhlar soni', 'son'], ['boshqa', 'Boshqa soatlar', 'son'], ['kurs_ishi', 'Kurs ishi (bor/yo‘q)'], ['xil', 'Mashg‘ulot xili'], ['kafedra', 'Kafedra']];
const BOSHQA_NOM = { email: ['e-mail', 'pochta', 'elektron pochta', 'gmail', 'email manzili'], kirish_rol: ['rol', 'roli'], sigim: ['orin soni', 'orinlar soni', 'sigim'], tur: ['xona turi', 'tur'], bino: ['korpus', 'oquv binosi'], soni: ['talaba soni', 'kontingent', 'soni'], kurs_ishi: ['kurs ishi', 'kurs loyihasi'], nom: ['nomi', 'guruh nomi'], lavozim: ['lavozimi'], telefon: ['tel', 'telefon raqami'], norma: ['norma'], kurs: ['kursi'], semestr: ['semestri'], fio: ['fio', 'f.i.o', 'f.i.sh.', 'fish', 'familiya ismi sharifi', 'oqituvchi'], dekan: ['dekan'], dekan_unvon: ['dekan unvoni', 'dekan ilmiy unvoni'], mudir: ['mudir', 'kafedra mudiri', 'mudir fio'], mudir_unvon: ['mudir unvoni', 'mudir ilmiy unvoni'], shifr: ['yonalish shifri', 'kod', 'yonalish kodi'], fakultet_id: ['fakultet nomi'], kafedra_id: ['kafedra nomi'], yonalish_id: ['shifr', 'yonalish'], kod: ['fan kodi', 'modul kodi'], stavka: ['shtat'], daraja: ['ilmiy daraja', 'ilmiy darajasi', 'unvon', 'ilmiy unvoni'], talaba_soni: ['talaba soni', 'soni'], til: ['til', 'talim tili'],
  yon_shifr: ['shifr', 'yonalish kodi', 'mutaxassislik shifri'], yon_nom: ['yonalish', 'mutaxassislik'], fan_nom: ['fan', 'fanning nomi', 'fanlar', 'oquv fani', 'fan (modul) nomi'], fan_kod: ['modul kodi', 'fan/modul kodi'], maruza: ['maruza soati', 'maruza (soat)'], amaliy: ['amaliy mashgulot', 'amaliyot'], lab: ['lab', 'laboratoriya mashguloti', 'lab-ya'], mustaqil: ['mustaqil', 'mustaqil ish'], oqim: ['oqim', 'oqim soni', 'potok'], guruh: ['guruh soni', 'guruhlar'], kichik: ['kichik guruh', 'kichik guruh soni'], kredit: ['kreditlar', 'ects'], boshqa: ['boshqa'], shakl: ['oqish shakli', 'shakli'] };
const ustunlari = t => t === 'reja' ? REJA_USTUN : JAD[t].u.filter(u => u[2] !== 'kunlar');
DO.namuna = d => excel('Namuna_' + d.t, { Namuna: [ustunlari(d.t).map(u => u[1])] });
DO.yuklash = d => {
  if ((d.t === 'reja' || JAD[d.t]?.yil) && !S.yil) throw new Error('Avval o‘quv yilini qo‘shing');
  oyna(`<h2>${d.t === 'reja' ? 'O‘quv rejani' : esc(JAD[d.t].t) + 'ni'} fayldan yuklash</h2><p>Excel (.xlsx, .xls), CSV yoki ichida jadvali bor Word (.docx) fayl bo‘ladi. Ustun nomlari boshqacha bo‘lsa, keyingi oynada moslaysiz.</p><p class="mut">Ustunlar: ${ustunlari(d.t).map(u => esc(u[1]) + (String(u[2]).includes('*') ? '*' : '')).join(', ')}.</p><div class="oxir"><button type="button" class="btn chap" data-do="namuna" data-t="${d.t}">Bo‘sh namunani olish</button><button type="button" class="btn" data-do="yop">Bekor qilish</button><button type="button" class="btn pri" data-do="faylTanla" data-t="${d.t}">Fayl tanlash</button></div>`);
};
DO.faylTanla = async d => {
  const f = await faylOl('.xlsx,.xls,.csv,.docx'); if (!f) return;
  let v = {};
  if (/\.docx$/i.test(f.name)) { const r = await IMP.docxRows(await f.arrayBuffer(), JSZip); v = { 'Word jadvallari': r.filter(x => x.table && x.cells.length > 1).map(x => x.cells.map(c => c.text.replace(/\s+/g, ' ').trim())) }; }
  else { const wb = XLSX.read(await f.arrayBuffer(), { type: 'array' }); for (const n of wb.SheetNames) {
    const w = wb.Sheets[n], a = XLSX.utils.sheet_to_json(w, { header: 1, defval: '', raw: true });
    const r0 = XLSX.utils.decode_range(w['!ref'] || 'A1').s;                                    // birlashtirilgan kataklar: qiymat hamma katakka yoyiladi
    for (const m of w['!merges'] || []) { const x = a[m.s.r - r0.r]?.[m.s.c - r0.c]; if (x === '' || x === undefined || m.s.r === m.e.r) continue; for (let r = m.s.r; r <= m.e.r; r++) if (a[r - r0.r]) a[r - r0.r][m.s.c - r0.c] = x; }
    v[n] = a.map(r => r.map(c => typeof c === 'string' ? c.trim() : c)); } }
  v = Object.fromEntries(Object.entries(v).filter(([, a]) => a.some(r => r.some(c => c !== '')))); if (!Object.keys(v).length) throw new Error('Faylda jadval topilmadi');
  moslash(d.t, f.name, v, Object.keys(v)[0]);
};
function moslash(t, fnom, V, varaq, qoldaH) {
  const U = ustunlari(t), aoa = V[varaq], topU = (h, [k, l]) => { const n = h.map(hk); let i = n.indexOf(hk(l)); if (i < 0 && k === 'nom') i = n.indexOf(hk(JAD[t].bir)); if (i < 0) i = n.findIndex(x => (BOSHQA_NOM[k] || []).includes(x)); return i; };
  let hi = qoldaH ?? 0; if (qoldaH === undefined) { let eng = 0; aoa.slice(0, 25).forEach((r, i) => { const n = U.filter(u => topU(r, u) >= 0).length; if (n > eng) { eng = n; hi = i; } }); }
  const H = aoa[hi] || [], en = Math.max(...aoa.slice(0, 200).map(r => r.length)), nomi = i => `${XLSX.utils.encode_col(i)}: ${String(H[i] ?? '').slice(0, 40) || '(nomsiz)'}`;
  oyna(`<h2>Ustunlarni moslash</h2><p>${esc(fnom)}</p><div class="g">${Object.keys(V).length > 1 ? `<label class="f">Varaq<select id="mV">${opt(Object.keys(V), varaq)}</select></label>` : ''}<label class="f">Sarlavha qatori<input type="number" id="mH" min="1" max="${aoa.length}" value="${hi + 1}"></label></div>
    <div class="g">${U.map(u => { const i = topU(H, u); return `<label class="f">${esc(u[1])}${String(u[2]).includes('*') ? ' *' : ''}<select name="m_${u[0]}"><option value="">— yo‘q —</option>${Array.from({ length: en }, (_, c) => `<option value="${c}"${c === i ? ' selected' : ''}>${esc(nomi(c))}</option>`).join('')}</select></label>`; }).join('')}</div>
    <div id="mK"></div><div class="oxir"><button type="button" class="btn" data-do="yop">Bekor qilish</button><button class="btn pri" id="mOk">Yuklash</button></div>`, async () => { const p = tayyorla(); if (!p.ok.length) throw new Error('Yuklanadigan qator yo‘q'); await yukla(t, p); }, true);
  if ($('mV')) $('mV').onchange = e => moslash(t, fnom, V, e.target.value);
  $('mH').onchange = e => moslash(t, fnom, V, varaq, Math.max(0, son(e.target.value) - 1));
  const tayyorla = () => {
    const e = $('dlgBox').elements, m = Object.fromEntries(U.map(([k]) => [k, e['m_' + k].value === '' ? -1 : +e['m_' + k].value])), ok = [], xato = [], kor = new Map();
    aoa.slice(hi + 1).forEach((r, i) => {
      const o = { _q: hi + i + 2 }; for (const [k] of U) if (m[k] >= 0) o[k] = String(r[m[k]] ?? '').replace(/\s+/g, ' ').trim();
      const asos = t === 'reja' ? 'fan_nom' : JAD[t].kalit[0]; if (!r.some(c => c !== '') || !o[asos] || /^(jami|hammasi|итого|всего)\b/i.test(o[asos]) || /^\d+$/.test(o[asos]) && t !== 'talabalar' && t !== 'guruhlar' && t !== 'xonalar' && t !== 'vaqtlar' && !['shifr', 'yonalish_id'].includes(asos)) { if (r.some(c => c !== '')) o._tash = 1; }
      if (o._tash || !o[asos]) { if (o._tash) kor.set('tash' + o._q, 1); return; }
      const b = [];
      for (const [k, l, tur = ''] of U) {
        if (/^son/.test(tur) && k in o) { const s = String(o[k]).replace(/\s/g, '').replace(',', '.'); if (s === '' || s === '-') o[k] = ''; else if (!/^\d+(\.\d+)?$/.test(s)) b.push(`${l}: “${o[k]}” son emas`); else o[k] = +s; }
        if (tur.includes('*') && (o[k] === undefined || o[k] === '')) b.push(`${l} yo‘q`);
      }
      if (o.shakl !== undefined || t === 'reja' || t === 'guruhlar' || t === 'kontingent' || t === 'talabalar') { const s = SHAKL.find(x => hk(o.shakl || 'kunduzgi').replace(/ talim.*$/, '') === hk(x)); if (s) o.shakl = s; else b.push(`Ta’lim shakli: “${o.shakl}” noma’lum`); }
      if (o.email) { o.email = o.email.toLowerCase().replace(/\s/g, ''); if (!EMAIL.test(o.email)) b.push(`Email noto‘g‘ri: “${o.email}”`); else if (kor.has('@' + o.email)) b.push(`email ${kor.get('@' + o.email)}-qatorda ham bor`); else kor.set('@' + o.email, o._q); }
      if (t === 'talabalar' && !shifrTop(o)) b.push(`Yo‘nalish topilmadi: “${o.yon_nom || o.yon_shifr || ''}”`);
      if (t === 'xonalar') { const z = xturi(o.tur); if (z) o.tur = z; else b.push(`Turi: “${o.tur}” noma’lum (ma’ruza, amaliy yoki laboratoriya)`); }
      const kal = t === 'reja' ? [o.yon_shifr?.replace(/\s/g, ''), o.shakl, o.semestr, hk(o.fan_nom)].join('|') : JAD[t].kalit.map(k => hk(o[k])).join('|');
      if (!b.length && kor.has(kal)) b.push(`${kor.get(kal)}-qatorning takrori`);
      if (b.length) xato.push(`${o._q}-qator (${o[asos]}): ${b.join(', ')}`); else { kor.set(kal, o._q); ok.push(o); }
    });
    return { ok, xato, tash: [...kor.keys()].filter(k => String(k).startsWith('tash')).length, m };
  };
  const kors = () => { const p = tayyorla(), y = o => son(o.maruza) * (o.oqim === '' || o.oqim === undefined ? 1 : o.oqim) + (son(o.amaliy) + son(o.seminar)) * (o.guruh === '' || o.guruh === undefined ? 1 : o.guruh) + son(o.lab) * (o.kichik || o.kichik === 0 ? o.kichik : o.guruh === '' || o.guruh === undefined ? 1 : o.guruh) + son(o.boshqa);
    $('mK').innerHTML = `<p class="ogoh ${p.xato.length ? '' : 'g'}"><b>${p.ok.length} ta qator tayyor</b>${t === 'reja' ? `, jami yuklama ${fmt(yig(p.ok, y))} soat` : ''}${p.tash ? `; ${p.tash} ta qator (nomsiz yoki “Jami”) o‘tkazib yuboriladi` : ''}${p.xato.length ? `; <b>${p.xato.length} ta qator yuklanmaydi:</b>` : '.'}</p>${p.xato.length ? `<ul style="max-height:170px;overflow:auto;margin:0">${p.xato.slice(0, 60).map(x => `<li>${esc(x)}`).join('')}</ul>` : ''}`; $('mOk').disabled = !p.ok.length; $('mOk').textContent = `${p.ok.length} ta qatorni yuklash`; };
  $('dlgBox').onchange = e => { if (e.target.name?.startsWith('m_')) kors(); }; kors();
}
// ma’lumotnomadan topadi, yo‘q bo‘lsa yangi yozuv ochadi
async function top_yarat(jad, nomlar, yasa) {
  const kal = jad === 'yonalishlar' ? x => String(x.shifr).replace(/\s/g, '') : x => hk(x.nom), M = new Map(S[jad].map(x => [kal(x), x])), yangi = new Map();
  for (const n of nomlar) if (n && !M.has(n.k) && !yangi.has(n.k)) yangi.set(n.k, yasa(n));
  const a = [...yangi.values()]; for (let i = 0; i < a.length; i += 300) for (const x of await q(sb.from(jad).insert(a.slice(i, i + 300)).select())) { M.set(kal(x), x); }
  return { M, n: a.length };
}
async function yukla(t, { ok, xato, m }) {
  $('mOk').textContent = 'Yuklanmoqda…'; const yangi = [], bol = bolimmi(); let qat = [], kalit, n = 0;
  if (t === 'talabalar') { const r = await talabaYukla(ok, xato); n = r.n; yangi.push(...r.yangi); }
  const kaf = async k => { if (!(m[k] >= 0)) return new Map(); if (!bol) return new Map([[hk(mening().kafedra_id && top_('kafedralar', mening().kafedra_id).nom), top_('kafedralar', mening().kafedra_id)]]); const r = await top_yarat('kafedralar', ok.filter(o => o[k]).map(o => ({ k: hk(o[k]), n: o[k] })), n => ({ nom: n.n })); if (r.n) yangi.push(`${r.n} ta kafedra`); return r.M; };
  if (t === 'reja') {
    const K = await kaf('kafedra'); const sh = o => String(o.yon_shifr).replace(/\s/g, '');
    const Y = await top_yarat('yonalishlar', ok.map(o => ({ k: sh(o), n: o.yon_nom || sh(o) })), n => ({ shifr: n.k, nom: n.n })); if (Y.n) yangi.push(`${Y.n} ta yo‘nalish`);
    const F = await top_yarat('fanlar', ok.map(o => ({ k: hk(o.fan_nom), n: o.fan_nom, kod: o.fan_kod || null, kaf: K.get(hk(o.kafedra))?.id ?? null })), n => ({ nom: n.n, kod: n.kod, kafedra_id: n.kaf })); if (F.n) yangi.push(`${F.n} ta fan`);
    qat = ok.map(o => { const x = { yil_id: S.yil, yonalish_id: Y.M.get(sh(o)).id, fan_id: F.M.get(hk(o.fan_nom)).id, shakl: o.shakl, semestr: o.semestr, kurs: o.kurs || Math.ceil(o.semestr / 2) };
      for (const k of ['maruza', 'amaliy', 'seminar', 'lab', 'mustaqil', 'boshqa']) if (m[k] >= 0) x[k] = son(o[k]);
      for (const k of ['oqim', 'guruh']) if (m[k] >= 0) x[k] = o[k] === '' ? 1 : o[k]; if (m.kichik >= 0 || m.guruh >= 0) x.kichik = m.kichik >= 0 && o.kichik !== '' ? o.kichik : x.guruh ?? 1;
      if (m.kredit >= 0) x.kredit = o.kredit === '' ? null : o.kredit; if (m.tartib >= 0) x.tartib = o.tartib || null; if (m.tur >= 0) x.tur = /tanlov/i.test(o.tur) ? 'Tanlov' : 'Majburiy';
      if (m.kurs_ishi >= 0) x.kurs_ishi = /^(|-|0|yoq)$/.test(hk(o.kurs_ishi)) ? '-' : 'bor'; x.xil = m.xil >= 0 && /bitiruv/.test(hk(o.xil)) ? 'bitiruv' : m.xil >= 0 && /amaliyot/.test(hk(o.xil)) ? 'amaliyot' : /^bitiruv|bitiruv malakaviy/.test(hk(o.fan_nom)) ? 'bitiruv' : /^malaka(viy)? amaliyot/.test(hk(o.fan_nom)) ? 'amaliyot' : 'fan';
      if (m.kafedra >= 0) x.kafedra_id = K.get(hk(o.kafedra))?.id ?? null; return x; });
    kalit = 'yil_id,yonalish_id,shakl,semestr,fan_id';
  } else if (t !== 'talabalar') {
    const J = JAD[t], R = {};
    for (const [k, , tur = ''] of J.u) if (/^ref/.test(tur) && m[k] >= 0) { const j = tur.split(':')[1];
      if (j === 'kafedralar') R[k] = await kaf(k);
      else if (j === 'yonalishlar') { const r = await top_yarat(j, ok.filter(o => o[k]).map(o => ({ k: o[k].match(/^\d[\d\s]*/)?.[0].replace(/\s/g, '') || o[k], n: o[k] })), n => ({ shifr: n.k, nom: n.n.replace(/^\d[\d\s]*/, '') || n.k })); if (r.n) yangi.push(`${r.n} ta yo‘nalish`); R[k] = r.M; }
      else if (j === 'lavozimlar' && !bol) R[k] = new Map(S.lavozimlar.map(x => [hk(x.nom), x]));
      else { const r = await top_yarat(j, ok.filter(o => o[k]).map(o => ({ k: hk(o[k]), n: o[k] })), n => ({ nom: n.n })); if (r.n) yangi.push(`${r.n} ta ${JAD[j].bir.toLowerCase()}`); R[k] = r.M; } }
    const mavjud = new Map(S[t].map(x => [J.kalit.map(k => hk(x[k])).join('|') + (J.yil ? '|' + x.yil_id : ''), x]));
    qat = []; for (const o of ok) { const x = J.yil ? { yil_id: S.yil } : {};
      for (const [k, , tur = ''] of J.u) { if (!(m[k] >= 0)) continue; const v = o[k];
        if (/^ref/.test(tur)) { const j = tur.split(':')[1], z = R[k].get(j === 'yonalishlar' ? (v.match(/^\d[\d\s]*/)?.[0].replace(/\s/g, '') || v) : hk(v)); x[k] = z ? (j === 'lavozimlar' ? z.nom : z.id) : null; }
        else x[k] = tur === 'belgi' ? !/^(yoq|0|false)$/i.test(hk(v)) : v === '' ? null : v; }
      if (t === 'oqituvchilar') { if (!bol) x.kafedra_id = mening().kafedra_id; if ('stavka' in x) x.stavka = x.stavka || 1; delete x.kirish_rol; if (bol) x.kirish_rol = m.kirish_rol >= 0 ? (/mudir/.test(hk(o.kirish_rol)) ? 'mudir' : 'oqituvchi') : /mudir/.test(hk(o.lavozim)) ? 'mudir' : null; if (!x.kafedra_id) { xato.push(`${o._q}-qator: kafedra topilmadi`); continue; } }
      if (t === 'guruhlar' || t === 'kontingent') x.shakl = o.shakl;
      if (t === 'xonalar') x.tur = o.tur;
      if (t === 'yonalishlar') { x.shifr = x.shifr.replace(/\s/g, ''); if ('muddat' in x) x.muddat ||= 4; }
      const b = mavjud.get(J.kalit.map(k => hk(x[k])).join('|') + (J.yil ? '|' + S.yil : '')); if (b) for (const k of J.kalit) x[k] = b[k]; if (t === 'oqituvchilar' && 'kirish_rol' in x) x.kirish_rol ??= b?.kirish_rol || 'oqituvchi'; qat.push(x); }
    kalit = (J.yil ? 'yil_id,' : '') + J.kalit.join(',');
  }
  for (let i = 0; i < qat.length; i += 200) { const b = qat.slice(i, i + 200);
    try { await q(sb.from(t).upsert(b, { onConflict: kalit })); n += b.length; }
    catch { for (const x of b) try { await q(sb.from(t).upsert(x, { onConflict: kalit })); n++; } catch (e) { xato.push(`${t === 'reja' ? S.fanlar.find(f => f.id === x.fan_id)?.nom || 'Fan' : x.nom || x.fio}: ${xatoMatn(e)}`); } } }
  await yangila(...REFS);
  setTimeout(() => oyna(`<h2>${n} ta qator yuklandi</h2>${yangi.length ? `<p>Yo‘q bo‘lgani uchun yangi ochildi: ${esc(yangi.join(', '))}. Ularning qolgan ma’lumotini (fakultet, dekan, bilim sohasi) ma’lumotnomada to‘ldiring.</p>` : ''}${xato.length ? `<p class="ogoh r">${xato.length} ta qator yuklanmadi:</p><ul>${xato.slice(0, 80).map(x => `<li>${esc(x)}`).join('')}</ul>` : ''}<div class="oxir"><button class="btn pri">Yopish</button></div>`), 0);
}

// ---------- 7. FOYDALANUVCHILAR, KODLAR, YILLAR, JURNAL ----------
SAHIFA.odamlar = async () => {
  const a = await hammasi(() => sb.from('profillar').select('*').order('yaratilgan', { ascending: false }).order('id')); S.odam = a; const s = hk(S.fil.pq), f = S.fil.prol || '';
  const z = a.filter(p => (!f || p.rol === f) && (!s || hk([p.email, p.fio, top_('oqituvchilar', p.oqituvchi_id).fio].join(' ')).includes(s)));
  return `<div class="ust"><h1>Foydalanuvchilar</h1><button class="btn" data-do="kodlar">O‘qituvchilarni taklif qilish</button>${S.men.rol === 'admin' ? '<button class="btn" data-do="bolimKod">O‘quv bo‘limi xodimiga kod</button>' : ''}</div>
  <div class="fil">${filQ('pq', 'Ism yoki email')}${filS('prol', opt(Object.keys(ROL).map(k => ({ id: k, nom: ROL[k] })), f, x => x.nom, 'Barcha rollar'), 'Rol')}</div>
  <div class="jad"><table><thead><tr><th>Foydalanuvchi<th>Rol<th>Ro‘yxatdagi o‘qituvchi<th></tr></thead><tbody>${z.slice(0, 500).map(p => { const o = top_('oqituvchilar', p.oqituvchi_id); return `<tr><td>${esc(p.fio || '')}<small>${esc(p.email)}</small><td>${ROL[p.rol]}<td>${esc(o.fio || '')}<small>${esc(top_('kafedralar', o.kafedra_id).nom || '')}</small><td>${p.id === S.men.id ? 'Siz' : `<button class="ic" data-do="rol" data-i="${p.id}">Rolini o‘zgartirish</button>${S.men.rol === 'admin' || !['admin', 'oquv_bolimi'].includes(p.rol) ? `<button class="ic xq" data-do="odamOch" data-i="${p.id}">O‘chirish</button>` : ''}`}`; }).join('')}</tbody></table></div>`;
};
DO.rol = d => { const p = S.odam.find(x => x.id === d.i); oyna(`<h2>${esc(p.fio || p.email)}</h2><label class="f">Rol<select name="r">${opt(Object.keys(ROL).filter(k => S.men.rol === 'admin' || !['admin', 'oquv_bolimi'].includes(k)).map(k => ({ id: k, nom: ROL[k] })), p.rol)}</select></label><label class="f">Ro‘yxatdagi o‘qituvchi (o‘qituvchi va mudir uchun shart)<select name="o">${opt(S.oqituvchilar, p.oqituvchi_id, o => o.fio + ' — ' + top_('kafedralar', o.kafedra_id).nom, 'Tanlanmagan')}</select></label>${oxir('Saqlash')}`, async f => { await q(sb.rpc('rol_ber', { kimga: p.id, r: f.r, oq: +f.o || null })); await chiz(); }); };
DO.odamOch = d => { const p = S.odam.find(x => x.id === d.i), o = top_('oqituvchilar', p.oqituvchi_id); oyna(`<h2>Foydalanuvchini olib tashlash</h2><p><b>${esc(p.fio || '')}</b> ${esc(p.email)}, ${ROL[p.rol]}</p><p>Hisobi va paroli o‘chadi, tizimga kira olmaydi. Buni qaytarib bo‘lmaydi: kerak bo‘lsa, qaytadan ro‘yxatdan o‘tadi.</p>${o.id ? `<p>“${esc(o.fio)}” o‘qituvchilar ro‘yxatida, soatlari va dasturlari bilan qoladi. Uni ham o‘chirish uchun: Ma’lumotnomalar → O‘qituvchilar.</p><label class="c"><input type="checkbox" name="e" checked> Shu email bilan yana xodim bo‘lib kira olmasin</label>` : ''}${oxir('Olib tashlash', true)}`, async f => { await q(sb.rpc('foydalanuvchi_ochir', { kimga: p.id, qaytmasin: o.id ? !!f.e : false })); await yangila('oqituvchilar'); xabar('Foydalanuvchi olib tashlandi'); }); };
DO.bolimKod = () => oyna(`<h2>O‘quv bo‘limi xodimi uchun kod</h2><label class="f">Kim uchun<input name="n" required></label>${oxir('Kod yaratish')}`, async f => { const k = await q(sb.rpc('bolim_kodi', { nomi: f.n })); setTimeout(() => oyna(`<h2>${esc(k)}</h2><p>${esc(f.n)} saytda ro‘yxatdan o‘tib, “Kirish kodi” bo‘limiga shu kodni yozadi. Kod bir marta ishlaydi.</p><div class="oxir"><button class="btn pri">Yopish</button></div>`), 0); });
const SAYT = () => location.origin + location.pathname;
// Taklif: emaili borlar email bilan, qolganlar kod bilan kiradi
const taklifMatn = (o, kod) => `Assalomu alaykum${o ? ', ' + o.fio : ''}! O‘quv bo‘limi tizimiga kirish uchun:\n1. Saytni oching: ${SAYT()}\n2. “Ro‘yxatdan o‘tish”ni bosib, “${o ? ROL[o.kirish_rol] : 'Professor-o‘qituvchi” yoki “Kafedra mudiri'}”ni tanlang.\n3. ${kod ? `Emailingiz, yangi parol va kirish kodini yozing. Kodingiz: ${kod}` : o ? `Shu emailni yozing: ${o.email}. Parolni o‘zingiz yangi o‘ylab topasiz.` : 'O‘quv bo‘limiga bergan emailingizni yozing. Parolni o‘zingiz yangi o‘ylab topasiz.'}\n4. Pochtangizga xat kelsa, undagi havolani bosing.`;
DO.kodlar = async () => {
  const bol = bolimmi(), kf = bol ? 0 : mening().kafedra_id, [kod, pr] = await Promise.all([hammasi(() => sb.from('kodlar').select('*').order('kod')), hammasi(() => sb.from('profillar').select('oqituvchi_id').not('oqituvchi_id', 'is', null).order('id'))]);
  const K = new Map(kod.map(k => [k.oqituvchi_id, k])), U = new Set(pr.map(p => p.oqituvchi_id)), a = S.oqituvchilar.filter(o => o.faol && (!kf || o.kafedra_id === kf)), kut = a.filter(o => !U.has(o.id));
  S.taklif = kut.filter(o => o.email).map(o => o.email); S.kodX = [['Kafedra', 'O‘qituvchi', 'Rol', 'Email', 'Kirish kodi'], ...kut.map(o => [top_('kafedralar', o.kafedra_id).nom, o.fio, ROL[K.get(o.id)?.rol || o.kirish_rol], o.email, K.get(o.id)?.kod])];
  const havola = o => { const k = o.email ? null : K.get(o.id)?.kod, m = taklifMatn(o, k); if (!o.email && !k) return '<small>email yoki kod kerak</small>'; return `<a class="btn sm" target="_blank" rel="noopener" href="https://t.me/share/url?url=${encodeURIComponent(SAYT())}&text=${encodeURIComponent(m)}">Telegram</a> ${o.email ? `<a class="btn sm" target="_blank" rel="noopener" href="https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(o.email)}&su=${encodeURIComponent('O‘quv bo‘limi tizimiga taklif')}&body=${encodeURIComponent(m)}">Gmail</a>` : ''}`; };
  oyna(`<h2>Tizimga taklif qilish</h2><p>Ro‘yxatda emaili bor o‘qituvchi o‘sha email bilan ro‘yxatdan o‘tadi va xatdagi havolani bosadi: oynasi o‘zi ochiladi, kod kerak emas. Emaili yo‘qlarga kod yarating.</p>
    ${a.length ? `<p><b>${a.length - (bol ? kut.length : a.length)}</b>${bol ? ` / ${a.length} kishi ulangan. ` : ''}Emaili yozilmagan: <b>${kut.filter(o => !o.email).length}</b></p><div class="jad" style="max-height:44vh"><table><thead><tr><th><input type="checkbox" id="kH" aria-label="Emaili yo‘qlarning hammasi"><th>O‘qituvchi<th>Email yoki kod<th>Taklif yuborish</tr></thead><tbody>${a.map(o => U.has(o.id) ? `<tr><td><td>${esc(o.fio)}<small>${esc(top_('kafedralar', o.kafedra_id).nom)}</small><td>${esc(o.email || '')}<td><span class="bel g">ulangan</span>` : `<tr><td><input type="checkbox" name="o${o.id}" class="kB" data-e="${o.email ? 1 : ''}" aria-label="${esc(o.fio)}"><td>${esc(o.fio)}<small>${esc(top_('kafedralar', o.kafedra_id).nom)}, ${ROL[K.get(o.id)?.rol || o.kirish_rol].toLowerCase()}</small><td>${esc(o.email || '')}${K.has(o.id) ? `<small>kod: <b>${K.get(o.id).kod}</b></small>` : ''}<td style="white-space:nowrap">${havola(o)}`).join('')}</tbody></table></div>` : '<p>Avval o‘qituvchilarni kiriting.</p>'}
    <div class="oxir"><button type="button" class="btn chap" data-do="takN" data-k="m">Taklif matnini nusxalash</button><button type="button" class="btn" data-do="takN">Emaillarni nusxalash (${S.taklif.length})</button><button type="button" class="btn" data-do="kodX">Excel</button><button class="btn">Belgilanganlarga kod yaratish</button><button type="button" class="btn pri" data-do="yop">Yopish</button></div>`, async f => {
    const i = Object.keys(f).filter(k => /^o\d+$/.test(k)).map(k => +k.slice(1)); if (!i.length) throw new Error('Kod kerak bo‘lgan o‘qituvchilarni belgilang'); let n = 0;
    for (const [r, z] of Object.entries(guruhla(i, x => bol ? top_('oqituvchilar', x).kirish_rol : 'oqituvchi'))) n += (await q(sb.rpc('kod_yarat', { idlar: z, r }))).length;
    setTimeout(() => band(async () => { await DO.kodlar(); xabar(`${n} ta kod yaratildi`); }), 0); }, true);
  if ($('kH')) $('kH').onchange = e => document.querySelectorAll('.kB').forEach(x => { if (!x.dataset.e) x.checked = e.target.checked; });
};
DO.takN = async d => { const t = d.k ? taklifMatn() : S.taklif.join(', '); if (!t) throw new Error('Emaili yozilgan, hali ulanmagan o‘qituvchi yo‘q'); await navigator.clipboard.writeText(t); xabar(d.k ? 'Matn nusxalandi: guruhga yoki xatga qo‘ying' : 'Emaillar nusxalandi: Gmail’da “Скрытая копия (Bcc)” qatoriga qo‘ying'); };
DO.kodX = () => excel('Kirish_kodlari', { Kodlar: S.kodX });
SAHIFA.sozlama = () => `<div class="ust"><h1>Yillar va sozlamalar</h1><button class="btn" data-do="yilNus">Rejani boshqa yilga nusxalash</button><button class="btn pri" data-do="yilT">O‘quv yili qo‘shish</button></div>
  <div class="jad"><table><thead><tr><th>O‘quv yili<th class="n">Universitetga kelgan soat<th>Holat<th></tr></thead><tbody>${[...S.yillar].reverse().map(y => `<tr><td><b>${esc(y.nom)}</b><td class="n">${y.nazorat_soat ? fmt(y.nazorat_soat) : 'kiritilmagan'}<td>${y.joriy ? '<span class="bel g">joriy</span> ' : ''}${y.yopiq ? '<span class="bel">yopilgan</span>' : ''}<td><button class="ic" data-do="yilT" data-i="${y.id}">Tahrirlash</button>${y.joriy ? '' : `<button class="ic" data-do="yilJ" data-i="${y.id}">Joriy qilish</button>`}`).join('') || '<tr><td colspan="4">Birinchi o‘quv yilini qo‘shing.'}</tbody></table></div>
  <p class="mut" style="margin-top:8px">Har bir yilning rejasi, taqsimoti va dasturlari alohida saqlanadi. Yopilgan yil soatlarini hech kim o‘zgartira olmaydi.</p>
  <h2>Yuklama me’yorlari</h2><form id="meyF" class="g" style="max-width:900px">${MEYOR.map(([k, l, st]) => `<label class="f">${l}<input name="${k}" type="number" min="0" step="${st || 1}" value="${esc(top_('sozlamalar', k).qiymat ?? '')}"></label>`).join('')}<div class="w"><button class="btn pri">Me’yorlarni saqlash</button></div></form><p class="mut" style="margin-top:8px">Bo‘sh qoldirilgan me’yor hisobga ta’sir qilmaydi. O‘zgartirgach, “O‘quv reja” sahifasida “Talaba sonidan hisoblash”ni bosing.</p>
  <h2>Zaxira nusxa</h2><p>Hamma ma’lumot bitta arxivga saqlanadi: jadvallar Excel’da, fan dasturlari matni alohida faylda. Haftada bir marta olib turing.</p><button class="btn" data-do="zaxira">Zaxira nusxani olish</button>
  <h2>Universitet ma’lumotlari</h2><form id="sozF" class="g" style="max-width:900px"><label class="f w">Universitet nomi (muqovada)<input name="otm" value="${esc(top_('sozlamalar', 'otm').qiymat)}"></label><label class="f w">Qaratqich kelishigida (“… universitetining”)<input name="otm_q" value="${esc(top_('sozlamalar', 'otm_q').qiymat)}"></label><label class="f">Shahar<input name="shahar" value="${esc(top_('sozlamalar', 'shahar').qiymat)}"></label><div class="w"><button class="btn pri">Saqlash</button></div></form>`;
const MEYOR = [['guruh_max', 'Guruhda ko‘pi bilan talaba'], ['lab_max', 'Laboratoriyada bo‘linmaydigan eng katta guruh'], ['oqim_max', 'Ma’ruza oqimida ko‘pi bilan talaba'], ['kurs_ishi_norma', 'Kurs ishi: bir talabaga soat', .01], ['bitiruv_norma', 'Bitiruv ishi: bir talabaga soat', .01], ['nazorat_norma', 'Yakuniy nazorat: bir talabaga soat', .01], ['ochiq_dars_norma', 'Ochiq dars: soat', .1], ['malaka_soat', 'To‘g‘ridan-to‘g‘ri malaka oshirish: soat', .1], ['hafta_kunlari', 'Haftada o‘qish kunlari'], ['hafta_soni', 'Semestrda dars haftalari soni']];
DO.zaxira = async () => {
  xabar('Tayyorlanmoqda…'); const z = new JSZip(), wb = XLSX.utils.book_new(), matn = v => v && typeof v === 'object' ? JSON.stringify(v) : v;
  for (const t of [...REFS, 'reja', 'taqsimot', 'ishlar', 'dars', 'study_calendar', 'profillar', 'dasturlar', 'talabalar', 'tahsil', 'kafedra_holat', 'topshiriqlar']) { const a = await hammasi(() => sb.from(t).select('*').order({ sozlamalar: 'kalit', lavozimlar: 'nom' }[t] || 'id')); if (t === 'dasturlar') z.file('fan_dasturlari.json', JSON.stringify(a, null, 1)); XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(a.map(x => Object.fromEntries(Object.entries(x).filter(([k]) => k !== 'data').map(([k, v]) => [k, matn(v)])))), t); }
  z.file('jadvallar.xlsx', XLSX.write(wb, { type: 'array', bookType: 'xlsx' })); const n = new Date(), i = x => String(x).padStart(2, '0'); saqla(`Zaxira_${n.getFullYear()}-${i(n.getMonth() + 1)}-${i(n.getDate())}.zip`, await z.generateAsync({ type: 'blob', compression: 'DEFLATE' })); xabar('Zaxira nusxa yuklandi');
};
SAHIFA.sozlama.keyin = () => $('meyF').onsubmit = $('sozF').onsubmit = e => { e.preventDefault(); band(async () => { await q(sb.from('sozlamalar').upsert([...new FormData(e.target)].map(([kalit, qiymat]) => ({ kalit, qiymat })))); await refs('sozlamalar'); xabar('Saqlandi'); }); };
DO.yilT = d => { const y = d.i ? top_('yillar', +d.i) : {}, b = new Date().getFullYear(); oyna(`<h2>O‘quv yili</h2><label class="f">Nomi<input name="nom" required pattern="\\d{4}/\\d{4}" placeholder="${b}/${b + 1}" value="${esc(y.nom || '')}"></label><label class="f">Universitetga kelgan jami yuklama soati (nazorat uchun)<input name="n" type="number" min="0" step="0.1" value="${esc(y.nazorat_soat ?? '')}"></label>${d.i ? `<label class="c"><input type="checkbox" name="yopiq" ${y.yopiq ? 'checked' : ''}> Yil yopilgan (soatlar o‘zgarmaydi)</label>` : ''}${oxir('Saqlash')}`, async f => { const o = { nom: f.nom, nazorat_soat: f.n === '' ? null : +f.n }; if (d.i) o.yopiq = !!f.yopiq; const r = await q((d.i ? sb.from('yillar').update(o).eq('id', y.id) : sb.from('yillar').insert(o)).select().single()); if (!d.i) { S.yil = r.id; if (!S.yillar.length) await q(sb.rpc('yil_joriy', { y: r.id })); } await yangila('yillar'); }); };
DO.vaqtT = () => oyna(`<h2>Dars vaqtlarini to‘ldirish</h2><p>Kechki ta’lim ikkinchi smenada o‘qiydi. Bor vaqtlar yangisiga almashadi.</p><div class="g"><label class="f">Smena<select name="s"><option value="1">1-smena</option><option value="2">2-smena (kechki)</option></select></label><label class="f">Birinchi juftlik boshlanishi<input type="time" name="b" required></label><label class="f">Juftliklar soni<input type="number" name="n" min="1" max="10" required></label><label class="f">Bir juftlik (daqiqa)<input type="number" name="j" min="30" value="80" required></label><label class="f">Tanaffus (daqiqa)<input type="number" name="t" min="0" value="10" required></label></div>${oxir('To‘ldirish')}`, async f => { let m = +f.b.slice(0, 2) * 60 + +f.b.slice(3); const v = x => String(Math.floor(x / 60)).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0'), a = []; for (let i = 1; i <= +f.n; i++) { a.push({ smena: +f.s, raqam: i, boshi: v(m), oxiri: v(m + +f.j) }); m += +f.j + +f.t; } if (m - +f.t >= 1440) throw new Error('Vaqtlar yarim tundan o‘tib ketdi'); await q(sb.from('vaqtlar').upsert(a, { onConflict: 'smena,raqam' })); await yangila('vaqtlar'); });
DO.yilJ = async d => { await q(sb.rpc('yil_joriy', { y: +d.i })); await yangila('yillar'); };
DO.yilNus = () => { if (S.yillar.length < 2) throw new Error('Nusxalash uchun kamida ikkita o‘quv yili kerak'); const a = [...S.yillar].reverse(); oyna(`<h2>Rejani nusxalash</h2><p>Fanlar, soatlar va kafedralar ko‘chiriladi. O‘qituvchilar taqsimoti ko‘chirilmaydi. Yangi yilda bor fanlar o‘zgarmaydi.</p><div class="g"><label class="f">Qaysi yildan<select name="d">${opt(a, a[1].id)}</select></label><label class="f">Qaysi yilga<select name="g">${opt(a, a[0].id)}</select></label></div>${oxir('Nusxalash')}`, async f => { const n = await q(sb.rpc('yil_nusxa', { dan: +f.d, ga: +f.g })); S.yil = +f.g; await yangila(); xabar(`${n} ta fan nusxalandi`); }); };
SAHIFA.jurnal = async () => { const a = await q(sb.from('jurnal').select('*').order('id', { ascending: false }).limit(300)); return `<div class="ust"><h1>O‘zgarishlar jurnali</h1></div><p class="mut">Oxirgi 300 ta o‘zgarish: soat, kafedra, dastur va rollar bo‘yicha kim nima qilgani.</p><div class="jad"><table><thead><tr><th>Vaqt<th>Kim<th>Amal<th>Tafsilot</tr></thead><tbody>${a.map(x => `<tr><td class="n">${sanaT(x.vaqt)}<td>${esc(x.kim)}<td>${esc(x.amal)}<td>${esc(x.tafsilot)}`).join('') || '<tr><td colspan="4">Hozircha bo‘sh.'}</tbody></table></div>`; };
