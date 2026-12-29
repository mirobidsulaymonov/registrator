
// ===== Word (.docx) generatori: 142-son buyruq, 2-ilova namunasi =====
// A4, Times New Roman 14, 1,15 interval; hoshiya: chap/o‘ng 20, yuqori 20, past 25 mm; bet raqami pastda markazda
const DX = (() => {
  const X = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const W = 9638; // matn kengligi (twip): 210 − 2×20 mm
  const MON = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];

  // run: matn bo‘lagi
  function r(text, o = {}) {
    const p = [];
    if (o.b) p.push('<w:b/><w:bCs/>');
    if (o.i) p.push('<w:i/><w:iCs/>');
    if (o.caps) p.push('<w:caps/>');
    if (o.u) p.push('<w:u w:val="single"/>');
    if (o.sz) p.push(`<w:sz w:val="${o.sz}"/><w:szCs w:val="${o.sz}"/>`);
    const rpr = p.length ? `<w:rPr>${p.join('')}</w:rPr>` : '';
    return String(text ?? '').split('\n').map((t, k) =>
      (k ? `<w:r>${rpr}<w:br/></w:r>` : '') + `<w:r>${rpr}<w:t xml:space="preserve">${X(t)}</w:t></w:r>`).join('');
  }
  const arrow = '<w:r><w:sym w:font="Wingdings" w:char="F0D8"/></w:r><w:r><w:tab/></w:r>';
  const tabR = '<w:r><w:tab/></w:r>';

  // paragraf
  function p(runs, o = {}) {
    const pp = [];
    if (o.keepNext) pp.push('<w:keepNext/>');
    if (o.pageBreak) pp.push('<w:pageBreakBefore/>');
    if (o.frame) pp.push(o.frame);
    if (o.tabs) pp.push(`<w:tabs>${o.tabs.map(t => `<w:tab w:val="${t[1] || 'left'}" w:pos="${t[0]}"/>`).join('')}</w:tabs>`);
    const line = o.line ?? 276;
    pp.push(`<w:spacing w:before="${o.before || 0}" w:after="${o.after || 0}" w:line="${line}" w:lineRule="auto"/>`);
    if (o.ind) pp.push(`<w:ind w:left="${o.ind.l || 0}" w:right="${o.ind.r || 0}"${o.ind.f ? ` w:firstLine="${o.ind.f}"` : ''}${o.ind.h ? ` w:hanging="${o.ind.h}"` : ''}/>`);
    pp.push(`<w:jc w:val="${o.al || 'both'}"/>`);
    if (o.sz) pp.push(`<w:rPr><w:sz w:val="${o.sz}"/><w:szCs w:val="${o.sz}"/></w:rPr>`);
    return `<w:p><w:pPr>${pp.join('')}</w:pPr>${runs || ''}</w:p>`;
  }
  const blank = (sz) => p('', { sz, line: 240 });

  // jadval katagi
  function c(content, o = {}) {
    const pr = [`<w:tcW w:w="${o.w}" w:type="dxa"/>`];
    if (o.span > 1) pr.push(`<w:gridSpan w:val="${o.span}"/>`);
    if (o.vm) pr.push(o.vm === 'r' ? '<w:vMerge w:val="restart"/>' : '<w:vMerge/>');
    if (o.fill) pr.push(`<w:shd w:val="clear" w:color="auto" w:fill="${o.fill}"/>`);
    pr.push(`<w:vAlign w:val="${o.va || 'top'}"/>`);
    const body = Array.isArray(content) ? content.join('') : content;
    return `<w:tc><w:tcPr>${pr.join('')}</w:tcPr>${body || p('', { line: 240 })}</w:tc>`;
  }
  const tr = (cells, o = {}) => `<w:tr>${o.split ? '' : '<w:trPr><w:cantSplit/></w:trPr>'}${cells.join('')}</w:tr>`;
  function tbl(grid, rows) {
    const b = ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(s => `<w:${s} w:val="single" w:sz="4" w:space="0" w:color="000000"/>`).join('');
    return `<w:tbl><w:tblPr><w:tblW w:w="${W}" w:type="dxa"/><w:tblBorders>${b}</w:tblBorders><w:tblLayout w:type="fixed"/>` +
      `<w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="85" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="85" w:type="dxa"/></w:tblCellMar></w:tblPr>` +
      `<w:tblGrid>${grid.map(g => `<w:gridCol w:w="${g}"/>`).join('')}</w:tblGrid>${rows.join('')}</w:tbl>`;
  }
  // jadval ichidagi paragraf (1,0 interval)
  const tp = (runs, o = {}) => p(runs, { line: 240, ...o });

  // sana: "2026-yil 20-avgustdagi"
  function sana(iso, suffix) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    if (!m) return `20__-yil “___” __________${suffix || ''}`;
    return `${m[1]}-yil ${+m[3]}-${MON[+m[2] - 1]}${suffix || ''}`;
  }
  const nonEmpty = a => (a || []).filter(x => typeof x === 'string' ? x.trim() : x && String(x.t || '').trim());
  const sum = a => a.reduce((s, x) => s + (Number(x.h) || 0), 0);

  function body(d) {
    const out = [];
    const gray = 'D9D9D9';
    const otm = String(d.otm || '').toUpperCase();

    // ---------- 1-bet: zarvaraq ----------
    out.push(p(r('O‘ZBEKISTON RESPUBLIKASI\nOLIY TA’LIM, FAN VA INNOVATSIYALAR VAZIRLIGI', { b: true }), { al: 'center' }));
    out.push(blank());
    out.push(p(r(otm, { b: true }), { al: 'center' }));
    out.push(blank()); out.push(blank());
    const ind = { l: 5100 };
    out.push(p(r('“TASDIQLAYMAN”', { b: true }), { al: 'center', ind, after: 120 }));
    out.push(p(r(`${d.fakultet || '__________'} fakulteti dekani${d.dekanUnvon ? ', ' + d.dekanUnvon : ''}`, { b: true }), { al: 'center', ind, after: 120 }));
    out.push(p(r('_____________' + (d.dekan || '(F.I.O.)')), { al: 'center', ind, after: 120 }));
    const ts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d.tasdiqSana || '');
    out.push(p(ts ? r(`${ts[1]}-yil  `) + r(`“ ${+ts[3]} ” ${MON[+ts[2] - 1]}`, { u: true })
      : r(`${d.yil || '20__'}-yil “____” ______________`), { al: 'center', ind }));
    out.push(blank()); out.push(blank()); out.push(blank());
    out.push(p(r(String(d.fan || 'Fan nomi').toUpperCase(), { b: true }), { al: 'center' }));
    out.push(p(r(d.ishchi ? 'FANINING ISHCHI O‘QUV DASTURI' : 'FANINING O‘QUV DASTURI', { b: true }), { al: 'center' }));
    out.push(p(r(`(${d.shakl || 'kunduzgi'} ta’lim shakli)`), { al: 'center' }));
    out.push(blank()); out.push(blank());
    const so = [['Bilim sohasi', d.bilimKod, d.bilimNom], ['Ta’lim sohasi', d.sohaKod, d.sohaNom], ['Ta’lim yo‘nalishi', d.yonKod, d.yonNom]];
    for (const [l, k, n] of so)
      out.push(p(r(l + ':', { b: true }) + tabR + r(k || '') + tabR + r('- ' + (n || '')),
        { al: 'left', tabs: [[2300], [3700]], ind: { l: 3700, h: 3700 }, after: 200 }));
    // shahar va yil — bet pastiga ramka orqali
    out.push(p(r(`${d.shahar || 'Samarqand'} – ${d.yil || ''}`, { b: true }),
      { al: 'center', frame: `<w:framePr w:w="${W}" w:hSpace="0" w:wrap="around" w:vAnchor="margin" w:hAnchor="margin" w:y="13700"/>` }));

    // ---------- 2-bet ----------
    const fi = { f: 709 };
    out.push(p(r(`Mazkur o‘quv dasturi ${d.fakultet || '__________'} fakulteti Kengashining ${sana(d.fakSana, 'dagi')} ${d.fakRaqam || '__'}-sonli yig‘ilish bayoni bilan ma’qullangan.`),
      { ind: fi, after: 240, pageBreak: true }));
    out.push(p(r(`Mazkur o‘quv dasturi ${d.otmQ || '__________'} “${d.kafedra || '__________'}” kafedrasi tomonidan taqdim etilgan (kafedraning ${sana(d.kafSana, 'dagi')} ${d.kafRaqam || '__'}-sonli yig‘ilish bayoni).`),
      { ind: fi, after: 240 }));
    out.push(blank()); out.push(blank());
    const people = (title, list) => {
      out.push(p(r(title, { b: true }), { ind: fi, after: 200, keepNext: true }));
      for (const x of (list || []).filter(z => z && String(z.fio || '').trim()))
        out.push(p(r(`${x.fio} – ${x.tavsif || ''}`), { ind: fi, after: 200 }));
    };
    people('Tuzuvchilar:', d.tuzuvchilar);
    people('Taqrizchilar:', d.taqrizchilar);

    // ---------- 1. Fan ma’lumotlari ----------
    const G1 = [900, 1100, 1450, 1250, 1250, 1250, 1300, 1138];
    const cw = (a, n) => G1.slice(a, a + n).reduce((s, x) => s + x, 0);
    const lv = (l, v) => [tp(r(l, { b: true }), { al: 'center' }), tp(r(v ?? ''), { al: 'center' })];
    const M = sum(nonEmpty(d.M)), A = sum(nonEmpty(d.A)), L = sum(nonEmpty(d.L)), MT = sum(nonEmpty(d.MT));
    const aud = M + A + L, jami = aud + MT;
    const aName = d.aTur === 'Seminar' ? 'Seminar' : 'Amaliy';
    out.push(p('', { pageBreak: true, line: 240 }));
    out.push(tbl(G1, [
      tr([c(tp(r('1.', { b: true }), { al: 'center' }), { w: G1[0] }), c(tp(r('Fan ma’lumotlari', { b: true }), { al: 'left' }), { w: cw(1, 7), span: 7 })]),
      tr([c(lv('Fan/modul kodi', d.kod), { w: cw(0, 2), span: 2, fill: gray }), c(lv('O‘quv yili', d.oquvYili), { w: G1[2], fill: gray }),
        c(lv('Semestr', d.semestr), { w: cw(3, 3), span: 3, fill: gray }), c(lv('ECTS - Kreditlar', d.kredit), { w: cw(6, 2), span: 2, fill: gray })]),
      tr([c(lv('Fan/modul turi', d.tur), { w: cw(0, 2), span: 2, fill: gray }), c(lv('Ta’lim tili', d.til), { w: G1[2], fill: gray }),
        c(lv('O‘quv rejadagi tartib raqami', d.tartib), { w: cw(3, 3), span: 3, fill: gray }), c(lv('Haftadagi dars soatlari', d.haftalik), { w: cw(6, 2), span: 2, fill: gray })]),
      tr([c(lv('Fanning nomi', d.fan), { w: cw(0, 2), span: 2, vm: 'r', fill: gray, va: 'center' }),
        c(tp(r('Jami yuklama (soat)', { b: true }), { al: 'center' }), { w: G1[2], vm: 'r', fill: gray, va: 'center' }),
        c(tp(r(`Auditoriya mashg‘ulotlari jami – ${aud} soat, shundan:`, { b: true }), { al: 'center' }), { w: cw(3, 3), span: 3, fill: gray }),
        c(tp(r('Mustaqil ta’lim (soat)', { b: true }), { al: 'center' }), { w: G1[6], vm: 'r', fill: gray, va: 'center' }),
        c(tp(r('Kurs ishi', { b: true }), { al: 'center' }), { w: G1[7], vm: 'r', fill: gray, va: 'center' })]),
      tr([c('', { w: cw(0, 2), span: 2, vm: 'c', fill: gray }), c('', { w: G1[2], vm: 'c', fill: gray }),
        ...['Ma’ruza', aName, 'Lab-ya'].map((t, k) => c(tp(r(t, { b: true }), { al: 'center' }), { w: G1[3 + k], fill: gray })),
        c('', { w: G1[6], vm: 'c', fill: gray }), c('', { w: G1[7], vm: 'c', fill: gray })]),
      tr([c('', { w: cw(0, 2), span: 2, vm: 'c', fill: gray }),
        ...[jami, M, A, L, MT, d.kursIshi || '-'].map((v, k) => c(tp(r(String(v)), { al: 'center' }), { w: G1[2 + k] }))])
    ]));
    out.push(blank(20));

    const G2 = [900, W - 900];
    const head = (n, t) => tr([c(tp(r(n, { b: true }), { al: 'center', keepNext: true }), { w: G2[0] }), c(tp(r(t, { b: true }), { al: 'left', keepNext: true }), { w: G2[1] })]);
    const full = paras => tr([c(paras, { w: W, span: 2 })], { split: true });
    const just = text => tp(r(text), { ind: { f: 567 } });
    const bullets = list => nonEmpty(list).map(t => tp(arrow + r(t), { ind: { l: 360, h: 360 }, tabs: [[360]] }));

    // ---------- 2. Fanning mazmuni ----------
    out.push(tbl(G2, [head('2.', 'Fanning mazmuni'),
      full([tp(r('Fanining maqsadi – ') + r(d.maqsad || '....'), { ind: { f: 567 } }), tp(r('Fanining vazifalari – ') + r(d.vazifa || '....'), { ind: { f: 567 } })])]));
    out.push(blank(20));

    // ---------- 3. Boshlang‘ich bilimlar ----------
    const pre = nonEmpty(d.pre);
    out.push(tbl(G2, [head('3.', 'Fanni o‘zlashtirish uchun zarur boshlang‘ich bilimlar'),
      ...(pre.length ? pre.map((t, k) => tr([c(tp(r(`${k + 1}.`), { al: 'center' }), { w: G2[0] }), c(tp(r(t), { al: 'left' }), { w: G2[1] })]))
        : [full(tp(r('1-kurs fani bo‘lgani uchun talab etilmaydi.', { i: true }), { al: 'left' }))])]));
    out.push(blank(20));

    // ---------- 4. Ta’lim natijalari ----------
    const tk = nonEmpty(d.tnK), tn = nonEmpty(d.tnN);
    const sub = t => tr([c('', { w: G2[0] }), c(tp(r(t, { b: true, i: true }), { al: 'left' }), { w: G2[1] })]);
    const tnRow = (t, k) => tr([c(tp(r(`TN${k}`), { al: 'center' }), { w: G2[0], va: 'center' }), c(tp(r(t)), { w: G2[1] })]);
    out.push(tbl(G2, [head('4.', 'Ta’lim natijalari (TN)'), sub('Kasbiy kompetensiyalar:'), ...tk.map((t, k) => tnRow(t, k + 1)),
      sub('Ko‘nikmalar:'), ...tn.map((t, k) => tnRow(t, tk.length + k + 1))]));
    out.push(blank(20));

    // ---------- 5. Fan mazmuni va mashg‘ulotlar shakli ----------
    const G3 = [900, W - 900 - 1000, 1000];
    const rows5 = [tr([c(tp(r('5.', { b: true }), { al: 'center' }), { w: G3[0] }), c(tp(r('Fan mazmuni va mashg‘ulotlar shakli:', { b: true }), { al: 'left' }), { w: G3[1] }),
      c(tp(r('Soat', { b: true }), { al: 'center' }), { w: G3[2] })])];
    const group = (title, pre, list, total, lect) => {
      list = nonEmpty(list); if (!list.length) return;
      rows5.push(tr([c('', { w: G3[0] }), c(tp(r(title, { b: true }), { al: 'left' }), { w: G3[1] }), c(tp(r(String(total), { b: true }), { al: 'center' }), { w: G3[2] })]));
      list.forEach((x, k) => {
        let runs = lect ? r(String(x.t).trim(), { b: true }) + (x.c ? r(' ') + r(String(x.c).trim(), { i: true }) : '') : r(String(x.t).trim());
        if (x.ref && String(x.ref).trim()) runs += r(' ' + (/^\[.*\]$/.test(x.ref.trim()) ? x.ref.trim() : `[${x.ref.trim()}]`));
        rows5.push(tr([c(tp(r(pre + (k + 1), { b: true }), { al: 'center' }), { w: G3[0], va: 'center' }), c(tp(runs), { w: G3[1] }),
          c(tp(r(x.h ?? ''), { al: 'center' }), { w: G3[2] })]));
      });
    };
    group('Ma’ruza (M)', 'M', d.M, M, true);
    group(aName === 'Seminar' ? 'Seminar mashg‘ulot (S)' : 'Amaliy mashg‘ulot (A)', aName === 'Seminar' ? 'S' : 'A', d.A, A);
    group('Laboratoriya mashg‘ulot (L)', 'L', d.L, L);
    const ki = nonEmpty(d.KI);
    if (ki.length) {
      rows5.push(tr([c('', { w: G3[0] }), c(tp(r('Kurs ishi (loyihasi) mavzulari (KI)', { b: true }), { al: 'left' }), { w: G3[1] }), c('', { w: G3[2] })]));
      ki.forEach((x, k) => rows5.push(tr([c(tp(r('KI' + (k + 1), { b: true }), { al: 'center' }), { w: G3[0], va: 'center' }), c(tp(r(x.t)), { w: G3[1] }), c('', { w: G3[2] })])));
    }
    out.push(tbl(G3, rows5));
    out.push(blank(20));

    // ---------- 6. Mustaqil ta’lim ----------
    const mt = nonEmpty(d.MT);
    out.push(tbl(G3, [tr([c(tp(r('6.', { b: true }), { al: 'center' }), { w: G3[0] }), c(tp(r('Mustaqil ta’lim topshiriqlari*', { b: true }), { al: 'left' }), { w: G3[1] }),
      c(tp(r(String(MT), { b: true }), { al: 'center' }), { w: G3[2] })]),
      ...mt.map((x, k) => tr([c(tp(r(String(k + 1)), { al: 'center' }), { w: G3[0], va: 'center' }), c(tp(r(x.t)), { w: G3[1] }), c(tp(r(x.h ?? ''), { al: 'center' }), { w: G3[2], va: 'center' })]))]));
    out.push(p(r('*Izoh: ', { b: true, i: true, sz: 24 }) + r('Fan (modul) yuzasidan talabalar bajaradigan mustaqil ish topshiriqlari variativ tavsifga ega bo‘lishi lozim. Mustaqil ish topshiriqlarining 1/3 qismi kichik guruhlarda hamkorlikda ishlash (kooperativlik)ga mo‘ljallangan bo‘lishi kerak.', { i: true, sz: 24 }),
      { ind: { f: 567 }, before: 120, after: 200, line: 240 }));

    // ---------- 7–8 ----------
    out.push(tbl(G2, [head('7.', 'Ta’lim texnologiyalari va metodlari'), full(bullets(d.tex)),
      head('8.', 'Talabalar tomonidan kreditlarni olish uchun talablar'), full(just(d.kredTalab || ''))]));
    out.push(blank(20));

    // ---------- 9. Baholash mezoni ----------
    const lvl = (t, list) => [tp(r(t, { b: true }), { ind: { f: 284 } }), ...bullets(list)];
    out.push(tbl(G2, [head('9.', 'Talabalar bilimini baholash mezoni'),
      full(lvl('a) 5 baho olish uchun talabaning bilim darajasi quyidagilarga javob berishi lozim:', d.b5)),
      full(lvl('b) 4 baho olish uchun talabaning bilim darajasi quyidagilarga javob berishi lozim:', d.b4)),
      full(lvl('d) 3 baho olish uchun talabaning bilim darajasi quyidagilarga javob berishi lozim:', d.b3)),
      full(lvl('e) quyidagi hollarda talabaning bilim darajasi qoniqarsiz 2 baho bilan baholanishi mumkin:', d.b2))]));
    out.push(blank(20));

    // ---------- 10. Adabiyotlar ----------
    const rows10 = [tr([c(tp(r('10.  Foydalanilgan adabiyotlar', { b: true }), { al: 'left' }), { w: W, span: 2 })])];
    let n = 0;
    for (const [t, list] of [['Asosiy adabiyotlar', d.adA], ['Qo‘shimcha adabiyotlar', d.adQ], ['Axborot manbalari', d.adM]]) {
      const l = nonEmpty(list); if (!l.length) continue;
      rows10.push(tr([c(tp(r(t, { b: true }), { al: 'center' }), { w: W, span: 2 })]));
      for (const x of l) rows10.push(tr([c(tp(r(`${++n}.`), { al: 'center' }), { w: G2[0], va: 'center' }), c(tp(r(x), { al: /^https?:\/\//.test(x.trim()) ? 'left' : 'both' }), { w: G2[1] })]));
    }
    out.push(tbl(G2, rows10));
    return out.join('');
  }

  function documentXml(d) {
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:body>' +
      body(d) +
      '<w:sectPr>' + (d.loyiha ? '<w:headerReference w:type="default" r:id="rIdH1"/><w:headerReference w:type="first" r:id="rIdH1"/>' : '') + '<w:footerReference w:type="default" r:id="rIdF1"/><w:footerReference w:type="first" r:id="rIdF2"/>' +
      '<w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1418" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/>' +
      '<w:pgNumType w:start="1"/><w:titlePg/></w:sectPr></w:body></w:document>';
  }

  const FILES = {
    '[Content_Types].xml': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/><Override PartName="/word/footer2.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>',
    '_rels/.rels': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>',
    'word/_rels/document.xml.rels': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdS" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rIdSet" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/><Relationship Id="rIdF1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/><Relationship Id="rIdF2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer2.xml"/></Relationships>',
    'word/styles.xml': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="28"/><w:szCs w:val="28"/><w:lang w:val="uz-Latn-UZ"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style><w:style w:type="table" w:default="1" w:styleId="TableNormal"><w:name w:val="Normal Table"/><w:tblPr><w:tblInd w:w="0" w:type="dxa"/><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="108" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="108" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style></w:styles>',
    'word/settings.xml': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:zoom w:percent="100"/><w:defaultTabStop w:val="709"/><w:characterSpacingControl w:val="doNotCompress"/><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat></w:settings>',
    'word/footer1.xml': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>2</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p></w:ftr>',
    'word/footer2.xml': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:p><w:pPr><w:jc w:val="center"/></w:pPr></w:p></w:ftr>'
  };

  function build(d, JSZip) {
    const z = new JSZip();
    for (let [k, v] of Object.entries(FILES)) {
      if (d.loyiha && k === '[Content_Types].xml') v = v.replace('</Types>', '<Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/></Types>');
      if (d.loyiha && k === 'word/_rels/document.xml.rels') v = v.replace('</Relationships>', '<Relationship Id="rIdH1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/></Relationships>');
      z.file(k, v);
    }
    if (d.loyiha) z.file('word/header1.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:p><w:pPr><w:jc w:val="right"/></w:pPr><w:r><w:rPr><w:b/><w:color w:val="B3261E"/><w:sz w:val="20"/></w:rPr><w:t>LOYIHA — tasdiqlanmagan, chop etish uchun emas</w:t></w:r></w:p></w:hdr>');
    const now = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
    z.file('docProps/core.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${X((d.fan || '') + (d.ishchi ? ' fanining ishchi o‘quv dasturi' : ' fanining o‘quv dasturi'))}</dc:title><dc:creator>${X((d.tuzuvchilar && d.tuzuvchilar[0] && d.tuzuvchilar[0].fio) || '')}</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">${now}</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">${now}</dcterms:modified></cp:coreProperties>`);
    z.file('word/document.xml', documentXml(d));
    return z;
  }
  return { build, sum, nonEmpty };
})();
if (typeof module !== 'undefined') module.exports = DX;

