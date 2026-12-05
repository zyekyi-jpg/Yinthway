// ===== Settings & Backup =====
function syncFamilyHealthUI() {
  const fam = store.familyHealth || {};
  if (document.getElementById('famFatherBlood')) document.getElementById('famFatherBlood').value = fam.fatherBlood || 'မသိရသေး';
  if (document.getElementById('famMotherBlood')) document.getElementById('famMotherBlood').value = fam.motherBlood || 'မသိရသေး';
  if (document.getElementById('famDrugAllergy')) document.getElementById('famDrugAllergy').value = fam.drugAllergy || '';
}

function saveFamilyHealthInfo() {
  store.familyHealth = {
    fatherBlood: document.getElementById('famFatherBlood')?.value || 'မသိရသေး',
    motherBlood: document.getElementById('famMotherBlood')?.value || 'မသိရသေး',
    drugAllergy: document.getElementById('famDrugAllergy')?.value.trim() || ''
  };
  saveStore();
  showToast('👨‍👩‍👧 မိသားစု ကျန်းမာရေးအချက်အလက် သိမ်းဆည်းပြီးပါပြီ');
}

function openSettings() {
  renderSnapshotUI();
  syncFamilyHealthUI();
  const _ab = document.getElementById('autoBackupToggle');
  if (_ab) _ab.checked = store.settings.autoBackup !== false;
  syncNotificationToneUI();
  applySettingsUI();
  applyV10DisplaySettings();
  document.getElementById('settingsModal').classList.add('open');
}
function closeSettings() {
  document.getElementById('settingsModal').classList.remove('open');
}

function toggleDarkMode() {
  store.settings.dark = document.getElementById('darkToggle').checked;
  saveStore();
  applySettingsUI();
  applyV10DisplaySettings();
  renderGrowth();
  renderDaily();
}

function setWeightUnit(unit) {
  store.settings.weightUnit = unit;
  saveStore();
  applySettingsUI();
  applyV10DisplaySettings();
  renderGrowth();
  updateDoseHint();
}
function setLengthUnit(unit) {
  store.settings.lengthUnit = unit;
  saveStore();
  applySettingsUI();
  applyV10DisplaySettings();
  renderGrowth();
}


// ===== Baby Expense & Budget Tracker =====
function addExpenseLog() {
  const child = getActiveChild();
  if (!child) return;
  const category = document.getElementById('expCat').value;
  const amount = parseFloat(document.getElementById('expAmount').value);
  const date = document.getElementById('expDate').value || getLocalDateStr();
  const note = document.getElementById('expNote').value.trim();

  if (isNaN(amount) || amount <= 0) {
    alert('ကုန်ကျငွေ ပမာဏ မှန်ကန်စွာ ဖြည့်ပါ။');
    return;
  }
  child.expenseLogs = child.expenseLogs || [];
  child.expenseLogs.unshift({ id: 'exp_' + Date.now(), date, category, amount, note });
  saveStore();
  document.getElementById('expAmount').value = '';
  document.getElementById('expNote').value = '';
  renderExpenses();
  renderSafetyChecklist();
  renderAntibioticCourses();
  evaluateSymptomGuide();
  renderTwinComparisonAndRoutine();
  renderRecipeStoryLibrary();
  calculateSafeMedDose();
  renderMonthlyCalendar();
  renderScheduledAlarms();
  refreshTargetedSuite();
  showToast(`💰 အသုံးစရိတ် (${amount.toLocaleString()} ကျပ်) သိမ်းပြီးပါပြီ`);
}

function deleteExpenseLog(id) {
  if (!confirm('ဤအသုံးစရိတ် မှတ်တမ်းကို ဖျက်ရန် သေချာပါသလား?')) return;
  const child = getActiveChild();
  child.expenseLogs = (child.expenseLogs || []).filter(e => e.id !== id);
  saveStore();
  renderExpenses();
  renderSafetyChecklist();
  renderAntibioticCourses();
  evaluateSymptomGuide();
  renderTwinComparisonAndRoutine();
  renderRecipeStoryLibrary();
  calculateSafeMedDose();
  renderMonthlyCalendar();
  renderScheduledAlarms();
  refreshTargetedSuite();
}

function renderExpenses() {
  const child = getActiveChild();
  if (!child) return;
  const logs = child.expenseLogs || [];
  const thisMonth = getLocalDateStr().slice(0, 7);
  const monthLogs = logs.filter(e => e.date.startsWith(thisMonth));
  const monthTotal = monthLogs.reduce((s, e) => s + (e.amount || 0), 0);

  const badge = document.getElementById('monthlyExpenseBadge');
  if (badge) badge.textContent = `ဒီလ: ${monthTotal.toLocaleString()} ကျပ်`;

  const catTotals = {};
  monthLogs.forEach(e => {
    catTotals[e.category] = (catTotals[e.category] || 0) + e.amount;
  });
  const breakBox = document.getElementById('expenseBreakdownBox');
  if (breakBox) {
    const keys = Object.keys(catTotals);
    breakBox.innerHTML = keys.length === 0 ? '' : `<div class="expense-summary-pills">${keys.map(k => `<span class="exp-pill">${k}: ${catTotals[k].toLocaleString()} ကျပ်</span>`).join('')}</div>`;
  }

  const listEl = document.getElementById('expenseList');
  if (!listEl) return;
  listEl.innerHTML = logs.length === 0 ? '' : logs.slice(0, 15).map(e => `
    <div class="list-item">
      <div>
        <div style="font-weight:700; font-size:0.86rem;">${e.category} · <span style="color:var(--primary);">${e.amount.toLocaleString()} ကျပ်</span></div>
        <div style="font-size:0.78rem; color:var(--muted);">${e.date}${e.note ? ' — ' + e.note : ''}</div>
      </div>
      <button class="btn-sm" style="background:#fee2e2; color:var(--danger);" onclick="deleteExpenseLog('${e.id}')">ဖျက်</button>
    </div>`).join('');
}

// ===== .ICS Calendar Export for Vaccines & Doctor Follow-ups =====
function exportVaccinesToICS() {
  const child = getActiveChild();
  if (!child) return;
  let lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//YinthwayHmatTan//Myanmar BabyCare v5//MY',
    'CALSCALE:GREGORIAN'
  ];

  const formatICSDate = (dateStr) => dateStr.replace(/-/g, '');

  MYANMAR_VACCINES.forEach(v => {
    if (child.vaccinesDone[v.id]) return;
    const due = addMonthsToDate(child.dob, v.ageMonths);
    const dt = formatICSDate(due);
    lines.push(
      'BEGIN:VEVENT',
      `UID:${child.id}-${v.id}@yinthwayhmattan`,
      `DTSTART;VALUE=DATE:${dt}`,
      `DTEND;VALUE=DATE:${dt}`,
      `SUMMARY:💉 ${child.name} - ကာကွယ်ဆေးထိုးရန် (${v.ageLabel})`,
      `DESCRIPTION:${v.name} ထိုးရမည့်ရက်စွဲ ဖြစ်ပါသည်။`,
      'BEGIN:VALARM',
      'TRIGGER:-P1D',
      'ACTION:DISPLAY',
      'DESCRIPTION:မနက်ဖြန် ကာကွယ်ဆေးထိုးရန် ရှိပါသည်',
      'END:VALARM',
      'END:VEVENT'
    );
  });

  (child.doctorVisits || []).forEach(doc => {
    if (!doc.followup) return;
    const dt = formatICSDate(doc.followup);
    lines.push(
      'BEGIN:VEVENT',
      `UID:${doc.id}-followup@yinthwayhmattan`,
      `DTSTART;VALUE=DATE:${dt}`,
      `DTEND;VALUE=DATE:${dt}`,
      `SUMMARY:🩺 ${child.name} - ဆေးခန်းပြန်ပြရန် (${doc.docName || 'ဆေးခန်း'})`,
      `DESCRIPTION:${doc.diag || 'ဆရာဝန် ရက်ချိန်း'}`,
      'END:VEVENT'
    );
  });

  lines.push('END:VCALENDAR');
  triggerAndroidSafeDownload(lines.join('\r\n'), 'text/calendar', `${child.name}-vaccines-calendar.ics`);
  showToast('📅 ပြက္ခဒိန် (.ICS) ဖိုင် ထုတ်ပြီးပါပြီ! ဖွင့်ပြီး Calendar ထဲ Save ပါ');
}


// Deterministic 2D Matrix QR-style Encoder for Offline Visual Transfer

// ===== Pure-JS Standard QR Code Generator (Version 1-18, Error Correction L) =====
const QRGen = (function() {
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];

  function gfMul(a, b) {
    return (a === 0 || b === 0) ? 0 : EXP[LOG[a] + LOG[b]];
  }

  function rsGeneratorPoly(deg) {
    let poly = [1];
    for (let i = 0; i < deg; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsEncode(data, ecLen) {
    const gen = rsGeneratorPoly(ecLen);
    const res = new Array(data.length + ecLen).fill(0);
    for (let i = 0; i < data.length; i++) res[i] = data[i];
    for (let i = 0; i < data.length; i++) {
      const coef = res[i];
      if (coef !== 0) {
        for (let j = 0; j < gen.length; j++) res[i + j] ^= gfMul(gen[j], coef);
      }
    }
    return res.slice(data.length);
  }

  const VERSIONS = [
    [1, 26, 7, 1, []], [2, 44, 10, 1, [6, 18]], [3, 70, 15, 1, [6, 22]],
    [4, 100, 20, 1, [6, 26]], [5, 134, 26, 1, [6, 30]], [6, 172, 18, 2, [6, 34]],
    [7, 196, 20, 2, [6, 22, 38]], [8, 242, 24, 2, [6, 24, 42]], [9, 292, 30, 2, [6, 26, 46]],
    [10, 346, 18, 4, [6, 28, 50]], [11, 404, 20, 4, [6, 30, 54]], [12, 466, 24, 4, [6, 32, 58]],
    [13, 532, 26, 4, [6, 34, 62]], [14, 581, 30, 4, [6, 26, 46, 66]], [15, 655, 22, 6, [6, 26, 48, 70]],
    [16, 733, 24, 6, [6, 26, 50, 74]], [17, 815, 28, 6, [6, 30, 54, 78]], [18, 901, 30, 6, [6, 30, 56, 82]]
  ];

  function encode(text) {
    const bytes = new TextEncoder().encode(text);
    let chosen = VERSIONS[VERSIONS.length - 1];
    for (const v of VERSIONS) {
      const dataCap = v[1] - v[2] * v[3];
      const headerBytes = v[0] <= 9 ? 2 : 3;
      if (bytes.length + headerBytes <= dataCap) { chosen = v; break; }
    }
    const [ver, totalCw, ecPerBlock, numBlocks, align] = chosen;
    const dataCap = totalCw - ecPerBlock * numBlocks;
    const maxBytes = dataCap - (ver <= 9 ? 2 : 3);
    const payload = bytes.slice(0, maxBytes);

    const bits = [];
    const pushBits = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1); };
    pushBits(0b0100, 4);
    pushBits(payload.length, ver <= 9 ? 8 : 16);
    for (const b of payload) pushBits(b, 8);
    pushBits(0, Math.min(4, dataCap * 8 - bits.length));
    while (bits.length % 8 !== 0) bits.push(0);

    const dataCw = [];
    for (let i = 0; i < bits.length; i += 8) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      dataCw.push(b);
    }
    const pads = [0xec, 0x11];
    let pIdx = 0;
    while (dataCw.length < dataCap) { dataCw.push(pads[pIdx % 2]); pIdx++; }

    const shortBlocks = numBlocks - (dataCap % numBlocks);
    const shortLen = Math.floor(dataCap / numBlocks);
    const blocks = [], ecBlocks = [];
    let offset = 0;
    for (let b = 0; b < numBlocks; b++) {
      const bLen = shortLen + (b >= shortBlocks ? 1 : 0);
      const slice = dataCw.slice(offset, offset + bLen);
      offset += bLen;
      blocks.push(slice);
      ecBlocks.push(rsEncode(slice, ecPerBlock));
    }

    const finalCw = [];
    const maxBlockLen = shortLen + (shortBlocks < numBlocks ? 1 : 0);
    for (let i = 0; i < maxBlockLen; i++) {
      for (let b = 0; b < numBlocks; b++) if (i < blocks[b].length) finalCw.push(blocks[b][i]);
    }
    for (let i = 0; i < ecPerBlock; i++) {
      for (let b = 0; b < numBlocks; b++) finalCw.push(ecBlocks[b][i]);
    }

    const size = ver * 4 + 17;
    const mod = Array.from({ length: size }, () => new Int8Array(size));
    const isFunc = Array.from({ length: size }, () => new Uint8Array(size));
    const setFunc = (r, c, dark) => {
      if (r >= 0 && r < size && c >= 0 && c < size) { mod[r][c] = dark ? 1 : -1; isFunc[r][c] = 1; }
    };
    const drawFinder = (r0, c0) => {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          const inInner = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
          const onBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
          setFunc(r0 + dr, c0 + dc, inOuter && (onBorder || inInner));
        }
      }
    };
    drawFinder(0, 0); drawFinder(0, size - 7); drawFinder(size - 7, 0);
    for (let i = 0; i < align.length; i++) {
      for (let j = 0; j < align.length; j++) {
        const r = align[i], c = align[j];
        if (isFunc[r][c]) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) setFunc(r + dr, c + dc, Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0));
        }
      }
    }
    for (let i = 8; i < size - 8; i++) {
      if (!isFunc[6][i]) setFunc(6, i, i % 2 === 0);
      if (!isFunc[i][6]) setFunc(i, 6, i % 2 === 0);
    }
    setFunc(size - 8, 8, true);
    for (let i = 0; i < 9; i++) { if (!isFunc[8][i]) setFunc(8, i, false); if (!isFunc[i][8]) setFunc(i, 8, false); }
    for (let i = 0; i < 8; i++) { if (!isFunc[8][size - 1 - i]) setFunc(8, size - 1 - i, false); if (!isFunc[size - 1 - i][8]) setFunc(size - 1 - i, 8, false); }
    if (ver >= 7) {
      let rem = ver;
      for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >> 11) * 0x1f25);
      const vBits = (ver << 12) | rem;
      for (let i = 0; i < 18; i++) {
        const bit = ((vBits >> i) & 1) === 1;
        const r = Math.floor(i / 3), c = size - 11 + (i % 3);
        setFunc(r, c, bit); setFunc(c, r, bit);
      }
    }
    const allBits = [];
    for (const cw of finalCw) for (let b = 7; b >= 0; b--) allBits.push((cw >> b) & 1);
    let bitIdx = 0, upward = true;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < size; vert++) {
        const r = upward ? size - 1 - vert : vert;
        for (let dx = 0; dx < 2; dx++) {
          const c = right - dx;
          if (!isFunc[r][c]) {
            const rawBit = bitIdx < allBits.length ? allBits[bitIdx++] : 0;
            mod[r][c] = (rawBit ^ (((r + c) % 2 === 0) ? 1 : 0)) ? 1 : -1;
          }
        }
      }
      upward = !upward;
    }
    const fmt = 0x77c4;
    for (let i = 0; i <= 5; i++) setFunc(8, i, ((fmt >> i) & 1) === 1);
    setFunc(8, 7, ((fmt >> 6) & 1) === 1); setFunc(8, 8, ((fmt >> 7) & 1) === 1); setFunc(7, 8, ((fmt >> 8) & 1) === 1);
    for (let i = 9; i < 15; i++) setFunc(14 - i, 8, ((fmt >> i) & 1) === 1);
    for (let i = 0; i < 8; i++) setFunc(size - 1 - i, 8, ((fmt >> i) & 1) === 1);
    for (let i = 8; i < 15; i++) setFunc(8, size - 15 + i, ((fmt >> i) & 1) === 1);
    return { size, mod };
  }
  return { encode };
})();


// ===== Bilingual MY / EN Dictionary & Language Switcher (v10.0) =====
const I18N_DICT = {
  my: {
    appTitle: '👶 ရင်သွေးမှတ်တမ်း',
    btnSearch: '🔍 ရှာရန်',
    btnGuide: '📚 လမ်းညွှန်',
    btnAddChild: '+ ကလေး',
    btnReport: '📄 အစီရင်ခံစာ',
    navDaily: 'နေ့စဉ်မှတ်',
    navVaccines: 'ကာကွယ်ဆေး',
    navGrowth: 'ကြီးထွားမှု',
    navMilestones: 'ဖွံ့ဖြိုးမှု',
    navHealth: 'ကျန်းမာရေး',
    parentNoteTitle: '📌 မိဘအချင်းချင်း မှာကြားချက် (Parent Shift Note)',
    btnShareStatus: '📤 အခြေအနေပို့မည်',
    btnSave: 'သိမ်းမည်',
    twinBatchLabel: '👯 အမြွှာ / ကလေးအားလုံးအတွက် တစ်ပြိုင်နက် မှတ်တမ်းသွင်းမည် (Twin Batch Mode)',
    formulaCalcTitle: '🍼 နို့မှုန့်ဖျော်စပ်မှု တွက်ချက်စက် & မိခင်နို့လက်ကျန်',
    lblTargetWater: 'တိုက်လိုသည့် ရေပမာဏ (ml)',
    lblScoopRatio: '၁ ဇွန်းလျှင် ရေအချိုး',
    bmStashTitle: '🧊 ညှစ်သိမ်းထားသော မိခင်နို့ရည် လက်ကျန် (Breastmilk Stash)',
    safetyCheckTitle: '🛡️ အိမ်တွင်း ကလေးဘေးကင်းလုံခြုံရေး စစ်ဆေးမှု',
    symptomCheckerTitle: '🩺 လက္ခဏာ အမြန်စစ်ဆေးလမ်းညွှန် (Symptom & Poop Color Guide)',
    lblDarkMode: '🌙 အမှောင်မုဒ် (Dark Mode)',
    lblRedMode: '🔴 ညသန်းခေါင် အနီရောင်အလင်းမုဒ် (Red-Light Mode)',
    lblFontSize: '🔠 စာလုံးအရွယ်အစား (Font Size)',
    lblLanguage: '🌐 ဘာသာစကား (Language)',
    btnClose: 'ပိတ်မည်'
  },
  en: {
    appTitle: '👶 BabyCare Tracker',
    btnSearch: '🔍 Search',
    btnGuide: '📚 Care Guide',
    btnAddChild: '+ Child',
    btnReport: '📄 Report',
    navDaily: 'Daily Log',
    navVaccines: 'Vaccines',
    navGrowth: 'Growth',
    navMilestones: 'Milestones',
    navHealth: 'Health',
    parentNoteTitle: '📌 Parent Shift Handover Note',
    btnShareStatus: '📤 Share Status',
    btnSave: 'Save',
    twinBatchLabel: '👯 Log simultaneously for all children / twins (Batch Mode)',
    formulaCalcTitle: '🍼 Formula Mixing Calculator & Breastmilk Stash',
    lblTargetWater: 'Target Water Amount (ml)',
    lblScoopRatio: 'Water-to-Scoop Ratio',
    bmStashTitle: '🧊 Expressed Breastmilk Stash Inventory',
    safetyCheckTitle: '🛡️ Home Baby-Proofing Safety Checklist',
    symptomCheckerTitle: '🩺 Symptom & Baby Poop Color Guide',
    lblDarkMode: '🌙 Dark Mode',
    lblRedMode: '🔴 Midnight Red-Light Night Mode',
    lblFontSize: '🔠 Font Size',
    lblLanguage: '🌐 Language',
    btnClose: 'Close'
  }
};

function setAppLanguage(lang) {
  store.settings.lang = lang;
  saveStore();
  applyLanguageUI();
  renderAll();
  showToast(lang === 'en' ? '🌐 Switched to English' : '🌐 မြန်မာဘာသာသို့ ပြောင်းလဲပြီးပါပြီ');
}

function toggleAppLanguage() {
  const next = (store.settings?.lang === 'en') ? 'my' : 'en';
  setAppLanguage(next);
}

function applyLanguageUI() {
  const lang = store.settings?.lang || 'my';
  const dict = I18N_DICT[lang] || I18N_DICT.my;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) el.textContent = dict[key];
  });
  const topBtn = document.getElementById('langSwitchBtn');
  if (topBtn) topBtn.textContent = lang === 'en' ? '🌐 မြန်မာ' : '🌐 EN';
  document.getElementById('langMyBtn')?.classList.toggle('active', lang === 'my');
  document.getElementById('langEnBtn')?.classList.toggle('active', lang === 'en');
  applyDeepBilingualDOM(lang);
}

function toggleRedNightMode() {
  store.settings.redNight = document.getElementById('redNightToggle').checked;
  if (store.settings.redNight) {
    store.settings.dark = false;
  }
  saveStore();
  applyV10DisplaySettings();
}

function setAppFontSize(sz) {
  store.settings.fontSize = sz;
  saveStore();
  applyV10DisplaySettings();
}

function applyV10DisplaySettings() {
  const isRed = !!store.settings?.redNight;
  document.body.classList.toggle('red-night', isRed);
  if (isRed) document.body.classList.remove('dark');
  const redTog = document.getElementById('redNightToggle');
  if (redTog) redTog.checked = isRed;

  const isLarge = store.settings?.fontSize === 'large';
  document.documentElement.classList.toggle('font-large', isLarge);
  document.getElementById('fontNormalBtn')?.classList.toggle('active', !isLarge);
  document.getElementById('fontLargeBtn')?.classList.toggle('active', isLarge);
  applyLanguageUI();
}




function calculateFormulaScoops() {
  const water = parseFloat(document.getElementById('calcWaterMl')?.value) || 0;
  const ratio = parseFloat(document.getElementById('calcScoopRatio')?.value) || 30;
  const scoops = +(water / ratio).toFixed(2);
  const resEl = document.getElementById('formulaCalcResult');
  if (resEl) {
    resEl.textContent = `🥄 နို့မှုန့် ${scoops} ဇွန်း တိတိ ခပ်ထည့်ပါ (ရေ ${water} ml အတွက်)`;
  }
}




const BABY_SAFETY_ITEMS = [
  { id: 'sf_outlet', text: '🔌 လျှပ်စစ်ပလပ်ပေါက်များတွင် ဘေးကင်းရေးအဖုံး (Outlet Covers) တပ်ဆင်ပြီး', textEn: '🔌 Electrical outlet covers installed on all accessible sockets' },
  { id: 'sf_corner', text: '🪑 စားပွဲနှင့် ဗီရိုထောင့်ချွန်များတွင် အကာအရံ (Corner Guards) တပ်ဆင်ပြီး', textEn: '🪑 Soft corner guards attached to sharp tables and cabinets' },
  { id: 'sf_meds', text: '💊 ဆေးဝါးများနှင့် ဓာတုသန့်ရှင်းရေးဆေးရည်များကို အမြင့်/သော့ခတ် သိမ်းဆည်းပြီး', textEn: '💊 Medicines and household cleaners locked away out of reach' },
  { id: 'sf_small', text: '🪙 ကြမ်းပြင်ပေါ်တွင် ငွေအကြွေစေ့၊ ဓာတ်ခဲအသေးနှင့် မျိုချနိုင်သောအရာများ မရှိစေရန် ရှင်းလင်းပြီး', textEn: '🪙 Floors cleared of coins, button batteries, and choking hazards' },
  { id: 'sf_crib', text: '🛏️ ကလေးအိပ်ရာထဲတွင် ခေါင်းအုံးအထူ၊ စောင်အပိုနှင့် အရုပ်အပျော့များ ဖယ်ရှားပြီး', textEn: '🛏️ Crib kept clear of thick pillows, loose blankets, and plush toys' },
  { id: 'sf_water', text: '🪣 ရေချိုးခန်းနှင့် ရေပုံးများကို အဖုံးပိတ်ထားပြီး ကလေးတစ်ဦးတည်း မဝင်နိုင်အောင် ကာကွယ်ပြီး', textEn: '🪣 Bathroom doors shut and water buckets/tubs covered or emptied' },
  { id: 'sf_stairs', text: '🚪 လှေကားထိပ်နှင့် မီးဖိုချောင်အဝင်တွင် ဘေးကင်းရေးတံခါး (Safety Gate) တပ်ဆင်ပြီး', textEn: '🚪 Safety gates secured at staircases and kitchen entrances' },
  { id: 'sf_cord', text: '🪢 လိုက်ကာကြိုးနှင့် အားသွင်းကြိုးရှည်များ ကလေးလက်လှမ်းမမီအောင် စုစည်းထားပြီး', textEn: '🪢 Blind cords and charging cables tied up out of baby’s reach' }
];

function toggleSafetyItem(id) {
  store.safetyChecklist = store.safetyChecklist || {};
  store.safetyChecklist[id] = !store.safetyChecklist[id];
  saveStore();
  renderSafetyChecklist();
}

function renderSafetyChecklist() {
  const box = document.getElementById('safetyChecklistContainer');
  if (!box) return;
  const checkedMap = store.safetyChecklist || {};
  const doneCount = BABY_SAFETY_ITEMS.filter(i => checkedMap[i.id]).length;
  const badge = document.getElementById('safetyScoreBadge');
  if (badge) badge.textContent = `${doneCount}/${BABY_SAFETY_ITEMS.length}`;

  box.innerHTML = BABY_SAFETY_ITEMS.map(item => `
    <label style="display:flex; align-items:flex-start; gap:8px; padding:7px 0; border-bottom:1px solid var(--border); font-size:0.83rem; cursor:pointer;">
      <input type="checkbox" ${checkedMap[item.id] ? 'checked' : ''} onchange="toggleSafetyItem('${item.id}')" style="margin-top:3px;" />
      <span style="${checkedMap[item.id] ? 'text-decoration:line-through; color:var(--muted);' : ''}">${(store.settings?.lang === 'en' ? item.textEn : item.text)}</span>
    </label>
  `).join('');
}

function evaluateSymptomGuide() {
  const symp = document.getElementById('sympType')?.value || 'fever';
  const sev = document.getElementById('sympSeverity')?.value || 'mild';
  const box = document.getElementById('symptomAdviceBox');
  if (!box) return;
  const isEn = store.settings?.lang === 'en';

  if (sev === 'severe') {
    box.className = 'alert-red';
    box.innerHTML = isEn
      ? '<strong>🚨 Seek Immediate Hospital/Emergency Care:</strong> Rapid breathing, extreme lethargy/hard to wake, or no wet diaper for 6+ hours are red-flag emergency signs.'
      : '<strong>🚨 အရေးပေါ် ဆေးရုံ/ဆေးခန်း အမြန်ပြသပါ:</strong> အသက်ရှူမြန်ခြင်း၊ မှိန်းလွန်းခြင်း သို့မဟုတ် ၆ နာရီအတွင်း ဆီးမသွားခြင်းသည် အန္တရာယ်လက္ခဏာ ဖြစ်ပါသည်။';
    return;
  }
  const adviceMap = {
    fever: sev === 'mild'
      ? (isEn
        ? '✅ <strong>Monitor at Home:</strong> Dress in light clothing and offer frequent breastmilk/fluids. If temp exceeds 100.4°F (38°C), doctor-approved Paracetamol may be given. (Seek immediate care if under 3 months old.)'
        : '✅ <strong>အိမ်တွင် စောင့်ကြည့်နိုင်သည်:</strong> အဝတ်ပါးပါးဝတ်ပေးပါ၊ ရေ/နို့ များများတိုက်ပါ။ 100.4°F (38°C) ကျော်ပါက ဆရာဝန်ညွှန်ကြားသည့် ပါရာစီတမော တိုက်နိုင်ပါသည်။ (၃ လအောက် ကိုယ်ပူပါက ချက်ချင်းဆေးခန်းပြပါ)')
      : (isEn
        ? '⚠️ <strong>Consult a Pediatrician:</strong> Persistent fever lasting over 24 hours should be evaluated by a doctor.'
        : '⚠️ <strong>ဆေးခန်းပြသရန် အကြံပြုသည်:</strong> အဖျား ၂၄ နာရီကျော် ဆက်တိုက်ရှိနေပါက ဆရာဝန်နှင့် ပြသစစ်ဆေးပါ။'),
    diarrhea: sev === 'mild'
      ? (isEn
        ? '✅ <strong>Give Oral Rehydration Salts (ORS):</strong> Offer ORS solution and frequent breastmilk after every loose stool.'
        : '✅ <strong>ဓာတ်ဆားရည် (ORS) တိုက်ပါ:</strong> ဝမ်းတစ်ကြိမ်သွားတိုင်း ORS ဓာတ်ဆားရည်နှင့် မိခင်နို့ ဖြည့်တိုက်ပါ။')
      : (isEn
        ? '⚠️ <strong>See a Doctor Promptly:</strong> Blood/mucus in stool or signs of dehydration (dry lips, crying without tears) require urgent medical care.'
        : '⚠️ <strong>ဆေးခန်းပြသပါ:</strong> ဝမ်းထဲ သွေး/အချွဲပါခြင်း သို့မဟုတ် နှုတ်ခမ်းခြောက် ရေဓာတ်ခန်းခြောက်လာပါက အမြန်ပြသပါ။'),
    cough: sev === 'mild'
      ? (isEn
        ? '✅ <strong>Clear Nasal Passages:</strong> Use sterile saline nasal drops and gentle suction. (Never give honey to babies under 1 year old.)'
        : '✅ <strong>နှာခေါင်းသန့်ရှင်းပေးပါ:</strong> Normal Saline နှာခေါင်းအစက်ချဆေး သုံးပေးပါ။ (၁ နှစ်အောက် ပျားရည် လုံးဝမတိုက်ရပါ)')
      : (isEn
        ? '⚠️ <strong>See a Doctor:</strong> Chest retractions (ribs pulling in while breathing) or wheezing require medical evaluation.'
        : '⚠️ <strong>ဆေးခန်းပြသပါ:</strong> ချောင်းဆိုးရင်း ရင်ဘတ်ချိုင့်ဝင်အောင် ရှူပါက ဆရာဝန်ပြပါ။'),
    vomit: sev === 'mild'
      ? (isEn
        ? '✅ <strong>Small, Frequent Feeds:</strong> Offer smaller amounts of milk/fluids more frequently rather than large feeds.'
        : '✅ <strong>နည်းနည်းချင်း မကြာခဏ တိုက်ပါ:</strong> နို့ကို တစ်ခါတည်း အများကြီးမတိုက်ဘဲ နည်းနည်းချင်းစီ အကြိမ်ရေခွဲတိုက်ပါ။')
      : (isEn
        ? '⚠️ <strong>Seek Medical Care:</strong> Green/bilious vomiting or inability to keep any fluids down requires immediate attention.'
        : '⚠️ <strong>ဆေးခန်းပြသပါ:</strong> အစိမ်းရောင်/အဝါရင့်ရောင် အန်ခြင်း သို့မဟုတ် ရေလုံးဝမဝင်ခြင်း ဖြစ်ပါက အမြန်ပြသပါ။')
  };
  box.className = sev === 'mild' ? 'alert-green' : 'alert-red';
  box.innerHTML = adviceMap[symp] || '';
}

function showPoopGuide(color) {
  const box = document.getElementById('poopColorAdviceBox');
  if (!box) return;
  const isEn = store.settings?.lang === 'en';
  const info = {
    yellow: isEn
      ? '<div class="alert-green"><strong>🟡 Mustard Yellow (Normal):</strong> Healthy, standard stool color for breastfed and formula-fed babies.</div>'
      : '<div class="alert-green"><strong>🟡 အဝါရောင် (ပုံမှန်):</strong> မိခင်နို့နှင့် ဖော်မြူလာနို့စို့ကလေးများတွင် အဖြစ်များဆုံး ကျန်းမာရေးကောင်းမွန်သည့် ဝမ်းအရောင် ဖြစ်ပါသည်။</div>',
    green: isEn
      ? '<div class="alert-green"><strong>🟢 Green (Usually Normal):</strong> Commonly caused by iron-fortified formula or high foremilk intake.</div>'
      : '<div class="alert-green"><strong>🟢 အစိမ်းရောင် (ပုံမှန်ဖြစ်တတ်သည်):</strong> သံဓာတ်ပါသော နို့မှုန့်သောက်ခြင်း သို့မဟုတ် ရှေ့နို့ (Foremilk) အသောက်များခြင်းကြောင့် ဖြစ်တတ်ပါသည်။</div>',
    black: isEn
      ? '<div class="alert-red"><strong>⚫ Black:</strong> Normal in the first 2–3 days after birth (Meconium), but if seen later, consult a doctor.</div>'
      : '<div class="alert-red"><strong>⚫ အနက်ရောင်:</strong> မွေးပြီး ပထမ ၂–၃ ရက်အတွင်း ငယ်ချေး (Meconium) ဖြစ်ပါက ပုံမှန်ဖြစ်သော်လည်း နောက်ပိုင်းရက်များတွင် အနက်ရောင်သွားပါက ဆရာဝန်ပြသပါ။</div>',
    pale: isEn
      ? '<div class="alert-red"><strong>⚪ Pale / Chalky White (Warning):</strong> May indicate a liver or bile duct issue—take a photo and see a pediatrician urgently.</div>'
      : '<div class="alert-red"><strong>⚪ အဖြူဖျော့ / မြေဖြူရောင် (အရေးကြီး):</strong> သည်းခြေလမ်းကြောင်းဆိုင်ရာ ပြဿနာ ဖြစ်နိုင်သောကြောင့် ဓာတ်ပုံရိုက်ပြီး ကလေးအထူးကုဆရာဝန်ထံ အမြန်ပြသပါ။</div>',
    red: isEn
      ? '<div class="alert-red"><strong>🔴 Red / Bloody (Warning):</strong> Could indicate intestinal irritation or cow’s milk protein allergy—seek medical evaluation promptly.</div>'
      : '<div class="alert-red"><strong>🔴 အနီရောင် / သွေးပါခြင်း (အရေးကြီး):</strong> အူလမ်းကြောင်း ထိခိုက်ခြင်း သို့မဟုတ် နို့ဓာတ်မတည့်ခြင်း ဖြစ်နိုင်သဖြင့် ဆေးရုံ/ဆေးခန်း အမြန်ပြသပါ။</div>'
  };
  box.innerHTML = info[color] || '';
}

function startAntibioticCourse() {
  const name = document.getElementById('abxName')?.value.trim();
  const days = parseInt(document.getElementById('abxDays')?.value, 10) || 5;
  if (!name) {
    alert('ပိုးသတ်ဆေး အမည် ဖြည့်ပါ။');
    return;
  }
  const child = getActiveChild();
  if (!child) return;
  child.abxCourses = child.abxCourses || [];
  child.abxCourses.unshift({
    id: 'abx_' + Date.now(),
    name,
    days,
    startDate: getLocalDateStr(),
    checkedDays: {}
  });
  saveStore();
  document.getElementById('abxName').value = '';
  renderAntibioticCourses();
  showToast('💊 ပိုးသတ်ဆေး သင်တန်းစာရင်း စတင်ပြီးပါပြီ');
}

function toggleAbxDay(courseId, dayNum) {
  const child = getActiveChild();
  if (!child) return;
  const course = (child.abxCourses || []).find(c => c.id === courseId);
  if (!course) return;
  course.checkedDays[dayNum] = !course.checkedDays[dayNum];
  saveStore();
  renderAntibioticCourses();
}

function deleteAbxCourse(courseId) {
  const child = getActiveChild();
  if (!child) return;
  child.abxCourses = (child.abxCourses || []).filter(c => c.id !== courseId);
  saveStore();
  renderAntibioticCourses();
}

function renderAntibioticCourses() {
  const child = getActiveChild();
  const box = document.getElementById('abxCourseContainer');
  if (!box || !child) return;
  const courses = child.abxCourses || [];
  box.innerHTML = courses.length === 0 ? '' : courses.map(c => {
    const doneCount = Object.values(c.checkedDays || {}).filter(Boolean).length;
    let btns = '';
    for (let d = 1; d <= c.days; d++) {
      const ok = !!(c.checkedDays && c.checkedDays[d]);
      btns += `<button type="button" class="btn-sm" style="background:${ok ? 'var(--success)' : 'var(--bg)'}; color:${ok ? 'white' : 'var(--text)'}; border:1px solid var(--border);" onclick="toggleAbxDay('${c.id}', ${d})">Day ${d} ${ok ? '✓' : ''}</button>`;
    }
    return `
      <div class="list-item" style="flex-direction:column; gap:6px;">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <div style="font-weight:700; font-size:0.86rem;">💊 ${escapeHTML(c.name)} (${doneCount}/${c.days} ရက်)</div>
          <button class="btn-sm" style="background:#fee2e2; color:var(--danger);" onclick="deleteAbxCourse('${c.id}')">ဖျက်</button>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:5px;">${btns}</div>
      </div>`;
  }).join('');
}

function loadSampleDemoData() {
  if (!confirm('နမူနာ ကလေးမှတ်တမ်း (Demo Data - Iris) ထည့်သွင်းစမ်းသပ်မည်လား?')) return;
  const dobStr = '2027-01-01';
  const nowStr = getLocalDateTimeStr().replace('T', ' ');
  const demoChild = {
    id: 'demo_' + Date.now(),
    isDemo: true,
    name: 'Iris (Demo)',
    dob: dobStr,
    gender: 'girl',
    blood: 'A+',
    birthWeight: 3.2,
    gestationalWeeks: 39,
    deliveryMode: 'သာမန် (Normal)',
    hospitalName: 'ဗဟိုအမျိုးသမီးဆေးရုံကြီး',
    healthCardNo: 'HC-2027-0101',
    pediatricianName: 'ဒေါက်တာ ခင်သီတာ',
    pediatricianPhone: '095123456',
    allergy: 'မရှိပါ',
    photo: null,
    vaccinesDone: { v_birth_bcg: true, v_birth_hepb: true },
    dailyLogs: [
      { id: 'dl_1', type: 'မိခင်နို့တိုက်', time: nowStr, detail: 'ဘယ်ဘက် — 15 မိနစ်', bottleMl: 0, sleepMin: 0 },
      { id: 'dl_2', type: 'အိပ်ချိန်', time: nowStr, detail: 'ကြာချိန် - 110 မိနစ်', sleepMin: 110, bottleMl: 0 },
      { id: 'dl_3', type: 'ဆီး/ဝမ်း', time: nowStr, detail: 'ဆီး (Wet)', sleepMin: 0, bottleMl: 0 }
    ],
    growthLogs: [
      { id: 'gr_1', date: dobStr, weight: 3.2, height: 49.5, head: 34.2 }
    ],
    milestonesDone: { ms_1: true, ms_2: true, ms_3: true },
    teethErupted: {},
    stockItems: [{ id: 'st_1', name: 'Merries Diaper (M)', qty: 32, minQty: 10 }],
    foodTrials: [],
    doctorVisits: [],
    jaundiceLogs: [
      { id: 'j_demo1', date: '2027-01-03', level: 'မျက်လုံး/မျက်နှာ အနည်းငယ်ဝါ', bilirubin: 8.4, photoHours: 0, note: 'မနက်နေရောင် ၁၅ မိနစ်ပြ၊ မိခင်နို့ ၂ နာရီခြားတိုက်' }
    ],
    cordCare: {
      fallDate: '2027-01-09',
      logs: [
        { id: 'cc_demo1', date: '2027-01-05', status: 'ခြောက်သွေ့သန့်ရှင်း (ပုံမှန်)', note: 'ရေချိုးပြီး ခြောက်သွေ့အောင် သန့်ရှင်းထား' }
      ]
    },
    memoryNotes: [{ id: 'mem_1', date: getLocalDateStr(), note: 'ပထမဆုံး အသံထွက်ရယ်မောပြီ 😊' }],
    healthLogs: [{ id: 'hl_1', time: nowStr, temp: 98.4, tempC: 36.9, symptom: 'ပုံမှန်စစ်ဆေး', med: '', dose: '', cooldownHrs: 0 }],
    expenseLogs: [{ id: 'ex_1', date: getLocalDateStr(), category: '🧷 ဒိုက်ပါ / အသုံးအဆောင်', amount: 28000, note: 'Merries M 1ထုပ်' }]
  };
  store.children.push(demoChild);
  store.activeChildId = demoChild.id;
  saveStore();
  closeSettings();
  renderAll();
  showToast('🧪 နမူနာဒေတာ ထည့်သွင်းပြီးပါပြီ');
}


// ===== Full Bilingual MY <-> EN Translation Map (v10.1) =====
const MY_TO_EN_PHRASES = {
  '👶 ရင်သွေးမှတ်တမ်း': '👶 BabyCare Tracker',
  '🔍 ရှာရန်': '🔍 Search',
  '📚 လမ်းညွှန်': '📚 Guide',
  '+ ကလေး': '+ Child',
  '📄 အစီရင်ခံစာ': '📄 Report',
  'နေ့စဉ်မှတ်': 'Daily Log',
  'ကာကွယ်ဆေး': 'Vaccines',
  'ကြီးထွားမှု': 'Growth',
  'ဖွံ့ဖြိုးမှု': 'Milestones',
  'ကျန်းမာရေး': 'Health',
  '⚡ အမြန်မှတ်တမ်း (One-Tap Quick Log)': '⚡ One-Tap Quick Log',
  'နို့တိုက်ပြီး': 'Fed Milk',
  'ဆီးသွားပြီ': 'Pee (Wet)',
  'ဝမ်းသွားပြီ': 'Poop (Dirty)',
  'အိပ်ပျော်ပြီ': 'Sleep Start',
  'အိပ်ရာနိုးပြီ': 'Woke Up',
  '✨ ဒီနေ့ အကျဉ်းချုပ် & ရေဓာတ်ပန်းတိုင်': '✨ Today Summary & Hydration Goal',
  '🍼 နို့တိုက်အကြိမ်': '🍼 Milk Feeds',
  '😴 အိပ်ချိန်စုစုပေါင်း': '😴 Total Sleep',
  '🧷 ဆီး / ဝမ်း': '🧷 Pee & Poop',
  '🥣 ဖြည့်စွက်စာ': '🥣 Solid Foods',
  'ဒီနေ့ ကျွေးပြီး': 'Fed Today',
  '📊 ၂၄ နာရီ အချိန်ဇယားကွက် (24h Timeline)': '📊 24-Hour Visual Timeline',
  '🩷နို့ · 💜အိပ် · 💛ဆီး/ဝမ်း': '🩷Feed · 💜Sleep · 💛Diaper',
  '➕ နေ့စဉ် မှတ်တမ်းသစ် ထည့်ရန်': '➕ Add New Daily Log',
  'အမျိုးအစား': 'Activity Type',
  'အချိန်': 'Date & Time',
  'မှတ်ချက် / ပမာဏ': 'Notes / Amount',
  'ထပ်ဆောင်း မှတ်ချက်': 'Additional Notes',
  'အသေးစိတ်': 'Details',
  'မှတ်တမ်းသိမ်းမည်': 'Save Log',
  '📋 နေ့စဉ် မှတ်တမ်းဟောင်းများ': '📋 Past Daily Logs',
  'နေ့စဉ် မှတ်တမ်း မရှိသေးပါ': 'No daily logs recorded yet',
  '🤱 မိခင်နို့တိုက်': '🤱 Breastfeeding',
  '🍼 နို့ဘူးတိုက်': '🍼 Bottle Feeding',
  '🧴 မိခင်နို့ညှစ်': '🧴 Breast Pumping',
  '🥣 ဖြည့်စွက်စာကျွေး': '🥣 Solid Food',
  '😴 အိပ်ချိန်မှတ်တမ်း': '😴 Sleep Log',
  '☀️ အိပ်ရာနိုးထချိန်': '☀️ Wake Up Time',
  '🧷 ဆီး / ဝမ်း အခြေအနေ': '🧷 Diaper (Pee / Poop)',
  '🤸 Tummy Time လေ့ကျင့်': '🤸 Tummy Time',
  'ဘယ်ဘက် (Left)': 'Left Side',
  'ညာဘက် (Right)': 'Right Side',
  'နှစ်ဖက်လုံး (Both)': 'Both Sides',
  'ဘယ်ဘက်ရင်သား': 'Left Breast',
  'ညာဘက်ရင်သား': 'Right Breast',
  'ရင်သားနှစ်ဖက်လုံး': 'Both Breasts',
  'ဆီး (Wet)': 'Pee (Wet)',
  'ဝမ်း (Dirty)': 'Poop (Dirty)',
  'ဆီး + ဝမ်း (Both)': 'Pee + Poop (Both)',
  '🧊 ညှစ်သိမ်းထားသော မိခင်နို့ရည် လက်ကျန် (Breastmilk Stash)': '🧊 Expressed Breastmilk Stash Inventory',
  'သိမ်းဆည်းသည့်နေရာ': 'Storage Location',
  'ပမာဏ (ml)': 'Volume (ml)',
  '+ နို့ရည်လက်ကျန် ထည့်မည်': '+ Add Milk Stash',
  '🛒 ကလေးအသုံးအဆောင် ဝယ်ယူရန်စာရင်း & ကုန်ကျစရိတ်': '🛒 Baby Shopping List & Budget Calculator',
  '📤 ပို့မည်': '📤 Share',
  'ပစ္စည်းအမည်': 'Item Name',
  'ခန့်မှန်းစျေးနှုန်း': 'Estimated Price',
  '+ ဝယ်ယူရန်စာရင်း ထည့်မည်': '+ Add to Shopping List',
  '🎒 အသုံးအဆောင် ပစ္စည်းလက်ကျန် (Diaper & Milk Stock)': '🎒 Baby Supplies & Diaper Inventory',
  'လက်ကျန်အရေအတွက်': 'Remaining Qty',
  'သတိပေးမည့် အနည်းဆုံးအရေအတွက်': 'Low-Stock Alert Threshold',
  'လက်ကျန်စာရင်း ထည့်မည်': 'Save Supply Stock',
  '💰 ကလေးအသုံးစရိတ် မှတ်တမ်း (Expense Tracker)': '💰 Baby Expense Tracker',
  'အမျိုးအစား ရွေးပါ': 'Category',
  'ကုန်ကျငွေ (ကျပ်)': 'Amount (MMK)',
  'အသုံးစရိတ် သိမ်းမည်': 'Save Expense',
  '📅 လစဉ် မှတ်တမ်းပြက္ခဒိန် (Monthly Log Calendar)': '📅 Monthly Log Calendar',
  '🔵 နေ့စဉ်မှတ်တမ်း': '🔵 Daily Logs',
  '🔴 အဖျား/ဆေးခန်း': '🔴 Fever/Clinic',
  '🟢 ကြီးထွားမှု': '🟢 Growth',
  '👶👶 အမွှာပူး / မွေးချင်း အမြန်ပြောင်းခလုတ် (Quick Child Switcher)': '👶👶 Twin / Sibling Quick Child Switcher',
  '💉 မြန်မာနိုင်ငံ ကာကွယ်ဆေးထိုး အစီအစဉ်': '💉 Myanmar Immunization Schedule',
  '🩺 ဆရာဝန်ပြ 7 / 30 ရက်စာ အစီရင်ခံစာ & PDF': '🩺 Doctor 7 / 30-Day Clinical Summary & PDF',
  '+ အပိုကာကွယ်ဆေး ထပ်တိုးမည် (JSON)': '+ Add Custom Vaccine',
  'ထိုးပြီးပါပြီ': 'Completed',
  'မထိုးရသေးပါ': 'Upcoming / Due',
  '📏 ကြီးထွားမှု အသစ်ထည့်ရန်': '📏 Add New Growth Measurement',
  'ရက်စွဲ': 'Date',
  'ကိုယ်အလေးချိန်': 'Weight',
  'အရပ်အမြင့်': 'Height / Length',
  'ဦးခေါင်းလုံးပတ်': 'Head Circumference',
  'တိုင်းတာမှု သိမ်းမည်': 'Save Measurement',
  '📊 WHO စံနှုန်း နှိုင်းယှဉ်ချက် & ကြီးထွားမှု ဂရပ်': '📊 WHO Growth Comparison & Chart',
  '👯 ကလေးများ ကြီးထွားမှု & နေ့စဉ်လုပ်ငန်းဆောင်တာ နှိုင်းယှဉ်ဇယား': '👯 Children Growth & Daily Routine Comparison',
  '🗓️ လွန်ခဲ့သော ၇ ရက်အပေါ် အခြေခံသည့် စမတ် နေ့စဉ်အချိန်ဇယား (Smart Routine)': '🗓️ Smart Daily Routine (Based on Last 7 Days)',
  '📋 တိုင်းတာမှု မှတ်တမ်းဟောင်းများ': '📋 Past Growth Measurements',
  '🧷 ဒိုက်ပါ & အဝတ်အစား ဆိုဒ် ခန့်မှန်းစက် (Smart Size Predictor)': '🧷 Smart Diaper & Clothes Size Predictor',
  '📸 လစဉ် မှတ်တမ်းဓာတ်ပုံ ကတ်ပြား (Monthly Milestone Card)': '📸 Monthly Milestone Photo Card Generator',
  '🌟 အသက်အရွယ်အလိုက် ဖွံ့ဖြိုးမှု မှတ်တိုင်များ (Milestones)': '🌟 Developmental Milestones by Age',
  '🧠 အသက်အရွယ်အလိုက် ဦးနှောက်ဖွံ့ဖြိုးမှု လေ့ကျင့်ခန်းများ': '🧠 Age-Based Brain Stimulation Activities',
  '🦷 ကလေးငယ်သွား ပေါက်ရောက်မှု ဇယား (Primary Teeth Chart)': '🦷 Baby Primary Teeth Eruption Chart',
  '🥣 ဖြည့်စွက်စာ စမ်းသပ်ကျွေးမှု မှတ်တမ်း (Solid Food & Allergy Tracker)': '🥣 Solid Food & Allergy Introduction Tracker',
  '🥣 ဖြည့်စွက်စာ မီနူး & 🎧 အိပ်ရာဝင် ပုံပြင်ရှည် စာကြည့်တိုက်': '🥣 Baby Food Recipes & 🎧 Bedtime Audio Storybook',
  '🥣 ဖြည့်စွက်စာ မီနူး': '🥣 Baby Food Recipes',
  '🎧 ပုံပြင်ရှည် (အသံစနစ်)': '🎧 Audio Stories',
  '🛡️ အိမ်တွင်း ကလေးဘေးကင်းလုံခြုံရေး စစ်ဆေးမှု': '🛡️ Home Baby-Proofing Safety Checklist',
  '📔 အမှတ်တရ မှတ်စုစာအုပ် (Memory Journal)': '📔 Baby Memory & First Words Journal',
  'အမှတ်တရ သိမ်းမည်': 'Save Memory',
  '🚽 အိမ်သာတက် လေ့ကျင့်မှု မှတ်တမ်း (Potty Training)': '🚽 Potty Training Tracker',
  '🧩 စကားပြော & အာရုံကြောဖွံ့ဖြိုးမှု အစောပိုင်း စစ်ဆေးစက် (Early Screening)': '🧩 Early Speech & M-CHAT Developmental Screening',
  '💌 နှစ်ပတ်လည် မွေးနေ့ အမှတ်တရ စာလွှာ (Birthday Time Capsule)': '💌 Annual Birthday Time Capsule Letter',
  '📖 မိခင်နို့တိုက်ကျွေးမှု & ကလေးပြုစုနည်း လမ်းညွှန်': '📖 Breastfeeding & Newborn Care Guide',
  '🩺 ကိုယ်အပူချိန် နှင့် ဆေးတိုက်မှတ်တမ်း': '🩺 Fever & Medication Log',
  'ဆေးအမည်': 'Medication Name',
  'ကျန်းမာရေးမှတ်တမ်း သိမ်းမည်': 'Save Health Log',
  '👩‍🍼 မိခင်ကျန်းမာရေး နှင့် ရေသောက်မှတ်တမ်း (Postpartum Mom Care)': '👩‍🍼 Postpartum Mom Care & Hydration',
  '🧠 မီးဖွားပြီး မိခင် စိတ်ကျန်းမာရေး စစ်ဆေးလွှာ (EPDS 10-Item Screener)': '🧠 Postpartum Maternal Wellbeing Screener (EPDS)',
  '🏥 ဆရာဝန်ပြသမှု နှင့် ရက်ချိန်းမှတ်တမ်း (Doctor Visits)': '🏥 Pediatrician Visits & Appointments',
  '📞 အရေးပေါ် ဆက်သွယ်ရန် ဖုန်းနံပါတ်များ': '📞 Emergency & Doctor Contacts',
  '🚨 ဆေးရုံ/ဆေးခန်း အမြန်ပြသင့်သည့် အန္တရာယ်လက္ခဏာများ': '🚨 Emergency Warning Signs (Seek Immediate Care)',
  '💊 ကိုယ်အလေးချိန်အလိုက် ပါရာစီတမော ဆေးပမာဏ တွက်ချက်စက်': '💊 Weight-Based Paracetamol Safe Dose Calculator',
  '💧 WHO စံနှုန်း ဓာတ်ဆားရည် (ORS) တိုက်ကျွေးမှု တွက်ချက်စက်': '💧 WHO ORS Dehydration Rehydration Calculator',
  '🫁 အသက်ရှူနှုန်း တိုင်းတာစက် (WHO Pneumonia 60s Breath Counter)': '🫁 WHO 60s Respiratory Breath Counter',
  '💊 ဗီတာမင် A ၊ သန်ချဆေး နှင့် သံဓာတ်အားဆေး ခြေရာခံစနစ်': '💊 Vitamin A, Deworming & Iron Supplement Tracker',
  '🌡️ အခန်းအပူချိန်အလိုက် ကလေးအဝတ်အစား ရွေးချယ်စက်': '🌡️ Room Temperature Baby Dressing Guide',
  '🟡 မွေးကင်းစ အသားဝါ စောင့်ကြည့်မှတ်တမ်း (Jaundice Tracker)': '🟡 Newborn Jaundice Tracker',
  '💊 ပဋိဇီဝဆေး သောက်သုံးမှု မှတ်တမ်း': '💊 Antibiotic Course Completion Tracker',
  '+ ဆေးသောက်သုံးမှု အသစ်စတင်မည်': '+ Start Antibiotic Course',
  '🩺 လက္ခဏာ အမြန်စစ်ဆေးလမ်းညွှန် (Symptom & Poop Color Guide)': '🩺 Offline Symptom & Poop Color Guide',
  '⏰ နို့တိုက်ချိန် & ဆေးတိုက်ချိန် နှိုးစက် (Local Notifications)': '⏰ Feed & Medicine Alarm Scheduler',
  '👶 ကလေးငိုသံ အဓိပ္ပာယ် ခွဲခြမ်းစိတ်ဖြာစက် (Dunstan Cry Decoder)': '👶 Baby Cry Decoder (Dunstan Method)',
  '💡 မြန်မာမိသားစု အယူအဆ အမှား / အမှန် လမ်းညွှန်': '💡 Parenting Myths vs Medical Facts',
  '😤 ကလေး ဂျီကျငိုယိုခြင်း & အိပ်ချိန်ပြောင်းလဲမှု မှတ်တမ်း': '😤 Toddler Tantrum & Sleep Regression Tracker',
  '🧘‍♀️ မီးဖွားပြီး မိခင် တင်ပါးဆုံကြွက်သား လေ့ကျင့်ခန်း (Kegel Timer)': '🧘‍♀️ Postpartum Kegel Pelvic Floor Timer',
  '🪪 မွေးစာရင်း & ကျောင်းအပ်ရန် ကိုယ်ရေးအချက်အလက် ကတ်ပြား': '🪪 Birth Certificate & Medical ID Vault',
  '⚙️ ဆက်တင်များ နှင့် ဒေတာလုံခြုံရေး': '⚙️ Settings & App Preferences',
  '🌙 အမှောင်မုဒ် (Dark Mode)': '🌙 Dark Mode',
  '🔴 ညသန်းခေါင် အနီရောင်အလင်းမုဒ် (Red-Light Mode)': '🔴 Midnight Red-Light Night Mode',
  '🔠 စာလုံးအရွယ်အစား (Font Size)': '🔠 Font Size',
  'ပုံမှန်': 'Normal',
  'အကြီး': 'Large',
  '🌐 ဘာသာစကား (Language)': '🌐 Language',
  '🎵 သတိပေးချက် အသံရွေးချယ်ရန် (Notification Sound)': '🎵 Notification Sound',
  '🎵 သတိပေးချက် အသံ (Notification Tone)': '🎵 Notification Tone',
  '🎵 ချော့သိပ်သံစဉ် (Gentle Lullaby)': '🎵 Gentle Lullaby',
  '✨ ကြည်လင်ခေါင်းလောင်းသံ (Soft Chime)': '✨ Soft Chime',
  '🔔 နှိုးစက်ခေါင်းလောင်းသံ (Clear Bell)': '🔔 Clear Bell',
  '🎶 မာရင်ဘာ ဂီတသံ (Sweet Marimba)': '🎶 Sweet Marimba',
  '📂 ကိုယ်ပိုင် အသံဖိုင် ရွေးမည် (Custom Audio)': '📂 Custom Audio File',
  '🔇 အသံပိတ် / တုန်ခါမှုသာ (Silent / Vibrate)': '🔇 Silent / Vibrate Only',
  '▶️ နားထောင်': '▶️ Preview',
  '▶️ စမ်းနားထောင်': '▶️ Preview',
  'ပိတ်မည်': 'Close',
  '✕ ပြန်ထွက်မည်': '✕ Exit',
  '⬅️ App ထဲသို့ ပြန်ထွက်မည် (Close)': '⬅️ Return to App (Close)',
  '🩺 ဆရာဝန်ပြ ကျန်းမာရေးအကျဉ်းချုပ်': '🩺 Doctor Clinical Summary',
  '🖨️ PDF ထုတ်မည် / Print': '🖨️ Print / Save PDF',
  '📤 Viber/Messenger ပို့မည်': '📤 Share Summary',
  '📄 ဆရာဝန်ပြသရန် အစီရင်ခံစာ': '📄 Doctor Visit Summary Report',
  '📘 A4 Health Passport PDF': '📘 A4 Health Passport PDF',
  '📥 HTML သိမ်းမည်': '📥 Save HTML',
  '📊 Excel (.CSV) ထုတ်မည်': '📊 Export CSV'
};

const EN_SUBSTRING_RULES = [
  ['နို့တိုက်ပြီး', 'Fed Milk'],
  ['ဆီးသွားပြီ', 'Pee (Wet)'],
  ['ဝမ်းသွားပြီ', 'Poop (Dirty)'],
  ['အိပ်ရာနိုးပြီ', 'Woke Up'],
  ['မိခင်နို့တိုက်', 'Breastfeeding'],
  ['နို့ဘူးတိုက်', 'Bottle Feed'],
  ['မိခင်နို့ညှစ်', 'Breast Pumping'],
  ['ဖြည့်စွက်စာ', 'Solid Food'],
  ['အိပ်ချိန်မှတ်တမ်း', 'Sleep Log'],
  ['အိပ်ချိန်', 'Sleep'],
  ['နိုးထချိန်', 'Wake Up'],
  ['ဆီး / ဝမ်း', 'Pee / Poop'],
  ['ဆီး/ဝမ်း', 'Pee/Poop'],
  ['ဆီး (Wet)', 'Pee (Wet)'],
  ['ဝမ်း (Dirty)', 'Poop (Dirty)'],
  ['အဝါရောင် (ပုံမှန်)', 'Yellow (Normal)'],
  ['အစိမ်းရောင်', 'Green'],
  ['အညိုရောင်', 'Brown'],
  ['အမည်းရောင်', 'Black'],
  ['အဖြူဖျော့ရောင်', 'Pale/White'],
  ['အနီရောင်/သွေးပါ', 'Red/Blood'],
  ['အမြန်မှတ်တမ်း', 'Quick Log'],
  ['ဘယ်ဘက်', 'Left'],
  ['ညာဘက်', 'Right'],
  ['နှစ်ဖက်လုံး', 'Both Sides'],
  ['မှတ်တမ်းသိမ်းမည်', 'Save Record'],
  ['သိမ်းမည်', 'Save'],
  ['ဖျက်မည်', 'Delete'],
  ['ပြင်မည်', 'Edit'],
  ['ပိတ်မည်', 'Close'],
  ['ကြိမ်', ' times'],
  ['နာရီ', ' hrs'],
  ['မိနစ်', ' mins'],
  ['ရက်', ' days'],
  ['လ', ' mos'],
  ['နှစ်', ' yrs'],
  ['ကျပ်', ' MMK'],
  ['ခွက်', ' cups'],
  ['ချောင်း', ' teeth'],
  ['မနေ့က', 'Yesterday'],
  ['ဒီနေ့', 'Today'],
  ['ပျမ်းမျှ', 'Avg'],
  ['စုစုပေါင်း', 'Total'],
  ['ထိုးပြီး', 'Done'],
  ['မထိုးရသေး', 'Pending'],
  ['အခန်း', 'Chapter'],
  ['ပုံပြင် အသံထွက်ဖတ်ပြမည်', 'Read Story Aloud'],
  ['သိမ်းထားသော အသံဖိုင်ဖွင့်မည်', 'Play Saved Story Audio'],
  ['အသံရပ်မည်', 'Stop Audio'],
  ['ကိုယ်တိုင် အသံသွင်းမည်', 'Record My Voice'],
  ['အသံသွင်းရပ် & သိမ်းမည်', 'Stop & Save Voice'],
  ['နောက်ခံသံ: ပိတ်', 'Ambient: Off'],
  ['နောက်ခံ: ချော့သိပ်တေး', 'Ambient: Lullaby'],
  ['နောက်ခံ: မိုးစက်သံ', 'Ambient: Rain'],
  ['နောက်ခံ: ပင်လယ်လှိုင်း', 'Ambient: Ocean'],
  ['ဆက်တိုက်ဖွင့်:', 'Auto-Next:'],
  ['ရှေ့အခန်း', 'Prev Chapter'],
  ['နောက်အခန်း', 'Next Chapter']
];

const EN_PLACEHOLDER_MAP = {
  'ဥပမာ - 120 ml သို့မဟုတ် 15 မိနစ်': 'e.g. 120 ml or 15 mins',
  'ဥပမာ - Diaper NB / နို့မှုန့် / Vitamin D': 'e.g. Diaper NB / Formula / Vitamin D',
  'ဥပမာ - အပေါ်ထပ် ရေခဲသေတ္တာ': 'e.g. Top Freezer Shelf',
  'ဥပမာ - Diaper M / နို့မှုန့်': 'e.g. Diaper Size M / Formula',
  'ဥပမာ - ပထမဆုံး ပြုံးပြသည့်နေ့': 'e.g. Baby first smile day',
  'ဥပမာ - Paracetamol / ချောင်းဆိုးပျောက်ဆေး': 'e.g. Paracetamol Syrup',
  'ဥပမာ - ဆေးခန်းအမည် / ဆရာဝန်အမည်': 'e.g. Clinic / Pediatrician Name',
  'မှတ်တမ်းများ ရှာဖွေရန် စာရိုက်ထည့်ပါ...': 'Type keyword to search records...'
};

function translateToEnglishText(str) {
  if (!str) return str;
  const trimmed = str.trim();
  if (!trimmed) return str;
  if (MY_TO_EN_PHRASES[trimmed]) {
    return str.replace(trimmed, MY_TO_EN_PHRASES[trimmed]);
  }
  if (/[\u1000-\u109F]/.test(trimmed)) {
    let out = trimmed;
    for (const [myKey, enVal] of Object.entries(MY_TO_EN_PHRASES)) {
      if (out.includes(myKey)) {
        out = out.split(myKey).join(enVal);
      }
    }
    for (const [mySub, enSub] of EN_SUBSTRING_RULES) {
      if (out.includes(mySub)) {
        out = out.split(mySub).join(enSub);
      }
    }
    out = out.replace(/[\u1000-\u109F\uAA60-\uAA7F]+/g, ' ').replace(/\s{2,}/g, ' ').trim();
    if (out) return str.replace(trimmed, out);
  }
  return str;
}

function applyDeepBilingualDOM(lang) {
  const isEn = lang === 'en';
  document.documentElement.lang = isEn ? 'en' : 'my';

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
  let node;
  while ((node = walker.nextNode())) {
    const parent = node.parentElement;
    if (!parent) continue;
    const parentTag = parent.tagName;
    if (parentTag === 'SCRIPT' || parentTag === 'STYLE' || parentTag === 'TEXTAREA') continue;
    if (parent.closest('.storybook-chapter-text')) continue;

    const raw = node.nodeValue;
    const trimmed = raw.trim();
    if (!trimmed) continue;

    if (!node._origText) {
      node._origText = trimmed;
    }
    const orig = node._origText;
    if (isEn) {
      const translated = translateToEnglishText(orig);
      if (translated !== trimmed) {
        node.nodeValue = raw.replace(trimmed, translated);
      }
    } else {
      if (trimmed !== orig) {
        node.nodeValue = raw.replace(trimmed, orig);
      }
    }
  }

  document.querySelectorAll('option').forEach(opt => {
    if (!opt._origOptText) opt._origOptText = opt.textContent.trim();
    const orig = opt._origOptText;
    opt.textContent = isEn ? translateToEnglishText(orig) : orig;
  });

  document.querySelectorAll('input[placeholder], textarea[placeholder]').forEach(inp => {
    if (!inp._origPlaceholder) inp._origPlaceholder = inp.getAttribute('placeholder') || '';
    const orig = inp._origPlaceholder;
    if (isEn) {
      inp.setAttribute('placeholder', EN_PLACEHOLDER_MAP[orig] || translateToEnglishText(orig));
    } else {
      inp.setAttribute('placeholder', orig);
    }
  });
}

