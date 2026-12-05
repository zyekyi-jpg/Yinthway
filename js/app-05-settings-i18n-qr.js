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
    hospitalName: 'စိုပြေ ပုဂ္ဂလိက ဆေးရုံ',
    healthCardNo: 'HC-2027-0101',
    pediatricianName: 'ဒေါက်တာ ခင်ဆုမြတ်ဝင်း',
    pediatricianPhone: '09740928802',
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
  // Header, Navigation & Top Actions
  '👶 ရင်သွေးမှတ်တမ်း': '👶 BabyCare Tracker',
  'ရင်သွေးမှတ်တမ်း | Pregnancy & BabyCare Super-App (v19.4.5)': 'BabyCare Tracker | Pregnancy & Pediatric Super-App (v19.4.5)',
  '🔍 ရှာရန်': '🔍 Search',
  '📚 လမ်းညွှန်': '📚 Guide',
  '+ ကလေး': '+ Child',
  '📄 အစီရင်ခံစာ': '📄 Report',
  '↩️ နောက်ပြန် (Undo)': '↩️ Undo',
  '⚙️ ဆက်တင်များ': '⚙️ Settings',
  'နေ့စဉ်မှတ်': 'Daily Log',
  'ကာကွယ်ဆေး': 'Vaccines',
  'ကြီးထွားမှု': 'Growth',
  'ဖွံ့ဖြိုးမှု': 'Milestones',
  'ကျန်းမာရေး': 'Health',

  // Quick Log & Today Summary
  '⚡ အမြန်မှတ်တမ်း (One-Tap Quick Log)': '⚡ One-Tap Quick Log',
  'နို့တိုက်ပြီး': 'Fed Milk',
  'ဆီးသွားပြီ': 'Pee (Wet)',
  'ဝမ်းသွားပြီ': 'Poop (Dirty)',
  'အိပ်ပျော်ပြီ': 'Sleep Start',
  'အိပ်ရာနိုးပြီ': 'Woke Up',
  '🌡️ အပူချိန်': '🌡️ Temp',
  '💊 ဆေးတိုက်ပြီး': '💊 Gave Med',
  'ဆေးတိုက်ပြီး': 'Gave Med',
  '✨ ဒီနေ့ အကျဉ်းချုပ် & ရေဓာတ်ပန်းတိုင်': '✨ Today Summary & Hydration Goal',
  '🍼 နို့တိုက်အကြိမ်': '🍼 Milk Feeds',
  '🍼 နို့တိုက် (ကြိမ်/ml)': '🍼 Feeds (Count/ml)',
  '😴 အိပ်ချိန်စုစုပေါင်း': '😴 Total Sleep',
  '🌙 အိပ်ချိန် (နာရီ)': '🌙 Sleep (Hours)',
  '🧷 ဆီး / ဝမ်း': '🧷 Pee & Poop',
  '🧷 ဆီး/ဝမ်း (ကြိမ်)': '🧷 Diapers (Count)',
  '🧷 ဆီး/ဝမ်း': '🧷 Pee/Poop',
  '🥣 ဖြည့်စွက်စာ': '🥣 Solid Foods',
  'ဒီနေ့ ကျွေးပြီး': 'Fed Today',
  '📊 ၂၄ နာရီ အချိန်ဇယားကွက် (24h Timeline)': '📊 24-Hour Visual Timeline',
  '🩷နို့ · 💜အိပ် · 💛ဆီး/ဝမ်း': '🩷Feed · 💜Sleep · 💛Diaper',

  // Daily Log Form & Options
  '➕ နေ့စဉ် မှတ်တမ်းသစ် ထည့်ရန်': '➕ Add New Daily Log',
  '🍼 အသေးစိတ် မှတ်တမ်းသွင်းရန်': '🍼 Add Detailed Daily Log',
  'အမျိုးအစား': 'Activity Type',
  'အချိန်': 'Date & Time',
  'ရက်စွဲ': 'Date',
  'နေ့စွဲ': 'Date',
  'မှတ်ချက် / ပမာဏ': 'Notes / Amount',
  'ထပ်ဆောင်း မှတ်ချက်': 'Additional Notes',
  'အသေးစိတ်': 'Details',
  'အသေးစိတ် (ပမာဏ ml / မိနစ် / မှတ်ချက်)': 'Details (Volume ml / Mins / Notes)',
  'မှတ်တမ်းသိမ်းမည်': 'Save Log',
  'မှတ်တမ်းထည့်မည်': 'Add Record',
  'သိမ်းမည်': 'Save',
  'ပယ်ဖျက်': 'Cancel',
  'ပိတ်မည်': 'Close',
  'ပြင်ရန်': 'Edit',
  'ရှင်းမည်': 'Clear',
  'အားလုံး': 'All',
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
  'နှစ်ဘက်စလုံး': 'Both Sides',
  'ဘယ်ဘက် / ညာဘက်': 'Left / Right Side',
  'ဘယ်ဘက်': 'Left',
  'ညာဘက်': 'Right',
  'ဘယ်ဘက်ရင်သား': 'Left Breast',
  'ညာဘက်ရင်သား': 'Right Breast',
  'ရင်သားနှစ်ဖက်လုံး': 'Both Breasts',
  'ဆီး (Wet)': 'Pee (Wet)',
  '💧 ဆီး (Wet)': '💧 Pee (Wet)',
  'ဝမ်း (Dirty)': 'Poop (Dirty)',
  '💩 ဝမ်း (Dirty)': '💩 Poop (Dirty)',
  'ဆီး + ဝမ်း (Both)': 'Pee + Poop (Both)',
  '💧💩 ဆီး + ဝမ်း': '💧💩 Pee + Poop',
  'ဆီး / ဝမ်း အမျိုးအစား': 'Diaper Type',
  'ဝမ်းအရောင်နှင့် ပုံစံ': 'Stool Color & Consistency',
  '🟡 အဝါရောင် (ပုံမှန်)': '🟡 Yellow (Normal)',
  '🟢 အစိမ်းရောင်': '🟢 Green',
  '🟤 အညိုရောင် (ပျစ်)': '🟤 Brown (Thick)',
  '⚫ အမည်းရောင် (မွေးစချေး)': '⚫ Black (Meconium)',
  '💦 ဝမ်းအရည်များ (ဝမ်းလျှော)': '💦 Watery Stool (Diarrhea)',
  '🚨 မီးခိုး/အဖြူ/သွေးပါ': '🚨 Pale/White/Bloody (Alert)',

  // Breastmilk Stash, Formula Calculator, Shopping, Stock & Expense
  '🧊 ညှစ်သိမ်းထားသော မိခင်နို့ရည် လက်ကျန် (Breastmilk Stash)': '🧊 Expressed Breastmilk Stash Inventory',
  '🧊 မိခင်နို့ရည် ညှစ်သိမ်းဆည်းမှု & သက်တမ်းတွက်စက် (Freezer Stash)': '🧊 Breastmilk Stash & Shelf-Life Tracker',
  'သိမ်းဆည်းသည့်နေရာ': 'Storage Location',
  'သိမ်းဆည်းနေရာ': 'Storage Location',
  'အခန်းအပူချိန် (၄ နာရီ)': 'Room Temperature (4 hrs)',
  'ရေခဲသေတ္တာအောက်ထပ် (၄ ရက်)': 'Refrigerator (4 days)',
  'အပေါ်ထပ် ခဲခန်း (၆ လ)': 'Freezer (6 months)',
  'ပမာဏ (ml)': 'Volume (ml)',
  'ပမာဏ (ml/oz)': 'Volume (ml/oz)',
  'ညှစ်သည့်အချိန်': 'Pumped Date & Time',
  '+ နို့ရည်လက်ကျန် ထည့်မည်': '+ Add Milk Stash',
  '+ နို့ရည်အိတ် မှတ်တမ်းသွင်းမည်': '+ Add Milk Stash Bag',
  '🍼 နို့မှုန့်ဖျော်စပ်မှု တွက်ချက်စက် & မိခင်နို့ရည် သက်တမ်းတွက်စက်': '🍼 Formula Mixing & Breastmilk Shelf-Life Calculator',
  'တိုက်လိုသည့် ရေပမာဏ (ml)': 'Water Volume (ml)',
  '၁ ဇွန်းလျှင် ရေအချိုး': 'Water-to-Scoop Ratio',
  '၁ ဇွန်း = ရေ 30 ml (စံနှုန်းအများစု)': '1 Scoop = 30 ml Water (Standard)',
  '၁ ဇွန်း = ရေ 40 ml': '1 Scoop = 40 ml Water',
  '၁ ဇွန်း = ရေ 60 ml': '1 Scoop = 60 ml Water',
  '🛒 ကလေးအသုံးအဆောင် ဝယ်ယူရန်စာရင်း & ကုန်ကျစရိတ်': '🛒 Baby Shopping List & Budget Calculator',
  '📤 ပို့မည်': '📤 Share',
  'ပစ္စည်းအမည်': 'Item Name',
  'ခန့်မှန်းစျေးနှုန်း': 'Estimated Price',
  'ခန့်မှန်းတန်ဖိုး (ကျပ်)': 'Estimated Cost (MMK)',
  '+ ဝယ်ယူရန်စာရင်း ထည့်မည်': '+ Add to Shopping List',
  '+ ဝယ်ရန်စာရင်း ထည့်မည်': '+ Add to Shopping List',
  '🎒 အသုံးအဆောင် ပစ္စည်းလက်ကျန် (Diaper & Milk Stock)': '🎒 Baby Supplies & Diaper Inventory',
  'လက်ကျန်အရေအတွက်': 'Remaining Qty',
  'အရေအတွက်': 'Quantity',
  'သတိပေးမည့် အနည်းဆုံးအရေအတွက်': 'Low-Stock Alert Threshold',
  'လက်ကျန်စာရင်း ထည့်မည်': 'Save Supply Stock',
  '💰 ကလေးအသုံးစရိတ် မှတ်တမ်း (Expense Tracker)': '💰 Baby Expense Tracker',
  '💰 အသုံးစရိတ် မှတ်တမ်းထည့်မည်': '💰 Add Expense Record',
  'အမျိုးအစား ရွေးပါ': 'Category',
  'ကုန်ကျငွေ (ကျပ်)': 'Amount (MMK)',
  'ဒီလ: 0 ကျပ်': 'This Month: 0 MMK',
  'အသုံးစရိတ် သိမ်းမည်': 'Save Expense',
  '🧷 ဒိုက်ပါ / အသုံးအဆောင်': '🧷 Diapers & Supplies',
  '🍼 နို့မှုန့် / အာဟာရ': '🍼 Formula & Nutrition',
  '💉 ကာကွယ်ဆေး / ဆေးခန်း': '💉 Vaccines & Clinic',
  '👕 အဝတ်အစား / အရုပ်': '👕 Clothes & Toys',
  '📦 အခြား': '📦 Other',

  // Calendar, Switcher & Child Profile Modal
  '📅 လစဉ် မှတ်တမ်းပြက္ခဒိန် (Monthly Log Calendar)': '📅 Monthly Log Calendar',
  '📅 လအလိုက် မှတ်တမ်း ပြက္ခဒိန် (Activity Calendar)': '📅 Monthly Activity Calendar',
  '🔵 နေ့စဉ်မှတ်တမ်း': '🔵 Daily Logs',
  '🔴 အဖျား/ဆေးခန်း': '🔴 Fever/Clinic',
  '🟢 ကြီးထွားမှု': '🟢 Growth',
  '🟢 ကာကွယ်ဆေး/ကြီးထွားမှု': '🟢 Vaccines/Growth',
  '👶👶 အမွှာပူး / မွေးချင်း အမြန်ပြောင်းခလုတ် (Quick Child Switcher)': '👶👶 Twin / Sibling Quick Child Switcher',
  '👶 ကလေးကိုယ်ရေးအချက်အလက်': '👶 Child Profile Information',
  '📷 ဓာတ်ပုံရွေးမည်': '📷 Choose Photo',
  'ပုံဖယ်ရှားမည်': 'Remove Photo',
  'ကလေးအမည် *': 'Child Name *',
  'မွေးသက္ကရာဇ် *': 'Date of Birth *',
  'ကျား / မ': 'Gender',
  'သမီးမိန်းကလေး': 'Girl',
  'သားယောက်ျားလေး': 'Boy',
  'သွေးအမျိုးအစား': 'Blood Type',
  'မသိရသေး': 'Unknown',
  'မွေးစ ကိုယ်အလေးချိန် (kg)': 'Birth Weight (kg)',
  'မွေးတုန်းက ကိုယ်ဝန်သက်တမ်း (ပတ်)': 'Gestational Age at Birth (Weeks)',
  'မွေးဖွားပုံ': 'Delivery Mode',
  'သာမန်မွေး (Normal)': 'Normal Vaginal Delivery',
  'ခွဲစိတ်မွေး (C-Section)': 'Cesarean Section (C-Section)',
  'မွေးဖွားခဲ့သည့် ဆေးရုံနာမည်': 'Birth Hospital Name',
  'ကလေးကျန်းမာရေးကတ် နံပါတ်': 'Child Health Card / MCH No.',
  'ကလေးဆရာဝန် နာမည်': 'Pediatrician Name',
  'ကလေးဆရာဝန် ဖုန်းနံပါတ်': 'Pediatrician Phone',
  'ဓာတ်မတည့်မှုများ': 'Known Allergies',
  'ဤကလေး ဖျက်မည်': 'Delete Child Profile',

  // Vaccines, Growth, Milestones, Teeth, Food Allergy, Safety, Potty, Screening
  '💉 မြန်မာနိုင်ငံ ကာကွယ်ဆေးထိုး အစီအစဉ်': '💉 Myanmar Immunization Schedule',
  '💉 ကာကွယ်ဆေး အချိန်ဇယား (မြန်မာ EPI)': '💉 Immunization Schedule (Myanmar EPI)',
  'မွေးသက္ကရာဇ်အရ ထိုးရမည့်ရက်စွဲများကို အလိုအလျောက် တွက်ချက်ပေးထားပါသည်။ ထိုးပြီးပါက အမှန်ခြစ်ပါ။': 'Due dates are auto-calculated from birth date. Check off once completed.',
  'သင်္ကေတပါသော ဆေးများသည် အခြေခံ အစိုးရ EPI ဇယားတွင် မပါဘဲ ဆေးခန်းတွင် ရွေးချယ်ထိုးနိုင်သော ဆေးများ ဖြစ်ပါသည်။': 'Optional private-clinic vaccines not included in the standard public EPI schedule.',
  '💉 ကာကွယ်ဆေးဇယားသည် အကိုးအကားသာ ဖြစ်ပါသည်။ ဆရာဝန်/ကျန်းမာရေးဌာန၏ လက်ရှိ ညွှန်ကြားချက်နှင့် တိုက်ဆိုင်စစ်ဆေးပါ။': 'Reference schedule only. Please confirm exact dates with your pediatrician or clinic.',
  '📅 ဖုန်း Calendar ထဲသို့ ဆေးထိုးရက်များ ထည့်သွင်းမည် (.ICS)': '📅 Export Vaccine Dates to Calendar (.ICS)',
  '🩺 ဆရာဝန်ပြ 7 / 30 ရက်စာ အစီရင်ခံစာ & PDF': '🩺 Doctor 7 / 30-Day Clinical Summary & PDF',
  '+ အပိုကာကွယ်ဆေး ထပ်တိုးမည် (JSON)': '+ Add Custom Vaccine',
  'ထိုးပြီးပါပြီ': 'Completed',
  'မထိုးရသေးပါ': 'Upcoming / Due',
  '🌡️ ကာကွယ်ဆေးထိုးပြီး ၄၈ နာရီ ဘေးထွက်ဆိုးကျိုး စောင့်ကြည့်မှတ်တမ်း': '🌡️ Post-Vaccine 48h Side-Effect Tracker',
  'ကာကွယ်ဆေးအမည်': 'Vaccine Name',
  'လက္ခဏာ': 'Reaction / Symptom',
  'ပုံမှန် (လန်းဆန်း)': 'Normal (Active & Well)',
  'ကိုယ်ပူ / ဂျီကျငိုယို': 'Mild Fever / Fussiness',
  'ဆေးထိုးနေရာ နီ/ရောင်': 'Injection Site Redness / Swelling',
  'အဖျားကြီး 101°F အထက်': 'High Fever (> 101°F / 38.3°C)',
  'တိုက်ကျွေးသည့်ဆေးနှင့် ပမာဏ': 'Medication & Dose Given',
  '+ ဆေးထိုးပြီး လက္ခဏာ မှတ်မည်': '+ Log Vaccine Reaction',
  '📏 ကြီးထွားမှု အသစ်ထည့်ရန်': '📏 Add New Growth Measurement',
  '📏 ကြီးထွားမှု တိုင်းတာချက် အသစ်ထည့်ရန်': '📏 Add New Growth Measurement',
  'တိုင်းတာသည့်ရက်စွဲ': 'Measurement Date',
  'ကိုယ်အလေးချိန်': 'Weight',
  'ကိုယ်အလေးချိန် (kg)': 'Weight (kg)',
  '⚖️ ကိုယ်အလေးချိန်': '⚖️ Weight',
  'အရပ်အမြင့်': 'Height / Length',
  'အရပ်အမြင့် (cm)': 'Height / Length (cm)',
  '📏 အရပ်အမြင့်': '📏 Height / Length',
  'ဦးခေါင်းလုံးပတ်': 'Head Circumference',
  'ဦးခေါင်းလုံးပတ် (cm)': 'Head Circumference (cm)',
  '🗣️ ဦးခေါင်းလုံးပတ်': '🗣️ Head Circumference',
  'တိုင်းတာမှု သိမ်းမည်': 'Save Measurement',
  'မှတ်တမ်းသိမ်းပြီး WHO စံနှုန်းစစ်မည်': 'Save & Check WHO Percentile',
  '📊 WHO စံနှုန်း နှိုင်းယှဉ်ချက် & ကြီးထွားမှု ဂရပ်': '📊 WHO Growth Comparison & Chart',
  '📊 WHO စံနှုန်း ကြီးထွားမှုဂရပ် (၃ မျိုး)': '📊 WHO Growth Percentile Charts (3 Metrics)',
  '👯 ကလေးများ ကြီးထွားမှု & နေ့စဉ်လုပ်ငန်းဆောင်တာ နှိုင်းယှဉ်ဇယား': '👯 Children Growth & Daily Routine Comparison',
  '🗓️ လွန်ခဲ့သော ၇ ရက်အပေါ် အခြေခံသည့် စမတ် နေ့စဉ်အချိန်ဇယား (Smart Routine)': '🗓️ Smart Daily Routine (Based on Last 7 Days)',
  '📋 တိုင်းတာမှု မှတ်တမ်းဟောင်းများ': '📋 Past Growth Measurements',
  '🧷 ဒိုက်ပါ & အဝတ်အစား ဆိုဒ် ခန့်မှန်းစက် (Smart Size Predictor)': '🧷 Smart Diaper & Clothes Size Predictor',
  '📸 လစဉ် မှတ်တမ်းဓာတ်ပုံ ကတ်ပြား (Monthly Milestone Card)': '📸 Monthly Milestone Photo Card Generator',
  'လပြည့် မှတ်တမ်းပုံလေး ရွေးချယ်ပြီး ဖုန်းထဲသို့ အမှတ်တရ ပုံအဖြစ် သိမ်းဆည်းနိုင်ပါသည်-': 'Select a monthly baby photo to generate a keepsake milestone card:',
  'လပြည့် / ခေါင်းစဉ်': 'Month / Milestone Title',
  'ဓာတ်ပုံ ရွေးရန်': 'Select Photo',
  '📷 ပုံရွေးမည်': '📷 Choose Photo',
  'ဒီလအတွင်း တတ်မြောက်လာသည့် အရာများ': 'Skills & Achievements This Month',
  '📥 Milestone Card ပုံသိမ်းမည်': '📥 Save Milestone Card Image',
  '🖼️ ရင်သွေး ဓာတ်ပုံ အယ်လ်ဘမ် & အမှတ်တရ မှတ်စုများ (Memories & Photos)': '🖼️ Baby Photo Album & Memory Journal',
  'ခေါင်းစဉ် / အမှတ်တရ': 'Title / Memory Note',
  '📷 ဓာတ်ပုံရွေးပြီး အယ်လ်ဘမ်ထဲ သိမ်းမည်': '📷 Choose Photo & Save to Album',
  '📝 ပထမဆုံး အမှတ်တရ မှတ်စုတို (Quick Memory Note)': '📝 Quick First-Moments Memory Note',
  'အကြောင်းအရာ မှတ်ချက်': 'Memory Description',
  '📝 အမှတ်တရ စာတို သိမ်းမည်': '📝 Save Memory Note',
  '🌟 အသက်အရွယ်အလိုက် ဖွံ့ဖြိုးမှု မှတ်တိုင်များ (Milestones)': '🌟 Developmental Milestones by Age',
  '🌟 အသက်အလိုက် ဖွံ့ဖြိုးမှု မှတ်တိုင်များ': '🌟 Developmental Milestones by Age',
  '🧠 အသက်အရွယ်အလိုက် ဦးနှောက်ဖွံ့ဖြိုးမှု လေ့ကျင့်ခန်းများ': '🧠 Age-Based Brain Stimulation Activities',
  '🗣️ Screen-Free စကားပြော & ဦးနှောက်ဖွံ့ဖြိုးမှု လေ့ကျင့်ခန်းများ': '🗣️ Screen-Free Speech & Brain Stimulation Exercises',
  'အသက် ၂ နှစ်အောက် Screen Time လုံးဝရှောင်ပါ:': 'Avoid Screen Time Under Age 2:',
  'ဖုန်း/တီဗီ ပြခြင်းသည် စကားပြောနောက်ကျခြင်းနှင့် အာရုံစူးစိုက်မှု အားနည်းခြင်းကို ဖြစ်စေနိုင်ပါသည်။': 'Screen exposure under age 2 can delay speech development and reduce attention span.',
  'နေ့စဉ် လေ့ကျင့်နည်း ၃ မျိုး:': '3 Daily Speech & Brain Activities:',
  '(၁) ရေချိုးချိန်၊ အဝတ်လဲချိန်တိုင်း မိဘလုပ်နေသည့်အရာကို အသံထွက် ပြောပြပေးပါ (Sportscasting)၊ (၂) ကလေးအသံထွက်လာတိုင်း ပြုံးပြပြီး စကားပြန်ပြောပေးပါ (Serve & Return)၊ (၃) ညအိပ်ရာဝင်တိုင်း ရုပ်ပုံစာအုပ်လေးများ လက်ညှိုးထိုး၍ ဖတ်ပြပေးပါ။': '(1) Narrate daily routines aloud during bath & dressing (Sportscasting), (2) Respond warmly whenever baby babbles or coos (Serve & Return), (3) Point and read picture books together every bedtime.',
  '🦷 ကလေးငယ်သွား ပေါက်ရောက်မှု ဇယား (Primary Teeth Chart)': '🦷 Baby Primary Teeth Eruption Chart',
  '🦷 သွားပေါက်မှတ်တမ်း ပုံစံခွက် (Baby Teeth Chart)': '🦷 Baby Primary Teeth Eruption Chart',
  '0/20 ချောင်း': '0/20 Teeth',
  'စပေါက်လာသည့် သွားနေရာလေးကို နှိပ်ပြီး မှတ်သားပါ (ပြန်နှိပ်လျှင် ဖြုတ်နိုင်သည်)-': 'Tap an erupted tooth position to record it (tap again to unmark):',
  '💡 သွားဖုံးယားယံပါက သန့်ရှင်းသော အဝတ်စအေးအေးလေး ကိုက်စေခြင်း သို့မဟုတ် လက်သန့်သန့်ဖြင့် သွားဖုံးကို ညင်သာစွာ နှိပ်နယ်ပေးပါ။': '💡 Tip: Soothe teething gums with a clean chilled washcloth or gentle clean-finger massage.',
  '🥣 ဖြည့်စွက်စာ စမ်းသပ်ကျွေးမှု မှတ်တမ်း (Solid Food & Allergy Tracker)': '🥣 Solid Food & Allergy Introduction Tracker',
  '🥣 ဖြည့်စွက်စာနှင့် ဓာတ်မတည့်မှု စောင့်ကြည့်စာရင်း': '🥣 Solid Food & Allergy Introduction Tracker',
  'စကျွေးသည့် ရက်စွဲ': 'Date Introduced',
  'အစားအစာ အမည်': 'Food Name',
  'တုံ့ပြန်မှု အခြေအနေ': 'Reaction Status',
  '✅ အဆင်ပြေသည် (ဓာတ်မတည့်မှုမရှိ)': '✅ Tolerated Well (No Reaction)',
  '⚠️ အနည်းငယ် မတည့် (အနီစက်/ဗိုက်နာ)': '⚠️ Mild Sensitivity (Rash / Gas)',
  '🚨 ဓာတ်မတည့်ပါ (ရှောင်ကြဉ်ရန်)': '🚨 Allergic Reaction (Avoid)',
  'မှတ်ချက်': 'Notes',
  'အစားအစာ မှတ်တမ်းသိမ်းမည်': 'Save Food Trial',
  '🥣 ဖြည့်စွက်စာ မီနူး (6-24 Months Baby Food Recipes)': '🥣 Baby Food Recipes (6–24 Months)',
  '🥣 ဖြည့်စွက်စာ မီနူး & 🎧 အိပ်ရာဝင် ပုံပြင်ရှည် စာကြည့်တိုက်': '🥣 Baby Food Recipes & 🎧 Bedtime Audio Storybook',
  '🥣 ဖြည့်စွက်စာ မီနူး': '🥣 Baby Food Recipes',
  '🎧 ပုံပြင်ရှည် (အသံစနစ်)': '🎧 Audio Stories',
  '🛡️ အိမ်တွင်း ကလေးဘေးကင်းလုံခြုံရေး စစ်ဆေးမှု': '🛡️ Home Baby-Proofing Safety Checklist',
  '📔 အမှတ်တရ မှတ်စုစာအုပ် (Memory Journal)': '📔 Baby Memory & First Words Journal',
  'အမှတ်တရ သိမ်းမည်': 'Save Memory',
  '🚽 အိမ်သာတက် လေ့ကျင့်မှု မှတ်တမ်း (Potty Training)': '🚽 Potty Training Tracker',
  '🚽 အိမ်သာတက် လေ့ကျင့်မှု မှတ်တမ်း (Potty Training & Stars)': '🚽 Potty Training & Star Rewards Tracker',
  '⭐ 0 ကြယ်': '⭐ 0 Stars',
  '⭐ အိမ်သာတက် အောင်မြင် (+1 ကြယ်)': '⭐ Potty Success (+1 Star)',
  '💧 မတော်တဆ စိုသွား': '💧 Accident',
  '🧩 စကားပြော & အာရုံကြောဖွံ့ဖြိုးမှု အစောပိုင်း စစ်ဆေးစက် (Early Screening)': '🧩 Early Speech & M-CHAT Developmental Screening',
  '🧩 ဖွံ့ဖြိုးမှု & စကားပြော စောင့်ကြည့်စစ်ဆေးစက် (Early Screening)': '🧩 Early Speech & Developmental Screening',
  '💌 နှစ်ပတ်လည် မွေးနေ့ အမှတ်တရ စာလွှာ (Birthday Time Capsule)': '💌 Annual Birthday Time Capsule Letter',

  // Health Tab: Care Guide Encyclopedia Topics
  '📖 မွေးကင်းစ & မီးဖွားပြီးစ ပြုစုစောင့်ရှောက်မှု အနှစ်ချုပ်လမ်းညွှန်': '📖 Newborn & Postpartum Care Quick Guide',
  '📖 မိခင်နို့တိုက်ကျွေးမှု & ကလေးပြုစုနည်း လမ်းညွှန်': '📖 Breastfeeding & Newborn Care Guide',
  '🟡 အသားဝါခြင်း': '🟡 Jaundice',
  '🩹 ချက်ကြိုးထိန်းသိမ်းမှု': '🩹 Cord Care',
  '😢 လေနာ/ငိုခြင်း': '😢 Colic & Crying',
  '🌸 မီးနေသည်စောင့်ရှောက်မှု': '🌸 Postpartum Care',
  '🩸 မိခင်အရေးပေါ်လက္ခဏာ': '🩸 Maternal Red Flags',
  '🚨 အရေးပေါ်လက္ခဏာ': '🚨 Infant Red Flags',
  '💩 ဝမ်းအရောင်ဇယား': '💩 Stool Color Chart',
  '👶 ငယ်ထိပ် & ခေါင်းပုံစံ': '👶 Fontanelle & Head',
  '🥣 ဖြည့်စွက်စာ ချက်နည်း': '🥣 Baby Recipes',
  '🚑 နို့သီး/အစာနင် ရှေးဦးသူနာပြု': '🚑 Choking First Aid',
  '🌤️ ရာသီအလိုက် အဝတ်ဝတ်နည်း': '🌤️ Seasonal Dressing',
  '🧴 အရေပြား & ဒိုက်ပါလောင်': '🧴 Skin & Diaper Rash',
  '💧 ဓာတ်ဆားဖျော်နည်း (ORS)': '💧 ORS Mixing Guide',
  '🏠 အိမ်တွင်းလုံခြုံရေး': '🏠 Home Safety',
  '🤱 နို့ထွက်ကောင်း & Latch': '🤱 Latch & Milk Supply',
  '😤 ဂျီကျငိုယို ကိုင်တွယ်နည်း': '😤 Tantrum Handling',
  '🪥 သွားတိုက် & သွားပိုးကာကွယ်': '🪥 Dental Care',
  '🩹 ထိခိုက်ဒဏ်ရာ & အပူလောင်': '🩹 Burns & First Aid',
  '🍯 ၁ နှစ်အောက် မကျွေးရန်': '🍯 Avoid Under Age 1',
  '🌸 မီးဖွားပြီး သားဆက်ခြား': '🌸 Family Planning',
  '❄️ Aircon & ပန်ကာ သုံးနည်း': '❄️ Aircon & Fan Safety',
  '💊 ဆေးတိုက်နည်း အမှန်': '💊 Safe Medicine Dosing',
  '🍼 မိခင်နို့ဖြတ်နည်း': '🍼 Gentle Weaning',

  // Health Tab: Calculators, Jaundice, Cord Care, Fever, Mom Care, Emergency
  '🌡️ အိပ်ခန်းအပူချိန်အလိုက် အဝတ်အစား & စောင် အကြံပြုစက် (TOG Guide)': '🌡️ Room Temperature Baby Dressing & TOG Guide',
  'လက်ရှိ အခန်းအပူချိန် (°C)': 'Current Room Temperature (°C)',
  '16°C – 19°C (အေးမြသော အခန်း / Aircon အေး)': '16°C – 19°C (Cool Room / Cold AC)',
  '20°C – 22°C (သင့်တင့်အေးမြသော အခန်း)': '20°C – 22°C (Comfortable Cool Room)',
  '23°C – 25°C (ပုံမှန် Aircon အခန်းအပူချိန်)': '23°C – 25°C (Standard AC Room)',
  '26°C – 28°C (နွေးသော ရာသီဥတု)': '26°C – 28°C (Warm Weather)',
  '29°C နှင့်အထက် (ပူအိုက်သော ရာသီဥတု)': '29°C & Above (Hot Weather)',
  'အိပ်စက်ပုံ အခြေအနေ': 'Sleep Environment',
  'Aircon / ပန်ကာ ဖွင့်ထားသည်': 'AC / Fan Running',
  'သဘာဝလေဝင်လေထွက်ဖြင့် အိပ်သည်': 'Natural Ventilation',

  '☀️ အသားဝါ စောင့်ကြည့်မှတ်တမ်း (Jaundice & Phototherapy)': '☀️ Newborn Jaundice & Phototherapy Tracker',
  '🟡 မွေးကင်းစ အသားဝါ စောင့်ကြည့်မှတ်တမ်း (Jaundice Tracker)': '🟡 Newborn Jaundice Tracker',
  'ပထမ ၂ ပတ်': 'First 2 Weeks',
  'စစ်ဆေးသည့် ရက်စွဲ': 'Check Date',
  'မျက်လုံး / အသားဝါမှု အခြေအနေ': 'Eye / Skin Jaundice Status',
  '✅ အဝါရောင် မရှိပါ': '✅ No Jaundice (Normal)',
  '🟡 မျက်လုံး/မျက်နှာ အနည်းငယ်ဝါ': '🟡 Mild Face / Eye Yellowing',
  '🟠 ရင်ဘတ်/ဝမ်းဗိုက်ထိ ဝါလာ': '🟠 Chest / Abdomen Yellowing',
  '🚨 ခြေ/လက်ဖဝါးထိ ဝါ (အရေးပေါ်)': '🚨 Palms / Soles Yellow (Urgent)',
  'Bilirubin တန်ဖိုး (mg/dL)': 'Bilirubin Level (mg/dL)',
  'မီးပြချိန် / Phototherapy (နာရီ)': 'Phototherapy Duration (Hours)',
  'ဆရာဝန် မှတ်ချက် / မနက်နေရောင်ပြချိန်': 'Doctor Notes / Sunlight Exposure',
  'အသားဝါ / မီးပြချိန် မှတ်တမ်းသိမ်းမည်': 'Save Jaundice / Phototherapy Log',

  '🩹 ချက်ကြိုး ဂရုစိုက်မှု မှတ်တမ်း (Umbilical Cord Care)': '🩹 Umbilical Cord Care Tracker',
  'စောင့်ကြည့်ဆဲ': 'Monitoring',
  'ချက်ကြိုးကြွေသည့် ရက်စွဲ (ကြွေပြီးပါက)': 'Cord Stump Detachment Date (If Fallen)',
  'ယနေ့ စစ်ဆေးမှု အခြေအနေ': 'Today Cord Inspection Status',
  '✅ ခြောက်သွေ့သန့်ရှင်း (ပုံမှန်)': '✅ Clean & Dry (Normal)',
  '⚠️ စိုစွတ် / သွေးစအနည်းငယ်ထွက်': '⚠️ Slightly Moist / Minor Spotting',
  '🚨 နီရဲရောင်ရမ်း / အရည်ထွက် (ဆရာဝန်ပြရန်)': '🚨 Redness / Pus / Foul Odor (See Doctor)',
  'ချက်ကြိုး စစ်ဆေးမှု မှတ်တမ်းသိမ်းမည်': 'Save Cord Care Log',

  '🤒 အဖျားတိုင်းနှင့် ဆေးတိုက်မှတ်တမ်း': '🤒 Fever & Medication Tracker',
  '🩺 ကိုယ်အပူချိန် နှင့် ဆေးတိုက်မှတ်တမ်း': '🩺 Temperature & Medication Log',
  'ကိုယ်အပူချိန်': 'Body Temperature',
  'ကိုယ်အပူချိန် (°F)': 'Temperature (°F)',
  'ဆေးအမည်': 'Medication Name',
  'မှတ်ချက် / ဆေးပမာဏ': 'Notes / Dosage',
  'နောက်တစ်ကြိမ် ဆေးတိုက်ချိန် (Cooldown)': 'Next Dose Cooldown Reminder',
  'မသတ်မှတ်ပါ': 'None',
  '၃၀ မိနစ်ကြာလျှင် (30 mins)': 'In 30 mins',
  '၁ နာရီကြာလျှင် (1 hour)': 'In 1 hour',
  '၂ နာရီကြာလျှင် (2 hours)': 'In 2 hours',
  '၃ နာရီကြာလျှင် (3 hours)': 'In 3 hours',
  '၄ နာရီကြာလျှင် (4 hours)': 'In 4 hours',
  '၆ နာရီကြာလျှင် (6 hours)': 'In 6 hours',
  '၈ နာရီကြာလျှင် (8 hours)': 'In 8 hours',
  'ဆေးမှတ်တမ်း သိမ်းမည်': 'Save Health Log',
  'ကျန်းမာရေးမှတ်တမ်း သိမ်းမည်': 'Save Health Log',
  '💊 အဖျားနှင့် ဆေးတိုက်မှတ်တမ်းများ': '💊 Fever & Medication History',
  '📈 ကိုယ်အပူချိန် အတက်အကျ ဂရပ် (Fever Curve)': '📈 Temperature Trend Chart (Fever Curve)',

  '💊 ပဋိဇီဝဆေး သောက်သုံးမှု မှတ်တမ်း': '💊 Antibiotic Course Completion Tracker',
  'သောက်ရမည့် ရက်ပေါင်း': 'Course Duration (Days)',
  '၅ ရက် သင်တန်း (5 Days)': '5-Day Course',
  '၇ ရက် သင်တန်း (7 Days)': '7-Day Course',
  '၁၂ နာရီခြား (တစ်နေ့ ၂ ကြိမ်)': 'Every 12 Hours (2x Daily)',
  '၈ နာရီခြား (တစ်နေ့ ၃ ကြိမ်)': 'Every 8 Hours (3x Daily)',
  '၆ နာရီခြား': 'Every 6 Hours (4x Daily)',
  '+ ဆေးသောက်သုံးမှု အသစ်စတင်မည်': '+ Start Antibiotic Course',

  '💊 ဗီတာမင် A ၊ သန်ချဆေး နှင့် သံဓာတ်အားဆေး ခြေရာခံစနစ်': '💊 Vitamin A, Deworming & Iron Supplement Tracker',
  'မြန်မာနိုင်ငံ ကျန်းမာရေးလမ်းညွှန်အရ အသက် ၆ လမှစ၍ ၆ လတစ်ကြိမ် ဗီတာမင် A နှင့် ၁ နှစ်ကျော်မှစ၍ သန်ချဆေး တိုက်ကျွေးမှုကို မှတ်သားပါ-': 'Track Vitamin A (every 6 mos from 6m) and Deworming (from 12m) per national pediatric guidelines:',
  'ဆေးအမျိုးအစား': 'Supplement Type',
  'Vitamin A (ဗီတာမင် A)': 'Vitamin A Supplement',
  'Deworming (သန်ချဆေး)': 'Deworming (Albendazole/Mebendazole)',
  'Iron Drops (သံဓာတ်အားဆေး)': 'Iron Drops Supplement',
  'တိုက်ကျွေးသည့် ရက်စွဲ': 'Date Given',
  '+ ဗီတာမင် / သန်ချဆေး မှတ်တမ်းသွင်းမည်': '+ Save Supplement Record',

  '⚖️ ကိုယ်အလေးချိန်အလိုက် အဖျားပျောက်ဆေး ပမာဏ တွက်ချက်စက်': '⚖️ Weight-Based Paracetamol Dose Calculator',
  '💊 ကိုယ်အလေးချိန်အလိုက် ပါရာစီတမော ဆေးပမာဏ တွက်ချက်စက်': '💊 Weight-Based Paracetamol Safe Dose Calculator',
  'ကလေး ကိုယ်အလေးချိန် (kg)': 'Child Weight (kg)',
  'ကလေးကိုယ်အလေးချိန် (kg)': 'Child Weight (kg)',
  'ဆေးအမျိုးအစား (Paracetamol)': 'Paracetamol Formulation',
  'နောက်ဆုံး ကိုယ်အလေးချိန်အရ တွက်ချက်မှု:': 'Calculated from Latest Weight:',
  'တစ်ကြိမ် (၄–၆ နာရီခြား)။': 'per dose (every 4–6 hours).',
  '⚕️ ဆေးပမာဏကို ဆေးဗူးပေါ်ရှိ label နှင့် ဆရာဝန်/ဆေးဝါးကျွမ်းကျင်သူ၏ ညွှန်ကြားချက်ဖြင့် အတည်ပြုပြီးမှ တိုက်ပါ။ အသက် ၃ လအောက် ကလေး အဖျားရှိလျှင် ဆေးမတိုက်မီ ဆရာဝန်ကို ချက်ချင်းပြပါ။': '⚕️ Always verify concentration on the bottle label and consult a doctor before dosing. Seek immediate medical care for fever in infants under 3 months.',

  '💧 ဝမ်းလျှော/ရေဓာတ်ခန်းခြောက်မှု ORS ဓာတ်ဆားရည် တွက်စက် (WHO Plan A/B/C)': '💧 WHO ORS Dehydration Rehydration Calculator (Plan A/B/C)',
  '💧 WHO စံနှုန်း ဓာတ်ဆားရည် (ORS) တိုက်ကျွေးမှု တွက်ချက်စက်': '💧 WHO ORS Dehydration Rehydration Calculator',
  'ရေဓာတ်ခန်းခြောက်မှု အခြေအနေ': 'Hydration / Dehydration Status',
  'ဝမ်းသွားသော်လည်း လန်းဆန်းသည် (WHO Plan A)': 'Alert & Drinking Normally (WHO Plan A)',
  'နှုတ်ခမ်းခြောက်/ရေငတ်/ဂျီကျသည် (WHO Plan B - Mild/Mod)': 'Dry Lips / Thirsty / Irritable (WHO Plan B)',
  'မျက်တွင်းချိုင့်/နုံးခွေ/ရေမသောက်နိုင် (အရေးပေါ် Plan C)': 'Sunken Eyes / Lethargic / Unable to Drink (Urgent Plan C)',
  'ကိုယ်အလေးချိန် ထည့်သွင်းပါက WHO စံနှုန်း ORS ဓာတ်ဆားရည် တိုက်ရမည့် ပမာဏကို တွက်ချက်ပေးပါမည်။': 'Enter weight to calculate WHO standard ORS rehydration volume.',
  '⚕️ ORS ကို packet ပေါ်ညွှန်ကြားချက်အတိုင်း ရောစပ်ပါ။ အဖန်ဖန်အော့အန်၊ ဝမ်းထဲသွေးပါ၊ ဆီးမသွား၊ အိပ်ငိုက်ပြီး မျက်စိချိုင့်ဝင်လျှင် ချက်ချင်း ဆေးရုံသွားပါ။ ဤတွက်ချက်ချက်သည် ဆရာဝန်ညွှန်ကြားချက်ကို အစားထိုးခြင်း မဟုတ်ပါ။': '⚕️ Mix ORS strictly per packet directions. Seek emergency care if persistent vomiting, bloody stool, no urine, or sunken eyes occur.',

  '🫁 ကလေး အသက်ရှူနှုန်း တိုင်းတာစက် (WHO Pneumonia 60s Breath Counter)': '🫁 WHO 60s Respiratory Rate Counter (Pneumonia Check)',
  '🫁 အသက်ရှူနှုန်း တိုင်းတာစက် (WHO Pneumonia 60s Breath Counter)': '🫁 WHO 60s Respiratory Breath Counter',
  'ကလေး အေးဆေးငြိမ်သက်နေချိန် ၆၀ စက္ကန့်အတွင်း ရင်ဘတ်ကြွတက်သည့် အကြိမ်တိုင်း ခလုတ်နှိပ်ပါ (အဆုတ်ရောင် လက္ခဏာ စစ်ဆေးရန်)-': 'Tap each time the baby’s chest rises during 60 seconds while calm/sleeping (WHO fast-breathing check):',
  'ကျန်ရှိချိန် (စက္ကန့်)': 'Seconds Left',
  'အသက်ရှူကြိမ်ရေ': 'Breath Count',
  '👆 ရင်ဘတ်တစ်ခါကြွတိုင်း နှိပ်ပါ (+1 Breath)': '👆 Tap on Each Chest Rise (+1 Breath)',
  '🔄 ပြန်စမည်': '🔄 Reset',

  // Mom Care, EPDS, Doctor Visits, Emergency, Cry Decoder, Tantrum
  '🌸 မိခင်ကျန်းမာရေးနှင့် စိတ်ပိုင်းဆိုင်ရာ စောင့်ရှောက်မှု (Mom Care)': '🌸 Postpartum Maternal Health & Wellbeing (Mom Care)',
  '👩‍🍼 မိခင်ကျန်းမာရေး နှင့် ရေသောက်မှတ်တမ်း (Postpartum Mom Care)': '👩‍🍼 Postpartum Mom Care & Hydration',
  '💧 မေမေ့ ဒီနေ့ ရေသောက်နှုန်း (နို့ထွက်ကောင်းစေရန်)': '💧 Mom Daily Hydration Goal (Supports Milk Supply)',
  '0 / 8 ခွက်': '0 / 8 Cups',
  '+ ၁ ခွက်သောက်ပြီ': '+1 Cup Drunk',
  'ဒီနေ့ စိတ်ခံစားမှု (Mood)': 'Today’s Mood',
  '😊 စိတ်ကြည်လင်လန်းဆန်း': '😊 Calm & Refreshed',
  '😴 အိပ်ရေးပျက် / ပင်ပန်း': '😴 Sleep-Deprived / Tired',
  '😟 စိတ်ပူပန် / စိတ်ဖိစီး': '😟 Anxious / Stressed',
  '😢 ဝမ်းနည်းအားငယ် (Baby Blues)': '😢 Sad / Baby Blues',
  'မိခင်မှတ်ချက် / သောက်ဆေး': 'Mom Notes / Supplements',
  '🌸 မိခင်မှတ်တမ်း သိမ်းမည်': '🌸 Save Mom Care Log',
  '🧠 မီးဖွားပြီး မိခင် စိတ်ကျန်းမာရေး စစ်ဆေးလွှာ (EPDS 10-Item Screener)': '🧠 Postpartum Maternal Wellbeing Screener (EPDS 10-Item)',
  'လွန်ခဲ့သော ၇ ရက်အတွင်း မေမေ၏ စိတ်ခံစားမှု အခြေအနေကို ရွေးချယ်စစ်ဆေးပါ (0–30 မှတ်)-': 'Select how you have felt over the past 7 days (0–30 score):',
  '📊 မီးတွင်းစိတ်ကျန်းမာရေး ရမှတ် စစ်ဆေးမည်': '📊 Calculate EPDS Score',
  '⚕️ ဤစစ်ဆေးစာရင်းသည် စစ်ထုတ်ခြင်းသာ ဖြစ်ပြီး ရောဂါရှာဖွေခြင်း မဟုတ်ပါ။ စိတ်ဓာတ်ကျနေလျှင် ကျွမ်းကျင်သူနှင့် တွေ့ပါ။ ကိုယ့်ကိုယ်ကို ထိခိုက်လိုသော အတွေး ရှိလျှင် ချက်ချင်း အနီးဆုံး ဆေးရုံ သို့မဟုတ် ယုံကြည်ရသူကို ဆက်သွယ်ပါ။': '⚕️ This screener is not a medical diagnosis. Please consult a healthcare professional if feeling overwhelmed, and seek immediate help if having self-harm thoughts.',

  '🩺 ဆေးခန်းပြသမှုနှင့် နောက်တစ်ကြိမ် ရက်ချိန်းမှတ်တမ်း': '🩺 Clinic Visits & Follow-up Appointments',
  '🏥 ဆရာဝန်ပြသမှု နှင့် ရက်ချိန်းမှတ်တမ်း (Doctor Visits)': '🏥 Pediatrician Visits & Appointments',
  'ဆေးခန်းပြသည့် ရက်စွဲ': 'Visit Date',
  'ဆရာဝန် / ဆေးခန်းအမည်': 'Doctor / Clinic Name',
  'ဆရာဝန် / ဆေးရုံအမည်': 'Doctor / Hospital Name',
  'ရောဂါ / ဆရာဝန်မှတ်ချက်': 'Diagnosis / Doctor Notes',
  'ပြန်ပြရမည့် ရက်ချိန်း (Follow-up)': 'Follow-up Appointment Date',
  'ဆေးခန်းမှတ်တမ်း သိမ်းမည်': 'Save Clinic Visit',
  '🚑 အရေးပေါ် ဆေးရုံနှင့် မိသားစုဆရာဝန် ဖုန်းနံပါတ်များ': '🚑 Emergency Hospitals & Pediatrician Contacts',
  '📞 အရေးပေါ် ဆက်သွယ်ရန် ဖုန်းနံပါတ်များ': '📞 Emergency & Doctor Contacts',
  'ဖုန်းနံပါတ်': 'Phone Number',
  '+ ဖုန်းနံပါတ် အသစ်ထည့်မည်': '+ Add Emergency Contact',
  '🩺 မိသားစု OG & ကလေးအထူးကု ဆေးခန်းလိပ်စာစာအုပ်': '🩺 Family OB/GYN & Pediatric Clinic Directory',
  'လိပ်စာ / ရက်ချိန်းမှတ်ချက်': 'Clinic Address / Schedule',
  '+ ဆေးခန်းလိပ်စာ ထည့်မည်': '+ Add Clinic Contact',
  '🗂️ ဆေးစာရွက် & Ultrasound မှတ်တမ်း သိမ်းဆည်းခန်း (Medical Vault)': '🗂️ Prescriptions & Ultrasound Medical Vault',
  'စာရွက်အမည် / ဆေးခန်း': 'Document Title / Clinic',
  '📸 ဆေးစာရွက် ဓာတ်ပုံရိုက်/ရွေး သိမ်းမည်': '📸 Capture / Upload Medical Record',

  '🚨 အရေးပေါ် ဆေးရုံ/ဆေးခန်း ချက်ချင်းပြသင့်သည့် လက္ခဏာများ (Red Flags)': '🚨 Emergency Warning Signs — Seek Immediate Care (Red Flags)',
  '🚨 ဆေးရုံ/ဆေးခန်း အမြန်ပြသင့်သည့် အန္တရာယ်လက္ခဏာများ': '🚨 Emergency Warning Signs (Seek Immediate Care)',
  '၁။ အသက် ၃ လအောက် ကလေး ဖျားခြင်း / ကိုယ်အေးစက်ခြင်း:': '1. Fever or Hypothermia in Infants Under 3 Months:',
  'ကိုယ်အပူချိန် ၃၈°C (100.4°F) နှင့်အထက် ရှိလျှင် (သို့) ၃၆.၅°C အောက် ကိုယ်အေးစက်နေလျှင် ချက်ချင်းပြပါ။': 'Seek immediate care if temperature is ≥ 38°C (100.4°F) or below 36.5°C.',
  '၂။ အသက်ရှူမမှန်ခြင်း:': '2. Breathing Distress:',
  'ရင်ဘတ်ချိုင့်ဝင်အောင် ရှူခြင်း၊ နံရိုးကြားချိုင့်ဝင်ခြင်း၊ အသက်ရှူမြန်ခြင်း (မွေးကင်းစ တစ်မိနစ် ၆၀ ကြိမ်အထက်)၊ နှုတ်ခမ်း/လျှာ ပြာနှမ်းခြင်း။': 'Chest/rib retractions, rapid breathing (> 60 breaths/min in newborns), or bluish lips/tongue.',
  '၃။ ရေဓာတ်ခန်းခြောက်ခြင်း:': '3. Severe Dehydration:',
  '၆ နာရီအတွင်း ဆီးလုံးဝမသွားခြင်း၊ ငိုသော်လည်း မျက်ရည်မထွက်ခြင်း၊ ငယ်ထိပ်ချိုင့်ဝင်ခြင်း၊ ပါးစပ်နှင့် လျှာခြောက်သွေ့ခြင်း။': 'No wet diaper for 6+ hours, crying without tears, sunken fontanelle, or dry mouth/tongue.',
  '၄။ အာရုံကြောဆိုင်ရာ လက္ခဏာ:': '4. Neurological Warning Signs:',
  'တက်ခြင်း (Seizure)၊ အလွန်အမင်း မှိန်းလွန်း၍ နှိုးရခက်ခြင်း၊ ငယ်ထိပ်တင်းမာဖောင်းကြွခြင်း၊ မရပ်မနား အဆက်မပြတ် အန်ခြင်း။': 'Seizures, extreme lethargy/hard to wake, bulging tense fontanelle, or persistent vomiting.',
  '၅။ အစာအိမ်နှင့် ဝမ်းဗိုက် အရေးပေါ်:': '5. Gastrointestinal Emergencies:',
  'အစိမ်းရောင် (သို့) သွေးပါသော အန်ဖတ်များ အန်ခြင်း၊ ဝမ်းထဲတွင် သွေး/ချွဲသွေးပါခြင်း၊ ဗိုက်အလွန်အမင်း ဖောင်းတင်းမာကျောနေခြင်း။': 'Green (bilious) or bloody vomit, blood/mucus in stool, or a hard distended abdomen.',
  '၆။ မွေးကင်းစ အသားဝါ အန္တရာယ်:': '6. Severe Newborn Jaundice:',
  'မွေးပြီး ၂၄ နာရီအတွင်း ချက်ချင်း အသားဝါခြင်း (သို့) အဝါရောင်သည် ခြေဖဝါး/လက်ဖဝါးအထိ ရောက်ရှိပြီး နို့မစို့တော့ခြင်း။': 'Jaundice within 24 hours of birth, or yellowing reaching palms/soles with poor feeding.',
  '၇။ ချက်ကြိုးနှင့် အရေပြား ပိုးဝင်ခြင်း:': '7. Umbilical Cord or Skin Infection:',
  'ချက်တိုင်တစ်ဝိုက် နီရဲရောင်ရမ်းပြည်ထွက်ခြင်း (သို့) ဖန်ခွက်ဖြင့် ဖိကြည့်သော်လည်း အရောင်မပျောက်သည့် အနီစက်/ခရမ်းစက်များ ထွက်ခြင်း။': 'Redness/swelling/pus around cord stump, or non-blanching red/purple skin rash.',
  '၈။ အဆိပ်သင့်ခြင်းနှင့် ပြင်ပပစ္စည်း မျိုချမိခြင်း:': '8. Poisoning or Foreign Body Ingestion:',
  'ဓာတ်ခဲအသေး (Button Battery)၊ သံလိုက်၊ ဆေးဝါးများ သို့မဟုတ် အိမ်သုံးဓာတုဆေးရည်များ မျိုချမိခြင်း (လက္ခဏာ မပြသေးလျှင်ပင် ချက်ချင်းပြပါ)။': 'Swallowing button batteries, magnets, medications, or household chemicals (seek urgent care immediately even without symptoms).',
  '၉။ ဦးခေါင်းထိခိုက်ဒဏ်ရာ ရခြင်း:': '9. Head Injury Warning Signs:',
  'အမြင့်မှ ပြုတ်ကျပြီးနောက် သတိလစ်ခြင်း၊ ဆက်တိုက်အန်ခြင်း၊ မျက်စိသူငယ်အိမ် မညီခြင်း (သို့) နား/နှာခေါင်းမှ အရည်ကြည်/သွေး ထွက်ခြင်း။': 'Loss of consciousness after a fall, repeated vomiting, unequal pupils, or clear/bloody fluid from ears/nose.',
  '၁၀။ ပြင်းထန်ဓာတ်မတည့်ခြင်း (Anaphylaxis):': '10. Severe Allergic Reaction (Anaphylaxis):',
  'ခန္ဓာကိုယ် တစ်ခုလုံး ယားယံနီမြန်းခြင်း၊ မျက်နှာ/နှုတ်ခမ်း/မျက်ခွံ ရောင်အမ်းခြင်းနှင့် အသက်ရှူကျပ်ခြင်း။': 'Widespread hives/redness, swelling of face/lips/eyelids, or difficulty breathing.',

  '😭 ကလေးငိုသံ အဓိပ္ပာယ် ခွဲခြမ်းစစ်ဆေးလမ်းညွှန် (Dunstan Cry Decoder)': '😭 Baby Cry Meaning Decoder (Dunstan Method)',
  '👶 ကလေးငိုသံ အဓိပ္ပာယ် ခွဲခြမ်းစိတ်ဖြာစက် (Dunstan Cry Decoder)': '👶 Baby Cry Decoder (Dunstan Method)',
  'ကလေးငိုသံနှင့် အမူအရာကို ရွေးချယ်ပါ-': 'Select the cry sound & body cue:',
  '🍼 "Neh" (နဲ...) — လျှာကို အာခေါင်ကပ်၍ ငိုခြင်း / လက်စုပ်ခြင်း': '🍼 "Neh" — Tongue-to-palate cry / sucking hands (Hungry)',
  '😴 "Owh" (အိုး...) — သမ်းဝေရင်း မျက်လုံးပွတ်၍ ငိုခြင်း': '😴 "Owh" — Yawning cry while rubbing eyes (Sleepy / Tired)',
  '💨 "Eh" (အဲ...) — ရင်ဘတ်ထဲ လေခံနေသလို တိုတိုပြတ်ပြတ် ငိုခြင်း': '💨 "Eh" — Short, breathy bursts (Needs Burping)',
  '😣 "Eairh" (အဲယား...) — ဒူးကွေးပြီး မျက်နှာနီရဲကာ ညှစ်ငိုခြင်း': '😣 "Eairh" — Pulling knees up, red face, straining (Lower Gas / Colic)',
  '🌡️ "Heh" (ဟဲ...) — ချွေးထွက်ခြင်း သို့မဟုတ် ဒိုက်ပါစို၍ ဂျီကျငိုခြင်း': '🌡️ "Heh" — Sweaty or wet diaper discomfort cry',

  '😤 ကလေး ဂျီကျငိုယိုခြင်း & အိပ်ချိန်ပြောင်းလဲမှု မှတ်တမ်း': '😤 Toddler Tantrum & Sleep Regression Tracker',
  'ဖြစ်ပွားသည့် အကြောင်းရင်း': 'Trigger / Event Type',
  'လိုချင်တာ မရ၍ စိတ်ဆိုးခြင်း': 'Frustration / Tantrum',
  'အိပ်ချင် / ပင်ပန်းနေခြင်း': 'Overtired / Sleepy',
  'ဆာလောင်နေခြင်း': 'Hungry',
  'Sleep Regression (အိပ်ချိန်ပြောင်းလဲခြင်း)': 'Sleep Regression',
  'မှတ်ချက် / ပြေလည်သွားသည့်နည်း': 'Notes / What Helped Calm Down',
  '+ မှတ်တမ်းသွင်းမည်': '+ Save Entry',

  // Symptom Checker, Alarms, Settings, Reports & Modals
  '🩺 လက္ခဏာ အမြန်စစ်ဆေးလမ်းညွှန် (Symptom & Poop Color Guide)': '🩺 Offline Symptom & Stool Color Guide',
  'လက်ရှိ ဖြစ်ပေါ်နေသည့် လက္ခဏာ': 'Current Symptom',
  '🌡️ ကိုယ်ပူခြင်း (Fever)': '🌡️ Fever',
  '🤮 အန်ခြင်း (Vomiting)': '🤮 Vomiting',
  '💧 ဝမ်းလျှောခြင်း (Diarrhea)': '💧 Diarrhea',
  '😮‍💨 ချောင်းဆိုး / နှာစေးခြင်း': '😮‍💨 Cough / Runny Nose',
  'ကလေးအခြေအနေ': 'Child Overall Condition',
  'နို့စို့နိုင် / လန်းဆန်းနေဆဲ (Mild)': 'Feeding Well & Alert (Mild)',
  'နည်းနည်းမှိန်း / အစားနည်း (Moderate)': 'Somewhat Lethargic / Poor Appetite (Moderate)',
  'အသက်ရှူမြန် / ဆီးနည်း / မှိန်းလွန်း (Severe)': 'Fast Breathing / Low Urine / Very Lethargic (Severe)',
  'စစ်ဆေးမည်': 'Check Guidance',
  '⚕️ ဤအချက်အလက်သည် အထွေထွေ လမ်းညွှန်သာ ဖြစ်ပြီး ဆရာဝန်၏ စစ်ဆေးကုသမှုကို အစားထိုးခြင်း မဟုတ်ပါ။ ကလေး အဖျားမြင့်၊ အသက်ရှူကြပ်၊ အိပ်ငိုက်ပြီး မနိုးတော့ဘဲ ဖြစ်လျှင် ဆေးခန်း/ဆေးရုံသို့ ချက်ချင်းသွားပါ။': '⚕️ General educational guidance only — not a substitute for professional medical care. Seek immediate care for high fever, breathing difficulty, or unresponsiveness.',
  '💩 ကလေးဝမ်းအရောင် စစ်ဆေးလမ်းညွှန် (နှိပ်ကြည့်ပါ)-': '💩 Baby Stool Color Checker (Tap a color):',
  'အဝါရောင်': 'Yellow',
  'အစိမ်းရောင်': 'Green',
  'အနက်ရောင်': 'Black',
  'အဖြူဖျော့': 'Pale / White',
  'အနီ/သွေး': 'Red / Bloody',

  '⏰ နို့တိုက်ချိန် & ဆေးတိုက်ချိန် အသံမြည် သတိပေးစက် (Native Alarm)': '⏰ Feed & Medicine Alarm Scheduler',
  '⏰ နို့တိုက်ချိန် & ဆေးတိုက်ချိန် နှိုးစက် (Local Notifications)': '⏰ Feed & Medicine Alarm Scheduler',
  'သတိပေးမည့် အကြောင်းအရာ': 'Reminder Label',
  'နောက်ထပ် ဘယ်နှစ်မိနစ်/နာရီကြာလျှင်': 'Trigger After',
  '🔁 အချိန်ပြည့်တိုင်း အလိုအလျောက် ထပ်ခါတလဲလဲ သတိပေးမည် (Repeating + Done/Snooze)': '🔁 Repeat Automatically When Time Elapses (Repeating + Done/Snooze)',
  '🔔 သတိပေးချက် ချိန်ထားမည်': '🔔 Set Alarm Reminder',
  '🔔 Reminder စစ်ဆေးမှု': '🔔 Test Notification',
  '🔔 Reminder / သတိပေးချက် စစ်ဆေးမှု': '🔔 Test Notification',
  '🔊 အသံစမ်းသပ်မည်': '🔊 Test Sound',
  '🏮 ညသန်းခေါင် နို့တိုက်မီးအိမ် (Night Nursing Lamp)': '🏮 Midnight Night Nursing Lamp',
  'ညသန်းခေါင် နို့တိုက်မီးအိမ် (Night Nursing Lamp)': 'Midnight Night Nursing Lamp',
  'ကလေးမျက်လုံးမစူးစေရန် နွေးထွေးသော အလင်းဖျော့ဖျော့ ထွန်းပေးထားပါသည်။ အလင်းအမှောင်ကို အောက်ပါဘားဖြင့် ညှိနိုင်ပါသည်။': 'Soft warm glow so you can feed or check baby at night without harsh glare. Adjust brightness below.',
  '🏮 မီးအိမ်ဖွင့်မည်': '🏮 Open Night Lamp',
  'မီးအိမ် ပိတ်မည် (Close Lamp)': 'Close Night Lamp',

  '💡 မြန်မာမိသားစု အယူအဆ အမှား / အမှန် လမ်းညွှန် (Myths vs Medical Facts)': '💡 Parenting Myths vs Medical Facts Guide',
  '💡 မြန်မာမိသားစု အယူအဆ အမှား / အမှန် လမ်းညွှန်': '💡 Parenting Myths vs Medical Facts',
  '🧘‍♀️ မီးဖွားပြီး မိခင် တင်ပါးဆုံကြွက်သား လေ့ကျင့်ခန်း (Kegel Timer)': '🧘‍♀️ Postpartum Kegel Pelvic Floor Timer',
  '🪪 မွေးစာရင်း & ကျောင်းအပ်ရန် ကိုယ်ရေးအချက်အလက် ကတ်ပြား': '🪪 Birth Certificate & Medical ID Vault',
  '🔎 အစားအစာ & လက္ခဏာ ဘေးကင်းမှု အမြန်ရှာဖွေစက်': '🔎 Food & Symptom Safety Quick Lookup',
  '🔍 မှတ်တမ်းအားလုံး ရှာဖွေရန်': '🔍 Search All Records',
  'မှတ်တမ်းအားလုံး (လအလိုက်)': 'All Records (By Month)',

  // Settings, Family Health, Security, Backup & Reports
  '⚙️ ဆက်တင်များ နှင့် ဒေတာလုံခြုံရေး': '⚙️ Settings & Data Security',
  '🌙 အမှောင်မုဒ် (Dark Mode)': '🌙 Dark Mode',
  '🌙 ည ၁၀:၀၀ နောက်ပိုင်း Auto Dark Mode': '🌙 Auto Dark Mode After 10:00 PM',
  '🔴 ညသန်းခေါင် အနီရောင်အလင်းမုဒ် (Red-Light Mode)': '🔴 Midnight Red-Light Night Mode',
  '🔠 စာလုံးအရွယ်အစား (Font Size)': '🔠 Font Size',
  'ပုံမှန်': 'Normal',
  'အကြီး': 'Large',
  'ကိုယ်အလေးချိန် ယူနစ်': 'Weight Unit',
  'အရပ် ယူနစ်': 'Length / Height Unit',
  '🌐 ဘာသာစကား (Language)': '🌐 Language',
  'မြန်မာ': 'Myanmar (မြန်မာ)',
  'စိုပြေ ပုဂ္ဂလိက ဆေးရုံ': 'So Pyay Private Hospital',
  'ဒေါက်တာ ခင်ဆုမြတ်ဝင်း': 'Dr. Khin Hsu Myat Win',
  '👨‍👩‍👧 မိသားစု ကျန်းမာရေးအချက်အလက် (Family Health)': '👨‍👩‍👧 Family Health Profile',
  'ဖခင် သွေးအမျိုးအစား': 'Father Blood Type',
  'မိခင် သွေးအမျိုးအစား': 'Mother Blood Type',
  'မိသားစု ဆေးမတည့်မှု သမိုင်း': 'Family Drug Allergy History',
  '🎵 သတိပေးချက် အသံရွေးချယ်ရန် (Notification Sound)': '🎵 Notification Sound',
  '🎵 သတိပေးချက် အသံ (Notification Tone)': '🎵 Notification Tone',
  '🎵 ချော့သိပ်သံစဉ် (Gentle Lullaby)': '🎵 Gentle Lullaby',
  '✨ ကြည်လင်ခေါင်းလောင်းသံ (Soft Chime)': '✨ Soft Chime',
  '🔔 နှိုးစက်ခေါင်းလောင်းသံ (Clear Bell)': '🔔 Clear Bell',
  '🎶 မာရင်ဘာ ဂီတသံ (Sweet Marimba)': '🎶 Sweet Marimba',
  '📂 ကိုယ်ပိုင် အသံဖိုင် ရွေးမည် (Custom Audio)': '📂 Custom Audio File',
  '📁 ဖုန်းထဲမှ အသံဖိုင် (MP3/WAV/OGG) ရွေးမည်': '📁 Pick Audio File (MP3/WAV/OGG)',
  '📁 ဖုန်းထဲမှ အသံဖိုင် ရွေးမည်': '📁 Pick Audio File',
  '🔇 အသံပိတ် / တုန်ခါမှုသာ (Silent / Vibrate)': '🔇 Silent / Vibrate Only',
  '▶️ နားထောင်': '▶️ Preview',
  '▶️ စမ်းနားထောင်': '▶️ Preview',
  '🔔 Android ဖုန်း အသံမြည် သတိပေးချက်': '🔔 Android Native Sound Notifications',
  'ဖွင့်မည် / စမ်းသပ်မည်': 'Enable / Test',
  '🔒 ဂဏန်း ၄ လုံး PIN Lock': '🔒 4-Digit App PIN Lock',
  'ဖွင့်မည်': 'Enable',
  '👆 လက်ဗွေ / Biometric ဖြင့် ဖွင့်မည်': '👆 Unlock with Fingerprint / Biometric',
  'ရင်သွေးမှတ်တမ်း လုံခြုံရေး': 'BabyCare App Lock',
  'ဂဏန်း ၄ လုံး PIN နံပါတ် ရိုက်ထည့်ပါ': 'Enter your 4-digit PIN',
  '💾 Backup (ဖုန်းထဲ Downloads ဖိုင်)': '💾 Data Backup & Restore (Downloads)',
  '📥 Backup ဖိုင် Downloads ထဲ သိမ်းမည်': '📥 Save Backup to Downloads',
  '📂 Backup ဖိုင်မှ ပြန်သွင်းမည်': '📂 Restore from Backup File',
  '၇ ရက်တစ်ကြိမ် အလိုအလျောက် Backup သိမ်းမည် (App ဖွင့်ချိန်)': 'Auto-Backup Every 7 Days on App Open',
  'ဖိုင်များကို Files → Download → BabyCare ဖိုဒါထဲ တွေ့နိုင်ပါသည်။ ဖုန်းပြောင်းရင် ဒီဖိုင်ကို ကူးယူပြီး "ပြန်သွင်းမည်" ကိုနှိပ်ပါ။': 'Saved in Files → Download → BabyCare. Copy that file to a new phone and tap "Restore from Backup File".',
  '🧪 နမူနာဒေတာ ထည့်စမ်းကြည့်မည် (Load Demo Data)': '🧪 Load Sample Demo Data',
  '✕ ပြန်ထွက်မည်': '✕ Exit',
  '⬅️ App ထဲသို့ ပြန်ထွက်မည် (Close)': '⬅️ Return to App (Close)',
  '🩺 ဆရာဝန်ပြ ကျန်းမာရေးအကျဉ်းချုပ်': '🩺 Doctor Clinical Summary',
  '🩺 ဆရာဝန်ပြသရန် အစီရင်ခံစာ ကြည့်မည်': '🩺 View Doctor Visit Summary Report',
  '📅 7 ရက်စာ ကျန်းမာရေးချုပ်': '📅 7-Day Clinical Summary',
  '📊 30 ရက်စာ ကျန်းမာရေးချုပ်': '📊 30-Day Clinical Summary',
  '၇ ရက်စာ': '7 Days',
  '၁၄ ရက်စာ': '14 Days',
  '၃၀ ရက်စာ': '30 Days',
  '🖨️ PDF ထုတ်မည် / Print': '🖨️ Print / Save PDF',
  '📤 Viber/Messenger ပို့မည်': '📤 Share Summary',
  '📸 Screenshot ကို Gallery မှာ သိမ်းမည်': '📸 Save Screenshot to Gallery',
  '📄 ဆရာဝန်ပြသရန် အစီရင်ခံစာ': '📄 Doctor Visit Summary Report',
  '📘 A4 Health Passport PDF': '📘 A4 Health Passport PDF',
  '📥 HTML သိမ်းမည်': '📥 Save HTML',
  '📊 Excel (.CSV) ထုတ်မည်': '📊 Export CSV',
  '📚 အသက်အလိုက် ပြုစုစောင့်ရှောက်မှု လမ်းညွှန်': '📚 Age-Based Pediatric Care Guide',
  '📈 မှတ်တမ်း ခွဲခြမ်းစိတ်ဖြာမှု ဂရပ်များ': '📈 Analytics & Trend Charts',
  '🏷️ ပုဂ္ဂလိက': '🏷️ Optional'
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
  ['အမြန်မှတ်တမ်း', 'Quick Log'],
  ['ဘယ်ဘက်', 'Left'],
  ['ညာဘက်', 'Right'],
  ['နှစ်ဖက်လုံး', 'Both Sides'],
  ['နှစ်ဘက်စလုံး', 'Both Sides'],
  ['မှတ်တမ်းသိမ်းမည်', 'Save Record'],
  ['သိမ်းမည်', 'Save'],
  ['ဖျက်မည်', 'Delete'],
  ['ပြင်မည်', 'Edit'],
  ['ပိတ်မည်', 'Close'],
  ['မနေ့က', 'Yesterday'],
  ['ဒီနေ့', 'Today'],
  ['ပျမ်းမျှ', 'Avg'],
  ['စုစုပေါင်း', 'Total'],
  ['ထိုးပြီး', 'Completed'],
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
  ['နောက်အခန်း', 'Next Chapter'],
  ['ကြာချိန် -', 'Duration:'],
  ['အသက် -', 'Age:'],
  ['မွေးနေ့ -', 'DOB:'],
  ['သွေး:', 'Blood:'],
  ['ကိုယ်ဝန်သက်တမ်း:', 'Gestation:'],
  ['ပြင်ဆင်တွက်ချက်အသက် (Adjusted Age):', 'Adjusted Age:'],
  ['နောက်ထိုးရမည့် ကာကွယ်ဆေး:', 'Next Vaccine Due:'],
  ['ဓာတ်မတည့်မှု:', 'Allergies:'],
  ['မရှိပါ', 'None'],
  ['ပုံမှန်', 'Normal']
];

const EN_PLACEHOLDER_MAP = {
  'ဥပမာ - 90 ml သို့မဟုတ် ၁၅ မိနစ်': 'e.g. 90 ml or 15 mins',
  'ဥပမာ - 120 ml သို့မဟုတ် 15 မိနစ်': 'e.g. 120 ml or 15 mins',
  'ဥပမာ 120ml': 'e.g. 120 ml',
  'ဥပမာ - Diaper NB / နို့မှုန့် / Vitamin D': 'e.g. Diaper NB / Formula / Vitamin D',
  'ဥပမာ - အပေါ်ထပ် ရေခဲသေတ္တာ': 'e.g. Top Freezer Shelf',
  'ဥပမာ ဒိုက်ပါ M / နို့မှုန့်': 'e.g. Diaper Size M / Formula',
  'ဥပမာ - Diaper M / နို့မှုန့်': 'e.g. Diaper Size M / Formula',
  'ဥပမာ - Merries M 1ထုပ်': 'e.g. Merries M (1 Pack)',
  'ဥပမာ - ပထမဆုံး ပြုံးပြသည့်နေ့': 'e.g. Baby first smile day',
  'ဥပမာ - ကိုယ်ဝန် ၂၄ ပတ် / ပထမဆုံး ပြုံးတဲ့နေ့': 'e.g. 24 Weeks Ultrasound / First Smile',
  'ဥပမာ - ၃ လပြည့် အမှတ်တရ': 'e.g. 3-Month Milestone',
  'ဥပမာ - ခေါင်းမတ်မတ်ထောင်နိုင်ပြီ၊ ပြုံးပြတတ်ပြီ': 'e.g. Holding head steady, smiling back',
  'ဥပမာ - အောက်သွား ၂ ချောင်းစပေါက်': 'e.g. First two lower teeth erupted',
  'ဥပမာ - ကြက်ဥအနှစ်၊ ငှက်ပျောသီး': 'e.g. Egg yolk, Banana puree',
  'ကြိုက်နှစ်သက်မှု / လက္ခဏာ': 'Preference / Reaction notes',
  'ဥပမာ - Paracetamol / ချောင်းဆိုးပျောက်ဆေး': 'e.g. Paracetamol Syrup',
  'ဥပမာ - Paracetamol 2.5 ml': 'e.g. Paracetamol 2.5 ml',
  'ဥပမာ - Amoxicillin': 'e.g. Amoxicillin Suspension',
  'ဥပမာ - 100,000 IU / Albendazole': 'e.g. 100,000 IU / Albendazole',
  'ဥပမာ - ဆေးခန်းအမည် / ဆရာဝန်အမည်': 'e.g. Clinic / Pediatrician Name',
  'ဥပမာ - ဒေါက်တာဦးကျော် (ကလေးအထူးကု)': 'e.g. Dr. U Kyaw (Pediatrician)',
  'ဥပမာ - မိသားစုဆရာဝန် ဒေါက်တာ...': 'e.g. Family Doctor Dr...',
  'ဥပမာ - ဗဟိုအမျိုးသမီးဆေးရုံ': 'e.g. Central Women Hospital',
  'ဥပမာ - မောင်သုတ': 'e.g. Baby Leo',
  'ဥပမာ - အအေးမိလည်ချောင်းနာ': 'e.g. Mild cold / sore throat',
  'ဥပမာ - သံဓာတ်အားဆေးသောက်ပြီး': 'e.g. Took prenatal iron supplement',
  'ဥပမာ - ၂၀ ပတ် Ultrasound / သွေးစစ်အဖြေ': 'e.g. 20-Week Ultrasound / Lab Report',
  'ဥပမာ - မနက် ၈ နာရီ နေရောင် ၁၅ မိနစ်ပြ / နို့များများတိုက်': 'e.g. Morning sun 15 mins / frequent breastfeeding',
  'ဥပမာ - ရေချိုးပြီး ခြောက်အောင်သုတ်ထား': 'e.g. Cleaned and dried gently after bath',
  'ဥပမာ - ဖက်ထားပြီး အာရုံလွှဲပေးလိုက်သည်': 'e.g. Comforted with hug and distraction',
  'ဥပမာ - နို့တိုက်ရန် / ပိုးသတ်ဆေးတိုက်ရန်': 'e.g. Breastfeed / Give antibiotic dose',
  'ဥပမာ - Penicillin / မရှိပါ': 'e.g. Penicillin / None',
  'မရှိပါ / နို့မှုန့်၊ ပဋိဇီဝဆေး စသဖြင့်': 'None / Formula, Antibiotics, etc.',
  'ဗဟိုစည် / တနင်္လာ ညနေ': 'e.g. Bahosi Clinic / Mon Evening',
  'ဒေါက်တာ...': 'Dr...',
  'ဥပမာ - ဒေါက်တာ...': 'e.g. Dr...',
  'ဥပမာ Penta-1': 'e.g. Penta-1',
  'ဥပမာ - 3.2': 'e.g. 3.2',
  'ဥပမာ - 38.0': 'e.g. 38.0',
  'ဥပမာ - 39': 'e.g. 39',
  'ဥပမာ - 40.5': 'e.g. 40.5',
  'ဥပမာ - 6 (သို့) 0': 'e.g. 6 or 0',
  'ဥပမာ - 6.5': 'e.g. 6.5',
  'ဥပမာ - 62.0': 'e.g. 62.0',
  'ဥပမာ - 8.5': 'e.g. 8.5',
  'ဥပမာ - 9.5': 'e.g. 9.5',
  'ဥပမာ - 25000': 'e.g. 25000',
  'ဥပမာ - 09...': 'e.g. 09...',
  'ဥပမာ - 09xxxxxxxxx': 'e.g. 09xxxxxxxxx',
  'ဥပမာ - HC-2027-001': 'e.g. HC-2027-001',
  '၂ ထုပ်': '2 Packs',
  'မှတ်တမ်းများ ရှာဖွေရန် စာရိုက်ထည့်ပါ...': 'Type keyword to search records...',
  'ဥပမာ - Paracetamol, ကြက်ဥ, အဖျား, နို့ဘူး...': 'e.g. Paracetamol, egg, fever, bottle...',
  'ဥပမာ - ပျားရည်၊ နာနတ်သီး၊ အဖျား၊ နွားနို့၊ ငယ်ထိပ်...': 'e.g. honey, pineapple, fever, cow milk, fontanelle...',
  'ရှာဖွေရန် (ဥပမာ - ရေတိုက်၊ ချက်ကြိုး၊ အဖျား၊ သွားဖုံး)...': 'Search guide (e.g. water, umbilical cord, fever, gums)...'
};

const SORTED_EN_PHRASE_ENTRIES = Object.entries(MY_TO_EN_PHRASES).sort((a, b) => b[0].length - a[0].length);

function translateToEnglishText(str) {
  if (!str) return str;
  const trimmed = str.trim();
  if (!trimmed) return str;
  if (MY_TO_EN_PHRASES[trimmed]) {
    return str.replace(trimmed, MY_TO_EN_PHRASES[trimmed]);
  }
  if (/[\u1000-\u109F]/.test(trimmed)) {
    let out = trimmed;
    for (const [myKey, enVal] of SORTED_EN_PHRASE_ENTRIES) {
      if (out.includes(myKey)) {
        out = out.split(myKey).join(enVal);
      }
    }
    for (const [mySub, enSub] of EN_SUBSTRING_RULES) {
      if (out.includes(mySub)) {
        out = out.split(mySub).join(enSub);
      }
    }
    out = out
      .replace(/(\d+(?:\.\d+)?)\s*ကြိမ်/g, '$1 times')
      .replace(/(\d+(?:\.\d+)?)\s*နာရီ/g, '$1 hrs')
      .replace(/(\d+(?:\.\d+)?)\s*မိနစ်/g, '$1 mins')
      .replace(/(\d+(?:\.\d+)?)\s*ရက်မြောက်/g, 'Day $1')
      .replace(/(\d+(?:\.\d+)?)\s*ရက်/g, '$1 days')
      .replace(/(\d+(?:\.\d+)?)\s*ပတ်/g, '$1 wks')
      .replace(/(\d+(?:\.\d+)?)\s*လ/g, '$1 mos')
      .replace(/(\d+(?:\.\d+)?)\s*နှစ်/g, '$1 yrs')
      .replace(/(\d+(?:,\d+)*(?:\.\d+)?)\s*ကျပ်/g, '$1 MMK')
      .replace(/(\d+(?:\.\d+)?)\s*ခွက်/g, '$1 cups')
      .replace(/(\d+(?:\.\d+)?)\s*ချောင်း/g, '$1 teeth')
      .replace(/(\d+(?:\.\d+)?)\s*ကြယ်/g, '$1 stars')
      .replace(/\s{2,}/g, ' ')
      .trim();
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

