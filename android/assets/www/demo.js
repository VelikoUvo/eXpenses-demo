/* Demo režim: aplikacija prikazuje izmišljene podatke (npr. kad je pokazuješ nekom).
   Uključuje se u Podešavanjima (localStorage „demo“ = 1, pa ponovno učitavanje). Tada sve ide preko
   window.__DEMO umesto pravog mosta: računi i podešavanja su samo u memoriji, a bekap, SFTP, widget i
   podsetnici ne rade — pravi podaci se ne čitaju i ne menjaju. Izlaz: traka „DEMO“ gore desno.
   Podaci se prave ovde, uvek isti (fiksno seme), za poslednjih 14 meseci do danas. Nijedan nije stvaran. */
(function () {
  'use strict';
  let on = false;
  try { on = localStorage.getItem('demo') === '1'; } catch (e) { }
  if (!on || document.documentElement.classList.contains('web')) return;
  const R = window.Android || null;   // pravi most (ili ništa u pregledaču)

  // ---------------------------------------------------------------- izmišljeni računi
  let s = 7;   // mulberry32: uvek isti „slučajni“ niz
  const rnd = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const pick = a => a[Math.floor(rnd() * a.length)];
  const PAL = ['#2e7d32', '#e65100', '#1565c0', '#6a1b9a', '#c62828', '#00838f', '#ad1457', '#5d4037', '#455a64', '#f9a825', '#546e7a', '#00695c'];
  const CATS = [['namirnice', 'Namirnice', 45000], ['restorani', 'Restorani i kafići', 16000], ['gorivo', 'Gorivo i prevoz', 30000],
    ['kuca', 'Kuća i domaćinstvo', 10000], ['higijena', 'Higijena i kozmetika', 6000], ['zdravlje', 'Zdravlje i apoteka', 5000],
    ['odeca', 'Odeća i obuća', 12000], ['deca', 'Deca i škola', 7000], ['tehnika', 'Tehnika', 0], ['slobodno', 'Slobodno vreme i sport', 7000],
    ['rezije', 'Režije i računi', 18000], ['ostalo', 'Ostalo', 0]];
  const SHOPS = {
    namirnice: [['ПРИМЕР ТРГОВИНА ДОО', '1000001-Маркет Сунце', 'Улица Примера 12'], ['ДЕМО МАРКЕТ ДОО', '1000002-Супермаркет Липа', 'Булевар Демо 5']],
    restorani: [['КАФЕ ЛИПА ДОО', '1000003-Кафе Липа', 'Трг Примера 3'], ['ПЕКАРА КЛАС ДОО', '1000004-Пекара Клас', 'Улица Хлеба 7']],
    gorivo: [['ПУМПА БРЗА ДОО', '1000005-БС Брза', 'Пут Примера бб']],
    kuca: [['ДОМ И БАШТА ДОО', '1000006-Дом и башта', 'Улица Алата 9']],
    higijena: [['ДРОГЕРИЈА БЛИСТ ДОО', '1000007-Блист', 'Улица Сапуна 2']],
    zdravlje: [['АПОТЕКА ЗДРАВКО', '1000008-Апотека Здравко', 'Улица Здравља 4']],
    odeca: [['МОДА ПРИМЕР ДОО', '1000009-Мода Пример', 'ТЦ Демо локал 14']],
    slobodno: [['СПОРТ ДЕМО ДОО', '1000010-Спорт Демо', 'Улица Спорта 1']],
    rezije: [['ДЕМО ТЕЛЕКОМ АД', '1000011-Пословница Центар', 'Булевар Демо 1']],
    deca: [['КЊИЖАРА ЗНАЊЕ ДОО', '1000012-Књижара Знање', 'Улица Школска 6']],
  };
  const ITEMS = {
    namirnice: [['Хлеб бели 500г', 75], ['Млеко 2,8% 1л', 149], ['Јогурт 1кг', 189], ['Јаја 10 ком', 299], ['Банане кг', 219], ['Јабуке кг', 129], ['Пилећи филе кг', 799], ['Сир гауда кг', 1290], ['Паприка кг', 249], ['Паштета 100г', 119], ['Кафа 200г', 459], ['Минерална вода 1,5л', 89], ['Макароне 500г', 139], ['Уље сунцокретово 1л', 229], ['Кромпир кг', 99]],
    restorani: [['Еспресо', 190], ['Капучино', 250], ['Пица маргарита', 890], ['Бурек', 220], ['Кроасан', 150], ['Лимунада', 290]],
    gorivo: [['Еуродизел', 196]],
    kuca: [['Сијалица ЛЕД', 390], ['Кесе за смеће', 249], ['Средство за судове', 279], ['Батерије АА 4ком', 599]],
    higijena: [['Шампон 400мл', 459], ['Паста за зубе', 289], ['Сапун течни', 219], ['Дезодоранс', 399]],
    zdravlje: [['Витамин Ц 20 таб', 549], ['Средство против болова', 389], ['Фластери', 199]],
    odeca: [['Мајица памук', 1990], ['Чарапе 3 пара', 799], ['Патике', 6990]],
    slobodno: [['Лопта', 1890], ['Флаша за воду', 990]],
    rezije: [['Мобилни интернет месечно', 2490], ['Кабловска и интернет', 3290]],
    deca: [['Свеска А4', 149], ['Хемијска оловка', 89], ['Бојанка', 390]],
  };
  const amt = x => x.toFixed(2).replace(/\B(?=(\d{3})+\.)/g, 'X').replace('.', ',').replace(/X/g, '.');
  const p2 = n => String(n).padStart(2, '0');
  const keys = Object.keys(SHOPS);
  const rows = []; let n = 0;
  function rec(t, cat) {
    n++;
    const [firma, pm, adr] = pick(SHOPS[cat]), grad = 'Београд', pib = '100000' + (100 + keys.indexOf(cat)), pool = ITEMS[cat];
    let its;
    if (cat === 'gorivo') its = [[pool[0][0], pool[0][1], Math.round((25 + rnd() * 20) * 100) / 100]];
    else {
      const k = Math.min(pool.length, ri(1, cat === 'namirnice' ? 6 : 3)), a = pool.slice();
      its = [];
      for (let i = 0; i < k; i++) { const [x] = a.splice(Math.floor(rnd() * a.length), 1); its.push([x[0], x[1], pick([1, 1, 1, 2])]); }
    }
    const tot = Math.round(its.reduce((z, [, p, q]) => z + p * q, 0) * 100) / 100;
    const L = ['============ ФИСКАЛНИ РАЧУН ============', pib, firma, pm, adr, grad, 'Касир: Демо', 'ЕСИР број: 000/1.0',
      '-------------ПРОМЕТ ПРОДАЈА-------------', 'Артикли', '========================================', 'Назив   Цена         Кол.         Укупно'];
    for (const [nm, p, q] of its) L.push(nm + ' (Ђ)', `          ${amt(p)}          ${String(q).replace('.', ',')}          ${amt(p * q)}`);
    L.push('----------------------------------------', `Укупан износ:                  ${amt(tot)}`, `Платна картица:                ${amt(tot)}`,
      '========================================', `ПФР време:          ${p2(t.getDate())}.${p2(t.getMonth() + 1)}.${t.getFullYear()}. ${p2(t.getHours())}:${p2(t.getMinutes())}:${p2(t.getSeconds())}`,
      `ПФР број рачуна: DEMO0000-DEMO0000-${n}`, `Бројач рачуна:        ${n}/${n}ПП`,
      '========================================', '\u0000QR\u0000', '======== КРАЈ ФИСКАЛНОГ РАЧУНА =========');
    const meta = { pib, city: grad, address: adr, company: firma, shop: pm.split('-').slice(1).join('-'), cashier: 'Демо', total: amt(tot), totalNum: tot,
      time: t.toISOString(), number: `DEMO0000-DEMO0000-${n}`, counter: `${n}/${n}ПП`, kind: 'ПРОМЕТ ПРОДАЈА', refund: false, nonFiscal: false, pending: false,
      cat, catAuto: false, catManual: true, verify: { at: new Date(t.getTime() + 3e5).toISOString(), ok: true, match: true, status: 'Проверен', issues: [] } };
    rows.push({ id: n, url: 'https://suf.purs.gov.rs/v/?vl=DEMO' + String(n).padStart(5, '0'), journal: L.join('\n'), meta: JSON.stringify(meta), created: t.getTime() });
  }
  const now = new Date(), end = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  for (let d = new Date(now.getFullYear(), now.getMonth() - 13, 1); d <= end; d.setDate(d.getDate() + 1)) {
    const at = (h1, h2) => { const t = new Date(d.getFullYear(), d.getMonth(), d.getDate(), ri(h1, h2), ri(0, 59), ri(0, 59)); return t > now ? new Date(now.getTime() - 6e4) : t; };
    const scale = d.getMonth() === 11 ? 1.25 : 1;
    if (rnd() < 0.75 * scale) rec(at(8, 20), 'namirnice');
    if (rnd() < 0.35) rec(at(8, 22), 'restorani');
    if (d.getDay() === 6 && rnd() < 0.8) rec(at(10, 10), 'gorivo');
    for (const [c, p] of [['kuca', .08], ['higijena', .09], ['zdravlje', .06], ['odeca', .03], ['slobodno', .04], ['deca', .05]]) if (rnd() < p) rec(at(9, 19), c);
    if (d.getDate() === 5) rec(at(11, 11), 'rezije');
  }

  // ---------------------------------------------------------------- podešavanja (kv) — samo u memoriji
  const kv = {
    cats: JSON.stringify(CATS.map(([id, name, b], k) => Object.assign({ id, name, color: PAL[k % PAL.length] }, b ? { budget: b } : {}))),
    country: '"RS"', monthBudget: String(CATS.reduce((z, c) => z + c[2], 0)), planManual: '0',
    plans: '{}', savings: '[]', trips: '[]', shopList: '[]', foodMap: '{}', itemCats: '{}', shopCats: '{}', budAlerts: '{}', fx: '{}',
  };
  try { const l = R && R.kvGet('lang'); if (l) kv.lang = l; } catch (e) { }   // jezik ostaje kao u pravoj aplikaciji

  // ---------------------------------------------------------------- most
  const norm = x => String(x || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const no = () => { if (window.toast) toast('U demo režimu ovo ne radi — podaci su izmišljeni', 2800); };
  const pass = name => (...a) => R && typeof R[name] === 'function' ? R[name](...a) : undefined;
  let seq = n;
  const D = {
    platform: R && R.platform, demo: true,
    dbList() { return JSON.stringify(rows.map(r => ({ id: r.id, url: r.url, meta: r.meta, created: r.created, hasJournal: !!r.journal })).sort((a, b) => b.created - a.created)); },
    dbGet(id) { return JSON.stringify(rows.find(r => r.id == id) || null); },
    dbFindByUrl(url) { const r = rows.find(r => r.url === url); return r ? r.id : -1; },
    dbSearchHits: null,   // nema → app koristi dbSearch
    dbSearch(q) { const l = norm(q); return JSON.stringify(rows.filter(r => norm(r.journal + r.meta).includes(l)).map(r => r.id)); },
    dbSave(url, journal, meta) {
      let r = rows.find(r => r.url === url);
      if (!r) { r = { id: ++seq, url, journal: '', meta: '{}', created: Date.now() }; rows.push(r); }
      if (journal) r.journal = journal; r.meta = meta; return r.id;
    },
    dbDelete(id) { const i = rows.findIndex(r => r.id == id); if (i >= 0) rows.splice(i, 1); },
    kvGet(k) { return kv[k] || ''; },
    kvSet(k, v) { kv[k] = v; },
    // bekap, server, widget, podsetnici: isključeno
    backupInfo() { return '{}'; }, sftpInfo() { return '{}'; },
    backupNow() { }, exportBackup: no, importBackup: no, shareBackup: no, chooseBackupLocation: no, sendInitialBackup: no, pickExistingBackup: no,
    sftpSave() { no(); return ''; }, sftpBackupNow() { }, sftpRestore: no, sftpGenKey() { return 'ERR:demo režim'; }, sftpForgetHostKey: no,
    setWidget() { }, setReminders() { }, notifyNow() { }, askNotifications() { }, lastCrash() { return ''; },
  };
  // na pravi most ide SAMO ovaj spisak (ništa od toga ne čita ni ne menja podatke); nova funkcija u mostu
  // ovde ne postoji dok se ne doda — tako demo nikad slučajno ne dirne pravu bazu
  for (const k of ['fetchUrl', 'fetchPost', 'fetchRendered', 'pursOverlay', 'shareFile', 'shareText', 'copyText', 'printHtml', 'openExternal', 'openMap',
    'vibrate', 'toast', 'isSystemDark', 'setBars', 'networkCountry', 'isRoaming', 'roamingAnswer', 'scan']) if (!(k in D) && R && R[k]) D[k] = pass(k);
  window.__DEMO = D;
  document.documentElement.classList.add('demo');

  // traka „DEMO“: dodir → izlaz iz demo režima
  document.addEventListener('DOMContentLoaded', () => {
    const b = document.createElement('button');
    b.id = 'demo-badge'; b.type = 'button'; b.textContent = 'DEMO ✕';
    b.onclick = async () => {
      const ok = window.dialog ? await dialog({ title: 'Izađi iz demo režima?', text: 'Vraćaju se tvoji pravi računi. Izmene napravljene u demo režimu se ne čuvaju.', ok: 'Izađi' }) : confirm('Izađi iz demo režima?');
      if (!ok) return;
      try { localStorage.removeItem('demo'); } catch (e) { }
      location.reload();
    };
    document.body.appendChild(b);
  });
})();
