
// ===== Eski Word (.docx) fan dasturini o‘qish va matndan ro‘yxat ajratish =====
const IMP = (() => {
  const WNS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  const N = s => String(s || '').toLowerCase().replace(/[‘’ʻʼ`´']/g, "'").replace(/\s+/g, ' ').trim();
  const LABEL = /^(№|n|m|a|s|l|ki|tn|t\/r)?\s*\d{0,3}\s*[.)]?$/i;
  const HOURS = /^\d{1,3}([.,]\d)?$/;

  // ---- docx -> qatorlar ----
  function runText(r) {
    let t = '';
    for (const n of r.childNodes) {
      if (n.localName === 't') t += n.textContent;
      else if (n.localName === 'tab') t += '\t';
      else if (n.localName === 'br' || n.localName === 'cr') t += '\n';
    }
    return t;
  }
  const isB = r => { const b = r.getElementsByTagNameNS(WNS, 'b')[0]; if (!b) return false; const v = b.getAttributeNS(WNS, 'val') || b.getAttribute('w:val'); return !v || !/^(0|false)$/i.test(v); };
  function para(p) {
    let text = '', bold = '', boldOpen = true;
    for (const r of p.getElementsByTagNameNS(WNS, 'r')) {
      const t = runText(r); if (!t) continue;
      if (boldOpen && isB(r)) bold += t; else if (t.trim()) boldOpen = false;
      text += t;
    }
    const st = p.getElementsByTagNameNS(WNS, 'pStyle')[0];
    const sv = st ? (st.getAttributeNS(WNS, 'val') || st.getAttribute('w:val') || '') : '';
    const num = p.getElementsByTagNameNS(WNS, 'numPr').length > 0 || p.getElementsByTagNameNS(WNS, 'sym').length > 0 || /list|spisok|список|ro.?yxat|bullet|number/i.test(sv);
    return { text: text.replace(/\u00a0/g, ' '), bold: bold.trim(), num };
  }
  function cellParas(tc) {
    const out = [];
    for (const n of tc.childNodes) {
      if (n.localName === 'p') out.push(para(n));
      else if (n.localName === 'tbl') for (const r of rowsOf(n)) for (const c of r.cells) out.push(...c.paras);
      else if (n.localName === 'sdt') for (const p of n.getElementsByTagNameNS(WNS, 'p')) out.push(para(p));
    }
    return out;
  }
  function rowsOf(tbl) {
    const rows = [];
    for (const tr of tbl.childNodes) {
      if (tr.localName !== 'tr') continue;
      const cells = [];
      for (const tc of tr.childNodes) {
        if (tc.localName !== 'tc') continue;
        const vm = tc.getElementsByTagNameNS(WNS, 'vMerge')[0];
        if (vm && !(vm.getAttributeNS(WNS, 'val') || vm.getAttribute('w:val'))) continue; // birlashgan katakning davomi
        const paras = cellParas(tc);
        cells.push({ paras, text: paras.map(x => x.text).join('\n').trim() });
      }
      rows.push({ table: true, cells });
    }
    return rows;
  }
  async function docxRows(buf, JSZip) {
    const z = await JSZip.loadAsync(buf);
    const f = z.file('word/document.xml'); if (!f) throw new Error('bu .docx fayl emas');
    const xml = new DOMParser().parseFromString(await f.async('string'), 'application/xml');
    const body = xml.getElementsByTagNameNS(WNS, 'body')[0];
    const rows = [];
    const walk = parent => {
      for (const n of parent.childNodes) {
        if (n.localName === 'p') { const p = para(n); rows.push({ table: false, cells: [{ paras: [p], text: p.text.trim() }] }); }
        else if (n.localName === 'tbl') rows.push(...rowsOf(n));
        else if (n.localName === 'sdt' || n.localName === 'sdtContent') walk(n);
      }
    };
    walk(body);
    return rows;
  }

  // ---- bitta matn qatoridan element ----
  const clean = s => String(s || '').replace(/^\s*(\d{1,3}\s*-\s*mavzu\s*[:.]?|mavzu\s*\d+\s*[:.]|(m|a|s|l|ki|tn)\s*\d{1,3}\s*[.):]?|\d{1,3}\s*[.)]|[-–•➢▪●◦*>✓]|)\s+/i, '').replace(/\s+/g, ' ').trim();
  function splitTitle(text, bold) {
    if (text.includes(' || ')) { const [a, ...b] = text.split(' || '); return { t: a.trim(), c: b.join(' ').trim() }; }
    if (bold && bold.length > 3 && bold.length < text.length - 3 && text.startsWith(bold)) return { t: bold.trim(), c: text.slice(bold.length).trim() };
    if (bold && bold.length >= text.length - 3) return { t: text, c: '' };
    if (text.length > 90) {
      const m = /^(.{12,160}?[.:!?])\s+(.+)$/.exec(text);
      if (m) return { t: m[1].replace(/:$/, '.'), c: m[2] };
    }
    return { t: text, c: '' };
  }
  // kind: topic | task | mt | ki | str
  function item(kind, cells, bold) {
    cells = cells.map(c => String(c || '').replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean);
    if (!cells.length) return null;
    if (cells.length > 1 && LABEL.test(cells[0])) cells.shift();
    if (cells.every(c => /^(mavzu(lar)?( nomi)?|mavzular?ning nomi|.{0,25} mavzulari|soat(lar)?( soni)?|ajratilgan soat|№|t\/r|nomi|тема|темы|часы|кол-во часов|mavzu va uning qisqacha mazmuni)$/i.test(N(c)))) return null;
    let h = '';
    if (cells.length > 1 && HOURS.test(cells[cells.length - 1])) h = Number(cells.pop().replace(',', '.'));
    // jadvaldagi qo‘shimcha soat ustunlari (masalan, 2 | 2) — olib tashlanadi
    while (cells.length > 1 && HOURS.test(cells[cells.length - 1])) cells.pop();
    let text = cells.filter(c => !HOURS.test(c)).join(' ').trim();
    if (!text || /^(jami|hammasi|всего|итого|жами)\b/i.test(N(text))) return null;
    const hm = /\s*[(\[]?\s*(\d{1,3})\s*(soat|s\.|соат|час\w*)\s*[)\]]?\.?$/i.exec(text);
    if (hm && h === '') { h = Number(hm[1]); text = text.slice(0, hm.index).trim(); }
    if (kind === 'str') return clean(text) || null;
    text = clean(text);
    if (!text) return null;
    if (kind === 'topic') {
      let ref = '';
      const rm = /\s*\[([\d\s,;–-]+)\]\.?$/.exec(text);
      if (rm) { ref = rm[1].replace(/\s+/g, ''); text = text.slice(0, rm.index).trim(); }
      const b = bold ? clean(bold) : '';
      const { t, c } = splitTitle(text, b);
      return { t, c, ref, h: h === '' ? 2 : h };
    }
    if (kind === 'ki') return { t: text };
    if (kind === 'mt') return { t: text, h: h === '' ? '' : h, g: false };
    return { t: text, h: h === '' ? 2 : h };
  }

  // ---- matn (ommaviy qo‘shish oynasi) ----
  function fromText(kind, txt) {
    return String(txt || '').split(/\r?\n/).map(l => item(kind, l.split('\t'))).filter(Boolean);
  }
  // Word/Excel’dan nusxa olingan HTML jadval -> qatorlar (tab bilan); qalin qism " || " bilan ajratiladi
  function htmlToText(html, kind) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const trs = doc.querySelectorAll('tr');
    if (!trs.length) return null;
    const boldOf = el => {
      let s = '';
      for (const n of el.querySelectorAll('b,strong,[style*="font-weight:bold"],[style*="font-weight: bold"],[style*="font-weight:700"]')) { s = n.textContent; break; }
      return s.replace(/\s+/g, ' ').trim();
    };
    return [...trs].map(tr => [...tr.children].map(td => {
      let t = td.innerText !== undefined && td.innerText !== '' ? td.innerText : td.textContent;
      t = t.replace(/\s+/g, ' ').trim();
      if (kind === 'topic') { const b = boldOf(td); if (b && b.length < t.length - 3 && t.startsWith(b)) t = b + ' || ' + t.slice(b.length).trim(); }
      return t;
    }).join('\t')).join('\n');
  }

  // ---- butun hujjatni tahlil qilish ----
  const TOPIC = { M: 'topic', A: 'task', L: 'task', MT: 'mt', KI: 'ki' };
  const STR = ['pre', 'tnK', 'tnN', 'tex', 'b5', 'b4', 'b3', 'b2', 'adA', 'adQ', 'adM'];
  function header(t) {
    const s = N(t);
    if (/^([ivx\d]+\.?\s*)?(fan(ning|ining)?\s+)?maqsadi?\s*[-–—:]/.test(s)) return 'maqsad';
    if (/^([ivx\d]+\.?\s*)?(fan(ning|ining)?\s+)?vazifalari?\s*[-–—:]/.test(s)) return 'vazifa';
    if (s.length > 110) return null;
    if (/fan(ning|ining)? maqsad|^maqsad[i]?\b|fanning mazmuni/.test(s)) return 'maqsad';
    if (/fan(ning|ining)? vazifa|^vazifalar[i]?\b/.test(s)) return 'vazifa';
    if (/fan mazmuni va mashg'ulot|mashg'ulotlar shakli|fan dasturining mazmuni/.test(s)) return 'none';
    if (/tuzuvchi/.test(s)) return 'tuz';
    if (/taqrizchi/.test(s)) return 'taq';
    if (/fan ma'lumotlari|fan haqida ma'lumot/.test(s)) return 'info';
    if (/boshlang'ich bilim|oldingi fan|zarur (bo'lgan )?(dastlabki )?fan|пререквизит|prerekvizit/.test(s)) return 'pre';
    if (/^ko'nikma|ko'nikmalar\s*:?$|ko'nikma va malaka/.test(s)) return 'tnN';
    if (/ta'lim natija|o'qitish natija|kasbiy kompetensiya|^kompetensiya/.test(s)) return 'tnK';
    if (/kurs (ishi|loyiha)/.test(s) && s.length < 70) return 'KI';
    if (/mustaqil (ta'lim|ish)|самостоят|мустақил/.test(s)) return 'MT';
    if (/laboratoriya (mashg|ishlar|darslar)|лаборатор|^laboratoriya/.test(s)) return 'L';
    if (/amaliy (mashg|darslar|ishlar)|seminar|практическ|амалий|^amaliy\b/.test(s)) return 'A';
    if (/ma'ruza|лекци|маъруза|nazariy (qism|mashg)/.test(s)) return 'M';
    if (/ta'lim texnolog|o'qitish texnolog|metodlar|o'qitish (usul|metod)|interfaol (usul|metod)/.test(s)) return 'tex';
    if (/kreditlarni olish|kredit(ni)? olish/.test(s)) return 'kredTalab';
    if (/baholash mezon|bilimini baholash|baholash tizimi|baholash tartibi/.test(s)) return 'b5';
    if (/asosiy adabiyot|основная литер/.test(s)) return 'adA';
    if (/qo'shimcha adabiyot|дополнительная литер/.test(s)) return 'adQ';
    if (/axborot manba|internet (sayt|resurs|manba)|elektron (manba|resurs|ta'lim resurs)|интернет/.test(s)) return 'adM';
    if (/(foydalanilgan|tavsiya etilgan|tavsiya etiladigan) adabiyot|adabiyotlar ro'yxati|^adabiyotlar\b/.test(s)) return 'adA';
    return null;
  }
  const grade = s => { s = N(s);
    if (/(^|\W)(a\)|5\s*baho|«?5»?\s*\(a'lo\)|a'lo)/.test(s) && s.length < 160) return 'b5';
    if (/(^|\W)(b\)|4\s*baho|yaxshi\b)/.test(s) && s.length < 160) return 'b4';
    if (/(^|\W)(d\)|v\)|3\s*baho|qoniqarli\b)/.test(s) && s.length < 160) return 'b3';
    if (/(^|\W)(e\)|g\)|2\s*baho|qoniqarsiz)/.test(s) && s.length < 160) return 'b2';
    return null; };

  function parse(rows) {
    const d = {}, rep = [];
    const push = (k, v) => { if (v === null || v === undefined || v === '') return; (d[k] = d[k] || []).push(v); };
    let sec = null, lastNum = null;
    const paras = [];
    rows.forEach(r => r.cells.forEach(c => c.paras.forEach(p => paras.push(p.text.trim()))));

    // --- zarvaraq ---
    const flat = paras.filter(Boolean);
    const iDas = flat.findIndex(t => /o'quv dasturi|ishchi o'quv dasturi|sillabus|o'quv dastur$/.test(N(t)));
    if (iDas >= 0) {
      const t = flat[iDas];
      const m = /^(.*?)\s*fan(ining|ning)\b/i.exec(t.replace(/[‘’ʻʼ`]/g, "'"));
      if (m && m[1].trim().length > 1) d.fan = m[1].trim();
      else for (let k = iDas - 1; k >= 0 && k >= iDas - 3; k--) {
        const u = flat[k].trim(); if (/tasdiqlayman|dekan|prorektor|20\d\d|_{3,}|vazirlig|universitet|institut/i.test(u)) break;
        d.fan = u.replace(/\s*fan(ining|ning)\s*$/i, '').trim(); break;
      }
      if (d.fan && d.fan === d.fan.toUpperCase()) d.fan = d.fan.charAt(0) + d.fan.slice(1).toLowerCase();
      const sh = flat.slice(iDas, iDas + 3).map(N).join(' ');
      const shm = /(kunduzgi|kechki|sirtqi|masofaviy)/.exec(sh); if (shm) d.shakl = shm[1];
    }
    const soha = (re, kk, kn) => {
      for (const t of flat) { const s = t.replace(/\t+/g, ' '); const m = re.exec(N(s)); if (!m) continue;
        const rest = s.slice(s.search(/:/) + 1 || m.index + m[0].length).trim();
        const mm = /^(\d[\d\s]{3,9}\d)\s*[-–—]?\s*(.*)$/.exec(rest);
        if (mm) { d[kk] = mm[1].trim(); d[kn] = mm[2].replace(/^[-–—]\s*/, '').trim(); } else if (rest) d[kn] = rest;
        return; } };
    soha(/^bilim sohasi\s*:?/, 'bilimKod', 'bilimNom');
    soha(/^ta'lim sohasi\s*:?/, 'sohaKod', 'sohaNom');
    soha(/^(ta'lim yo'nalishi|mutaxassislik|bakalavriat yo'nalishi)\s*:?/, 'yonKod', 'yonNom');
    for (let k = 0; k < flat.length; k++) {
      const m = /^(.+?)\s+fakulteti?\s+dekani/i.exec(flat[k]); if (m) { d.fakultet = m[1].replace(/[“”"]/g, '').trim(); const nx = flat[k + 1] || ''; if (/_{3,}/.test(nx)) d.dekan = nx.replace(/_+/g, '').trim(); break; }
    }
    for (const t of flat) { const m = /[“"«]([^”"»]{3,120})[”"»]\s*kafedra/i.exec(t); if (m) { d.kafedra = m[1].trim(); break; } }

    // --- bo‘limlar ---
    const textSecs = { maqsad: 1, vazifa: 1, kredTalab: 1 };
    for (const r of rows) {
      const cellsT = r.cells.map(c => c.text);
      const nonEmpty = cellsT.filter(t => t.trim());
      // jadvaldagi mavzu qatori
      if (sec && TOPIC[sec] && r.table && nonEmpty.length >= 2) {
        const first = nonEmpty[0].trim(), last = nonEmpty[nonEmpty.length - 1].trim();
        const h = header(nonEmpty.find(t => !LABEL.test(t.trim()) && !HOURS.test(t.trim())) || '');
        const isItem = !(h && nonEmpty.join(' ').length < 90 && !/^(m|a|s|l|ki)\s*\d+$/i.test(first)) && ((LABEL.test(first) && /\d/.test(first)) || HOURS.test(last));
        if (isItem) {
          const textCell = r.cells.find(c => c.text.trim() && !LABEL.test(c.text.trim()) && !HOURS.test(c.text.trim()));
          const bold = textCell && textCell.paras[0] ? textCell.paras[0].bold : '';
          push(sec, item(TOPIC[sec], nonEmpty, bold)); continue;
        }
      }
      if (sec === 'info' && r.table) {
        const lab = { 'kodi': 'kod', 'semestr': 'semestr', 'kredit': 'kredit', 'turi': 'tur', 'tili': 'til', 'tartib raqami': 'tartib', 'haftadagi': 'haftalik', 'kurs ishi': 'kursIshi' };
        for (const c of r.cells) { const ps = c.paras.map(p => p.text.trim()).filter(Boolean);
          for (let k = 0; k < ps.length - 1; k++) { const L = N(ps[k]); const key = Object.keys(lab).find(x => L.includes(x)); if (key && !d[lab[key]]) { d[lab[key]] = ps[k + 1]; k++; } } }
        const all = N(r.cells.map(c => c.text).join(' '));
        if (!/fanning mazmuni/.test(all)) continue;
      }
      for (const c of r.cells) for (const p of c.paras) {
        const raw = p.text.trim(); if (!raw || /^\*?\s*izoh\s*:/i.test(raw)) continue;
        if (LABEL.test(raw) && sec !== 'info') { if (!header(raw)) continue; }
        const h = (sec && (p.num || /[;,]$/.test(raw))) ? null : header(raw);
        if (h === 'b5' && sec && /^b\d$/.test(sec)) { /* baholash ichidagi sarlavha */ }
        else if (h) {
          sec = h;
          if (textSecs[h]) { const m = /[-–—:]\s*(.+)$/.exec(raw.replace(/^[^-–—:]*?(maqsadi|vazifalari|talablar)\s*/i, '$1 ')); if (m && m[1].length > 15) d[h] = (d[h] ? d[h] + ' ' : '') + m[1].trim(); }
          if (h === 'b5') { const g = grade(raw); if (g) sec = g; }
          continue;
        }
        if (sec && /^b\d$/.test(sec)) { const g = grade(raw); if (g && raw.length < 160 && /baho|a\)|b\)|d\)|e\)/i.test(raw)) { sec = g; continue; } }
        if (!sec || sec === 'info' || sec === 'none') continue;
        if (textSecs[sec]) { d[sec] = (d[sec] ? d[sec] + ' ' : '') + raw; continue; }
        if (sec === 'tuz' || sec === 'taq') {
          const m = /^(.{3,60}?)\s+[-–—]\s+(.+)$/.exec(raw);
          if (m) push(sec === 'tuz' ? 'tuzuvchilar' : 'taqrizchilar', { fio: m[1].trim(), tavsif: m[2].trim() });
          else if (/^[A-ZА-ЯЎҚҒҲ‘ʻ'.\s]{2,}\.?\s?[A-Za-zА-Яа-я‘ʻ']+$/.test(raw) && raw.length < 40) push(sec === 'tuz' ? 'tuzuvchilar' : 'taqrizchilar', { fio: raw, tavsif: '' });
          continue;
        }
        if (LABEL.test(raw) || HOURS.test(raw) || /^(soat|№|mavzu(lar)?( nomi)?|t\/r)$/i.test(N(raw))) continue;
        if (STR.includes(sec)) { if (sec === 'tnK' && /^ko'nikma/.test(N(raw))) { sec = 'tnN'; continue; } push(sec, item('str', [raw])); continue; }
        if (TOPIC[sec]) {
          const numbered = /^\s*(\d{1,3}\s*-\s*mavzu|mavzu\s*\d|\d{1,3}\s*[.)]|(m|a|s|l)\s*\d{1,3}\b|[-–•➢▪●*]|\uF0D8)/i.test(raw);
          const list = d[sec] || [];
          if (numbered || p.num) { push(sec, item(TOPIC[sec], [raw], p.bold)); lastNum = sec; }
          else if (lastNum === sec && list.length && TOPIC[sec] === 'topic') { const L = list[list.length - 1]; L.c = (L.c ? L.c + ' ' : '') + raw; }
          else if (lastNum === sec && list.length) { const L = list[list.length - 1]; if (raw.length < 200) L.t += ' ' + raw; }
        }
      }
    }
    // jadvalda bo‘lmagan, lekin hammasi bir katakda yozilgan mavzular (masalan, “1. ... 2 soat”) uchun yuqoridagi qoida ishlaydi
    for (const k of ['tuzuvchilar', 'taqrizchilar']) if (d[k]) d[k] = d[k].slice(0, 6);
    const names = { M: 'ma’ruza', A: 'amaliy/seminar', L: 'laboratoriya', MT: 'mustaqil ta’lim', KI: 'kurs ishi', tnK: 'kompetensiya', tnN: 'ko‘nikma', pre: 'oldingi fan', tex: 'metod', adA: 'asosiy adabiyot', adQ: 'qo‘shimcha adabiyot', adM: 'axborot manbasi', tuzuvchilar: 'tuzuvchi', taqrizchilar: 'taqrizchi' };
    for (const [k, n] of Object.entries(names)) rep.push([n, (d[k] || []).length]);
    const one = { fan: 'fan nomi', maqsad: 'maqsad', vazifa: 'vazifalar', yonKod: 'yo‘nalish', kafedra: 'kafedra', kredTalab: 'kredit talablari' };
    for (const [k, n] of Object.entries(one)) rep.push([n, d[k] ? 1 : 0]);
    if (['b5', 'b4', 'b3', 'b2'].some(k => d[k])) rep.push(['baholash mezoni', ['b5', 'b4', 'b3', 'b2'].reduce((s, k) => s + (d[k] || []).length, 0)]);
    return { d, rep };
  }

  return { docxRows, parse, fromText, htmlToText, item };
})();
if (typeof module !== 'undefined') module.exports = IMP;

