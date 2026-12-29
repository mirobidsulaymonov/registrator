// ===== Umumiy yordamchilar, kirish, menyu =====
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hk = s => String(s ?? '').toLowerCase().replace(/[‘’ʻʼ`´'"“”«»]/g, '').replace(/[–—]/g, '-').replace(/\s+/g, ' ').trim();
const son = v => Number(v) || 0;
const fmt = v => son(v).toLocaleString('ru-RU', { maximumFractionDigits: 1 }).replace(/\u00a0/g, ' ');
const guruhla = (a, f) => a.reduce((m, x) => { const k = f(x); (m[k] = m[k] || []).push(x); return m; }, {});
const yig = (a, f) => a.reduce((s, x) => s + son(f(x)), 0);
const sanaT = t => t ? new Date(t).toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' }) : '';
const TUR = { maruza: 'Ma’ruza', amaliy: 'Amaliy', seminar: 'Seminar', lab: 'Laboratoriya', kurs_ishi: 'Kurs ishi', nazorat: 'Nazorat', bitiruv: 'Bitiruv ishi', boshqa: 'Boshqa' };
const TURLAR = Object.keys(TUR);
const XIL = { fan: 'Fan', amaliyot: 'Malakaviy amaliyot', bitiruv: 'Bitiruv ishi' };
const MAL = { bevosita: 'To‘g‘ridan-to‘g‘ri', muqobil: 'Muqobil', masofaviy: 'Masofaviy' };
const ishN = i => ISH[i.tur] + (i.tur === 'malaka' ? ', ' + MAL[i.shakl || 'bevosita'].toLowerCase() : '');
const ISH = { malaka: 'Malaka oshirish', ochiq_dars: 'Ochiq dars', boshqa: 'Boshqa ish' };
const XTUR = { maruza: 'Ma’ruza zali', amaliy: 'Amaliy auditoriya', lab: 'Laboratoriya' };
const SHAKL = ['kunduzgi', 'kechki', 'sirtqi', 'maxsus sirtqi', 'masofaviy', 'qo‘shma', 'magistratura'];
const ROL = { talaba: 'Talaba', oqituvchi: 'Professor-o‘qituvchi', mudir: 'Kafedra mudiri', oquv_bolimi: 'O‘quv bo‘limi', admin: 'Administrator' };

let sb = null;
// S — ochiq holat: men, ma’lumotnomalar, tanlangan yil ma’lumotlari
const S = { men: null, yil: null, reja: [], taq: [], das: [], ish: [], khol: [], tan: [], top: [], fil: {} };
const REFS = ['sozlamalar', 'yillar', 'fakultetlar', 'kafedralar', 'yonalishlar', 'fanlar', 'lavozimlar', 'oqituvchilar', 'guruhlar', 'kontingent', 'xonalar', 'vaqtlar'];
const meyor = k => { const v = top_('sozlamalar', k).qiymat; return v === '' || v == null ? null : Number(v); };
const ID = {};                                   // ID.fanlar.get(5)
const top_ = (t, id) => ID[t]?.get(id) || {};

function xabar(t, xato) { const e = $('toast'); e.textContent = t; e.className = xato ? 'r' : ''; e.hidden = false; clearTimeout(xabar.t); xabar.t = setTimeout(() => e.hidden = true, xato ? 8000 : 3500); }
function xatoMatn(e) {
  const m = String(e?.message || e || '');
  if (/ishlar_malaka/.test(m)) return 'Bu o‘qituvchiga shu yil uchun to‘g‘ridan-to‘g‘ri malaka oshirish allaqachon kiritilgan';
  if (/oqituvchilar_email/.test(m)) return 'Bu email boshqa o‘qituvchida yozilgan';
  if (/not authorized/i.test(m)) return 'Xat yuborilmadi: Supabase’da o‘z pochtangiz (SMTP) hali ulanmagan';
  if (/error sending|rate limit/i.test(m)) return 'Xat yuborilmadi: pochta sozlamasi noto‘g‘ri yoki soatlik chegara tugagan. Birozdan keyin urinib ko‘ring';
  if (/duplicate key|unique/i.test(m)) return 'Bunday yozuv allaqachon bor';
  if (/Could not find the (function|'.*column)/i.test(m)) return 'Baza eski: yangi 01_baza.sql faylini Supabase SQL Editor’da ishga tushiring';
  if (/violates foreign key/i.test(m)) return 'Bu yozuv boshqa joyda ishlatilgan — avval o‘sha yozuvlarni o‘zgartiring';
  if (/row-level security|permission denied/i.test(m)) return 'Bu amal uchun ruxsatingiz yo‘q';
  if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return 'Internet aloqasi yo‘q yoki baza javob bermayapti';
  if (/Invalid login/i.test(m)) return 'Email yoki parol noto‘g‘ri';
  if (/already registered/i.test(m)) return 'Bu email ro‘yxatdan o‘tgan — kirish oynasidan foydalaning';
  if (/not confirmed/i.test(m)) return 'Email tasdiqlanmagan — pochtangizdagi havolani bosing';
  if (/violates check|invalid input|out of range|violates not-null/i.test(m)) return 'Qiymat noto‘g‘ri: ' + m;
  return m;
}
const q = async p => { const { data, error } = await p; if (error) throw error; return data; };
async function hammasi(quyi) {                    // Supabase bir so‘rovda 1000 qator beradi — bo‘lib o‘qiymiz
  const out = [];
  for (let i = 0; ; i += 1000) { const d = await q(quyi().range(i, i + 999)); out.push(...d); if (d.length < 1000) return out; }
}
async function band(f) { try { return await f(); } catch (e) { console.warn(e); xabar(xatoMatn(e), true); } }

// ---- ma’lumot olish ----
async function refs(...qaysi) {
  const nom = { sozlamalar: 'kalit', lavozimlar: 'nom' };
  await Promise.all((qaysi.length ? qaysi : REFS).map(async t => {
    if (talabami() && ['fanlar', 'oqituvchilar', 'kontingent', 'lavozimlar'].includes(t)) { S[t] ||= []; ID[t] ||= new Map(); return; }   // talabaga keraksiz ma’lumot yuklanmaydi
    S[t] = await hammasi(() => sb.from(t).select('*').order(nom[t] || 'id'));
    ID[t] = new Map(S[t].map(x => [x[nom[t] || 'id'], x]));
    if (t === 'vaqtlar') S[t].sort((a, b) => a.smena - b.smena || a.raqam - b.raqam);
    if (t === 'lavozimlar') S[t].sort((a, b) => a.tartib - b.tartib);
    else if (S[t][0]?.nom) S[t].sort((a, b) => a.nom.localeCompare(b.nom)); else if (S[t][0]?.fio) S[t].sort((a, b) => a.fio.localeCompare(b.fio));
  }));
  if (!S.yillar.some(y => y.id === S.yil)) S.yil = (S.yillar.find(y => y.joriy) || S.yillar[S.yillar.length - 1])?.id || null;
}
async function yilMalumot() {
  if (!S.yil) { S.reja = []; S.taq = []; S.das = []; S.ish = []; S.khol = []; S.tan = []; S.top = []; return; }
  if (talabami()) return talabaMalumot();
  const [r, t, d, ish, lg, kh, tn, tp] = await Promise.all([
    hammasi(() => sb.from('reja').select('*').eq('yil_id', S.yil).order('id')),
    hammasi(() => sb.from('taqsimot').select('*, reja!inner(yil_id)').eq('reja.yil_id', S.yil).order('id')),
    hammasi(() => sb.from('dasturlar').select('id,reja_id,tuzuvchi_id,holat,izoh,ver,chop,muddat,topshirilgan,mudir_vaqt,mudir_kim,bolim_vaqt,bolim_kim,yangilangan,reja!inner(yil_id)').eq('reja.yil_id', S.yil).order('yaratilgan').order('id')),
    hammasi(() => sb.from('ishlar').select('*').eq('yil_id', S.yil).order('id')),
    hammasi(() => sb.from('lab_guruh').select('*, reja!inner(yil_id)').eq('reja.yil_id', S.yil).order('id')),
    ...['kafedra_holat', 'tanishuv'].map(x => hammasi(() => sb.from(x).select('*').eq('yil_id', S.yil).order('id'))), hammasi(() => sb.from('topshiriqlar').select('*').eq('yil_id', S.yil).order('id', { ascending: false }))]);
  S.khol = kh; S.tan = tn; S.top = tp;
  S.reja = r; S.taq = t; S.das = d; S.ish = ish;
  ID.reja = new Map(r.map(x => [x.id, x]));
  const lgr = guruhla(lg, x => x.reja_id), tq = guruhla(t, x => x.reja_id), ds = new Map(d.map(x => [x.reja_id, x]));
  for (const x of r) {
    x.taq = tq[x.id] || []; x.labg = lgr[x.id] || []; x.das = ds.get(x.id) || null;
    x.y = { maruza: son(x.y_maruza), amaliy: son(x.y_amaliy), seminar: son(x.y_seminar), lab: son(x.y_lab), kurs_ishi: son(x.kurs_soat), nazorat: son(x.nazorat_soat), bitiruv: son(x.bitiruv_soat), boshqa: son(x.boshqa) };
    x.q = {}; for (const k of TURLAR) x.q[k] = x.y[k] - yig(x.taq.filter(z => z.tur === k), z => z.soat);
    x.jami = son(x.y_jami); x.qoldi = yig(TURLAR, k => x.q[k]);
  }
}
// Talaba: faqat o‘z yo‘nalishi, shakli va kursi (trafik ham tejaladi)
const talabami = () => S.men?.rol === 'talaba';
const guruhimiz = () => top_('guruhlar', S.men?.guruh_id);
async function talabaMalumot() {
  const g = guruhimiz(); S.taq = []; S.ish = []; S.reja = []; S.das = []; ID.reja = new Map(); if (!g.id || g.yil_id !== S.yil) return;
  S.reja = await hammasi(() => sb.from('reja').select('*').eq('yil_id', S.yil).eq('yonalish_id', g.yonalish_id).eq('shakl', g.shakl).eq('kurs', g.kurs).order('semestr').order('id'));
  if (!S.reja.length) return; const i = S.reja.map(r => r.id);
  const [f, d] = await Promise.all([q(sb.from('fanlar').select('*').in('id', [...new Set(S.reja.map(r => r.fan_id))])), q(sb.from('dasturlar').select('id,reja_id,tuzuvchi_id,holat,chop').in('reja_id', i))]);
  S.fanlar = f; ID.fanlar = new Map(f.map(x => [x.id, x])); S.das = d; ID.reja = new Map(S.reja.map(x => [x.id, x]));
  for (const r of S.reja) { r.taq = []; r.das = d.find(x => x.reja_id === r.id) || null; r.jami = son(r.y_jami); r.qoldi = 0; r.y = r.q = {}; }
}
const fanN = r => top_('fanlar', r.fan_id).nom || '?';
const qisqa = s => String(s ?? '').replace(/\s+(kafedrasi|fakulteti)\s*$/i, '');
const yonN = r => { const y = top_('yonalishlar', r.yonalish_id); return `${y.shifr || ''} ${y.nom || ''}`; };
// yuklama tarkibi: nima nechaga ko‘paytirilgani ko‘rinib tursin; mustaqil ta’lim alohida, yuklamaga qo‘shilmaydi
const mustS = r => son(r.mustaqil) * son(r.guruh);
const tarkib = r => { const k = (n, a, b, i) => son(a) ? [`${n} ${fmt(a)} × ${fmt(b)} ${i} = <b>${fmt(son(a) * son(b))}</b>`] : [], t = (n, a) => son(a) ? [`${n} <b>${fmt(a)}</b>`] : [];
  return [...(r.oqim_bosh ? ['Ma’ruza boshqa yo‘nalish oqimida'] : k('Ma’ruza', r.maruza, r.oqim, 'oqim')), ...k('Amaliy', r.amaliy, r.guruh, 'guruh'), ...k('Seminar', r.seminar, r.guruh, 'guruh'), ...k('Laboratoriya', r.lab, r.kichik, son(r.kichik) > son(r.guruh) ? 'kichik guruh' : 'guruh'), ...t('Kurs ishi', r.kurs_soat), ...t('Yakuniy nazorat', r.nazorat_soat), ...t('Bitiruv ishi', r.bitiruv_soat), ...t('Boshqa', r.boshqa)]; };
const tarkibH = r => `${tarkib(r).join(' + ')}${mustS(r) ? `<br>Mustaqil ta’lim ${fmt(r.mustaqil)} × ${fmt(r.guruh)} guruh = <b>${fmt(mustS(r))}</b> (yuklamaga kirmaydi)` : ''}`;
const rejaIz = r => `${esc(yonN(r))} · ${esc(r.shakl)} · ${r.kurs ? r.kurs + '-kurs, ' : ''}${r.semestr}-semestr`;
const bolimmi = () => ['oquv_bolimi', 'admin'].includes(S.men?.rol);
const mening = () => top_('oqituvchilar', S.men?.oqituvchi_id);
const opt = (a, v, nom = x => x.nom, bosh) => (bosh !== undefined ? `<option value="">${esc(bosh)}</option>` : '') + a.map(x => { const id = typeof x === 'object' ? x.id ?? x.nom : x; return `<option value="${esc(id)}"${String(id) === String(v ?? '') ? ' selected' : ''}>${esc(typeof x === 'object' ? nom(x) : x)}</option>`; }).join('');

// ---- oyna ----
let dlgOk = null, oldin = null;
function oyna(html, ok, keng) {
  oldin = document.activeElement; const b = $('dlgBox'); b.className = 'box' + (keng ? ' k' : ''); b.innerHTML = html; dlgOk = ok; $('dlg').hidden = false;
  (b.querySelector('[autofocus],input:not([type=hidden]),select,textarea') || b.querySelector('button'))?.focus();
}
function yop() { $('dlg').hidden = true; $('dlgBox').innerHTML = ''; dlgOk = null; oldin?.isConnected && oldin.focus(); }
$('dlgBox').addEventListener('submit', async e => {
  e.preventDefault(); if (!dlgOk) return yop();
  const b = [...$('dlgBox').querySelectorAll('button')]; b.forEach(x => x.disabled = true);
  try { if (await dlgOk(Object.fromEntries(new FormData($('dlgBox')))) !== false) yop(); } catch (x) { console.warn(x); xabar(xatoMatn(x), true); }
  b.forEach(x => x.disabled = false);
});
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('dlg').hidden) yop(); });
const oxir = (t, xav) => `<div class="oxir"><button type="button" class="btn" data-do="yop">Bekor qilish</button><button class="btn ${xav ? 'xav' : 'pri'}">${esc(t)}</button></div>`;
const sora = (sarlavha, matn, tugma, f) => oyna(`<h2>${esc(sarlavha)}</h2><p>${esc(matn)}</p>${oxir(tugma, true)}`, f);

// ---- hodisalar: data-do="nom" ----
const DO = { yop, chiq: async () => { await sb.auth.signOut(); location.hash = ''; } };
document.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b && DO[b.dataset.do] && !b.matches('select,input')) { band(async () => DO[b.dataset.do](b.dataset, b)); } });
document.addEventListener('change', e => { const b = e.target; if (b.matches('select[data-do],input[data-do]')) band(async () => DO[b.dataset.do](b.dataset, b)); });
let filT; document.addEventListener('input', e => {                            // qidiruv maydonlari: yozib turganda filtrlash
  const b = e.target; if (!b.dataset.fil || b.tagName === 'SELECT') return; S.fil[b.dataset.fil] = b.value;
  clearTimeout(filT); filT = setTimeout(() => { const k = b.dataset.fil, p = b.selectionStart; chiz(); const n = document.querySelector(`input[data-fil="${k}"]`); if (n) { n.focus(); try { n.setSelectionRange(p, p); } catch { } } }, 250);
});
document.addEventListener('change', e => { const b = e.target; if (b.dataset.fil && b.tagName === 'SELECT') { S.fil[b.dataset.fil] = b.value; chiz(); } });
const filS = (k, html, nom) => `<select data-fil="${k}" aria-label="${esc(nom)}">${html}</select>`;
const filQ = (k, ph) => `<input type="search" data-fil="${k}" value="${esc(S.fil[k] || '')}" placeholder="${esc(ph)}" aria-label="${esc(ph)}">`;

// ---- fayl ----
function saqla(nom, blob) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nom; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); }
function excel(nom, varaqlar) {
  const wb = XLSX.utils.book_new();
  for (const [v, aoa] of Object.entries(varaqlar)) {
    const ws = XLSX.utils.aoa_to_sheet(aoa); const n = Math.max(...aoa.map(r => r.length), 1);
    ws['!cols'] = Array.from({ length: n }, (_, i) => ({ wch: Math.min(46, Math.max(8, ...aoa.slice(0, 200).map(r => String(r[i] ?? '').length + 2))) }));
    XLSX.utils.book_append_sheet(wb, ws, v.slice(0, 31));
  }
  saqla(nom + '.xlsx', new Blob([XLSX.write(wb, { type: 'array', bookType: 'xlsx' })]));
}
function faylOl(accept) { return new Promise(ok => { const f = $('fayl'); f.value = ''; f.accept = accept; f.onchange = () => ok(f.files[0]); f.click(); }); }

// ---- menyu va yo‘naltirish ----
const SAHIFA = {};                                 // nom -> {t, kim:[rollar], chiz(arg)}
function menyu() {
  const r = S.men.rol, b = bolimmi(), out = [];
  const add = (h, t, n) => out.push([h, t, n]);
  if (r !== 'talaba') add('bosh', 'Bosh sahifa');
  if (b || r === 'mudir') add('nazorat', 'Soatlar nazorati');
  if (b) add('talabalar', 'Talabalar');
  if (b) { add('reja', 'O‘quv reja'); add('kafedraga', 'Kafedralarga taqsimlash', S.reja.filter(x => !x.kafedra_id).length); }
  if (r === 'mudir') add('fantanla', 'Fan tanlash', y0().tanlov ? S.reja.filter(x => !x.kafedra_id).length : 0);
  if (b || r === 'mudir') { const k = mening().kafedra_id; add('oqituvchiga', 'O‘qituvchilarga taqsimlash', S.reja.filter(x => x.kafedra_id && x.qoldi > 0 && (b || x.kafedra_id === k)).length); }
  if (b || r === 'mudir') add('balans', 'Yuklama balansi');
  if (S.men.oqituvchi_id) add('yuklamam', 'Mening yuklamam', 0);
  if (r === 'talaba') { add('fanlarim', 'Fanlarim'); add('dars', 'Dars jadvali'); }
  add('dasturlar', 'Fan dasturlari', S.das.filter(d => b ? d.holat === 'kafedra_tasdiq' : r === 'mudir' ? d.holat === 'topshirildi' : r === 'oqituvchi' ? d.tuzuvchi_id === S.men.oqituvchi_id && ['biriktirilgan', 'qaytarildi'].includes(d.holat) : false).length);
  if (r !== 'talaba') { add('dars', 'Dars jadvali'); }
  add('jadval', 'O‘quv jarayoni jadvali');
  if (r !== 'talaba') { add('topshiriq', 'Topshiriqlar', S.top.filter(t => menga(t) ? ['yuborildi', 'qaytarildi'].includes(t.holat) : t.kimdan === S.men.id && t.holat === 'bajarildi').length); add('hisobot', 'Hisobotlar'); }
  if (b || r === 'mudir') add('taqqos', 'Yillarni solishtirish');
  if (b) add('malumot/fakultetlar', 'Ma’lumotnomalar'); else if (r === 'mudir') add('malumot/oqituvchilar', 'O‘qituvchilar');
  if (b) { add('odamlar', 'Foydalanuvchilar'); add('sozlama', 'Yillar va sozlamalar'); add('jurnal', 'O‘zgarishlar jurnali'); }
  if (r === 'talaba') add('kod', 'Xodimman, kodim bor');
  return out;
}
const y0 = () => top_('yillar', S.yil);
let chizN = 0;
async function chiz() {
  if (!S.men) return kirishOyna();
  const m = menyu(); const [nom, ...arg] = decodeURIComponent(location.hash.slice(2)).split('/');
  const bor = m.some(x => x[0].split('/')[0] === nom) || nom === 'dastur' || (nom === 'yuklamam' && arg[0] && S.men.rol !== 'talaba') || (nom === 'yonalish' && bolimmi());
  if (!bor || !SAHIFA[nom]) { const h = '#/' + m[0][0]; if (location.hash !== h) { location.replace(h); return; } }
  const y = top_('yillar', S.yil), n = ++chizN;
  const ichi = await SAHIFA[nom](...arg); if (n !== chizN) return;
  const tep = document.querySelector('.yon')?.scrollLeft || 0;
  $('app').innerHTML = `<div class="qobiq"><nav class="yon" aria-label="Bo‘limlar"><b class="log"><img src="img/logo.png" alt="" width="52" height="52"><span>O‘quv bo‘limi tizimi</span></b>
    ${m.map(([h, t, k]) => `<a href="#/${h}" class="${h.split('/')[0] === (nom === 'dastur' ? 'dasturlar' : nom === 'yuklamam' && arg[0] ? 'balans' : nom === 'yonalish' ? 'malumot' : nom) ? 'on' : ''}">${esc(t)}${k ? `<i>${k}</i>` : ''}</a>`).join('')}
    <div class="kim"><b>${esc(mening().fio || S.men.fio || S.men.email)}</b><span>${ROL[S.men.rol]}</span> <button data-do="chiq">Chiqish</button></div></nav>
    <main><div class="tepa"><div id="bekor" class="bekor"></div><button class="qong" id="qong" data-do="qong" aria-label="Bildirishnomalar"><span aria-hidden="true">🔔</span></button><div class="pro"><b>${esc(mening().fio || S.men.fio || S.men.email)}</b><small>${ROL[S.men.rol]}</small></div></div>${y.yopiq ? '<p class="ogoh">Bu o‘quv yili yopilgan: ma’lumotlar faqat o‘qiladi.</p>' : ''}${ichi}</main></div>`;
  document.querySelector('.yon').scrollLeft = tep;
  SAHIFA[nom].keyin?.(...arg); bekorKorsat(nom === 'dastur' && typeof E !== 'undefined' && E?.yoz); bilYangila();
}
const yilTanla = () => `<select data-do="yil" aria-label="O‘quv yili">${S.yillar.length ? opt([...S.yillar].reverse(), S.yil, x => x.nom + ' o‘quv yili' + (x.joriy ? ' (joriy)' : '')) : '<option>Yil kiritilmagan</option>'}</select>`;
DO.yil = async (_, b) => { S.yil = +b.value; await yilMalumot(); await chiz(); };
async function yangila(...r) { if (r.length) await refs(...r); await yilMalumot(); await chiz(); }
addEventListener('hashchange', () => { if (S.men) band(async () => { await SAQLOV?.(); await chiz(); scrollTo(0, 0); }); });
let AMAL = 'a0'; const yangiAmal = () => { AMAL = 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); };
for (const t of ['click', 'submit', 'change']) document.addEventListener(t, yangiAmal, true);
// ---- oxirgi amalni bekor qilish ----
const JN = { sozlamalar: 'sozlama', yillar: 'o‘quv yili', fakultetlar: 'fakultet', kafedralar: 'kafedra', yonalishlar: 'yo‘nalish', fanlar: 'fan nomi', lavozimlar: 'lavozim', oqituvchilar: 'o‘qituvchi', guruhlar: 'guruh', kontingent: 'kontingent', reja: 'rejadagi fan', taqsimot: 'o‘qituvchi soati', ishlar: 'darsdan tashqari ish', xonalar: 'auditoriya', vaqtlar: 'dars vaqti', study_calendar: 'o‘quv jarayoni qatori', dars: 'jadvaldagi dars', dasturlar: 'fan dasturi', talabalar: 'talaba ma’lumoti', tahsil: 'talaba', kafedra_holat: 'kafedra tasdig‘i', topshiriqlar: 'topshiriq', profillar: 'foydalanuvchi huquqi', lab_guruh: 'laboratoriya kichik guruhi' }, AN = { I: 'qo‘shildi', U: 'o‘zgartirildi', D: 'o‘chirildi' };
let OXIR = null;
async function bekorKorsat(yashir) {
  const e = $('bekor'); if (!e) return; OXIR = null; e.innerHTML = ''; if (yashir || talabami()) return;
  const a = await q(sb.rpc('oxirgi_amal')).catch(() => null); if (!a || !$('bekor')) return; OXIR = a;
  a.t = a.nima.slice(0, 2).map(x => `${x.n > 1 ? x.n + ' ta ' : ''}${JN[x.j] || x.j} ${AN[x.a]}`).join(', ');
  $('bekor').innerHTML = `<button class="btn sm" data-do="bekor" title="Ctrl+Z">↶ Bekor qilish</button><small>${esc(a.t)}, ${new Date(a.vaqt).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}</small>`;
}
DO.bekor = () => {
  const a = OXIR; if (!a) throw new Error('Bekor qilinadigan amal yo‘q');
  const f = async () => {
    try { await q(sb.rpc('bekor_qil', { g: a.guruh })); }
    catch (e) { const m = xatoMatn(e); if (/^Internet/.test(m)) throw e; setTimeout(() => oyna(`<h2>Bu amalni qaytarib bo‘lmadi</h2><p>${esc(a.t)}.</p><p class="ogoh">${esc(m)}</p><p>Hech narsa o‘zgarmadi. Uni o‘tkazib yuborsangiz, undan oldingi amalni bekor qilishingiz mumkin.</p>${oxir('O‘tkazib yuborish')}`, async () => { await q(sb.rpc('amal_tashla', { g: a.guruh })); await bekorKorsat(); }), 0); return; }
    if (typeof E !== 'undefined') E = null; await yangila(...REFS); xabar('Bekor qilindi: ' + a.t); };
  return a.n > 5 ? sora('Amalni bekor qilish', `Oxirgi amal: ${a.t}. Hammasi avvalgi holatiga qaytadi.`, 'Bekor qilish', f) : f();
};
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.code === 'KeyZ' && $('dlg').hidden && !e.target.closest?.('input,textarea,select') && !SAQLOV && OXIR) { e.preventDefault(); band(DO.bekor); } });
let SAQLOV = null;                                 // dastur muharriri: sahifadan chiqishda saqlash

// ---- kirish ----
let kRejim = 'kir', kKim = 'talaba'; try { kKim = localStorage.getItem('kKim') || 'talaba'; } catch { }
const KIM = { oquv_bolimi: 'O‘quv bo‘limi', mudir: 'Kafedra mudiri', oqituvchi: 'Professor-o‘qituvchi', talaba: 'Talaba' };
const BOSHI = `<div class="unv"><img src="img/logo.png" alt="Universitet logotipi" width="132" height="132"><b>Samarqand davlat veterinariya meditsinasi, chorvachilik va biotexnologiyalar universiteti</b><span>O‘quv yuklamalarini boshqarish tizimi</span></div>`;
function kirishOyna() {
  const K = kRejim, t = { kir: 'kirish', yoz: 'ro‘yxatdan o‘tish', unut: 'parolni tiklash', yangi: 'yangi parol' }[K], kod = K === 'yoz' && kKim !== 'talaba';
  $('app').innerHTML = `<div class="kirish"><form id="kForm">${BOSHI}<div class="kimlar" role="group" aria-label="Kim sifatida kirasiz">${Object.entries(KIM).map(([k, n]) => `<button type="button" data-do="kKim" data-k="${k}" aria-pressed="${k === kKim}">${n}</button>`).join('')}</div><h1>${KIM[kKim]}: ${t}</h1>
    ${K === 'yoz' ? '<label class="f">F.I.O.<input name="fio" required maxlength="120" autocomplete="name"></label>' : ''}
    ${K !== 'yangi' ? '<label class="f">Email (login)<input name="email" type="email" required autocomplete="email"></label>' : ''}
    ${K !== 'unut' ? `<label class="f">Parol<input name="parol" type="password" required minlength="8" autocomplete="${K === 'kir' ? 'current' : 'new'}-password"></label>` : ''}
    ${kod ? '<p class="mut">O‘quv bo‘limiga bergan emailingizni yozing: shu manzilga tasdiqlash xati keladi.</p><label class="f">Kirish kodi (faqat berilgan bo‘lsa)<input name="kod" placeholder="XXXX-XXXX-XXXX" autocomplete="off"></label>' : ''}
    <button class="btn pri" style="justify-content:center">${{ kir: 'Kirish', yoz: 'Ro‘yxatdan o‘tish', unut: 'Havola yuborish', yangi: 'Saqlash' }[K]}</button>
    <div class="al">${K === 'kir' ? '<button type="button" data-do="kRejim" data-r="yoz">Ro‘yxatdan o‘tish</button><button type="button" data-do="kRejim" data-r="unut">Parolni unutdim</button>' : '<button type="button" data-do="kRejim" data-r="kir">Kirish oynasi</button>'}</div></form></div>`;
  $('kForm').onsubmit = e => { e.preventDefault(); band(async () => {
    const f = Object.fromEntries(new FormData(e.target)), uy = location.origin + location.pathname; try { localStorage.setItem('kKim', kKim); } catch { }
    if (K === 'kir') await q(sb.auth.signInWithPassword({ email: f.email, password: f.parol }));
    if (K === 'yoz') { kodSaqla(f.kod ? { email: f.email.toLowerCase(), kod: f.kod } : null); const d = await q(sb.auth.signUp({ email: f.email, password: f.parol, options: { data: { fio: f.fio }, emailRedirectTo: uy } })); if (!d.session) xatKutish(f.email); }
    if (K === 'unut') { await q(sb.auth.resetPasswordForEmail(f.email, { redirectTo: uy })); xabar('Agar email ro‘yxatda bo‘lsa, havola yuborildi'); }
    if (K === 'yangi') { await q(sb.auth.updateUser({ password: f.parol })); kRejim = 'kir'; await kirdi(); }
  }); };
}
function xatKutish(email) {
  kRejim = 'kir'; $('app').innerHTML = `<div class="kirish"><form>${BOSHI}<h1>Pochtangizni tekshiring</h1><p><b>${esc(email)}</b> manziliga xat yuborildi. Undagi havolani bossangiz, tizim o‘zi ochiladi.</p><p class="mut">Xat ko‘rinmasa, “Spam” papkasiga qarang. Avval ro‘yxatdan o‘tgan bo‘lsangiz, yangi xat kelmaydi: kirish oynasidan foydalaning.</p><button type="button" class="btn" data-do="xatQayta" data-e="${esc(email)}">Xatni qayta yuborish</button><button type="button" class="btn pri" data-do="kRejim" data-r="kir">Kirish oynasi</button></form></div>`;
}
DO.xatQayta = async d => { await q(sb.auth.resend({ type: 'signup', email: d.e, options: { emailRedirectTo: location.origin + location.pathname } })); xabar('Xat qayta yuborildi'); };
// ro‘yxatdan o‘tishda yozilgan kod: email tasdiqlangach, birinchi kirishda ishlatiladi
function kodSaqla(x) { try { x ? localStorage.setItem('kKod', JSON.stringify(x)) : localStorage.removeItem('kKod'); } catch { } }
DO.kKim = d => { const f = new FormData($('kForm')); kKim = d.k; kirishOyna(); for (const [k, v] of f) if ($('kForm').elements[k]) $('kForm').elements[k].value = v; };
DO.kRejim = d => { kRejim = d.r; kirishOyna(); };
async function kirdi() {
  const { data: { user } } = await sb.auth.getUser();
  if (!user) { S.men = null; return kirishOyna(); }
  S.men = await q(sb.from('profillar').select('*').eq('id', user.id).maybeSingle());
  if (!S.men) { await sb.auth.signOut().catch(() => 0); kirishOyna(); return xabar('Hisobingiz topilmadi: u tizimdan olib tashlangan bo‘lishi mumkin. Qayta ro‘yxatdan o‘ting yoki o‘quv bo‘limiga murojaat qiling.', true); }
  let k = null; try { k = JSON.parse(localStorage.getItem('kKod')); } catch { }
  if (k && k.email === String(user.email).toLowerCase()) { kodSaqla(null); if (S.men.rol === 'talaba') { try { await q(sb.rpc('kod_ishlat', { k: k.kod })); S.men = await q(sb.from('profillar').select('*').eq('id', user.id).single()); } catch (e) { xabar('Kod qabul qilinmadi: ' + xatoMatn(e) + '. Uni “Xodimman, kodim bor” bo‘limida qayta yozing.', true); } } }
  if (S.men.rol === 'talaba') { const r = await q(sb.rpc('email_ulan')).catch(() => null); if (r) { S.men = await q(sb.from('profillar').select('*').eq('id', user.id).single()); xabar(`Xush kelibsiz! ${ROL[r]} oynasi ochildi`); } else if (kKim !== 'talaba' && !k) xabar('Emailingiz xodimlar ro‘yxatida topilmadi yoki tasdiqlanmagan. O‘quv bo‘limiga murojaat qiling.', true); }
  await refs(); if (talabami() && guruhimiz().yil_id) S.yil = guruhimiz().yil_id; await yilMalumot(); await chiz();
}
SAHIFA.kod = () => `<div class="ust"><h1>Kirish kodi</h1></div>
  <p>Kafedra o‘qituvchisi, mudiri yoki o‘quv bo‘limi xodimi bo‘lsangiz, sizga berilgan kodni yozing. Talabalarga kod kerak emas.</p>
  <form class="fil" id="kodF"><input name="k" required placeholder="XXXX-XXXX-XXXX" aria-label="Kirish kodi" style="width:220px"><button class="btn pri">Tasdiqlash</button></form>`;
SAHIFA.kod.keyin = () => $('kodF').onsubmit = e => { e.preventDefault(); band(async () => { await q(sb.rpc('kod_ishlat', { k: new FormData(e.target).get('k') })); location.hash = ''; await kirdi(); xabar('Kod qabul qilindi'); }); };

async function boshla() {
  if (!SUPABASE_URL || !SUPABASE_KEY) { $('app').innerHTML = '<div class="bosh"><h1>Baza hali ulanmagan</h1><p>config.js fayliga Supabase manzili va Publishable kalitni yozing (YORIQNOMA.md, 3-qadam).</p></div>'; return; }
  if (/^sb_secret_/.test(SUPABASE_KEY) || !/^https?:\/\//.test(SUPABASE_URL)) { $('app').innerHTML = '<div class="bosh"><h1>config.js noto‘g‘ri to‘ldirilgan</h1><p>SUPABASE_URL — https:// bilan boshlanadigan manzil, SUPABASE_KEY — sb_publishable_ bilan boshlanadigan kalit. Secret kalitni bu yerga yozmang; yozib yuborgan bo‘lsangiz, uni Supabase’da o‘chiring.</p></div>'; return; }
  const xh = new URLSearchParams(location.hash.slice(1)); if (xh.get('error')) { history.replaceState(null, '', location.pathname); setTimeout(() => xabar('Havola eskirgan yoki ishlatilgan. Kirib ko‘ring yoki yangi xat so‘rang.', true), 800); }
  // har bir bosish — bitta amal: bazaga ketgan hamma yozuvlar bitta guruh bo‘lib bekor qilinadi
  sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { global: { fetch: (u, o = {}) => { if ((o.method || 'GET') === 'GET' || !String(u).includes('/rest/')) return fetch(u, o); const h = new Headers(o.headers); h.set('x-amal', AMAL); return fetch(u, { ...o, headers: h }); } } });
  sb.auth.onAuthStateChange((h) => setTimeout(() => band(async () => {
    if (h === 'PASSWORD_RECOVERY') { kRejim = 'yangi'; S.men = null; return kirishOyna(); }
    if (h === 'SIGNED_OUT') { S.men = null; SAQLOV = null; kRejim = 'kir'; return kirishOyna(); }
    if (kRejim !== 'yangi' && (h === 'INITIAL_SESSION' || h === 'SIGNED_IN') && !S.men) await kirdi();
  }), 0));
}
