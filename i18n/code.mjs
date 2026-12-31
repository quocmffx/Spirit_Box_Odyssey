// Những chỗ phải đổi mã chứ không chỉ đổi chữ. Mỗi mục: [đoạn gốc, đoạn thay].
// Đoạn gốc phải có đúng một lần trong file; thượng nguồn sửa mất nó thì build dừng và chỉ tên.
const NAME_RE = "/^(?=.{2,16}$)[A-Za-z0-9_\\u00c0-\\u024f\\u1e00-\\u1eff\\u4e00-\\u9fa5]+(?: [A-Za-z0-9_\\u00c0-\\u024f\\u1e00-\\u1eff\\u4e00-\\u9fa5]+)*$/";

// Tên ghép từ hai mảng: tiếng Trung viết liền, tiếng Việt cần dấu cách. Client và server phải khớp nhau.
const NAMES = [
  ["name: tier + CHAPTER_PLACES[", "name: tier + ' ' + CHAPTER_PLACES["],
  ["icon: tier[0],", "icon: tier.split(' ')[0],"],
  ["=> tier + CHAPTER_MOBS[", "=> tier + ' ' + CHAPTER_MOBS["],
  ["{ name: tier + base.name, monster: tier + base.monster,", "{ name: tier + ' ' + base.name, monster: tier + ' ' + base.monster,"],
];

export const CODE = {
  'game.js': [
    // Thanh mục cố định trên điện thoại. Đổi mục thì bắt đầu từ đầu trang.
    ["      if (on && dir) {", "      if (on && dir) {\n        if (matchMedia('(max-width: 740px)').matches) window.scrollTo(0, 0);"],
    // Hiện cả thời lượng trước khi nhập quan.
    ["d.name.split(' · ')[0]", "d.name"],
    // Bỏ ba mục này khi upstream nhận fix/box-exp-level. Offline đã tính hệ số này.
    ["  function expected() {", "  const expLvMult = () => 1 + 0.05 * state.expLv;\n\n  function expected() {"],
    ["* (1 + 0.05 * state.expLv) };", "* expLvMult() };"],
    ["expMult() * (seclActive() ? 0.5 : 1);", "expMult() * (seclActive() ? 0.5 : 1) * expLvMult();"],
    // Hai ô linh thạch luôn vẽ cùng nhịp. Bỏ hai mục này khi upstream đã nhận.
    ["$('stones').textContent = fmt(state.stones);", "paintStones();"],
    [`  function paintResources() {
    const power = fmt(realPower());
    if (resSig.power !== power) { resSig.power = power; $('resPower').textContent = power; }
    const stones = fmt(state.stones);
    if (resSig.stones !== stones) { resSig.stones = stones; $('resStones').textContent = stones; }`,
     `  function paintStones() {
    const stones = fmt(state.stones);
    if (resSig.stones === stones) return;
    resSig.stones = stones;
    $('resStones').textContent = stones;
    $('stones').textContent = stones;
  }

  function paintResources() {
    const power = fmt(realPower());
    if (resSig.power !== power) { resSig.power = power; $('resPower').textContent = power; }
    paintStones();`],
    ...NAMES,
    // 紫 còn là chữ trong danh hiệu (Tử), riêng màu lệnh truy nã phải là Tím
    ["{ key: 'zi',  name: '紫',", "{ key: 'zi',  name: 'Tím',"],
    // Đơn vị số: 万/亿/兆 đếm theo 10^4, tiếng Việt đếm theo 10^3
    [`    if (n >= 1e12) return n / 1e12 + ' 万亿';
    if (n >= 1e8) return n / 1e8 + ' 亿';
    if (n >= 1e4) return n / 1e4 + ' 万';
    return String(n);`,
     `    const so = (x) => String(x).replace('.', ',');
    if (n >= 1e12) return so(n / 1e12) + ' nghìn tỷ';
    if (n >= 1e9) return so(n / 1e9) + ' tỷ';
    if (n >= 1e6) return so(n / 1e6) + ' triệu';
    return String(n).replace(/\\B(?=(\\d{3})+$)/g, '.');`],
    [`    if (n >= 1e12) return trim((n / 1e12).toFixed(2)) + '兆';
    if (n >= 1e8) return trim((n / 1e8).toFixed(2)) + '亿';
    return trim((n / 1e4).toFixed(2)) + '万';`,
     `    const dv = [[1e18, 'Tỷ Tỷ'], [1e15, 'Tr Tỷ'], [1e12, 'K Tỷ'], [1e9, 'Tỷ'], [1e6, 'Tr'], [1e3, 'K']];
    for (let i = 0; i < dv.length; i++) if (n >= dv[i][0]) {
      const x = Math.floor(n / dv[i][0] * 100) / 100; // cắt bớt, không làm tròn lên
      return trim(x.toFixed(2)).replace('.', ',') + dv[i][1];
    }
    return String(n);`],
    ["GEM_TIERS[g.t - 1].name + affixDef(g.k).name + '石'", "'Đá ' + affixDef(g.k).name + ' ' + GEM_TIERS[g.t - 1].name"],
    ["GEM_TIERS[g.t - 1].name + SHORT_NAME[g.k] + '石'", "'Đá ' + SHORT_NAME[g.k] + ' ' + GEM_TIERS[g.t - 1].name"],
    ["=> SHORT_NAME[a.k] + (a.v * 100).toFixed(1) + '%'", "=> SHORT_NAME[a.k] + ' ' + (a.v * 100).toFixed(1) + '%'"],
    ["const text = (name || '') + (icon || '');", "const text = (name || '') + ' ' + (icon || '');"],
    ["(replay ? '再战第 ' : '挑战第 ') + level + ' ' + unit", "(replay ? 'Đánh lại ' : 'Khiêu chiến ') + unit + ' ' + level"],
    // Số lẻ dùng dấu phẩy; các chỗ toFixed đổi chung trong soLe() bên dưới
    ["    return s.replace(/\\.00$/, '').replace(/(\\.\\d)0$/, '$1');", "    return s.replace(/\\.00$/, '').replace(/(\\.\\d)0$/, '$1').replace('.', ',');"],
    ["    return n < 100 ? String(Math.round(n * 10) / 10) : fmt(n);", "    return n < 100 ? String(Math.round(n * 10) / 10).replace('.', ',') : fmt(n);"],
    ["const daoAffText = (a) => String(Math.round(a * 100) / 100);", "const daoAffText = (a) => String(Math.round(a * 100) / 100).replace('.', ',');"],
    // Lên cảnh giới mở nhiều lối chơi một lúc: gộp các bảng "Mở khóa" đang chờ thành một
    ["    guideQueue.push(entry);\n    guidePump();", "    guideQueue.push(entry);\n    if (entry.kicker.startsWith('🔔')) setTimeout(guidePump, 0); else guidePump();"],
    ["    const g = guideQueue.shift();\n", `    let g = guideQueue.shift();
    const gop = g.kicker.startsWith('🔔') ? [g].concat(guideQueue.filter((x) => x.kicker.startsWith('🔔'))) : [];
    if (gop.length > 1) {
      for (const x of gop.slice(1)) guideQueue.splice(guideQueue.indexOf(x), 1);
      g = { kicker: '🔔 Mở khóa', title: gop.length + ' lối chơi mới', body: gop.map((x) => '<p><b>' + esc(x.title) + '</b></p>' + x.body).join('') };
    }
`],
    // Trận Yêu Vương thế giới và tiên minh dùng máu giả 1e15 chỉ để tính sát thương: hiện sát thương đã gây thay cho máu
    ["    $('battleEnemyHpText').textContent = fmt(Math.max(0, ehp)) + ' / ' + fmt(maxE);",
     "    $('battleEnemyHpText').textContent = maxE === 1e15 ? 'Đã gây ' + fmt(maxE - Math.max(0, ehp)) + ' sát thương' : fmt(Math.max(0, ehp)) + ' / ' + fmt(maxE);"],
    ["      return '<p class=\"result-title\">战斗失败</p>' + base +",
     "      if (b.result.enemyHp === 1e15) return '<p class=\"result-title\">Xong một lượt đánh</p>' + base + '<p>Sát thương đã trừ vào thanh máu chung.</p>';\n      return '<p class=\"result-title\">战斗失败</p>' + base +"],
    // Mức gốc 0.06 gần như không nghe được trên loa điện thoại. 0.3125 vẫn chừa chỗ cho vài nốt chồng nhau, không vỡ tiếng.
    ["Math.max(0.0002, 0.06 * vol)", "Math.max(0.0002, 0.3125 * vol)"],
    // Mở hạp tự động 60 giây mới lưu một lần, máy tắt ngang là mất cả phút
    ["    if (opened > 0 && now - lastSave > 60000) {", "    if (opened > 0 && now - lastSave > 15000) {"],
    // Bản một người: lúc đóng hay tải lại trang phải lưu xong ngay, beacon đọc Blob bất đồng bộ nên không kịp
    ["    if (!cloudOn || !cloudPending) return;\n    try {\n      if (navigator.sendBeacon) {",
     "    if (!cloudOn || !cloudPending) return;\n    if (window.__lxLuuNgay) { if (window.__lxLuuNgay(cloudPending)) cloudPending = null; return; }\n    try {\n      if (navigator.sendBeacon) {"],
    // Xuất bản sao lưu ngay sau thao tác: lần lưu còn chờ nhịp 5 giây, phải đẩy vào kho trước.
    // Đặt cạnh các listener đóng trang để chỉ có hook sau khi đã nạp xong bản lưu, không ghi bản trắng đè lên.
    ["  function persist() {", "  function persist(xuat = false) {"],
    ["      queueCloud(text); //", "      if (xuat) return text;\n      queueCloud(text); //"],
    ["    window.addEventListener('beforeunload', () => { save(); cloudFlushNow(); });",
     `    if (window.__lxLuuNgay) window.__lxDongBo = async (server) => {
      if (authSignedOut || offlineInFlight || !cloudOn || window.__lxDaXoa) return false;
      if (!document.hidden) state.lastSeen = Date.now();
      const text = persist(true);
      if (!text) return false;
      const pending = cloudPending;
      const out = await server.handle('POST', '/api/save/beacon', text);
      if (out.status !== 200) return false;
      if (cloudPending === pending) cloudPending = null;
      return true;
    };
    window.addEventListener('beforeunload', () => { save(); cloudFlushNow(); });`],
    // Gợi ý Mặc nhanh ở Tu luyện: tách phần chọn của autoEquip thành planEquip() để hai nơi dùng chung.
    // planEquip chỉ thử đồ rồi trả lại như cũ, không mặc, không lưu.
    ["  function autoEquip(silent) {", "  function planEquip(silent) {"],
    ["    if (!bestPlan) {", `    return { vowSkipped, before, bestPlan, bestPower };
  }

  let goiYDirty = true;
  let goiYPower, goiYOrdeal;
  function paintEquipHint() {
    if (document.hidden) return;
    const trang = document.querySelector('.tab-page.active[data-page="xiu"]');
    if (!trang) return;
    const power = realPower();
    if (!goiYDirty && power === goiYPower && state.ordeal.active === goiYOrdeal) return;
    goiYDirty = false;
    goiYPower = power;
    goiYOrdeal = state.ordeal.active;
    const plan = planEquip(true);
    let nut = document.getElementById('lhGoiY');
    if (!nut) {
      if (!plan?.bestPlan) return;
      const cho = trang.querySelector('.stage > p.muted');
      if (!cho) return;
      nut = document.createElement('button');
      nut.id = 'lhGoiY';
      nut.type = 'button';
      nut.className = 'mini';
      nut.addEventListener('click', () => chiToiNut('equip', 'autoEquip'));
      const hang = document.createElement('div');
      hang.className = 'lh-toc-do';
      cho.before(hang);
      hang.append(cho, nut);
    }
    nut.hidden = !plan?.bestPlan;
    if (!nut.hidden) nut.textContent = 'Xem Mặc nhanh\\n+' + fmt(plan.bestPower - plan.before) + ' chiến lực ›';
  }

  function chiToiNut(tab, id) {
    setTopTab(tab, pageDir(tab));
    const nut = $(id);
    const bang = nut.closest('.panel');
    if (bang) bang.classList.remove('folded');
    nut.scrollIntoView({ block: 'center' });
    nut.focus({ preventScroll: true });
    nut.classList.add('lh-chi');
    setTimeout(() => nut.classList.remove('lh-chi'), 2500);
  }

  function autoEquip(silent) {
    const plan = planEquip(silent);
    if (!plan) return 0;
    const { vowSkipped, before, bestPlan, bestPower } = plan;
    if (!bestPlan) {`],
    // Dùng nhịp vẽ sẵn có. Đổi túi hoặc trang bị thì đánh dấu cần tính lại, kể cả khi túi đầy.
    ["    bagDirty = false;", "    bagDirty = false;\n    goiYDirty = true;"],
    ["  function setTopTab(name, dir) {", "  function setTopTab(name, dir) {\n    if (name === 'xiu') queueMicrotask(paintEquipHint);"],
    // Gợi ý đột phá ở header, thấy được từ mọi tab. Theo đúng trạng thái breakBtn vừa vẽ, chỉ dẫn tới chứ không bấm hộ.
    ["      $('breakBtn').disabled = !enough;\n    }\n", "      $('breakBtn').disabled = !enough;\n    }\n    paintBreakHint();\n"],
    ["  function renderNow() {\n", `  function paintBreakHint() {
    const khoa = $('breakBtn').disabled;
    let nut = document.getElementById('lhDotPha');
    if (!nut) {
      if (khoa) return;
      const cho = document.querySelector('.top .brand');
      if (!cho) return;
      nut = document.createElement('button');
      nut.id = 'lhDotPha';
      nut.type = 'button';
      nut.className = 'mini';
      nut.textContent = 'Xem đột phá ›';
      nut.title = 'Đủ tu vi, xem cảnh giới kế tiếp';
      nut.addEventListener('click', () => chiToiNut('xiu', 'breakBtn'));
      cho.after(nut);
    }
    if (nut.hidden !== khoa) nut.hidden = khoa;
  }

  function renderNow() {
    paintEquipHint();
`],
    // Tín hiệu ngắn nhận trang bị hiếm (Địa/Thiên/Tiên phẩm) từ hạp: chỉ báo khi addItem giữ lại, gộp lượt mở hàng loạt, không thêm âm.
    ["  function openBox(opts) {", `  const hiemCho = [];
  let hiemTimer, hiemCap = -1;

  // Gộp các hạp cùng nhịp, bỏ món bị thay thế khi túi đầy.
  function queHiemHap(item) {
    hiemCho.push(item);
    if (hiemCho.length === 1) queueMicrotask(flushHiemHap);
  }

  function flushHiemHap() {
    const items = hiemCho.splice(0).filter(it => state.bag.includes(it));
    if (!items.length || document.hidden || document.querySelector('.modal.show')) return;
    const wrap = document.querySelector('.tab-page.active[data-page="xiu"] .stage .box-wrap');
    if (!wrap) return;
    const best = items.reduce((a, b) => a.r > b.r || (a.r === b.r && itemPower(a) >= itemPower(b)) ? a : b);
    if (best.r <= hiemCap) return;
    let el = document.getElementById('lhHiemBao');
    if (!el) {
      el = document.createElement('div');
      el.id = 'lhHiemBao';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      const pham = document.createElement('span');
      pham.className = 'lh-hiem-pham';
      const ten = document.createElement('span');
      ten.className = 'lh-hiem-ten';
      el.append(pham, ten);
      wrap.append(el);
    }
    el.firstChild.textContent = RARITIES[best.r].name;
    el.lastChild.textContent = best.name + (items.length > 1 ? ' (+' + (items.length - 1) + ' món hiếm)' : '');
    wrap.dataset.hiem = String(best.r);
    el.hidden = false;
    hiemCap = best.r;
    clearTimeout(hiemTimer);
    hiemTimer = setTimeout(() => {
      el.hidden = true;
      hiemCap = -1;
      wrap.removeAttribute('data-hiem');
    }, best.r >= 5 ? 3000 : 2400);
  }

  function openBox(opts) {`],
    [`    if (drop) {
      state.counts[ri]++;
      if (ri > state.best) state.best = ri;
      addItem(item);
    }`,
     `    if (drop) {
      state.counts[ri]++;
      if (ri > state.best) state.best = ri;
      const added = addItem(item);
      if (added && added.kept && ri >= 3) queHiemHap(item);
    }`],

  ],
  'server/battle.js': NAMES,
  // Tên Việt dài hơn tên Trung, nới trần độ dài
  'server/saves.js': [
    ["it.name.length > 40", "it.name.length > 100"],
    ["k.length > 24 || !isInt(data.bestiary[k]", "k.length > 80 || !isInt(data.bestiary[k]"],
    ["data.title.length > 40", "data.title.length > 100"],
  ],
  'server/social.js': [
    ["/^[\\u4e00-\\u9fa5A-Za-z0-9]{2,8}$/", NAME_RE],
    ["n >= 1e4 ? Math.round(n / 1e4) + ' 万' : String(n)",
     "n >= 1e6 ? String(Math.round(n / 1e4) / 100).replace('.', ',') + ' triệu' : String(Math.round(n)).replace(/\\B(?=(\\d{3})+$)/g, '.')"],
  ],
  'server/auth.js': [
    ["const USERNAME_RE = /^[A-Za-z0-9_\\u4e00-\\u9fa5]{2,16}$/", `const USERNAME_RE = ${NAME_RE}`],
    ["const DISPLAY_NAME_RE = /^[A-Za-z0-9_\\u4e00-\\u9fa5]{2,16}$/", `const DISPLAY_NAME_RE = ${NAME_RE}`],
  ],
  'local/src/server.js': [["/^[A-Za-z0-9_\\u4e00-\\u9fa5]{2,16}$/", NAME_RE]],
  'login.js': [["/^[A-Za-z0-9_\\u4e00-\\u9fa5]{2,16}$/", NAME_RE]],
  // Từ cấm chữ Latin phải so nguyên từ, không thì "Diệu" hay "class" cũng dính
  'server/moderation.js': [
    ["const BANNED_WORDS = loadWords();",
     `const TU_CAM_VIET = ['địt', 'đụ', 'lồn', 'cặc', 'buồi', 'đéo', 'đĩ', 'đĩ mẹ', 'địt mẹ', 'đụ má', 'dit me', 'ditme', 'du ma', 'duma', 'dcm', 'dkm', 'dmm', 'đmm', 'vcl', 'vkl', 'clgt'];
const LATIN = /^[\\x00-\\x7f]+$/;
const TAT_CA = loadWords();
const BANNED_WORDS = TAT_CA.filter((w) => !LATIN.test(w));
const TU_LATIN = TAT_CA.filter((w) => LATIN.test(w) && (w.length > 3 || w === 'sex')).concat(TU_CAM_VIET);`],
    ["  for (const w of hits) {",
     `  const tung = ' ' + String(text || '').normalize('NFC').toLowerCase().replace(/[^\\p{L}\\p{N}]+/gu, ' ').trim() + ' ';
  for (const w of TU_LATIN) if (tung.includes(' ' + w + ' ')) hits.push(w);
  for (const w of hits) {`],
  ],
  // Xóa dữ liệu: trang nhúng chặn hộp confirm nên hỏi bằng bấm hai lần, và chặn lần ghi cuối lúc tải lại
  'local/src/ui.js': [
    // Nút Bản lưu nằm trong header cạnh cài đặt; trang không có header mới để nổi ở góc như cũ
    ["  document.body.appendChild(btn);\n", "  const caiDat = document.getElementById('setOpenBtn');\n  if (caiDat) caiDat.before(btn);\n  else document.body.appendChild(btn);\n"],
    [/ {4}if \(!window\.confirm\('清空本地数据？[^\n]*\)\) return;\n/,
     `    if (!$('lxWipe').dataset.chac) {
      $('lxWipe').dataset.chac = '1';
      status.textContent = 'Toàn bộ tiến độ trong trình duyệt này sẽ mất và không lấy lại được. Nên xuất bản sao lưu trước. Bấm nút xóa lần nữa để xóa.';
      setTimeout(() => { delete $('lxWipe').dataset.chac; }, 8000);
      return;
    }
`],
    ["      localStorage.removeItem('lx_local_db_v1');\n", "      globalThis.__lxDaXoa = true;\n      await xoaKhoDoi();\n      localStorage.removeItem('lx_local_db_v1');\n"],
    // Nhập bản lưu: ghi ngay rồi khóa ghi, không thì lần lưu lúc tải lại đè tiến độ cũ lên bản vừa nhập
    ["import { b64encode, b64decode, flushNow } from './persist.js';", "import { b64encode, b64decode, flushNow, flushSync, xoaKhoDoi } from './persist.js';"],
    // Ghi không được (hết hạn mức) thì trả kho về như cũ và không tải lại, kẻo tưởng đã nhập
    ["    $('lxImportDo').onclick = async () => {\n", "    $('lxImportDo').onclick = async () => {\n      const cu = db.exportBytes();\n"],
    ["      await flushNow(db);\n      location.reload();",
     "      if (!flushSync(db) && !(await flushNow(db))) {\n        db.importBytes(cu);\n        status.textContent = 'Không ghi được bản nhập vào trình duyệt (có thể hết dung lượng). Tiến độ cũ vẫn giữ nguyên.';\n        return;\n      }\n      globalThis.__lxDaXoa = true;\n      location.reload();"],
    // Chỉ cho xác nhận lần chọn mới nhất, kể cả khi đọc tệp lỗi hoặc về muộn.
    ["    if (!f) return;", `    if (!f) return;
    const lan = doiBanNhap();
    $('lxImportFile').value = '';`],
    ["      acceptImport(await f.text());", `      const text = await f.text();
      if (lan === lanNhap) acceptImport(text);`],
    ["    } catch (e) {\n      status.textContent = '读取文件失败", "    } catch (e) {\n      if (lan !== lanNhap) return;\n      status.textContent = '读取文件失败"],
    ["    $('lxImportFile').value = '';\n  });", "  });"],
    ["    if ($('lxImportText').value.trim())", "    doiBanNhap();\n    if ($('lxImportText').value.trim())"],
    ["  function acceptImport(text) {", `  let lanNhap = 0;
  function doiBanNhap() {
    $('lxImportRow').hidden = true;
    $('lxImportDo').onclick = null;
    status.textContent = '';
    return ++lanNhap;
  }
  function acceptImport(text) {`],
    ["  function backupJson() {", `  async function backupJson() {
    if (!globalThis.__lxDongBo || !(await globalThis.__lxDongBo(server))) {
      status.textContent = 'Chưa thể xuất tiến độ mới nhất. Giữ trang này mở, kiểm tra các tab khác và thử lại.';
      return null;
    }
    if (!flushSync(db)) await flushNow(db);`],
    ["$('lxExportFile').addEventListener('click', () => {", "$('lxExportFile').addEventListener('click', async () => {"],
    ["    const blob = new Blob([backupJson()]", "    const text = await backupJson();\n    if (!text) return;\n    const blob = new Blob([text]"],
    ["    const text = backupJson();", "    const text = await backupJson();\n    if (!text) return;"],
  ],
  'local/src/persist.js': [
    // Chrome gom và hoãn ghi localStorage xuống đĩa tới cả phút, trình duyệt bị tắt ngang là mất đoạn đó.
    // IndexedDB ghi ngay, nên giữ thêm một bản ở đó, lúc mở lấy bản mới hơn. Dấu KEY_LUC mang giờ ghi kèm mã băm
    // của bản lưu: không khớp tức là bản cũ của game đã ghi sau (lúc lùi phiên bản), khi đó tin localStorage.
    // Còn dấu mà mất bản lưu tức là đã cố ý xóa. Xóa thì ghi bia mộ (text null) vào kho đôi, không chỉ gỡ bản ghi,
    // vì lệnh xóa ở localStorage cũng có thể bị Chrome đánh rơi.
    ["// ---------- 读档 ----------", `const KEY_LUC = KEY + '.luc';
let lucCuoi = 0, khoTreo = false;

function dau(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return text.length + ':' + (h >>> 0).toString(36);
}

// Giờ ghi luôn tăng, kể cả khi đồng hồ máy bị vặn lùi
function lucMoi() {
  lucCuoi = Math.max(Date.now(), lucCuoi + 1);
  return lucCuoi;
}

function khoDoi(viec, cho = 2000) {
  return new Promise((xong) => {
    const h = setTimeout(() => xong('treo'), cho);
    const ra = (v) => { clearTimeout(h); xong(v); };
    try {
      const mo = indexedDB.open('lx_local_kho_doi', 1);
      mo.onupgradeneeded = () => mo.result.createObjectStore('luu');
      mo.onerror = () => ra(null);
      mo.onsuccess = () => {
        try {
          const db = mo.result;
          const tx = db.transaction('luu', 'readwrite');
          const yc = viec(tx.objectStore('luu'));
          tx.oncomplete = () => { db.close(); ra(yc.result === undefined ? null : yc.result); };
          tx.onabort = () => { db.close(); ra(null); };
        } catch (e) { ra(null); }
      };
    } catch (e) { ra(null); }
  });
}

function ghiKhoDoi(text) {
  const luc = lucMoi();
  try { localStorage.setItem(KEY_LUC, luc + '|' + dau(text)); } catch (e) { /* hết chỗ: vẫn còn kho kia */ }
  // Lúc mở chưa đọc được kho đôi thì phiên này không ghi vào đó, kẻo đè mất bản mới hơn đang nằm bên trong
  if (!khoTreo) khoDoi((k) => k.put({ luc, text }, KEY));
}

export async function xoaKhoDoi() {
  const luc = lucMoi();
  try { localStorage.setItem(KEY_LUC, luc + '|xoa'); } catch (e) { /* bỏ qua */ }
  await khoDoi((k) => k.put({ luc, text: null }, KEY));
}

async function banMoiHon(text) {
  const ghi = localStorage.getItem(KEY_LUC);
  const b = await khoDoi((k) => k.get(KEY), ghi ? 8000 : 2000);
  const m = (ghi || '').split('|');
  lucCuoi = Math.max(Number(m[0]) || 0, (b && b.luc) || 0);
  if (b === 'treo') { khoTreo = true; return text; }
  if (!b || !b.luc) return text;
  if (!text) return ghi ? null : b.text;
  return m[1] === dau(text) && b.luc > Number(m[0]) ? b.text : text;
}

// ---------- 读档 ----------`],
    ["  if (!text) return null;\n  if (text.startsWith('gz1:')) {", "  text = await banMoiHon(text);\n  if (!text) return null;\n  if (text.startsWith('gz1:')) {"],
    // Nén gzip là bất đồng bộ, trang đóng trước khi nén xong thì mất. flushSync ghi thẳng bản chưa nén;
    // lần ghi nén nào bắt đầu trước đó phải bỏ, kẻo đè dữ liệu cũ lên. Lần lưu thường sau đó tự nén lại.
    ["export async function flushNow(dbSync) {", `let lanGhiNgay = 0;

export function flushSync(dbSync) {
  if (globalThis.__lxDaXoa) return false;
  if (flushTimer) { clearTimeout(flushTimer); flushTimer = 0; }
  try {
    const ban = 'raw1:' + b64encode(dbSync.exportBytes());
    localStorage.setItem(KEY, ban);
    ghiKhoDoi(ban);
    lanGhiNgay++;
    return true;
  } catch (e) {
    console.error('[local-persist] flushSync failed', e);
    return false;
  }
}

export async function flushNow(dbSync) {
  const lan = lanGhiNgay;`],
    ["    localStorage.setItem(KEY, text);", "    if (globalThis.__lxDaXoa) return false;\n    if (lan !== lanGhiNgay) return true;\n    localStorage.setItem(KEY, text);\n    ghiKhoDoi(text);"],
  ],
  'local/src/boot.js': [
    // Trình duyệt không có WebAssembly (giả lập MuMu, iPhone bật chế độ phong tỏa): nạp bản sql.js thuần JS, cùng phiên bản 1.13.0, chậm hơn nhưng chơi được
    ["  if (typeof initSqlJs !== 'function')", `  if (typeof WebAssembly === 'undefined') await new Promise((ok, hong) => {
    const s = document.createElement('script');
    s.src = 'local/vendor/sql-asm.js';
    s.onload = ok;
    s.onerror = () => hong(new Error('sql-asm.js'));
    document.body.appendChild(s);
  });
  if (typeof initSqlJs !== 'function')`],
    // Đóng trang: nén gzip không kịp xong, ghi thẳng; không được (hết hạn mức) mới thử bản nén
    ["window.addEventListener('pagehide', () => { persist.flushNow(server.db); });",
     "window.addEventListener('pagehide', () => { if (!persist.flushSync(server.db)) persist.flushNow(server.db); });"],
    // Vừa nhập bản lưu hoặc vừa xóa: trang sắp tải lại, bỏ lần lưu cuối của tiến độ cũ kẻo sổ báo "thụt lùi"
    ["  const handle = async (method, url, rawBody) => {\n", "  const handle = async (method, url, rawBody) => {\n    if (g.__lxDaXoa) return new Promise(() => {});\n"],
    // Đặt lại dữ liệu: game tải lại trang ngay sau khi có trả lời, nên phải ghi xong trước khi trả lời
    ["    persist.scheduleSave(server.db); //", "    if (/^\\/api\\/reset/.test(url) && out.status === 200) persist.flushSync(server.db);\n    persist.scheduleSave(server.db); //"],
    ["  installShims({ ready, handle });\n", `  installShims({ ready, handle });
  // game.js gọi lúc ẩn hoặc đóng trang. server.handle chạy xong phần ghi vào kho trước lần await đầu tiên.
  g.__lxLuuNgay = (text) => {
    if (g.__lxDaXoa) return true;
    server.handle('POST', '/api/save/beacon', text).catch(() => {});
    return persist.flushSync(server.db);
  };
`],
  ],
};

// Câu chỉ đúng với bản nhiều người (tiến độ nằm trên máy chủ): thay trong dist/vi sau khi dịch, dist/vi-server giữ nguyên
export const MOT_NGUOI = {
  'index.html': [
    // Ảnh và câu giới thiệu khi gửi link qua Zalo, Facebook. Cần địa chỉ đầy đủ nên ghi thẳng nhà của game
    ['  <link rel="icon" type="image/svg+xml"', `  <meta name="description" content="Game tu tiên mở hạp: nhặt trang bị, đột phá, phi thăng. Chơi ngay trên trình duyệt, không cần tài khoản.">
  <meta property="og:type" content="website">
  <meta property="og:url" content="https://linhhap.retrohaven.org/">
  <meta property="og:title" content="Linh Hạp Kỷ Nguyên">
  <meta property="og:description" content="Game tu tiên mở hạp: nhặt trang bị, đột phá, phi thăng. Chơi ngay trên trình duyệt, không cần tài khoản.">
  <meta property="og:image" content="https://linhhap.retrohaven.org/assets/linhhap/chia-se.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <link rel="icon" type="image/svg+xml"`],
    ['Bảng “Bản lưu” ở góc dưới bên trái cho phép', 'Nút “Bản lưu” cạnh nút cài đặt ở đầu trang cho phép'],
    ['Tiến độ lưu trên máy chủ · đổi thiết bị, đăng nhập cùng tài khoản là tự khôi phục',
     'Tiến độ lưu trong trình duyệt này · đổi máy thì bấm “Bản lưu” cạnh nút cài đặt để xuất rồi nhập'],
    ['Đặt lại sẽ xóa sạch tiến độ trên máy và trên máy chủ, không thể khôi phục.',
     'Đặt lại sẽ xóa sạch tiến độ trong trình duyệt này, không thể khôi phục. Nên xuất tệp sao lưu trước.'],
  ],
  'game.js': [
    ['Bản lưu trên máy chủ và sổ sách cũng bị xóa, thao tác này không thể hoàn tác.',
     'Mọi thứ đã lưu trong trình duyệt này sẽ bị xóa, thao tác này không thể hoàn tác.'],
    [/<p><b>[^<]*<\/b>: [^<]*(?:máy chủ|đám mây)[^<]*<\/p>/,
     '<p><b>Trò chơi tự lưu trong trình duyệt này.</b> Trước khi đổi máy hoặc xóa dữ liệu, bấm “Bản lưu” để tải tệp về.</p>'],
  ],
};

// Số lẻ hiện ra màn hình: dấu chấm thành dấu phẩy. Bỏ qua số đưa vào CSS, data-* và chỗ đã qua trim().
const soLe = (src) => src.split('\n').map((d) => /setProperty|style\.transform|data-[wh]="|trim\(/.test(d) ? d
  : d.replace(/\.toFixed\([12]\)(\.replace\(\/\\\.0\$\/, ''\))?/g, (m) => m + ".replace('.', ',')")
    .replace(/\(?Math\.round\((?:MODE|WILD)_SET_RATE \* 1000\) \/ 10\)?/g, (m) => `String(${m.startsWith('(') ? m : m.replace(/\)$/, '')}).replace('.', ',')`)).join('\n');

export function applyCode(src, file) {
  for (const [from, to] of CODE[file] || []) {
    const n = from instanceof RegExp ? (src.match(new RegExp(from.source, 'g')) || []).length : src.split(from).length - 1;
    if (n !== 1) throw new Error(`${file}: đoạn cần vá có ${n} lần, phải đúng 1. Thượng nguồn đã sửa chỗ này, xem lại i18n/code.mjs:\n${from}`);
    src = src.replace(from, () => to);
  }
  if (file === 'game.js') src = soLe(src);
  return src;
}

export const CSS = [
  [/"PingFang SC", "Microsoft YaHei", "Segoe UI", sans-serif/g, '"Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'],
  [/"Songti SC", "STSong", "Noto Serif SC", serif/g, '"Palatino Linotype", "Noto Serif", "Times New Roman", serif'],
  [/content: "锁"/g, 'content: "Khóa"'],
  [/content: "战力 "/g, 'content: "CL "'],
];
