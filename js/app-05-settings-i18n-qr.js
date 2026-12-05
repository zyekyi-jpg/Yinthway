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
    const isEn = store.settings?.lang === 'en';
    resEl.textContent = isEn
      ? `🥄 Add ${scoops} level scoop(s) of formula (for ${water} ml water)`
      : `🥄 နို့မှုန့် ${scoops} ဇွန်း တိတိ ခပ်ထည့်ပါ (ရေ ${water} ml အတွက်)`;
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
  'ချက်ကြိုးကြွေသည့် ရက်စွဲ (ကြွေပြီးပါက)': 'Cord Stump Detachment Date (If Fallen)',
  'ယနေ့ စစ်ဆေးမှု အခြေအနေ': 'Today Cord Inspection Status',
  '✅ ခြောက်သွေ့သန့်ရှင်း (ပုံမှန်)': '✅ Clean & Dry (Normal)',
  '⚠️ စိုစွတ် / သွေးစအနည်းငယ်ထွက်': '⚠️ Slightly Moist / Minor Spotting',
  '🚨 နီရဲရောင်ရမ်း / အရည်ထွက် (ဆရာဝန်ပြရန်)': '🚨 Redness / Pus / Foul Odor (See Doctor)',
  'ချက်ကြိုး စစ်ဆေးမှု မှတ်တမ်းသိမ်းမည်': 'Save Cord Care Log',

  '🤒 အဖျားတိုင်းနှင့် ဆေးတိုက်မှတ်တမ်း': '🤒 Fever & Medication Tracker',
  '🩺 ကိုယ်အပူချိန် နှင့် ဆေးတိုက်မှတ်တမ်း': '🩺 Temperature & Medication Log',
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
,
  // === V4 Complete Bilingual Additions ===
  '👶 ရင်သွေးမှတ်တမ်း သတိပေးချက်': '👶 BabyCare Tracker Reminder',
  '👶 ရင်သွေးမှတ်တမ်း - ဆရာဝန်ပြသရန် အကျဉ်းချုပ်': '👶 BabyCare Tracker - Clinical Visit Summary',
  'ရင်သွေးမှတ်တမ်း · Official Clinical Summary': 'BabyCare Tracker · Official Clinical Summary',
  'Generated by ရင်သွေးမှတ်တမ်း (BabyCare Super-App v19.4.5)': 'Generated by BabyCare Tracker (Super-App v19.4.5-V6)',
  'ရင်သွေးမှတ်တမ်း မှ ကြိုဆိုပါသည်': 'Welcome to BabyCare Tracker',
  'မိမိအသုံးပြုလိုသည့် ပုံစံကို စိတ်ကြိုက်ရွေးချယ်နိုင်ပါသည် (နောက်မှလည်း အချိန်မရွေး ပြောင်းလဲထည့်သွင်းနိုင်ပါသည်)။': 'Choose how you would like to start (you can add or update child details anytime later).',
  '👶 ကလေးအချက်အလက် ထည့်မည်': '👶 Add Child Profile',
  '👀 အချက်အလက် မထည့်သေးဘဲ လမ်းညွှန်များ အရင်ကြည့်မည်': '👀 Browse Care Guides First (Skip Setup)',
  '🤰 ကိုယ်ဝန်ဆောင် စောင့်ရှောက်မှု မုဒ်သို့ ပြောင်းလဲပြီးပါပြီ': '🤰 Switched to Pregnancy Care Mode',
  '📚 လမ်းညွှန်များနှင့် မှတ်တမ်းစနစ်များကို လွတ်လပ်စွာ ကြည့်ရှုနိုင်ပါပြီ (လိုအပ်မှ + ကလေး နှိပ်၍ ထည့်ပါ)': '📚 You can freely explore all guides and trackers (tap + Child whenever ready)',
  'ကလေးအချက်အလက် ထည့်လိုက်လျှင် ဒီနေရာတွင် ဒီနေ့ နို့တိုက်၊ အိပ်စက်၊ ဆီး/ဝမ်း အကျဉ်းချုပ် ပေါ်လာပါမည်။': 'Once you add a child profile, today’s feeding, sleep, and diaper summary will appear here.',
  'နေ့စဉ်မှတ်တမ်း သွင်းသည်နှင့် ၂၄ နာရီ အချိန်ဇယား ဒီနေရာတွင် ပေါ်လာပါမည်။': 'Your 24-hour daily timeline will appear here as soon as you log an entry.',
  'ကလေး မထည့်ရသေးပါ': 'No child added yet',
  'ရင်သွေးလေး': 'Little One',
  '👶 ပထမဆုံး ကလေးအချက်အလက် ထည့်သွင်းပါ': '👶 Add Your First Child Profile',
  '👶 ကလေးအသစ် ထည့်သွင်းရန်': '👶 Add New Child',
  '✏️ ကလေးအချက်အလက် ပြင်ဆင်ရန်': '✏️ Edit Child Profile',
  '✏️ မှတ်တမ်း ပြင်ဆင်ရန်': '✏️ Edit Record',
  'ပြင်ဆင်ချက် သိမ်းမည်': 'Save Changes',
  'ကလေးအမည်နှင့် မွေးသက္ကရာဇ် မဖြစ်မနေ ဖြည့်စွက်ပါ။': 'Please enter the child’s name and date of birth.',
  '✅ ကလေးအချက်အလက် သိမ်းဆည်းပြီး နမူနာ (Demo) ကို အလိုအလျောက် ဖယ်ရှားလိုက်ပါပြီ': '✅ Child profile saved and Demo profile automatically removed',
  '✅ ကလေးအချက်အလက် သိမ်းဆည်းပြီးပါပြီ': '✅ Child profile saved',
  'ဤကလေး၏ မှတ်တမ်းအားလုံးကို ဖျက်ပစ်ရန် သေချာပါသလား?': 'Are you sure you want to delete all records for this child?',
  'သာမန် (Normal)': 'Normal Delivery',
  'မရှိပါ': 'None',
  'ကလေးပရိုဖိုင်': 'Child Profile',
  'မမွေးဖွားသေးပါ': 'Not yet born (Expected)',
  'ကလေးအမည်:': 'Child Name:',
  'မွေးနေ့ / အသက်:': 'DOB / Age:',
  'မွေးနေ့:': 'DOB:',
  'မွေးနေ့ -': 'DOB:',
  'အသက် -': 'Age:',
  'ကျား/မ:': 'Gender:',
  'သွေးအုပ်စု:': 'Blood Type:',
  'သွေး:': 'Blood:',
  'မွေးစ ကိုယ်အလေးချိန်:': 'Birth Weight:',
  'ကိုယ်ဝန်သက်တမ်း:': 'Gestational Age:',
  'မွေးဖွားပုံ:': 'Delivery Mode:',
  'ဆေးရုံ:': 'Hospital:',
  'ကျန်းမာရေးကတ်:': 'Health Card No.:',
  'ဆရာဝန်:': 'Pediatrician:',
  'ဓာတ်မတည့်မှု:': 'Allergies:',
  'မိသားစုဆေးမတည့်မှု:': 'Family Allergies:',
  'မိဘသွေး:': 'Parents Blood:',
  'မိသားစု ကျန်းမာရေးအချက်အလက် သိမ်းဆည်းပြီးပါပြီ': 'Family health info saved',
  '👨‍👩‍👧 မိသားစု ကျန်းမာရေးအချက်အလက် သိမ်းဆည်းပြီးပါပြီ': '👨‍👩‍👧 Family health info saved',
  'မိခင်နို့တိုက်': 'Breastfeeding',
  'နို့ဘူးတိုက်': 'Bottle Feed',
  'ဖြည့်စွက်စာ': 'Solid Food',
  'အိပ်ချိန်': 'Sleep',
  'အိပ်စက်ချိန်': 'Sleep Duration',
  'နိုးထချိန်': 'Wake Up',
  'ဆီး/ဝမ်း': 'Pee/Poop',
  'ဆီးသွား': 'Pee',
  'ဝမ်းသွား': 'Poop',
  'ဆီး': 'Pee',
  'ဝမ်း': 'Poop',
  'ဒိုက်ပါ': 'Diaper',
  'အိပ်': 'Sleep',
  'နိုး': 'Awake',
  'နို့': 'Feed',
  'ဘေး': 'Side',
  '🍼 နို့ဘူး': '🍼 Bottle',
  '🤱 မိခင်နို့': '🤱 Breastmilk',
  '😴 အိပ်ချိန်': '😴 Sleep',
  '🥣 အစားအစာ': '🥣 Solids',
  '📝 အမှတ်တရ': '📝 Memory',
  '💊 ဆေး/အဖျား': '💊 Med/Fever',
  'အမြန်မှတ်တမ်း (မိခင်နို့တိုက်ပြီး)': 'Quick Log (Breastfed)',
  'အမြန်မှတ်တမ်း သိမ်းပြီးပါပြီ': 'Quick log saved',
  'မှတ်တမ်း သိမ်းဆည်းပြီးပါပြီ': 'Record saved',
  'မှတ်တမ်းသိမ်းပြီးပါပြီ': 'Record saved',
  '📝 မှတ်တမ်းသွင်းပြီးပါပြီ': '📝 Entry logged',
  '✅ မှတ်တမ်း ပြင်ဆင်ပြီးပါပြီ': '✅ Record updated',
  '🗑️ မှတ်တမ်း ဖျက်ပြီးပါပြီ': '🗑️ Record deleted',
  'ဤမှတ်တမ်းကို ဖျက်ရန် သေချာပါသလား?': 'Are you sure you want to delete this record?',
  'မှတ်တမ်းဖျက်ခြင်း': 'Delete Record',
  'မှတ်တမ်းမရှိပါ': 'No records',
  'နို့တိုက်မှတ်တမ်း မရှိသေးပါ': 'No feeding logs yet',
  'ကလေး အိပ်ပျော်နေပါသည် 💤': 'Baby is sleeping 💤',
  'ကလေး အိပ်ရာနိုးပြီ': 'Baby Woke Up',
  'အိပ်ချိန်တန်ပါပြီ 🌙': 'Time for nap/sleep 🌙',
  'နောက်တစ်ကြိမ် နို့တိုက်ရန်': 'Next feed in',
  'နောက်တစ်ကြိမ် အိပ်ချိန်တန်ရန်': 'Next sleep window in',
  'နိုးထချိန် မှတ်ပါက အိပ်ချိန် ခန့်မှန်းပေးပါမည်': 'Log wake-up time to estimate next sleep window',
  'ပျမ်းမျှ နို့တိုက်အကြိမ်': 'Avg Feeds/Day',
  'ပျမ်းမျှ အိပ်ချိန်': 'Avg Sleep/Day',
  'ပျမ်းမျှ ဆီး/ဝမ်း အကြိမ်': 'Avg Diapers/Day',
  'ဒီနေ့ ဆီးသွားသည့်အကြိမ်ရေ ယမန်နေ့ထက် နည်းနေပါသည်။ ကလေး ရေဓာတ်ပြည့်ဝစေရန် နို့/ရေ ပိုတိုက်ပေးပါ။': 'Fewer wet diapers today than yesterday. Offer extra breastmilk/fluids to keep baby hydrated.',
  '0 ကြိမ်': '0 times',
  'ကြိမ်': 'times',
  'မိနစ်': 'mins',
  'နာရီ': 'hrs',
  'ရက်': 'days',
  'ပတ်': 'wks',
  'လ': 'mos',
  'နှစ်': 'yrs',
  'ခု': 'items',
  'ကျပ်': 'MMK',
  'ကြယ်': 'stars',
  'မနေ့က': 'Yesterday',
  'ယနေ့': 'Today',
  'ဒီလ:': 'This Month:',
  'ရက်စွဲ:': 'Date:',
  'အသက်အရွယ်': 'Age',
  'အခြေအနေ': 'Status',
  'အကြောင်းအရာ': 'Details / Notes',
  'အပူချိန်': 'Temperature',
  'အရပ်': 'Height',
  'ကိုယ်အလေးချိန်:': 'Weight:',
  'အရပ်:': 'Height:',
  'ဦးခေါင်းလုံးပတ်:': 'Head Circumference:',
  'ကိုယ်အလေးချိန် (lb)': 'Weight (lb)',
  'အရပ်အမြင့် (in)': 'Height (in)',
  'ဦးခေါင်းလုံးပတ် (in)': 'Head Circumference (in)',
  'ကိုယ်အလေးချိန် မှတ်တမ်းထည့်ပါ': 'Add Weight Record',
  'ကြိုက်နှစ်သက်မှု / လက္ခဏာ': 'Preference / Reaction',
  'နောက်ဆုံးမှတ်တမ်းကို နောက်ပြန်ဆုတ်မည်': 'Undo last action',
  'ℹ️ နောက်ပြန်ဆုတ်စရာ မှတ်တမ်းမရှိပါ': 'ℹ️ Nothing to undo',
  'ပြန်ထားမရပါ။': 'Cannot undo.',
  'ကို နောက်ပြန်ဆုတ်ပြီးပါပြီ': 'undone',
  'ခုနက မှတ်ပြီးသားပါ': 'Already logged just now',
  '⏳ ခုနက မှတ်ပြီးသားပါ': '⏳ Already logged just now',
  '⭐ အိမ်သာတက် အောင်မြင်! ကြယ် ၁ ပွင့် ရရှိပါပြီ': '⭐ Potty success! Earned 1 star',
  '💧 မှတ်တမ်းတင်ပြီးပါပြီ (အားမလျှော့ပါနှင့်)': '💧 Logged (Keep going, you’re doing great!)',
  'ခွက်မြောက် သောက်ပြီးပါပြီ': 'cups completed today',
  '🧊 နို့ရည်သိမ်းဆည်းမှု မှတ်တမ်းတင်ပြီးပါပြီ': '🧊 Breastmilk stash logged',
  '🥣 ဖြည့်စွက်စာ မှတ်တမ်းသိမ်းပြီးပါပြီ': '🥣 Solid food trial logged',
  'ရက်စွဲနှင့် အစားအစာအမည် ဖြည့်ပါ။': 'Please enter date and food name.',
  '⚠️ အနည်းငယ်မတည့်': '⚠️ Mild Sensitivity',
  '🚨 ဓာတ်မတည့်ပါ': '🚨 Allergic Reaction',
  '✅ အဆင်ပြေ': '✅ Tolerated Well',
  '🌟 ဖွံ့ဖြိုးမှု မှတ်တိုင် သိမ်းပြီးပါပြီ': '🌟 Milestone saved',
  'နေ့စွဲနှင့် အကြောင်းအရာ ဖြည့်ပါ။': 'Please enter date and description.',
  '🦷 သွားအသစ် စပေါက်ကြောင်း မှတ်သားပြီးပါပြီ': '🦷 New tooth eruption logged',
  '🦷 သွားမှတ်တမ်း ဖြုတ်လိုက်ပါပြီ': '🦷 Tooth record removed',
  '▲ အပေါ်သွားတန်း (ညာ ◄ ► ဘယ်)': '▲ Upper Arch (Right ◄ ► Left)',
  '▼ အောက်သွားတန်း (ညာ ◄ ► ဘယ်)': '▼ Lower Arch (Right ◄ ► Left)',
  'အပေါ် ညာ ရှေ့သွား': 'Upper Right Central Incisor',
  'အပေါ် ညာ ရှေ့ဘေး': 'Upper Right Lateral Incisor',
  'အပေါ် ညာ အစွယ်': 'Upper Right Canine',
  'အပေါ် ညာ အံဆုံး၁': 'Upper Right First Molar',
  'အပေါ် ညာ အံဆုံး၂': 'Upper Right Second Molar',
  'အပေါ် ဘယ် ရှေ့သွား': 'Upper Left Central Incisor',
  'အပေါ် ဘယ် ရှေ့ဘေး': 'Upper Left Lateral Incisor',
  'အပေါ် ဘယ် အစွယ်': 'Upper Left Canine',
  'အပေါ် ဘယ် အံဆုံး၁': 'Upper Left First Molar',
  'အပေါ် ဘယ် အံဆုံး၂': 'Upper Left Second Molar',
  'အောက် ညာ ရှေ့သွား': 'Lower Right Central Incisor',
  'အောက် ညာ ရှေ့ဘေး': 'Lower Right Lateral Incisor',
  'အောက် ညာ အစွယ်': 'Lower Right Canine',
  'အောက် ညာ အံဆုံး၁': 'Lower Right First Molar',
  'အောက် ညာ အံဆုံး၂': 'Lower Right Second Molar',
  'အောက် ဘယ် ရှေ့သွား': 'Lower Left Central Incisor',
  'အောက် ဘယ် ရှေ့ဘေး': 'Lower Left Lateral Incisor',
  'အောက် ဘယ် အစွယ်': 'Lower Left Canine',
  'အောက် ဘယ် အံဆုံး၁': 'Lower Left First Molar',
  'အောက် ဘယ် အံဆုံး၂': 'Lower Left Second Molar',
  'စွယ်': 'Canine',
  'အံ၁': 'Molar 1',
  'အံ၂': 'Molar 2',
  'မွေးကင်းစ (၂၄ နာရီအတွင်း)': 'At Birth (Within 24 hrs)',
  'BCG (တီဘီ) + HepB (အသည်းရောင်ဘီ မွေးစ)': 'BCG (TB) + HepB (Birth Dose)',
  'အသက် ၂ လ': '2 Months',
  'အသက် ၄ လ': '4 Months',
  'အသက် ၆ လ': '6 Months',
  'Penta-3 + OPV-3 + PCV-3 (+ Vitamin A စတင်နိုင်)': 'Penta-3 + OPV-3 + PCV-3 (+ Vitamin A Eligible)',
  'Penta-3 + OPV-3 + PCV-3 + Rota-3 (အပို) + Influenza-1 (ရာသီတုပ်ကွေး)': 'Penta-3 + OPV-3 + PCV-3 + Rota-3 (Optional) + Influenza-1 (Seasonal Flu)',
  'အသက် ၇ လ (အပိုဆေး)': '7 Months (Optional)',
  'Influenza-2 (ရာသီတုပ်ကွေး ဒုတိယအကြိမ် - ပုဂ္ဂလိကဆေးခန်း)': 'Influenza-2 (2nd Dose - Private Clinic)',
  'အသက် ၉ လ': '9 Months',
  'MR-1 (ဝက်သက်-ဂျိုက်သိုး) + JE (ဂျပန်ဦးနှောက်ရောင်)': 'MR-1 (Measles-Rubella) + JE (Japanese Encephalitis)',
  'အသက် ၁ နှစ် (၁၂ လ - အပိုဆေး)': '1 Year (12 Months - Optional)',
  'Varicella-1 (ရေကျောက်) + Hepatitis A-1 (အသည်းရောင်အေ)': 'Varicella-1 (Chickenpox) + Hepatitis A-1',
  'အသက် ၁ နှစ်ခွဲ (၁၈ လ)': '1.5 Years (18 Months)',
  'MR-2 + Penta/DPT Booster + Hepatitis A-2 (အပိုဆေး)': 'MR-2 + Penta/DPT Booster + Hepatitis A-2 (Optional)',
  'လ (အပိုဆောင်း)': 'Months (Custom)',
  '💉 ကာကွယ်ဆေးမှတ်တမ်း ပြင်ဆင်ပြီးပါပြီ': '💉 Vaccination record updated',
  '💉 အပိုကာကွယ်ဆေး စာရင်းထည့်သွင်းပြီးပါပြီ': '💉 Custom vaccine added',
  'ကာကွယ်ဆေး သတိပေးချက်:': 'Vaccine Reminder:',
  'ကာကွယ်ဆေးပြီးစီးမှု:': 'Vaccination Progress:',
  'ကာကွယ်ဆေးအားလုံး ထိုးပြီးပါပြီ ✅': 'All scheduled vaccines completed ✅',
  '🎉 ကလေးအသက်အလိုက် ထိုးရမည့် ကာကွယ်ဆေးအားလုံး ထိုးပြီးပါပြီ!': '🎉 All age-due vaccines are completed!',
  'နောက်ထိုးရမည့် ကာကွယ်ဆေး:': 'Next Vaccine Due:',
  '💉 နောက်ထိုးရမည့် ကာကွယ်ဆေး:': '💉 Next Vaccine Due:',
  '💉 ထိုးပြီးကာကွယ်ဆေး:': '💉 Completed Vaccines:',
  '⏳ မထိုးရသေး': '⏳ Pending',
  'ထပ်တိုးလိုသော ကာကွယ်ဆေးအမည် ရိုက်ထည့်ပါ (ဥပမာ - Influenza / Chickenpox):': 'Enter custom vaccine name (e.g., Influenza / Chickenpox):',
  'ထိုးရမည့် အသက် (လ အရေအတွက် ဥပမာ - 12):': 'Due age in months (e.g., 12):',
  '🌡️ ဆေးထိုးပြီး လက္ခဏာ မှတ်တမ်းတင်ပြီးပါပြီ': '🌡️ Post-vaccine symptom logged',
  'ကြိုတင်ပြင်ဆင်ရန်: ကာကွယ်ဆေးမှတ်တမ်းစာအုပ်နှင့် ချောင်ချိသောအဝတ်အစား ယူသွားပါ။': 'Preparation: Bring vaccination booklet and dress baby in loose clothing.',
  'ရက်စွဲနှင့် တိုင်းတာချက် အနည်းဆုံး တစ်ခု ထည့်သွင်းပါ။': 'Please enter date and at least one measurement.',
  '📏 ကြီးထွားမှု မှတ်တမ်းသိမ်းပြီးပါပြီ': '📏 Growth measurement saved',
  'ဤတိုင်းတာမှု မှတ်တမ်းကို ဖျက်ရန် သေချာပါသလား?': 'Are you sure you want to delete this growth record?',
  'WHO စံနှုန်းစစ်ဆေးရန် ကိုယ်အလေးချိန် ထည့်သွင်းပါ': 'Enter weight to check WHO growth percentile',
  'ကြီးထွားမှု မှတ်တမ်း မရှိသေးပါ': 'No growth records yet',
  'တိုင်းတာမှု မှတ်တမ်း မရှိသေးပါ': 'No measurements logged yet',
  'ဂရပ်ပြသရန် တိုင်းတာမှု မှတ်တမ်းထည့်ပါ': 'Add measurements to view growth chart',
  'နောက်ဆုံး တိုင်းတာမှု:': 'Latest Measurement:',
  '📏 နောက်ဆုံးကြီးထွားမှု:': '📏 Latest Growth:',
  'WHO ကြီးထွားမှု သုံးသပ်ချက်:': 'WHO Growth Assessment:',
  '✅ ပုံမှန်ကြီးထွားမှု (Z-Score:': '✅ Normal Growth (Z-Score:',
  '⚠️ ကိုယ်အလေးချိန် နည်းနေသည် (Z-Score:': '⚠️ Low Weight-for-Age (Z-Score:',
  '⚠️ ကိုယ်အလေးချိန် များနေသည် (Z-Score: +': '⚠️ High Weight-for-Age (Z-Score: +',
  'ကိုယ်အပူချိန် သို့မဟုတ် ဆေးမှတ်တမ်း တစ်ခုခုဖြည့်ပါ။': 'Please enter temperature or medication details.',
  '💊 ကျန်းမာရေး မှတ်တမ်းသိမ်းပြီးပါပြီ': '💊 Health log saved',
  'မှတ်သားပြီးပါပြီ (⚠️ အဖျားရှိနေပါသည်)': 'Logged (⚠️ Fever detected)',
  'ဆေးဝါးနှင့် အဖျားမှတ်တမ်း မရှိသေးပါ': 'No fever or medication logs yet',
  'ကိုယ်အပူချိန် မှတ်တမ်းထည့်ပါက အတက်အကျ ဂရပ်ပြသပါမည်': 'Log temperatures to view fever trend chart',
  'ပုံမှန်စစ်ဆေး': 'Routine Check',
  'အဖျားရှိ (အမြန်စစ်ဆေး)': 'Fever (Quick Check)',
  'ဆေးတိုက်ပြီး (One-Tap)': 'Medication Given (One-Tap)',
  'ဆေးတိုက်ပြီး (အမြန်မှတ်တမ်း)': 'Medication Given (Quick Log)',
  'ဆေးတိုက်မှတ်တမ်း': 'Medication Log',
  'တိုက်ကျွေးသောဆေး': 'Medication Given',
  'ဆေး / လက္ခဏာ': 'Medication / Symptom',
  'နောက်ဆုံးတိုက်ခဲ့သည့်ဆေး:': 'Last Medication:',
  '⏳ သောက်ဆေး Cooldown စောင့်ကြည့်ချက်': '⏳ Medication Cooldown Timer',
  '💊 Paracetamol ပမာဏ အကြံပြုချက် (ကိုယ်အလေးချိန်အရ)': '💊 Paracetamol Dosage Guide (by Weight)',
  'အသုံးများသော ပမာဏ:': 'Common Strength:',
  '၄ နာရီခြား (Paracetamol)': 'Every 4 hrs (Paracetamol)',
  '⚠️ ဤသည် အကြံပြုချက်သာဖြစ်ပြီး ဆရာဝန်ညွှန်ကြားချက်ကို လိုက်နာပါ။': '⚠️ Reference estimate only—always follow your doctor’s prescription.',
  '⚠️ ကိုယ်အလေးချိန် တန်ဖိုး မှားယွင်းနေနိုင်ပါသည် (3 kg မှ 45 kg အတွင်းသာ ထည့်သွင်းပါ)။': '⚠️ Invalid weight range (please enter between 3 kg and 45 kg).',
  '🚨 အသက် ၃ လအောက် အရေးကြီးသတိပေးချက်:': '🚨 Urgent Warning for Infants Under 3 Months:',
  '🚨 အရေးပေါ် (WHO Plan C):': '🚨 Emergency (WHO Plan C):',
  'WHO Plan A (အိမ်တွင်းကုသမှု):': 'WHO Plan A (Home Management):',
  'WHO Plan B (၄ နာရီအတွင်း ပြန်လည်ဖြည့်တင်းမှု):': 'WHO Plan B (4-Hour Rehydration):',
  'ပိုးသတ်ဆေး အမည် ဖြည့်ပါ။': 'Please enter antibiotic name.',
  '💊 ပိုးသတ်ဆေး သင်တန်းစာရင်း စတင်ပြီးပါပြီ': '💊 Antibiotic course started',
  'ရက်စွဲနှင့် ဆရာဝန်အမည် သို့မဟုတ် ရောဂါမှတ်ချက် ဖြည့်ပါ။': 'Please enter date and doctor name or diagnosis.',
  '🩺 ဆေးခန်းမှတ်တမ်း သိမ်းပြီးပါပြီ': '🩺 Doctor visit saved',
  'ဤဆေးခန်းမှတ်တမ်းကို ဖျက်ရန် သေချာပါသလား?': 'Are you sure you want to delete this clinic visit?',
  '🩺 ဆေးခန်းပြန်ပြရမည့် ရက်ချိန်း:': '🩺 Follow-up Appointment:',
  '🗂️ ဆေးစာရွက်ဓာတ်ပုံ သိမ်းဆည်းပြီးပါပြီ': '🗂️ Prescription photo saved',
  'ဆေးစာရွက်မှတ်တမ်း': 'Prescription Record',
  '☀️ အသားဝါ / မီးပြချိန် မှတ်တမ်းသိမ်းပြီးပါပြီ': '☀️ Jaundice / Phototherapy log saved',
  'အသားဝါမှတ်တမ်း': 'Jaundice Log',
  'အသားဝါမှတ်တမ်းဖျက်ခြင်း': 'Delete Jaundice Log',
  'အသားဝါအခြေအနေ': 'Jaundice Level',
  'မီးပြချိန် (နာရီ)': 'Phototherapy (hrs)',
  'မီးပြချိန်စုစုပေါင်း:': 'Total Phototherapy:',
  '💡 မီးပြချိန်:': '💡 Phototherapy:',
  '🩹 ချက်ကြိုး ဂရုစိုက်မှု မှတ်တမ်းသိမ်းပြီးပါပြီ': '🩹 Cord care log saved',
  '🩹 ချက်ကြိုးကြွေသည့် ရက်စွဲ သိမ်းဆည်းပြီးပါပြီ': '🩹 Cord separation date saved',
  '🩹 ချက်ကြိုးကြွေသည့်ရက်:': '🩹 Cord Fell Off Date:',
  'ချက်ကြိုးကြွေရက်': 'Cord Separation Date',
  'ချက်ကြိုးစစ်ဆေးမှု': 'Cord Check',
  'ချက်ကြိုးမှတ်တမ်းဖျက်ခြင်း': 'Delete Cord Log',
  'ဤချက်ကြိုးမှတ်တမ်းကို ဖျက်ရန် သေချာပါသလား?': 'Are you sure you want to delete this cord care log?',
  '🚨 ချက်တိုင် နီရဲ/အရည်ထွက် လက္ခဏာတွေ့ရသဖြင့် ဆရာဝန် အမြန်ပြသပါ': '🚨 Redness/discharge noticed on umbilical stump—see a doctor promptly',
  'ကုန်ကျငွေ ပမာဏ မှန်ကန်စွာ ဖြည့်ပါ။': 'Please enter a valid expense amount.',
  'ဤအသုံးစရိတ် မှတ်တမ်းကို ဖျက်ရန် သေချာပါသလား?': 'Are you sure you want to delete this expense entry?',
  '💰 စုစုပေါင်း ခန့်မှန်းကုန်ကျစရိတ်:': '💰 Total Estimated Expense:',
  'ဤအမှတ်တရ မှတ်စုကို ဖျက်ရန် သေချာပါသလား?': 'Are you sure you want to delete this memory note?',
  '📝 အမှတ်တရ မှတ်စု သိမ်းပြီးပါပြီ': '📝 Memory note saved',
  '🖼️ အမှတ်တရ ဓာတ်ပုံ သိမ်းဆည်းပြီးပါပြီ': '🖼️ Memory photo saved',
  'အမှတ်တရ ဓာတ်ပုံ': 'Memory Photo',
  '📸 Milestone Card ပုံ သိမ်းဆည်းပြီးပါပြီ': '📸 Milestone card image saved',
  'ဤပစ္စည်းစာရင်းကို ဖျက်ရန် သေချာပါသလား?': 'Are you sure you want to delete this inventory item?',
  '⚠️ ပစ္စည်းအမည် ထည့်ပါ': '⚠️ Please enter item name',
  '⚠️ ပမာဏ ရိုက်ထည့်ပါ': '⚠️ Please enter amount',
  '⚠️ ဆရာဝန်/ဆေးခန်းအမည် ထည့်ပါ': '⚠️ Please enter doctor/clinic name',
  '⚠️ အပူချိန် ဂဏန်းမှန်ကန်စွာ ထည့်ပါ': '⚠️ Please enter a valid temperature',
  '🩺 ဆေးခန်းလိပ်စာ သိမ်းဆည်းပြီးပါပြီ': '🩺 Clinic contact saved',
  '🚑 အရေးပေါ် ဖုန်းနံပါတ် ထည့်ပြီးပါပြီ': '🚑 Emergency contact added',
  'ရန်ကုန်ကလေးဆေးရုံကြီး (ဟယ်လ်ပင်လမ်း)': 'Yangon Children’s Hospital (Halpin Rd)',
  'ရန်ကင်းကလေးဆေးရုံကြီး (ရန်ကုန်)': 'Yankin Children’s Hospital (Yangon)',
  'မန္တလေး ခုတင်-၅၅၀ ကလေးဆေးရုံကြီး': 'Mandalay 550-Bedded Children’s Hospital',
  'အရေးပေါ် လူနာတင်ယာဉ် (Myanmar Rescue)': 'Emergency Ambulance (Myanmar Rescue)',
  '🛒 ဝယ်ယူရန်စာရင်း မရှိသေးပါ': '🛒 Shopping list is empty',
  '📋 ဝယ်ရန်စာရင်း Copy ကူးပြီးပါပြီ': '📋 Shopping list copied to clipboard',
  'Backup သိမ်းရန် မှတ်တမ်း မရှိသေးပါ။': 'No records available to backup yet.',
  'Backup မသိမ်းရသေးပါ (မှတ်တမ်းများ အမြဲတမ်း သိမ်းဆည်းထားပါသည်)': 'Not backed up yet (all data is safely stored locally)',
  'နောက်ဆုံး Backup သိမ်းခဲ့သည့်ရက်:': 'Last Backup Date:',
  '✅ Backup ဖိုင် Download လုပ်ပြီးပါပြီ': '✅ Backup file downloaded',
  '✅ Backup သိမ်းပြီး:': '✅ Backup saved:',
  'Backup မသိမ်းနိုင်ပါ:': 'Backup failed:',
  'ဖိုင်ဖတ်မရပါ။ BabyCare Backup (.json) ဖိုင် ဟုတ်/မဟုတ် စစ်ပါ။': 'Unable to read file. Please check that it is a valid BabyCare Backup (.json) file.',
  'ဤဖိုင်သည် BabyCare Backup ပုံစံ မမှန်ပါ။': 'This file is not a valid BabyCare Backup format.',
  '✅ ဒေတာ ပြန်သွင်းပြီးပါပြီ': '✅ Backup data restored successfully',
  'Snapshot မရှိသေးပါ': 'No automatic snapshots yet',
  'Snapshot မတွေ့ပါ/ပျက်စီးနေပါသည်။': 'Snapshot not found or corrupted.',
  '✅ Snapshot မှ ပြန်ထားပြီးပါပြီ': '✅ Restored from snapshot',
  'PIN Lock ကို ပိတ်ရန် သေချာပါသလား?': 'Are you sure you want to disable PIN Lock?',
  'PIN Lock အသစ် (ဂဏန်း ၄ လုံး) သတ်မှတ်ပါ': 'Set a new 4-digit PIN Lock',
  '🔒 SHA-256 Encrypted PIN Lock ဖွင့်ပြီးပါပြီ': '🔒 SHA-256 Encrypted PIN Lock enabled',
  '🔓 PIN Lock ပိတ်လိုက်ပါပြီ': '🔓 PIN Lock disabled',
  '❌ PIN နံပါတ် မှားယွင်းနေပါသည်': '❌ Incorrect PIN',
  'ဖွင့်ထားသည် (ပိတ်ရန်)': 'Enabled (Tap to Disable)',
  'ℹ️ ဤဖုန်းတွင် လက်ဗွေ/မျက်နှာ မသတ်မှတ်ရသေးပါ — PIN ဖြင့် ဖွင့်ပါ': 'ℹ️ Fingerprint/Face ID not set up on this device — unlock with PIN',
  'ရင်သွေးမှတ်တမ်း ဖွင့်ရန် လက်ဗွေဖြင့် အတည်ပြုပါ': 'Verify fingerprint to unlock BabyCare Tracker',
  '👆 လက်ဗွေဖြင့် အောင်မြင်စွာ ဖွင့်ပြီးပါပြီ': '👆 Unlocked with fingerprint',
  '👆 Biometric စနစ် ချိတ်ဆက်ပြီး ဖွင့်လှစ်ပြီးပါပြီ': '👆 Biometric enrolled and unlocked',
  '👆 Biometric ဖြင့် ဖွင့်လှစ်ပြီးပါပြီ': '👆 Unlocked with Biometric',
  'ℹ️ ဤစက်တွင် Biometric မရပါသဖြင့် ဂဏန်း ၄ လုံး PIN ဖြင့် ဖွင့်ပါ': 'ℹ️ Biometric unavailable on this device — enter 4-digit PIN',
  '⚠️ Biometric မအောင်မြင်ပါ — PIN နံပါတ် ရိုက်ထည့်ပါ': '⚠️ Biometric failed — enter PIN',
  'ချော့သိပ်သံစဉ် (Gentle Lullaby)': 'Gentle Lullaby Tone',
  'ကြည်လင်ခေါင်းလောင်းသံ (Soft Chime)': 'Soft Chime Tone',
  'နှိုးစက်ခေါင်းလောင်းသံ (Clear Bell)': 'Clear Bell Tone',
  'မာရင်ဘာ ဂီတသံ (Sweet Marimba)': 'Sweet Marimba Tone',
  'ကိုယ်ပိုင် အသံဖိုင် (Custom Audio)': 'Custom Audio File',
  'အသံပိတ် / တုန်ခါမှုသာ (Silent)': 'Silent / Vibrate Only',
  'အသံဖိုင်အရွယ်အစား 2.5MB ထက် မကြီးရပါ (တိုတောင်းသော Notification အသံဖိုင် ရွေးပါ)။': 'Audio file must be under 2.5 MB (choose a short notification sound).',
  '🔔 Android အသံမြည် သတိပေးချက် စမ်းသပ်ပြီးပါပြီ': '🔔 Android sound notification tested',
  '🔔 သတိပေးချက် စနစ် ဖွင့်ပြီးပါပြီ': '🔔 Notifications enabled',
  'ဖုန်း Settings ထဲတွင် Notification ခွင့်ပြုချက် ဖွင့်ပေးပါ။': 'Please enable Notification permission in phone Settings.',
  '⚠️ Notification ပိတ်ထားသဖြင့် သတိပေးချက် မလာနိုင်ပါ — ⚙️ ဆက်တင် → Reminder စစ်ဆေးရန် ကိုနှိပ်ပါ': '⚠️ Notifications disabled—tap ⚙️ Settings → Reminder Health Check to enable',
  '🔄 သတိပေးချက်အားလုံး ပြန်ချိန်မည်': '🔄 Reschedule All Reminders',
  'သတိပေးရန် ချိန်ထားပြီးပါပြီ': 'Reminder scheduled',
  'စောင့်ဆိုင်းနေသော သတိပေးချက်': 'Pending Reminders',
  '✅ တိုက်ပြီး (Done)': '✅ Done',
  'အချိန်ကို ရွေးချယ်ပါ။': 'Please select a time.',
  '🌙 ည ၁၀ နာရီကျော် Auto Dark Mode ဖွင့်ပြီးပါပြီ': '🌙 Auto Dark Mode enabled (after 10 PM)',
  '☀️ Auto Dark Mode ပိတ်လိုက်ပါပြီ': '☀️ Auto Dark Mode disabled',
  '📸 Screenshot ရိုက်ယူနေပါသည်...': '📸 Capturing screenshot...',
  '✅ Screenshot ကို ဖုန်း Gallery ထဲသို့ သိမ်းဆည်းပြီးပါပြီ': '✅ Screenshot saved to Gallery',
  '✅ Screenshot ပုံကို Gallery / Downloads ထဲသို့ သိမ်းဆည်းပြီးပါပြီ': '✅ Screenshot saved to Gallery / Downloads',
  '⚠️ Screenshot သိမ်းရာတွင် အခက်အခဲရှိပါသည်': '⚠️ Could not save screenshot',
  'ဖုန်း Storage ပြည့်နေပါသည်။ Backup ထုတ်ပြီး ပုံအရွယ်အစား လျှော့ပါ။': 'Device storage full. Export a backup and reduce photo sizes.',
  '📘 Pediatric Health Passport ဖိုင် သိမ်းဆည်းပြီးပါပြီ': '📘 Pediatric Health Passport saved',
  '📘 ကလေးကျန်းမာရေး မှတ်တမ်းစာအုပ် (Pediatric Health Passport)': '📘 Pediatric Health Passport',
  'အစီရင်ခံစာ စာသားကို Copy ကူးပြီးပါပြီ။': 'Report text copied to clipboard.',
  'ဆရာဝန် လက်မှတ် / မှတ်ချက်: ___________________________': 'Doctor Signature / Notes: ___________________________',
  '6–8 လ (6–8M)': '6–8 Months (6–8M)',
  'ရွှေဖရုံသီးနှင့် ဆန်ပြုတ်ပျော့ (Pumpkin Rice Puree)': 'Pumpkin Rice Puree',
  'ဆန်နို့ဆီဗူး ၁/၄ ခွက်ကို ရေဖြင့် နူးအိအောင်ပြုတ်ပြီး ပြုတ်ပြီးသား ရွှေဖရုံသီး ၂ တုံးနှင့် ရောကြိတ်ကျွေးပါ။ ဆား/သကြား မထည့်ရ။': 'Boil 1/4 cup rice with water until very soft, then mash/blend with 2 pieces of steamed pumpkin. No salt or sugar.',
  '8–10 လ (8–10M)': '8–10 Months (8–10M)',
  'ကြက်ဥအနှစ်နှင့် အာလူးထောင်း (Egg Yolk & Potato Mash)': 'Egg Yolk & Potato Mash',
  'ကျက်အောင်ပြုတ်ထားသော ကြက်ဥအနှစ် တစ်ဝက်နှင့် ပြုတ်ပြီးသား အာလူးကို မိခင်နို့ (သို့) ရေနွေးအနည်းငယ်ဖြင့် ချေကျွေးပါ။': 'Mash half a hard-boiled egg yolk with boiled potato and a splash of breastmilk or warm water.',
  '10–12 လ (10–12M)': '10–12 Months (10–12M)',
  'ငါးအသားလွှာနှင့် ဟင်းနုနွယ် ထမင်းပျော့ (Fish & Spinach Soft Rice)': 'Fish & Spinach Soft Rice',
  'အရိုးစင်အောင်နွှင်ထားသော ငါးပြုတ်၊ ဟင်းနုနွယ်ရွက်နုပ်နုပ်စင်းနှင့် ထမင်းပျော့ကို သံလွင်ဆီ ၂ စက်ခန့်ထည့်၍ ကျွေးပါ။': 'Mix deboned steamed fish, finely chopped spinach, and soft rice with 2 drops of olive oil.',
  '12–24 လ (12–24M)': '12–24 Months (12–24M)',
  'ကြက်သားနှင့် မုန်လာဥနီ ခေါက်ဆွဲပြုတ် (Chicken Carrot Noodle Soup)': 'Chicken Carrot Noodle Soup',
  'ကြက်သားနုပ်နုပ်စင်း၊ မုန်လာဥနီအတုံးသေးလေးများနှင့် ဂျုံခေါက်ဆွဲပျော့ပျော့ကို အချိုမှုန့်မပါဘဲ ပြုတ်ကျွေးပါ။': 'Simmer minced chicken, diced soft carrots, and tender wheat noodles without MSG.',
  '😤 ဂျီကျငိုယိုခြင်း (Tantrums) ကို ငြိမ်းချမ်းစွာ ကိုင်တွယ်နည်း:': '😤 How to Calmly Handle Toddler Tantrums:',
  '• အသက် ၁ နှစ်ခွဲ–၃ နှစ်အတွင်း ကလေးများသည် စကားဖြင့် အပြည့်အဝ မပြောနိုင်သေး၍ ငိုယိုဆန္ဒပြတတ်ပါသည်။': '• Toddlers aged 1.5–3 years often cry or act out because they cannot yet express big feelings in words.',
  '• 🪥 ကလေး သွားတိုက်လေ့ကျင့်ခြင်း & သွားပိုးစားခြင်း ကာကွယ်နည်း:': '• 🪥 Baby Toothbrushing & Cavity Prevention:',
  '🪥 ကလေး သွားတိုက်လေ့ကျင့်ခြင်း & သွားပိုးစားခြင်း ကာကွယ်နည်း:': '🪥 Baby Toothbrushing & Cavity Prevention:',
  '• ပထမဆုံး သွားစပေါက်သည်နှင့် နူးညံ့သော သွားပွတ်တံဖြင့် တစ်နေ့ ၂ ကြိမ် တိုက်ပေးပါ။': '• Brush twice daily with a soft infant toothbrush as soon as the first tooth erupts.',
  'သွားတိုက်ဆေး ပမာဏ:': 'Toothpaste Amount:',
  'ဆန်စေ့တစ်စေ့ခန့် (Smear)': 'Rice-grain smear (Smear)',
  '🩹 မတော်တဆ ထိခိုက်ဒဏ်ရာ & အပူလောင် ရှေးဦးသူနာပြု:': '🩹 Minor Injuries & Burns First Aid:',
  'အပူလောင်ခြင်း:': 'Burns:',
  'ရေအေး (ပုံမှန်ရေဘုံဘိုင်ရေ) ဖြင့် မိနစ် ၁၅–၂၀ ကြာ': 'cool running tap water for 15–20 minutes',
  'သွားတိုက်ဆေး၊ ငံပြာရည်၊ ဆီ၊ ရေခဲတုံး လုံးဝမလိမ်းပါနှင့်။': 'Never apply toothpaste, fish sauce, oil, or ice.',
  'ဦးခေါင်းထိခိုက်မိခြင်း:': 'Head Bumps:',
  'ချော်လဲပြီးနောက် အန်ခြင်း၊ မှိန်းလွန်းခြင်း၊ မျက်စိသူငယ်အိမ် မညီခြင်း ရှိပါက ဆေးရုံချက်ချင်းပြပါ။': 'Seek urgent hospital care if vomiting, excessive drowsiness, or unequal pupils occur after a fall.',
  '🍯 အသက် ၁ နှစ်အောက် ကလေးငယ်များ လုံးဝမကျွေးရမည့် အစားအစာများ:': '🍯 Foods Strictly Unsafe Under 1 Year Old:',
  'ပျားရည် (Honey):': 'Honey:',
  'နွားနို့စစ်စစ် (Cow Milk):': 'Whole Cow’s Milk:',
  'ဆား၊ သကြား နှင့် အစေ့အဆန် အလုံးလိုက်:': 'Salt, Sugar & Whole Nuts/Grapes:',
  'WHO အကြံပြုချက်:': 'WHO Recommendation:',
  '၁၈ လမှ ၂၄ လ': '18 to 24 months',
  'နို့တိုက်မိခင်နှင့် သင့်တော်သော နည်းလမ်းများ:': 'Breastfeeding-Compatible Methods:',
  '❄️ ကလေးအခန်း Aircon & ပန်ကာ ဘေးကင်းစွာ အသုံးပြုနည်း:': '❄️ Safe AC & Fan Use in Baby’s Room:',
  '• အခန်းအပူချိန်ကို': '• Keep room temperature around',
  '💊 ကလေးဆေးတိုက်နည်း အမှန် & ရှောင်ရန်အမှားများ:': '💊 Safe Pediatric Medication Administration:',
  '• မီးဖိုချောင်သုံး လက်ဖက်ရည်ဇွန်းအစား ဆေးဘူးပါ စကေးတိုင်း Dropper / Syringe ဖြင့်သာ တိုက်ပါ။': '• Always use the dosing dropper or oral syringe provided—never a kitchen teaspoon.',
  '• ငိုနေချိန် လည်ချောင်းထဲ တည့်တည့်မညှစ်ဘဲ ပါးစောင်အတွင်းဘက်မှ ဖြည်းညှင်းစွာ တိုက်ပါ။': '• Aim slowly toward the inside of the cheek rather than straight down the throat while crying.',
  '🍼 မိခင်နို့ဖြတ်ခြင်း (Gentle Weaning) အဆင့်ဆင့်:': '🍼 Step-by-Step Gentle Weaning:',
  '• ရုတ်တရက် နို့ဖြတ်ခြင်းအစား ၂–၃ ပတ်အတွင်း တစ်နေ့လျှင် နို့တိုက်သည့် အကြိမ်ရေ ၁ ကြိမ်စီ လျှော့ချ၍ ဖြည်းဖြည်းချင်း ဖြတ်ပါ။': '• Instead of stopping abruptly, drop 1 feeding session every few days over 2–3 weeks.',
  '• မေမေ့ရင်သား တင်းမာနာကျင်ပါက ရေနွေးအိတ်ကပ်ပြီး နို့အနည်းငယ် ညှစ်ထုတ်ပေးပါ (နို့ခဲရောင်ရမ်းခြင်း Mastitis မဖြစ်စေရန်)။': '• Apply a warm compress and hand-express just enough milk to relieve engorgement and prevent mastitis.',
  'ရမှတ်:': 'Score:',
  '/ 30 မှတ်': '/ 30 pts',
  '/ 30 မှတ် (ပုံမှန်အခြေအနေ)': '/ 30 pts (Normal Range)',
  '— မေမေ၏ စိတ်ကျန်းမာရေး ကောင်းမွန်ပါသည်။ ရေများများသောက်ပြီး အနားယူပါ။': '— Maternal emotional wellness looks good. Stay hydrated and rest when baby sleeps.',
  '— စိတ်ပင်ပန်းနွမ်းနယ်မှု (Baby Blues) အနည်းငယ် ရှိနေပါသည်။ အိပ်ရေးဝအောင် အနားယူပြီး ကလေးထိန်းကူရန် မိသားစုအကူအညီ ယူပါ။': '— Mild Baby Blues / fatigue indicated. Prioritize rest and ask family for support.',
  '— မီးတွင်းစိတ်ကျဝေဒနာ (Postpartum Depression) လက္ခဏာ မြင့်မားနေပါသည်။ တစ်ယောက်တည်း ကြိတ်မခံစားဘဲ ခင်ပွန်း/မိသားစုနှင့် တိုင်ပင်ကာ OG သို့မဟုတ် စိတ်ကျန်းမာရေး ဆရာဝန်နှင့် ပြသဆွေးနွေးပါ။': '— Elevated Postpartum Depression risk score. Please share this with your partner/family and consult your OB/GYN or mental health specialist.',
  'ဆာလောင်နေခြင်း (Hunger):': 'Hunger:',
  'နှုတ်ခမ်းသပ်ခြင်း၊ ပါးစပ်ဟ၍ နို့ရှာခြင်း တွဲတွေ့ရတတ်ပါသည်။ ချက်ချင်း နို့တိုက်ပေးပါ။': 'Often accompanied by lip-smacking and rooting. Feed baby right away.',
  'အိပ်ချင်နေခြင်း (Sleepy):': 'Sleepiness:',
  'အလင်းရောင်နှင့် ဆူညံသံ လျှော့ချပြီး White Noise ဖွင့်ကာ ပုခက်လွှဲ/ပွေ့ချီ သိပ်ပေးပါ။': 'Dim lights, reduce noise, play white noise, and gently rock baby to sleep.',
  'လေထိုး / လေတက်လိုခြင်း (Needs Burping):': 'Trapped Gas / Needs Burping:',
  'နို့တိုက်ပြီးစ ဖြစ်တတ်ပါသည်။ ပခုံးပေါ်တင်၍ ကျောလေးကို အောက်မှ အပေါ်သို့ ညင်သာစွာ ပွတ်သပ်လေထုတ်ပေးပါ။': 'Common after feeds. Hold baby upright against your shoulder and gently rub/pat upward.',
  'ဗိုက်နာ / လေပွခြင်း (Lower Gas / Colic):': 'Lower Gas / Colic:',
  'ခြေထောက်လေးနှစ်ဖက်ကို စက်ဘီးနင်းသလို ညင်သာစွာ လှုပ်ရှားပေးခြင်း (Bicycle Legs) နှင့် ဝမ်းဗိုက်ကို နာရီလက်တံအတိုင်း နှိပ်နယ်ပေးပါ။': 'Try gentle bicycle-leg exercises and clockwise tummy massage.',
  'ပူအိုက်ခြင်း သို့မဟုတ် ဒိုက်ပါစိုခြင်း (Discomfort):': 'Too Warm or Wet Diaper (Discomfort):',
  'ဒိုက်ပါ စို/မစို စစ်ဆေးပါ၊ အဝတ်အစား တင်းကျပ်နေပါက ဖြေလျှော့ပေးပါ။': 'Check for a wet/soiled diaper and loosen tight clothing.',
  '၂ လအောက် မွေးကင်းစ': 'Newborn (< 2 months)',
  '၂ လ မှ ၁၂ လအတွင်း': '2 to 12 months',
  '၁ နှစ် မှ ၅ နှစ်အတွင်း': '1 to 5 years',
  'အသက်ရှူနှုန်း ပုံမှန်ဖြစ်ပါသည် (': 'Breathing rate is normal (',
  'အသက်ရှူနှုန်း မြန်နေပါသည် (': 'Fast breathing detected (',
  '⚠️ ကလေးအချက်အလက် အရင်ရွေးပါ': '⚠️ Please select a child first',
  'မှတ်တမ်း မရှိသေးပါ (အသက် ၆ လပြည့်လျှင် Vitamin A စတင်မှတ်သားနိုင်ပါသည်)။': 'No records yet (Vitamin A supplementation starts at 6 months of age).',
  'တိုက်သည့်ရက်:': 'Date Given:',
  '16°C – 19°C (အေးမြသောအခန်း · 2.5 TOG):': '16°C – 19°C (Cool Room · 2.5 TOG):',
  'အတွင်းခံ Bodysuit လက်ရှည် + ခြေအိတ်ပါ ညအိပ်ဝတ်စုံအထူ (Sleepsuit) + 2.5 TOG အိပ်အိတ် (Sleep Sack) ဝတ်ပေးပါ။ မျက်နှာပေါ် စောင်အုပ်မိခြင်း မရှိစေရန် ဂရုစိုက်ပါ။': 'Dress in a long-sleeve bodysuit + footed warm sleepsuit + 2.5 TOG sleep sack. Keep loose blankets away from face.',
  '20°C – 22°C (သင့်တင့်အေးမြ · 1.5–2.0 TOG):': '20°C – 22°C (Mildly Cool · 1.5–2.0 TOG):',
  'ချည်သား Bodysuit လက်တို + ညအိပ်ဝတ်စုံ လက်ရှည် + ပါးလွှာသော ချည်စောင်/အိပ်အိတ် ဝတ်ပေးပါ။': 'Dress in a short-sleeve cotton bodysuit + long-sleeve pajamas + lightweight sleep sack.',
  '23°C – 25°C (ပုံမှန် Aircon အခန်း · 1.0 TOG):': '23°C – 25°C (Standard AC Room · 1.0 TOG):',
  'ချည်သား အင်္ကျီလက်ရှည်ပါးပါး နှင့် ဘောင်းဘီရှည် (သို့မဟုတ် Romper) တစ်ထပ်သာ ဝတ်ပေးပါ။ Aircon လေတိုက်ရိုက် မထိစေရန် ဂရုစိုက်ပါ။': 'Dress in a single layer of thin long-sleeve cotton top and pants (or romper). Keep out of direct AC airflow.',
  '26°C – 28°C (နွေးသောရာသီ · 0.5 TOG):': '26°C – 28°C (Warm Weather · 0.5 TOG):',
  'ချည်သားပါးပါး လက်တို ၁ ထပ်သာ ဝတ်ပေးပါ။ လည်ပင်းနှင့် ကျောကုန်းကို စမ်းကြည့်၍ ချွေးစေးထွက်နေပါက အဝတ်လျှော့ဝတ်ပေးပါ (မိတ်ဖုနှင့် အပူရှပ်ခြင်း ကာကွယ်ရန်)။': 'Dress in a single thin short-sleeve cotton layer. Feel neck/back—remove a layer if sweaty to prevent heat rash.',
  '29°C နှင့်အထက် (ပူအိုက်သောရာသီ · 0.2 TOG):': '29°C & Above (Hot Weather · 0.2 TOG):',
  'အလွန်ပါးလွှာသော ချည်သားစွပ်ကျယ် သို့မဟုတ် ဒိုက်ပါတစ်ထည်တည်းဖြင့် ထားနိုင်ပါသည်။ လည်ပင်းဂုတ်ပိုး ချွေးစို/မစို မကြာခဏ စမ်းကြည့်ပါ (SIDS အပူလွန်ကဲမှု ကာကွယ်ရန်)။': 'Dress in an ultra-light cotton singlet or diaper only. Check back of neck frequently for sweating to prevent overheating (SIDS risk).',
  '🔋 ဖုန်းအမျိုးအစားအလိုက် Battery ဆက်တင်': '🔋 Brand-Specific Battery Optimization Tips',
  'ဤစစ်ဆေးမှုသည် Android APK အတွက်သာ ဖြစ်ပါသည်။ Browser တွင် app ဖွင့်ထားမှသာ သတိပေးချက် ထွက်ပါမည်။': 'This diagnostic applies to the Android APK. In a web browser, notifications fire while the app tab is open.',
  'Notification plugin မတွေ့ပါ။': 'Notification plugin not detected.',
  'Notification ခွင့်ပြုချက်': 'Notification Permission',
  'Notification ခွင့်ပြုချက် စစ်မရပါ': 'Unable to check Notification permission',
  'ခွင့်ပြုမည်': 'Allow',
  'အချိန်မှန် Alarm (Alarms & reminders)': 'Exact Alarms & Reminders',
  '🔔 စမ်းသပ် သတိပေးချက်': '🔔 Test Notification Now',
  '🔔 ၁ မိနစ်နောက် စမ်းသပ်ချက်': '🔔 1-Min Background Test',
  '🔔 ၁ မိနစ်အတွင်း စမ်းသပ်ချက် ရောက်လာပါမည် — app ပိတ်ထားနိုင်ပါသည်': '🔔 Test alert will arrive in 1 minute — you may close the app now',
  'ဤစာ ရောက်လာလျှင် Reminder အလုပ်လုပ်ပါသည်။': 'If you see this, background reminders are working properly.',
  'စမ်းသပ်ချက်ကို app ပိတ်ပြီး ၁ မိနစ် စောင့်ကြည့်ပါ။ မလာလျှင် အထက်ပါ battery ဆက်တင်ကို ပြင်ပါ။': 'Close the app and wait 1 minute for the test notification. If it does not arrive, adjust the battery settings above.',
  '⚠️ စမ်းသပ်ချက် ချိန်မရပါ': '⚠️ Could not schedule test notification',
  'Settings → Apps → Manage apps → ရင်သွေးမှတ်တမ်း → Autostart ဖွင့်ပါ၊ Battery saver → "No restrictions" ရွေးပါ။': 'Settings → Apps → Manage apps → BabyCare Tracker → Enable Autostart, set Battery saver to "No restrictions".',
  'Settings → Battery → ရင်သွေးမှတ်တမ်း → "Allow background activity" နှင့် Auto-launch ဖွင့်ပါ။': 'Settings → Battery → BabyCare Tracker → Enable "Allow background activity" and Auto-launch.',
  'Settings → Battery → Background power consumption → ရင်သွေးမှတ်တမ်း → "Allow" ရွေးပါ၊ Autostart ဖွင့်ပါ။': 'Settings → Battery → Background power consumption → BabyCare Tracker → Select "Allow" and enable Autostart.',
  'Settings → Battery → App launch → ရင်သွေးမှတ်တမ်း → "Manage manually" ပြီး Auto-launch၊ Secondary launch၊ Run in background အားလုံး ဖွင့်ပါ။': 'Settings → Battery → App launch → BabyCare Tracker → Set to "Manage manually" and enable Auto-launch, Secondary launch, and Run in background.',
  'Settings → Apps → ရင်သွေးမှတ်တမ်း → Battery → "Unrestricted" ရွေးပါ၊ Device care → Sleeping apps ထဲမှ ဖယ်ပါ။': 'Settings → Apps → BabyCare Tracker → Battery → Select "Unrestricted", and remove from Device care → Sleeping apps.',
  'Phone Master (သို့) Settings → Battery → App launch/Autostart ကို ရင်သွေးမှတ်တမ်းအတွက် ဖွင့်ပါ၊ Battery optimisation ကို "Don\'t optimise" ရွေးပါ။': 'Phone Master or Settings → Battery → Enable App launch/Autostart for BabyCare Tracker, and set Battery optimisation to "Don\'t optimise".',
  'လူကြီးမျက်နှာကိုကြည့်ပြီး ပြန်ပြုံးပြနိုင်ခြင်း၊ အသံလာရာဘက် လှည့်ကြည့်ခြင်း': 'Smiles back at faces and turns head toward sounds',
  'မှောက်လျက်ထားလျှင် ခေါင်းကို ၉၀ ဒီဂရီ မတ်မတ်ထောင်နိုင်ခြင်း၊ အသံထွက်ရယ်မောခြင်း': 'Lifts head 90° during tummy time and laughs out loud',
  'ပက်လက်မှ မှောက်လျက်သို့ လှိမ့်နိုင်ခြင်း၊ အမှီအတွယ်ဖြင့် ထိုင်နိုင်ခြင်း': 'Rolls from back to tummy and sits with support',
  'အကူအညီမပါဘဲ ခါးမတ်မတ်ထိုင်နိုင်ခြင်း၊ လေးဖက်ထောက်သွားခြင်း၊ မေမေ/ဖေဖေ ခေါ်စပြုခြင်း': 'Sits without support, crawls on hands and knees, says mama/dada',
  'ပရိဘောဂများကို ကိုင်၍ မတ်တပ်ရပ်နိုင်ခြင်း၊ လက်တွဲ၍ လမ်းလျှောက်နိုင်ခြင်း': 'Pulls up to stand holding furniture and walks holding hands',
  'တစ်ယောက်တည်း လမ်းကောင်းကောင်းလျှောက်နိုင်ခြင်း၊ စကားလုံး ၅–၁၀ လုံးခန့် ပြောနိုင်ခြင်း': 'Walks independently and says around 5–10 words',
  'ပြေးနိုင်ခြင်း၊ ဘောလုံးကန်နိုင်ခြင်း၊ စကားလုံး ၂ လုံးတွဲ (ဥပမာ - ရေသောက်မယ်) ပြောနိုင်ခြင်း': 'Runs, kicks a ball, and combines 2-word phrases (e.g., "drink water")'
,
  // === V5.1 Infinite-Loop Fix & Immunization/Milestone Preview Translations ===
  '+ ကလေး ခလုတ်မှ မွေးသက္ကရာဇ် ထည့်သွင်းလိုက်သည်နှင့် မြန်မာနိုင်ငံ ကျန်းမာရေးဝန်ကြီးဌာန စံနှုန်းအတိုင်း ကာကွယ်ဆေးထိုးရမည့် ရက်စွဲများ အလိုအလျောက် ပေါ်လာပါမည်။': 'Once you add your child’s birth date via the + Child button, the recommended vaccination dates per the Ministry of Health schedule will appear automatically.',
  'လပြည့် အမှတ်တရ': 'Monthly Milestone',
  'ဓာတ်ပုံရွေးပါ': 'Choose Photo',
  'ကျန်းမာပျော်ရွှင်စွာ ကြီးပြင်းလာပါပြီ': 'Growing up healthy and happy!',

  // === V5.3 Final 100% English Audit Fixes (Delete Buttons, Countdown, Demo Logs, Screening, Dosing) ===
  'ဖျက်': 'Delete',
  'ထုပ်': 'Pack',
  'ကြွေကျပြီး': 'Detached',
  '✅ ကြွေကျပြီး': '✅ Detached',
  'စောင့်ကြည့်ဆဲ': 'Monitoring',
  '🚨 ဆရာဝန်ပြရန်': '🚨 See Doctor',
  'နောက်ထပ်': 'in',
  'အကြာ': '',
  'နောက်ဆုံးတိုင်းတာချက်': 'Latest Measurement',
  '📏 အပေါ်တွင် ကိုယ်အလေးချိန် (kg) တစ်ကြိမ် ထည့်သွင်းလိုက်ပါက ဒိုက်ပါဆိုဒ် (NB/S/M/L/XL) နှင့် တစ်နေ့ကုန်ကျနိုင်ခြေကို အလိုအလျောက် တွက်ချက်ပေးပါမည်။': '📏 Enter Weight (kg) once above to automatically estimate diaper size (NB/S/M/L/XL) and daily diaper usage.',
  'အပေါ်တွင် Weight (kg) တစ်times ထည့်သွင်းလိုက်ပါက ဒိုက်ပါဆိုဒ် (NB/S/M/L/XL) နှင့် တစ်နေ့ကုန်ကျနိုင်ခြေကို အလိုအလျောက် တွက်ချက်ပေးပါမည်။': 'Enter Weight (kg) once above to automatically estimate diaper size (NB/S/M/L/XL) and daily diaper usage.',
  '👶 အပေါ်ညာဘက်ထောင့်ရှိ': '👶 Tap the',
  'ခလုတ်မှ ကလေးအချက်အလက်နှင့် ကိုယ်အလေးချိန် (kg) ထည့်သွင်းလိုက်ပါက ဒိုက်ပါဆိုဒ် (NB/S/M/L/XL)၊ တစ်နေ့ကုန်ကျနိုင်ခြေနှင့် အဝတ်အစားဆိုဒ်ကို အလိုအလျောက် တွက်ချက်ပြသပေးပါမည်။': 'button in the top right to add your child’s weight (kg) and automatically calculate diaper size (NB/S/M/L/XL), daily usage, and clothing size.',
  'သင့်တော်သော ဒိုက်ပါဆိုဒ်:': 'Recommended Diaper Size:',
  'တစ်နေ့ ပျမ်းမျှကုန်ကျနိုင်ခြေ:': 'Estimated Daily Usage:',
  'သင့်တော်သော အဝတ်အစားဆိုဒ်:': 'Recommended Clothing Size:',
  '၉ လ: နာမည်ခေါ်လျှင် လှည့်ကြည့်ခြင်း၊ မျက်လုံးချင်းဆုံ၍ ပြုံးပြခြင်း': '9 Mos: Turns when name is called, makes eye contact and smiles back',
  '၁၂ လ: တာ့တာပြခြင်း၊ လက်ညှိုးထိုးပြခြင်း၊ မေမေ/ဖေဖေ ခေါ်စပြုခြင်း': '12 Mos: Waves bye-bye, points at objects, begins saying mama/dada',
  '၁၈ လ: စကားလုံး အနည်းဆုံး ၆–၁၀ လုံး ပြောနိုင်ခြင်း၊ လူကြီးခိုင်းတာ နားလည်ခြင်း': '18 Mos: Says at least 6–10 single words and follows simple instructions',
  '၂၄ လ: စကားလုံး ၂ လုံးတွဲ (ဥပမာ- ရေပေး) ပြောနိုင်ခြင်း၊ ကလေးချင်း စိတ်ဝင်စားခြင်း': '24 Mos: Combines 2-word phrases (e.g., \'give water\') and shows interest in other children',
  'အသက် ၃ လအောက် အရေးကြီးသတိပေးချက်:': 'Important Warning Under Age 3 Months:',
  'Age ၃ လအောက် အရေးကြီးသတိပေးချက်:': 'Important Warning Under Age 3 Months:',
  'အသက် ၃ လအောက် ကလေးငယ်များကို ဆရာဝန်ညွှန်ကြားချက်မပါဘဲ အဖျားကျဆေး လုံးဝမတိုက်ရပါ။ ကိုယ်ပူပါက ဆေးရုံ/ဆရာဝန် ချက်ချင်းပြပါ။': 'Never give fever medication to babies under 3 months without a doctor\'s order. Seek immediate medical care for any fever.',
  'ကိုယ်အလေးချိန် (3 kg – 45 kg) ထည့်သွင်းပါက စံနှုန်း Paracetamol ဆေးပမာဏနှင့် ၂၄ နာရီ အများဆုံးတိုက်ခွင့်ကို တွက်ချက်ပေးပါမည်။': 'Enter child weight (3 kg – 45 kg) to calculate standard Paracetamol single dose and 24-hour maximum limit.',
  'ခန့်မှန်း': 'Est.',
  'ဆေးရည်': 'syrup',
  'တစ်ကြိမ်': 'per dose',
  'ဆေးရုံပြရန်:': 'When to Seek Hospital Care:',
  'ပြုစုနည်း:': 'How to Respond:',
  'ရှောင်ရန်:': 'What to Avoid:',
  'တွင် ချက်ကြိုးကြွေကျပြီးပါပြီ': '— Umbilical cord detached',
  'မွေးပြီး': 'After birth:',
  'မျက်လုံး/မျက်နှာ အနည်းငယ်ဝါ': 'Mild yellowing of eyes/face',
  'မနက်နေရောင် ၁၅ မိနစ်ပြ၊ မိခင်နို့ ၂ နာရီခြားတိုက်': 'Checked morning light, breastfed every 2 hrs',
  'မနက်နေရောင် ၁၅ minsပြ၊ မိခင်Feed ၂ hrsခြားတိုက်': 'Checked morning light, breastfed every 2 hrs',
  'ခြောက်သွေ့သန့်ရှင်း (ပုံမှန်)': 'Clean & Dry (Normal)',
  'ရေချိုးပြီး ခြောက်သွေ့အောင် သန့်ရှင်းထား': 'Cleaned and dried gently after bath',
  'ပထမဆုံး အသံထွက်ရယ်မောပြီ 😊': 'Laughed out loud for the first time 😊',
  'Merries M 1ထုပ်': 'Merries M (1 Pack)',
  'Merries M 1 Pack': 'Merries M (1 Pack)',

  // === V5.2 Complete Myths, Care Encyclopedia, Profile & Canvas Translations ===
  'ကတ်နံပါတ်:': 'Card No.:',
  'ကလေးဆရာဝန်:': 'Pediatrician:',
  'ကစားနည်း:': 'Play & Bonding:',
  'အသက်': 'Age',
  'ပထမ ၂ ပတ် စောင့်ကြည့်': 'First 2 Weeks Monitoring',
  'ခလုတ်မှ ကလေးအချက်အလက် ထည့်သွင်းပြီးပါက မျက်လုံးချင်းဆုံမှု၊ နာမည်ခေါ်လှည့်ကြည့်မှုနှင့် စကားပြောဖွံ့ဖြိုးမှု စောင့်ကြည့်စစ်ဆေးချက်များကို အမှန်ခြစ်မှတ်သားနိုင်ပါမည်။': 'Once you add your child’s profile via the + Child button, you can check off eye contact, response to name, and early speech milestones.',
  '❄️ Aircon/ပန်ကာ ဖွင့်ထားပါက လေကြောင်းကို ကလေးကိုယ်ပေါ် တိုက်ရိုက်မကျစေဘဲ နံရံဘက်သို့ လှည့်ထားပါ။': '❄️ If AC/fan is on, direct the airflow toward the wall rather than directly onto your baby.',
  '🌬️ ပြတင်းပေါက် လေဝင်လေထွက် ကောင်းမွန်ပါစေ၊ ခြင်ထောင် လုံခြုံစွာ ချထားပါ။': '🌬️ Keep windows well-ventilated and ensure the mosquito net is securely tucked in.',
  'မွေးကင်းစ ၆ လအောက် ကလေးကို ရေတိုက်သင့်ပါသလား?': 'Should babies under 6 months old be given plain water?',
  '❌ အယူအဆမှား: နို့တိုက်ပြီးတိုင်း အာခေါင်ခြောက်မှာစိုးလို့ ရေတိုက်ရမည်။': '❌ Myth: Give water after every feed so the baby’s mouth doesn’t get dry.',
  '✅ ဆေးပညာအမှန်: အသက် ၆ လအောက် ကလေးအတွက် မိခင်နို့တွင် ရေဓာတ် ၈၈% ပါဝင်ပြီးဖြစ်၍ ရေလုံးဝ တိုက်ရန် မလိုပါ (ရေတိုက်ပါက ကျောက်ကပ်ဝန်ပိခြင်း၊ သွေးတွင်းဆိုဒီယမ်ကျခြင်းနှင့် နို့စို့နည်းခြင်း ဖြစ်နိုင်သည်)။': '✅ Medical Fact: Breastmilk is 88% water, so babies under 6 months need zero extra water (giving water can strain kidneys, lower blood sodium, and reduce milk intake).',
  'ကလေး ချက်ကြွေမြန်အောင် ချက်ထဲ နနွင်းမှုန့်/ဆေးရွက်ကြီး/ပရုတ်ဆီ သိပ်ရမလား?': 'Should turmeric, tobacco, or balm be applied to the umbilical cord stump to dry it faster?',
  '❌ အယူအဆမှား: ချက်မြန်မြန်ခြောက်အောင် နနွင်းမှုန့်၊ ဆေးရွက်ကြီး သို့မဟုတ် အမှုန့်များ သိပ်ထည့်ရမည်။': '❌ Myth: Apply turmeric powder, tobacco, or herbal powders so the cord dries quickly.',
  '✅ ဆေးပညာအမှန်: WHO လမ်းညွှန်အရ ချက်တိုင်ကို ခြောက်သွေ့သန့်ရှင်းအောင်သာ ထားရပါမည် (Dry Cord Care)။ မည်သည့်အမှုန့်မှ မထည့်ရပါ — မေးခိုင်ပိုးနှင့် ပြင်းထန်ပိုးဝင်ခြင်း ဖြစ်စေနိုင်ပါသည်။': '✅ Medical Fact: Per WHO guidelines, practice Dry Cord Care—keep the stump clean and dry with nothing applied, as powders risk neonatal tetanus and severe infection.',
  'မီးနေသည် မိခင်သည် အသားငါးနှင့် အသီးအရွက်များ အလွန်အကျွံ ရှောင်သင့်ပါသလား?': 'Should postpartum mothers strictly avoid meat, fish, and vegetables?',
  '❌ အယူအဆမှား: မီးနေသည်သည် ငါးပိရည်နှင့် ထမင်းဖြူသာ စားရမည်၊ အသားငါး အစုံစားလျှင် သွေးတက်/အနာမကျက် ဖြစ်တတ်သည်။': '❌ Myth: Postpartum mothers should only eat plain rice and fish paste; eating meat or vegetables delays wound healing.',
  '✅ ဆေးပညာအမှန်: မီးဖွားပြီးစ မိခင်သည် အသား၊ ငါး၊ ကြက်ဥ၊ ပဲနှင့် ဟင်းသီးဟင်းရွက် စုံလင်စွာ စားသုံးရပါမည်။ အစားရှောင်လွန်းပါက မိခင်သွေးအားနည်းခြင်း၊ ဗီတာမင် B1 ချို့တဲ့၍ သူငယ်နာ (Beriberi) ဖြစ်ခြင်းနှင့် နို့ထွက်နည်းခြင်းတို့ ဖြစ်စေပါသည်။': '✅ Medical Fact: Postpartum mothers need a balanced diet of meat, fish, eggs, beans, and vegetables. Extreme food restriction causes maternal anemia, Vitamin B1 deficiency (Beriberi), and low milk supply.',
  'မွေးကင်းစ အသားဝါနေသော ကလေးကို မနက်ခင်း နေပူလှန်းပေးရမလား?': 'Should a newborn with jaundice be placed in direct morning sunlight?',
  '❌ အယူအဆမှား: အသားဝါပျောက်အောင် မနက်နေပူထဲ တိုက်ရိုက်ထုတ်လှန်းရမည်။': '❌ Myth: Put the baby directly in morning sunlight to cure jaundice.',
  '✅ ဆေးပညာအမှန်: နေရောင်ခြည် တိုက်ရိုက်ထိတွေ့ပါက မွေးကင်းစ အရေပြားနုနု လောင်ကျွမ်းခြင်းနှင့် ရေဓာတ်ခန်းခြောက်ခြင်း ဖြစ်စေနိုင်ပါသည်။ မိခင်နို့ ၂ နာရီခြားတစ်ခါ များများတိုက်ပြီး အဝါများပါက ဆေးရုံရှိ Phototherapy မီးပြစက်ဖြင့်သာ ကုသရပါမည်။': '✅ Medical Fact: Direct sunlight can burn delicate newborn skin and cause dehydration. Feed breastmilk every 2 hours and seek hospital phototherapy if jaundice is significant.',
  'ကလေး နှာစေးချောင်းဆိုးလျှင် ရင်ဘတ်နှင့် နှာခေါင်းပေါ် ပရုတ်ဆီ/ရှူဆေး လိမ်းပေးရမလား?': 'Should menthol balm or camphor ointment be applied on a baby’s chest or nose for a cold?',
  '❌ အယူအဆမှား: နှာစေးပျောက်အောင် ပရုတ်ဆီ သို့မဟုတ် Menthol ပါသော လိမ်းဆေးများ နှာခေါင်းဝနှင့် ရင်ဘတ်တွင် လိမ်းပေးရမည်။': '❌ Myth: Rub camphor or menthol balms under the nostrils and on the chest to clear a stuffy nose.',
  '✅ ဆေးပညာအမှန်: အသက် ၂ နှစ်အောက် ကလေးများတွင် Camphor နှင့် Menthol ပါသော လိမ်းဆေးများကြောင့် အသက်ရှူလမ်းကြောင်း ရုတ်တရက်ကျဉ်းခြင်းနှင့် တက်ခြင်း ဖြစ်စေနိုင်ပါသည်။ ဆားရည်စက် (Saline Nasal Drops) နှင့် နှာရည်စုပ်ကိရိယာသာ သုံးပါ။': '✅ Medical Fact: Camphor and menthol rubs can trigger sudden airway spasm and seizures in children under 2. Use saline nasal drops and a gentle bulb aspirator instead.',
  'ကလေး အဖျားတက်နေချိန် ချွေးထွက်အောင် စောင်ထူထူ ခြုံပေးရမလား?': 'Should a feverish child be wrapped in thick blankets to sweat out the fever?',
  '❌ အယူအဆမှား: ချမ်းတုန်နေလို့ စောင်ထူထူ အုပ်ထားပြီး ချွေးအောင်းရမည်။': '❌ Myth: Bundle the child in heavy blankets to make them sweat out the fever.',
  '✅ ဆေးပညာအမှန်: စောင်ထူခြုံပါက ကိုယ်တွင်းအပူ မထွက်နိုင်ဘဲ အဖျားပိုကြီးကာ အပူတက်ခြင်း (Febrile Seizure) ဖြစ်နိုင်ပါသည်။ အဝတ်ပါးပါး ဝတ်ပေးပြီး ရိုးရိုးရေ (ရေခဲရေမဟုတ်) ဖြင့် ရေပတ်တိုက်ပေးပါ။': '✅ Medical Fact: Heavy blankets trap body heat, raising fever and risking febrile seizures. Dress in light clothing and sponge with lukewarm (not icy) water.',
  'အသက် ၁ နှစ်အောက် ကလေးကို ပျားရည် တိုက်ကျွေးသင့်ပါသလား?': 'Is it safe to give honey to babies under 1 year old?',
  '❌ အယူအဆမှား: မွေးကင်းစကတည်းက ပျားရည်တိုက်ပေးလျှင် နှုတ်ခမ်းနီပြီး ကျန်းမာစေသည်။': '❌ Myth: Giving honey to newborns makes their lips rosy and keeps them healthy.',
  '✅ ဆေးပညာအမှန်: အသက် ၁ နှစ်အောက် ကလေးများအား ပျားရည် လုံးဝမတိုက်ရပါ။ ပျားရည်တွင် ပါဝင်နိုင်သော Clostridium botulinum ပိုးကြောင့် Infant Botulism အဆိပ်သင့်ကာ ကြွက်သားအားနည်း၍ အသက်ရှူရပ်နိုင်ပါသည်။': '✅ Medical Fact: Never give honey to infants under 1 year. Honey can contain Clostridium botulinum spores causing Infant Botulism, leading to muscle weakness and breathing arrest.',
  'လမ်းလျှောက်သင်ခါစ ကလေးကို ဘီးတပ်လမ်းလျှောက်လှည်း (Baby Walker) ထဲ ထည့်ထားသင့်သလား?': 'Should toddlers learning to walk be placed in a wheeled baby walker?',
  '❌ အယူအဆမှား: ဘီးတပ်လှည်းထဲ ထည့်ထားမှ လမ်းလျှောက်မြန်မြန် တတ်မည်။': '❌ Myth: Putting babies in wheeled walkers helps them learn to walk faster.',
  '✅ ဆေးပညာအမှန်: AAP ဆေးပညာအဖွဲ့က ဘီးတပ်လမ်းလျှောက်လှည်းများကို တားမြစ်ထားပါသည်။ လှေကားပြုတ်ကျခြင်း၊ အပူလောင်ခြင်း အန္တရာယ်များပြီး ခြေထောက်ကြွက်သား အသုံးပြုပုံ လွဲမှားစေ၍ လမ်းလျှောက်ပိုနောက်ကျစေပါသည်။': '✅ Medical Fact: The AAP advises against wheeled baby walkers due to stair falls, burn hazards, and improper leg muscle use that actually delays independent walking.',
  'မွေးကင်းစ ကလေးကို ခေါင်းလှအောင် ခေါင်းအုံးအမြင့်/ခေါင်းအုံးချိုင့်ဖြင့် သိပ်ရမလား?': 'Should newborns sleep on a shaping pillow or side/stomach to round their head?',
  '❌ အယူအဆမှား: မွေးကင်းစကတည်းက ခေါင်းအုံးခံပြီး ဘေးတစောင်း/မှောက်လျက် သိပ်မှ ခေါင်းလုံးလှမည်။': '❌ Myth: Use a shaping pillow or lay newborns on their side/stomach for a rounder head.',
  '✅ ဆေးပညာအမှန်: အသက် ၁ နှစ်အောက် ကလေးအိပ်ရာထဲတွင် ခေါင်းအုံး၊ စောင်ထူနှင့် အရုပ်ပျော့များ လုံးဝမထားရပါ — အသက်ရှူလမ်းကြောင်း ပိတ်ဆို့ခြင်း (SIDS) ဖြစ်စေနိုင်ပါသည်။ မွေ့ရာအပြားပေါ်တွင် ပက်လက်သာ သိပ်ပါ။': '✅ Medical Fact: Keep pillows, thick blankets, and soft toys out of the crib under age 1 to prevent SIDS. Always place baby on their back on a firm, flat mattress.',
  'ကလေး ဝမ်းလျှောနေချိန် နို့နှင့် အစားအစာ ဖြတ်ထားရမလား?': 'Should milk and food be withheld when a child has diarrhea?',
  '❌ အယူအဆမှား: ဝမ်းပိတ်အောင် နို့နှင့် ထမင်း/အစာများ ခေတ္တဖြတ်ထားရမည်။': '❌ Myth: Stop milk and solid food temporarily to stop diarrhea.',
  '✅ ဆေးပညာအမှန်: ဝမ်းလျှောနေချိန် အစာနှင့် နို့ဖြတ်ထားပါက ရေဓာတ်နှင့် အာဟာရ ပိုမိုပြတ်လပ်ပြီး အန္တရာယ်ရှိပါသည်။ မိခင်နို့၊ ဓာတ်ဆားရည် (ORS) နှင့် အစာပျော့ပျော့ (ဆန်ပြုတ်/ငှက်ပျောသီး) တို့ကို ဆက်လက်တိုက်ကျွေးရပါမည်။': '✅ Medical Fact: Withholding milk and food worsens dehydration and malnutrition. Continue breastfeeding, ORS, and soft foods (rice porridge, banana).',
  'သွားပေါက်ခါစ ဝမ်းသွားခြင်းသည် သွားဖျားဝမ်း ဖြစ်ပါသလား?': 'Is watery diarrhea during teething just harmless \'teething diarrhea\'?',
  '❌ အယူအဆမှား: သွားပေါက်ရင် ဝမ်းလျှောတတ်လို့ ဆေးခန်းပြစရာ မလိုပါ။': '❌ Myth: Teething naturally causes diarrhea, so no medical care is needed.',
  '✅ ဆေးပညာအမှန်: သွားပေါက်ခြင်းကြောင့် သွားရည်ပိုကျနိုင်သော်လည်း အရည်ဝမ်းသွားခြင်းနှင့် အဖျားကြီးခြင်းသည် ပိုးဝင်ခြင်းကြောင့်သာ ဖြစ်၍ ORS တိုက်ပြီး ဆရာဝန်ပြပါ။': '✅ Medical Fact: Teething may increase drooling, but watery diarrhea and high fever indicate infection—give ORS and consult a doctor.',
  '🟡 မွေးကင်းစ အသားဝါခြင်း (Newborn Jaundice):': '🟡 Newborn Jaundice:',
  'မွေးပြီး ၂–၃ ရက်အတွင်း မျက်နှာနှင့် မျက်လုံးဖြူ အနည်းငယ်ဝါတတ်ပါသည်။': 'Mild yellowing of the face and whites of the eyes often appears 2–3 days after birth.',
  'မိခင်နို့ကို ၂ နာရီခြားတစ်ခါ (တစ်နေ့ ၈–၁၂ ကြိမ်) ဝဝတိုက်ပေးပါ — ဆီးနှင့် ဝမ်းမှတစ်ဆင့် အဝါဓာတ် (Bilirubin) မြန်မြန်ထွက်သွားစေရန် ဖြစ်ပါသည်။': 'Breastfeed every 2 hours (8–12 times/day) to help flush bilirubin quickly through urine and stool.',
  'မွေးပြီး ၂၄ နာရီအတွင်း ချက်ချင်းဝါလျှင် (သို့) ခြေဖဝါး/လက်ဖဝါးအထိ ဝါလာပြီး နို့မစို့တော့ဘဲ မှိန်းနေလျှင် ချက်ချင်းဆေးရုံပြပါ။': 'Go to the hospital immediately if yellowing starts within 24 hours of birth, spreads to palms/soles, or baby refuses feeds and is lethargic.',
  '🩹 ချက်ကြိုး ထိန်းသိမ်းစောင့်ရှောက်မှု (Umbilical Cord Care):': '🩹 Umbilical Cord Care:',
  'ချက်ကြိုးသည် ပုံမှန်အားဖြင့် မွေးပြီး ၇–၁၄ ရက်အတွင်း အလိုအလျောက် ကြွေကျပါသည်။': 'The umbilical cord stump normally dries and falls off naturally within 7–14 days after birth.',
  'အမြဲတမ်း သန့်ရှင်းခြောက်သွေ့အောင်ထားပါ (Dry Cord Care)။ ဒိုက်ပါဝတ်လျှင် ချက်တိုင်အောက်ဘက်သို့ ခေါက်ဝတ်ပေးပါ။': 'Keep it clean and dry at all times (Dry Cord Care). Fold the diaper edge down below the cord stump.',
  'ချက်တိုင်ပေါ်သို့ နနွင်းမှုန့်၊ ဆေးရွက်ကြီး၊ ပရုတ်ဆီ သို့မဟုတ် မည်သည့်အမှုန့်မျှ မသိပ်ပါနှင့် (မေးခိုင်ပိုးနှင့် ပြင်းထန်ပိုးဝင်နိုင်သည်)။ အနံ့နံခြင်း/ပြည်ထွက်ခြင်း/အနီရောင်ရောင်ရမ်းခြင်း ရှိလျှင် ဆရာဝန်ပြပါ။': 'Never apply turmeric, tobacco, balm, or any powder (risk of tetanus and severe infection). See a doctor if there is foul odor, pus, or redness.',
  '😢 လေနာခြင်းနှင့် ညနေပိုင်း ငိုခြင်း (Colic & Soothing):': '😢 Colic & Soothing:',
  'အသက် ၂ ပတ်မှ ၃ လအတွင်း ညနေပိုင်းတွင် အကြောင်းရင်းမရှိ ငိုတတ်ပါသည်။': 'Fussy evening crying without an obvious cause is common between 2 weeks and 3 months of age.',
  '(၁) အနှီးနွေးနွေးလေးဖြင့် လုံခြုံစွာထုပ်ပါ (Swaddle - လှိမ့်တတ်လျှင် ရပ်ပါ)၊ (၂) ဘေးတစောင်းလေး ပွေ့ချီပါ၊ (၃) နားနားတွင် ရှူး...ရှူး ဟု ညင်သာစွာ အသံပြုပါ၊ (၄) ဖြည်းညှင်းစွာ လွှဲပေးပါ၊ (၅) နို့တိုက်ပြီးတိုင်း ကျောလေးပုတ်၍ လေထုတ်ပေးပါ (Burping)။': '(1) Snug swaddle (stop once baby rolls), (2) Hold on side/stomach in arms, (3) Gentle \'shhh\' sound, (4) Slow rhythmic swaying, (5) Burp gently after every feed.',
  '🌸 မီးဖွားပြီးစ မိခင်စောင့်ရှောက်မှု (Postpartum Mom Care):': '🌸 Postpartum Mom Care:',
  'မီးဖွားပြီးစ မိခင်သည် အသား၊ ငါး၊ ကြက်ဥ၊ ပဲအမျိုးမျိုးနှင့် ဟင်းသီးဟင်းရွက် စုံလင်စွာ စားသုံးရပါမည် (အစားအသောက် အလွန်အကျွံ ရှောင်ခြင်းကြောင့် မိခင်သွေးအားနည်းခြင်း၊ ဗီတာမင် B1 ချို့တဲ့ခြင်းနှင့် နို့ထွက်နည်းခြင်း ဖြစ်တတ်ပါသည်)။': 'Eat a balanced diet of meat, fish, eggs, beans, and vegetables (strict food restriction causes anemia, Vitamin B1 deficiency, and low milk supply).',
  'ကလေးအိပ်ချိန်တွင် မိခင်ပါ လိုက်အိပ်ပါ။ ခွဲမွေး/ရိုးရိုးမွေး ချုပ်ရိုးနေရာကို နေ့စဉ် သန့်ရှင်းခြောက်သွေ့အောင် ထားပါ။': 'Sleep when the baby sleeps. Keep C-section or perineal stitches clean and dry every day.',
  'မီးဖွားပြီး ၂ ပတ်ကျော်သည်အထိ အလွန်အမင်း ဝမ်းနည်းငိုကြွေးခြင်း၊ အိပ်မပျော်ခြင်း (Postpartum Depression) ရှိပါက မိသားစုနှင့် ဆရာဝန်ထံ တိုင်ပင်ပါ။': 'If intense sadness, crying, or insomnia lasts beyond 2 weeks (Postpartum Depression), talk to your family and doctor.',
  '🩸 မီးဖွားပြီးစ မိခင် အရေးပေါ် လက္ခဏာများ (Postpartum Mom Red Flags):': '🩸 Postpartum Mom Red Flags:',
  'မီးဖွားပြီးနောက် ၁ နာရီအတွင်း လစဉ်သုံးဂွမ်းထုပ် (Pad) တစ်ခုလုံး ရွှဲနစ်အောင် သွေးအလွန်အကျွံ ဆင်းခြင်း (သို့) သွေးခဲအကြီးကြီးများ ဆင်းခြင်း။': 'Soaking through a full sanitary pad within 1 hour or passing large blood clots after delivery.',
  'ကိုယ်အပူချိန်': 'Body temperature',
  'ဖျားခြင်း၊ ချမ်းတုန်ခြင်း သို့မဟုတ် မီးနေသွေး အနံ့အလွန်ဆိုးရွားခြင်း။': 'fever, chills, or foul-smelling postpartum discharge (lochia).',
  'ခေါင်းအလွန်အမင်း ကိုက်ခြင်း၊ မျက်စိပြာဝေခြင်း (သွေးတိုး/ကိုယ်ဝန်ဆိပ်တက် အန္တရာယ်) သို့မဟုတ် ရင်ဘတ်အောင့်ခြင်း၊ အသက်ရှူမဝခြင်း။': 'Severe headache, blurred vision (preeclampsia risk), chest pain, or shortness of breath.',
  'ခြေသလုံး တစ်ဖက်တည်း နီရဲရောင်ရမ်း၍ နာကျင်ခြင်း (DVT သွေးခဲပိတ်ဆို့မှု လက္ခဏာ)။': 'Redness, swelling, or pain in one calf (possible DVT blood clot).',
  '🚨 မွေးကင်းစ ကလေး အရေးပေါ် အန္တရာယ်လက္ခဏာများ (ချက်ချင်း ဆေးရုံသွားပါ):': '🚨 Newborn Emergency Red Flags (Go to Hospital Immediately):',
  'တက်ခြင်း သို့မဟုတ် ကိုယ်အေးစက်နေခြင်း (< 36.5°C)။': 'or abnormally low body temperature (< 36.5°C).',
  'အသက်ရှူမြန်ခြင်း (တစ်မိနစ် အကြိမ် ၆၀ အထက်)၊ ရင်ဘတ်ချိုင့်ဝင်၍ အသက်ရှူရခက်ခြင်း သို့မဟုတ် နှုတ်ခမ်းပြာနှမ်းခြင်း။': 'Fast breathing (> 60 breaths/min), chest indrawing, or bluish lips.',
  'နို့လုံးဝမစို့နိုင်ခြင်း၊ တိုက်သမျှ အန်ထုတ်ခြင်း (အထူးသဖြင့် အစိမ်းရောင်အန်ခြင်း)၊ မှိန်းလွန်း၍ နှိုးရခက်ခြင်း သို့မဟုတ် တက်ခြင်း။': 'Refusing all feeds, forceful or green vomiting, extreme lethargy/hard to wake, or seizures.',
  'ချက်တိုင်နီရဲပြည်ထွက်ခြင်း သို့မဟုတ် ၆ နာရီအတွင်း ဆီးလုံးဝမသွားခြင်း။': 'Redness/pus at the umbilical stump or no wet diaper for 6 hours.',
  '💩 မွေးကင်းစ ကလေး ဝမ်းအရောင် ဇယား (Baby Stool Color Guide):': '💩 Baby Stool Color Guide:',
  'အမည်းရောင် စေးကပ်ကပ် (Meconium):': 'Sticky Black (Meconium):',
  'မွေးပြီး ပထမ ၁–၂ ရက်အတွင်း ပုံမှန်ဖြစ်ပါသည်။ ၃ ရက်ကျော်သည်အထိ အမည်းရောင်သာ သွားနေလျှင် နို့ဝင်နည်းနေခြင်း ဖြစ်နိုင်သည်။': 'Normal in the first 1–2 days after birth. If still black after day 3, baby may need more milk.',
  'အဝါရောင် အစေ့အဆန် (Mustard Yellow):': 'Seedy Mustard Yellow:',
  'မိခင်နို့စို့ကလေး၏ အကောင်းဆုံး ပုံမှန်ဝမ်းအရောင် ဖြစ်ပါသည်။': 'Ideal normal stool color for breastfed babies.',
  'အစိမ်းရောင် (Green):': 'Green:',
  'ဖော်မြူလာနို့ သို့မဟုတ် သံဓာတ်ဆေးကြောင့် ဖြစ်တတ်ပြီး ပုံမှန်ဖြစ်ပါသည်။': 'Common with formula feeding or iron supplements and generally normal.',
  '🚨 အန္တရာယ်အရောင် ၃ မျိုး (ချက်ချင်း ဆေးရုံပြပါ):': '🚨 3 Danger Stool Colors (Seek Immediate Care):',
  'အဖြူဖျော့ဖျော့/မြေဖြူရောင်': 'Pale/Chalky White',
  '(သည်းခြေလမ်းကြောင်းပိတ်ခြင်း Biliary Atresia)၊': '(possible Biliary Atresia),',
  'အနီရောင် သွေးပါခြင်း': 'Red/Bloody Stool',
  'ကတ္တရာစေးကဲ့သို့ အမည်းရောင်': 'Tarry Black Stool',
  '(မွေးပြီး ၃ ရက်နောက်ပိုင်း)။': '(after 3 days of age).',
  '👶 ငယ်ထိပ် နှင့် ဦးခေါင်းပုံစံ ထိန်းသိမ်းမှု (Fontanelle Care):': '👶 Fontanelle & Head Shape Care:',
  'မွေးကင်းစ ငယ်ထိပ် (Anterior Fontanelle) သည် အသက် ၉ လမှ ၁၈ လအတွင်း ပိတ်သွားပါသည်။ ငိုနေချိန်တွင် အနည်းငယ် ဖောင်းလာတတ်ပြီး ငြိမ်နေချိန်တွင် ပြားနေပါသည်။': 'The anterior fontanelle closes between 9–18 months. It may bulge slightly when crying and looks flat when calm.',
  'နိုးနေချိန်တွင် မှောက်လျက် (Tummy Time) ကစားပေးပါ၊ အိပ်စက်ချိန်တွင် ခေါင်းဘယ်/ညာ တစ်လှည့်စီ လှည့်ပေးပါ။': 'Give supervised Tummy Time while awake and alternate head side during sleep to prevent flat head.',
  'ကလေး ငြိမ်နေချိန်မှာပင် ငယ်ထိပ် အလွန်အမင်း': 'If the soft spot looks deeply',
  'ချိုင့်ဝင်နေလျှင်': 'sunken',
  '(ရေဓာတ်ခန်းခြောက်ခြင်း) သို့မဟုတ်': '(dehydration) or',
  'တင်းမာဖောင်းကြွနေလျှင်': 'tense and bulging',
  '(ဦးနှောက်အမြှေးရောင်/ဖိအားများခြင်း) ချက်ချင်း ဆေးရုံပြပါ။': 'even when calm, go to the hospital immediately.',
  '🥣 ၆ လ – ၁ နှစ် ဖြည့်စွက်စာ အာဟာရ ချက်ပြုတ်နည်းများ:': '🥣 6–12 Months Complementary Food Recipes:',
  '၁။ ကြက်ဥအနှစ် ရွှေဖရုံသီး ဆန်ပြုတ် (၆ လ+):': '1. Egg Yolk & Pumpkin Rice Porridge (6m+):',
  'ဆန်နူးနူးပြုတ်ထဲသို့ ပြုတ်ပြီးကြိတ်ချေထားသော ရွှေဖရုံသီး ၂ ဇွန်း၊ ကြက်ဥအနှစ် တစ်ဝက်နှင့် သံလွင်ဆီ/ဟင်းရွက်ဆီ တစ်စက်ခန့် ရောမွှေကျွေးပါ။': 'Mix 2 tbsp mashed steamed pumpkin, half a cooked egg yolk, and a drop of olive/vegetable oil into soft rice porridge.',
  '၂။ ငါးအသားလွှာနှင့် ဟင်းနုနွယ် စွပ်ပြုတ် (၇ လ+):': '2. Deboned Fish & Spinach Soup (7m+):',
  'အရိုးသေချာနွှင်ထားသော ငါးပြုတ်အသား ကြိတ်ချေ၊ အာလူးပြုတ်နှင့် ဟင်းနုနွယ်ရွက်နု ကြိတ်ချေရော၍ ကျွေးပါ (သံဓာတ်နှင့် Omega-3 ကြွယ်ဝသည်)။': 'Mash deboned steamed fish with boiled potato and tender spinach leaves (rich in iron and Omega-3).',
  '၃။ ငှက်ပျောသီး ထောပတ်သီး ကြိတ်ချေ (၆ လ+):': '3. Banana & Avocado Mash (6m+):',
  'ငှက်ပျောသီးမှည့် တစ်ဝက်နှင့် ထောပတ်သီးမှည့် ၂ ဇွန်းကို မိခင်နို့ အနည်းငယ်ရော၍ ချေကျွေးပါ (ချက်ပြုတ်ရန် မလိုပါ)။': 'Mash half a ripe banana with 2 tbsp ripe avocado and a splash of breastmilk (no cooking needed).',
  '🚑 ၁ နှစ်အောက် ကလေး နို့သီး/အစာနင် ရှေးဦးသူနာပြု (Infant Choking First Aid):': '🚑 Infant Choking First Aid (< 1 Year):',
  'ကလေး အသံမထွက်နိုင်ဘဲ မျက်နှာပြာနှမ်းလာပါက ချက်ချင်း အောက်ပါအတိုင်း လုပ်ဆောင်ပါ (ပါးစပ်ထဲ လက်နှိုက်မရှာပါနှင့် — ပိုနက်သွားနိုင်သည်) —': 'If baby cannot make a sound and turns bluish, act immediately (never do a blind finger sweep):',
  'အဆင့် (၁) ကျောပုတ်ခြင်း (5 Back Blows):': 'Step (1) 5 Back Blows:',
  'ကလေးကို မိမိလက်ဖျံပေါ်တွင် မှောက်လျက်တင်ပြီး ခေါင်းကို ကိုယ်ထည်ထက် နိမ့်ထားပါ။ လက်ဖနောင့်ဖြင့် ပခုံးရိုးနှစ်ခုကြားကို': 'Lay baby face-down along your forearm with head lower than chest. Use the heel of your hand between shoulder blades for',
  'ခပ်ပြင်းပြင်း ပုတ်ထုတ်ပါ။': 'firm back blows.',
  'အဆင့် (၂) ရင်ဘတ်ဖိခြင်း (5 Chest Thrusts):': 'Step (2) 5 Chest Thrusts:',
  'မထွက်သေးပါက ပက်လက်ပြန်လှန်ပြီး ရင်ညွန့်ရိုးအလယ် (နို့သီးခေါင်းနှစ်ခုကြား အောက်နား) ကို လက်ညှိုးနှင့် လက်ခလယ် ၂ ချောင်းဖြင့်': 'If still blocked, turn face-up and press the center of the breastbone (just below nipple line) with 2 fingers for',
  'ဖိတွန်းပါ။ ပစ္စည်းထွက်လာသည်အထိ ၅ ကြိမ်စီ တစ်လှည့်စီ လုပ်ဆောင်ပြီး အရေးပေါ် (192) ခေါ်ပါ။': 'chest thrusts. Alternate 5 blows & 5 thrusts until cleared and call emergency (192).',
  '🌤️ မြန်မာရာသီဥတုအလိုက် ကလေး အဝတ်ဝတ်ဆင်နည်း:': '🌤️ Seasonal Baby Dressing Guide:',
  'နွေရာသီ (အပူချိန်မြင့်ချန်):': 'Hot Season:',
  'နွေရာသီ (အပူချိန်မြင့်ချိန်):': 'Hot Season:',
  'ချည်သားပါးပါး ပွပွချောင်ချောင် (Cotton) တစ်ထပ်သာ ဝတ်ပေးပါ။ ဦးထုပ်/ခြေအိတ် ချွတ်ထားပြီး ရေဓာတ်မခန်းခြောက်စေရန် နို့မကြာခဏ တိုက်ပါ။': 'Dress in a single loose, breathable cotton layer. Skip hats/socks indoors and feed frequently to prevent dehydration.',
  'မိုးရာသီနှင့် ဆောင်းရာသီ:': 'Rainy & Cool Season:',
  'လူကြီးဝတ်ထားသည့် အလွှာထက်': 'Dress in',
  'တစ်ထပ်သာ ပိုဝတ်ပေးပါ': 'just one more layer than an adult',
  '(ဥပမာ - အတွင်းခံ ချည်သားအင်္ကျီ + အပေါ်ထပ် လက်ရှည်ပါး)။': '(e.g., cotton undershirt + thin long-sleeve top).',
  'ကလေး၏ ခြေဖျားလက်ဖျား အေးနေတတ်သော်လည်း': 'Hands and feet often feel cool; check the',
  'လည်ကုပ်နှင့် ရင်ဘတ်': 'nape of the neck and chest',
  'ကို စမ်းကြည့်ပါ — နွေးနေလျှင် အနေတော်ဖြစ်ပြီး ချွေးစေးထွက်နေလျှင် အဝတ်အပို ချွတ်ပေးပါ။': '— warm means comfortable; sweaty means remove a layer.',
  '🧴 မွေးကင်းစ အရေပြား၊ မိတ်ဖုနှင့် ဒိုက်ပါလောင် ကာကွယ်ကုသနည်း:': '🧴 Newborn Skin, Heat Rash & Diaper Rash Care:',
  'ဒိုက်ပါကို ၂–၃ နာရီခြား တစ်ခါ လဲပေးပါ။ သန့်ရှင်းပြီးတိုင်း ခြောက်သွေ့အောင်သုတ်ကာ Zinc Oxide ပါသော Barrier Cream လိမ်းပေးပါ (ပေါင်ဒါမှုန့် မသုံးပါနှင့်)။': 'Change diapers every 2–3 hours. Pat dry after cleaning and apply a Zinc Oxide barrier cream (avoid talcum powder).',
  'အဝတ်ပါးပါး ဝတ်ပေးပြီး အေးမြသော အခန်းတွင် ထားပါ၊ ရိုးရိုးရေဖြင့် ရေချိုးပေးပါ။': 'Dress lightly, keep in a cool room, and bathe with plain lukewarm water.',
  'ရေမချိုးမီ အုန်းဆီစစ်စစ် သို့မဟုတ် Baby Oil အနည်းငယ် လိမ်းထားပြီး ဘီးနုနုလေးဖြင့် ညင်သာစွာ ဖီးချပေးပါ။': 'Apply a little pure coconut oil or baby oil before bath and gently brush away flakes with a soft baby brush.',
  '💧 WHO စံနှုန်း ဓာတ်ဆားရည် ဖျော်စပ်နည်းနှင့် တိုက်ကျွေးနည်း (ORS):': '💧 WHO Oral Rehydration Salts (ORS) Mixing & Dosing:',
  'ကျိုချက်ပြီး အအေးခံထားသော ရေသန့်': 'Dissolve 1 full packet of ORS into',
  '၁ လီတာ (1000 ml / ရေသန့်ဗူးကြီး ၁ ဗူး)': '1 Liter (1000 ml) of boiled and cooled clean water',
  'ထဲသို့ ဓာတ်ဆားထုပ် (ORS) ၁ ထုပ်လုံးကို အပြည့်ထည့်ဖျော်ပါ (ရေနည်းလွန်း/များလွန်း မဖြစ်စေရ)။': '(do not make it too concentrated or too diluted).',
  'ဖျော်ပြီးသား ဓာတ်ဆားရည်ကို': 'Use mixed ORS solution within',
  '၂၄ နာရီအတွင်းသာ': '24 hours only',
  'တိုက်ရမည် — ၂၄ နာရီကျော်လျှင် သွန်ပစ်ပြီး အသစ်ဖျော်ပါ။': '— discard after 24 hours and prepare a fresh batch.',
  'ဝမ်းတစ်ကြိမ်သွားပြီးတိုင်း ၂ နှစ်အောက် ကလေးကို': 'After each loose stool, give children under 2 years',
  '(လက်ဖက်ရည်ပန်းကန်လုံး တစ်ဝက်ခန့်) ဇွန်းလေးဖြင့် ဖြည်းဖြည်းချင်း တိုက်ပါ။': '(about half a teacup) slowly by spoon.',
  '🏠 ကလေးအတွက် အိမ်တွင်း လုံခြုံရေး အဓိက ၅ ချက်:': '🏠 Key Home Safety Rules for Babies:',
  'ပက်လက်သာ သိပ်ပါ (Back to Sleep)။ အိပ်ရာထဲတွင် ခေါင်းအုံး၊ စောင်ထူ၊ ခြင်ထောင်ကြိုးရှည်များ မရှိစေရပါ။': 'Always place on back to sleep. Keep pillows, thick blankets, and loose cords out of the crib.',
  'ရေချိုးဇလုံနှင့် ရေပုံးများကို သုံးပြီးတိုင်း ချက်ချင်းသွန်မှောက်ထားပါ (ရေ ၂ လက်မခန့်ပင် ကလေးငယ်အတွက် အန္တရာယ်ရှိသည်)။': 'Empty tubs and buckets immediately after use (even 2 inches of water poses a drowning risk).',
  'ဓာတ်ခဲအသေး (Button Battery)၊ အကြွေစေ့၊ ပဲစေ့နှင့် ဆေးလုံးများကို ကလေးလက်လှမ်းမမီရာ သော့ခတ်သိမ်းပါ။': 'Lock away button batteries, coins, nuts, and medicines out of reach.',
  'ရေနွေးဓာတ်ဘူး၊ ဟင်းအိုးပူနှင့် မီးပူတို့ကို စားပွဲအစွန်းတွင် မထားပါနှင့်။': 'Keep thermoses, hot pots, and irons away from table edges.',
  '🤱 နို့ထွက်ကောင်းစေရန်နှင့် နို့သီးခေါင်း မနာစေရန် နို့တိုက်နည်း (Good Latch):': '🤱 Good Latch & Milk Supply Guide:',
  'ကလေးပါးစပ် ကျယ်ကျယ်ဟချိန်တွင် နို့သီးခေါင်းသာမက': 'When baby opens wide, bring them onto the breast so they take in not just the nipple but',
  'နို့သီးခေါင်းပတ်လည် အမည်းဝိုင်း (Areola) အောက်ခြေအများစုကိုပါ': 'most of the lower dark areola as well',
  'ငုံမိစေပါ။ ကလေးမေးစေ့သည် မိခင်ရင်သားနှင့် ထိကပ်နေပြီး အောက်နှုတ်ခမ်း အပြင်သို့ လန်ထွက်နေရပါမည်။': '. Baby’s chin should touch the breast with lower lip flanged outward.',
  'နို့ကို ၂–၃ နာရီခြား တစ်ကြိမ် (ညဘက်အပါအဝင်) မှန်မှန်တိုက်ပါ (နို့စို့လေ နို့ထွက်များလေ ဖြစ်သည်)။ ရေနှင့် ဟင်းရည်များများ သောက်ပါ။': 'Feed every 2–3 hours (including nights)—frequent emptying boosts supply. Stay well hydrated.',
  '😤 ကလေး စိတ်ဆိုးဂျီကျငိုယိုခြင်း ကိုင်တွယ်နည်း (Toddler Tantrums):': '😤 Handling Toddler Tantrums:',
  'အသက် ၁–၃ နှစ်အရွယ်တွင် မိမိလိုချင်တာကို စကားဖြင့် အပြည့်အဝ မပြောနိုင်သေး၍ ငိုယိုဂျီကျတတ်ပါသည်။': 'Toddlers aged 1–3 often have tantrums because they cannot yet express big feelings in words.',
  'မိဘက အော်ဟစ်ရိုက်နှက်ခြင်း မပြုဘဲ စိတ်အေးအေးထားပါ။ ကလေးအန္တရာယ်မဖြစ်အောင် ဘေးနားတွင် ရှိနေပေးပြီး ငိုသံအနည်းငယ် လျော့သွားမှ ဖက်ထား၍ "သား/သမီး စိတ်ဆိုးနေတာ မေမေသိတယ်နော်" ဟု ခံစားချက်ကို နားလည်ပေးကြောင်း ပြောပြပါ။': 'Stay calm without yelling or hitting. Keep them safe nearby, then offer a hug and validate their feelings once the peak passes.',
  '🪥 ကလေး သွားတိုက်နည်းနှင့် သွားပိုးစားခြင်း ကာကွယ်ရေး:': '🪥 Baby Dental Care & Cavity Prevention:',
  'နို့တိုက်ပြီးတိုင်း ရေကျက်အေးစွတ်ထားသော ပိတ်စသန့်သန့်ဖြင့် သွားဖုံးလေးများကို ညင်သာစွာ ပွတ်တိုက်သန့်စင်ပေးပါ။': 'Wipe gums gently after feeds with a clean cloth dampened with cooled boiled water.',
  'ပထမဆုံး သွားစပေါက်သည်နှင့် မနက်/ည': 'Once the first tooth erupts, brush morning and night with a',
  'ဖလိုရိုက်သွားတိုက်ဆေး ဆန်စေ့တစ်စေ့ခန့် (Smear)': 'rice-grain smear of fluoride toothpaste',
  'ဖြင့် သွားတိုက်ပေးပါ။': '.',
  'သွားတိုက်ဆေး': 'Use a',
  'ပဲစေ့တစ်စေ့ခန့် (Pea-sized)': 'pea-sized amount of toothpaste',
  'အသုံးပြုပြီး သွားတိုက်ပြီးတိုင်း ထွေးထုတ်ခိုင်းပါ။ ညအိပ်ခါနီး နို့ဘူးစို့လျက် အိပ်ပျော်ခြင်းကို ရှောင်ကြဉ်ပါ။': 'and teach spitting. Avoid letting baby fall asleep with a milk bottle.',
  '🩹 ထိခိုက်ဒဏ်ရာနှင့် အပူလောင်ခြင်း ရှေးဦးသူနာပြု (Burns First Aid):': '🩹 Burns First Aid:',
  'အပူလောင်သည့် နေရာကို': 'Cool the burn under',
  'ရိုးရိုးရေအေး (Cool Running Water) ဖြင့် မိနစ် ၂၀ ကြာ': 'cool running water for 20 minutes',
  'လောင်းဆေးပေးပါ။ အဝတ်အစားနှင့် လက်ဝတ်ရတနာများကို ညင်သာစွာ ဖယ်ရှားပါ (အရေပြားတွင် ကပ်နေပါက အတင်းမခွာပါနှင့်)။': '. Gently remove loose clothing/jewelry unless stuck to skin.',
  'သွားတိုက်ဆေး၊ ထောပတ်၊ ဆီ၊ ငံပြာရည်၊ ရေခဲတုံး လုံးဝမလိမ်း/မတင်ပါနှင့် (အသားပိုလောင်စေပြီး ပိုးဝင်စေသည်)။ အရည်ကြည်ဖုများကို မဖောက်ပါနှင့်။ မျက်နှာ/လက်/ခြေထောက် သို့မဟုတ် လက်ဖဝါးအရွယ်ထက် ကြီးလျှင် ဆေးရုံအမြန်သွားပါ။': 'Never apply toothpaste, butter, oil, fish sauce, or ice, and do not pop blisters. Seek urgent hospital care if on face/hands/feet or larger than a palm.',
  '🍯 အသက် ၁ နှစ်အောက် ကလေး လုံးဝမကျွေးရမည့် အစားအစာ ၇ မျိုး:': '🍯 Foods to Strictly Avoid Under Age 1:',
  'Infant Botulism အဆိပ်သင့်ပြီး အသက်အန္တရာယ် ရှိနိုင်ပါသည်။': 'Risk of life-threatening Infant Botulism.',
  'မွေးကင်းစ ကျောက်ကပ်က ဆားဓာတ်များကို မစွန့်ထုတ်နိုင်သေးပါ။': 'Immature kidneys cannot process added salt or MSG.',
  'အဝလွန်ခြင်းနှင့် သွားပိုးစားခြင်း ဖြစ်စေသည်။': 'Increases obesity and early tooth decay risk.',
  '၁ နှစ်အောက်တွင် သံဓာတ်ချို့တဲ့ သွေးအားနည်းရောဂါ ဖြစ်စေနိုင်၍ အဓိကနို့အဖြစ် မတိုက်ရပါ။': 'Not suitable as main milk under 1 year (risk of iron-deficiency anemia).',
  'လေပြွန်ထဲ နင်နိုင်ပါသည်။': 'High choking hazard.',
  'ကြက်ဥအစိမ်း/မကျက်တကျက် နှင့် ငါးကြီးများ (ငါးမန်း၊ ဓားရှည်ငါး — မာကျူရီဓာတ်ပါဝင်မှုမြင့်သည်)။': 'Raw/undercooked eggs and high-mercury large fish (shark, swordfish).',
  '🌸 မီးဖွားပြီးစ မိခင် သားဆက်ခြားနည်းလမ်းများ (Postpartum Family Planning):': '🌸 Postpartum Family Planning:',
  'မိခင်နှင့် ကလေး ကျန်းမာရေးအတွက် ကိုယ်ဝန်တစ်ခုနှင့် တစ်ခုကြား': 'For maternal and infant health, space pregnancies by',
  'အနည်းဆုံး ၂ နှစ် (၂၄ လ)': 'at least 2 years (24 months)',
  'ခြားသင့်ပါသည်။': '.',
  '(၁)': '(1)',
  '(မွေးပြီး ၆ လအတွင်း မိခင်နို့တစ်မျိုးတည်းသာ နေ့ညမပြတ်တိုက်ပြီး ရာသီပြန်မလာသေးပါက ၉၈% ကာကွယ်နိုင်သည်)၊ (၂)': '(98% effective in first 6 months if exclusively breastfeeding day & night and periods have not returned), (2)',
  '(၃)': '(3)',
  '(၄)': '(4)',
  '— ယင်းတို့သည် မိခင်နို့ထွက်နှုန်းကို မထိခိုက်စေပါ။ ဟော်မုန်း ၂ မျိုးပါ ဆေးကတ် (Estrogen ပါသောဆေး) ကို မွေးပြီး ၆ လအတွင်း ရှောင်ကြဉ်ပါ။': '— these do not reduce breastmilk supply. Avoid estrogen-containing combined pills in the first 6 months.',
  '❄️ ကလေးအခန်း Aircon နှင့် ပန်ကာ ဘေးကင်းစွာ အသုံးပြုနည်း:': '❄️ Safe Aircon & Fan Use in Baby’s Room:',
  'Aircon ကို': 'Set AC between',
  'ကြားတွင် ထားပါ (အေးလွန်းခြင်း မရှိစေရ)။ လေထုအလွန်အမင်း မခြောက်စေရန် ရေခွက်တစ်ခွက် အခန်းထဲ ချထားနိုင်ပါသည်။': '(avoid overcooling). You may place a small bowl of water in the room to prevent excessive dryness.',
  'Aircon လေတိုက်ရိုက်ကျသည့် နေရာနှင့် ပန်ကာတိုက်ရိုက်ထိုးသည့် နေရာတွင် ကလေးအိပ်ရာ မထားပါနှင့် (ပန်ကာကို နံရံဘက်လှည့်၍ လေလှည့်ပတ်စေပါ)။': 'Keep the crib out of direct AC or fan airflow (aim fans toward a wall to circulate air gently).',
  'ဖုန်မှုန့်နှင့် ဓာတ်မတည့်မှု ကာကွယ်ရန် Aircon Filter ကို ၂ ပတ်တစ်ခါ ဆေးကြောပါ။': 'Clean AC filters every 2 weeks to prevent dust and allergies.',
  '💊 ကလေး ဆေးတိုက်နည်း အမှန် နှင့် ဘေးကင်းရေး:': '💊 Safe Pediatric Medicine Dosing:',
  'အိမ်သုံး လက်ဖက်ရည်ဇွန်း (Teaspoon) များသည် အရွယ်အစား မတူညီသဖြင့်': 'Household teaspoons vary in size; always measure exact ml using an',
  'ဆေးတိုက် Syringe သို့မဟုတ် Dropper ဖြင့်သာ ml အတိအကျ': 'oral dosing syringe or dropper',
  'တိုင်းတိုက်ပါ။': '.',
  'ကလေးကို မတ်မတ်လေး ပွေ့ချီပြီး လည်ချောင်းတည့်တည့် မဟုတ်ဘဲ': 'Hold baby upright and dispense slowly toward the',
  'ပါးစောင်အတွင်းဘက် (Inner Cheek)': 'inside of the cheek',
  'သို့ ဖြည်းဖြည်းချင်း ညှစ်တိုက်ပါ (ဆေးသီးခြင်း ကာကွယ်ရန်)။': '(not straight down the throat) to prevent choking.',
  'နှာခေါင်းပိတ်၍ အတင်းတိုက်ခြင်း၊ ဆေးကို နို့ဘူးထဲ ရောထည့်ခြင်း နှင့် အသက် ၁၆ နှစ်အောက် ကလေးများကို Aspirin တိုက်ခြင်း လုံးဝရှောင်ကြဉ်ပါ။': 'Never pinch the nose to force medicine, mix medicine into a full milk bottle, or give Aspirin to children under 16.',
  '🍼 မိခင်နို့ ဖြည်းဖြည်းချင်း စနစ်တကျ ဖြတ်နည်း (Gentle Weaning):': '🍼 Gentle Weaning Guide:',
  'မိခင်နို့ကို အသက် ၂ နှစ်နှင့်အထက်အထိ ဖြည့်စွက်စာနှင့် တွဲဖက်တိုက်ကျွေးနိုင်ပါသည်။ နို့ဖြတ်လိုပါက ရုတ်တရက် မဖြတ်ဘဲ': 'Breastfeeding can continue to age 2 and beyond alongside solids. When weaning, do it gradually over',
  '၂–၄ ပတ်ခန့် အချိန်ယူ၍': '2–4 weeks',
  'ဖြည်းဖြည်းချင်း လျှော့ချပါ။': 'rather than abruptly.',
  '(၁) နေ့ခင်းပိုင်း နို့စို့ချိန် တစ်ကြိမ်ချင်းစီကို အရင်လျှော့ပြီး အစာ/သရေစာ သို့မဟုတ် ရေခွက်ဖြင့် အစားထိုးပါ၊ (၂) ညအိပ်ရာဝင်ချိန် နို့စို့ခြင်းကို နောက်ဆုံးမှ ဖြတ်ပြီး ပုံပြင်ဖတ်ပြခြင်း/ဖက်အိပ်ခြင်းဖြင့် အစားထိုးပါ။': '(1) Drop one daytime feed at a time and replace with solids/snacks or a cup; (2) Drop the bedtime feed last, replacing with cuddling or bedtime routines.',
  'ရုတ်တရက် နို့ပြတ်သွား၍ ရင်သားနာကျင်တင်းမာလာပါက နို့အနည်းငယ် ညှစ်ထုတ်ပေးခြင်းနှင့် ရေအေးဝတ်ကပ်ခြင်း ပြုလုပ်ပါ (ရင်သားရောင်ရမ်းပိုးဝင်ခြင်း Mastitis မဖြစ်စေရန်)။': 'If breasts feel painfully engorged, hand-express just enough for comfort and apply cool compresses to prevent mastitis.',
  '၁။ ရယ်စရာကောင်းသော အရာများကို မြင်ရသည့်အခါ အရင်လို ရယ်မောနိုင်ပါသလား?': '1. Have you been able to laugh and see the funny side of things?',
  '၂။ ရှေ့လျှောက် ဖြစ်လာမည့် ကိစ္စများကို ပျော်ရွှင်စွာ မျှော်လင့်စောင့်စားနိုင်ပါသလား?': '2. Have you looked forward with enjoyment to things?',
  '၃။ အဆင်မပြေမှုများ ဖြစ်လာသည့်အခါ မိမိကိုယ်ကို မလိုအပ်ဘဲ အပြစ်တင်မိပါသလား?': '3. Have you blamed yourself unnecessarily when things went wrong?',
  '၄။ အကြောင်းရင်း မယ်မယ်ရရ မရှိဘဲ စိုးရိမ်ပူပန်စိတ် များနေပါသလား?': '4. Have you been anxious or worried for no good reason?',
  '၅။ အကြောင်းရင်း မရှိဘဲ ကြောက်ရွံ့ထိတ်လန့်မှု ခံစားရပါသလား?': '5. Have you felt scared or panicky for no very good reason?',
  '၆။ အလုပ်တာဝန်များ ပိနေသလို ခံစားရပြီး မနိုင်မနင်း ဖြစ်နေပါသလား?': '6. Have things been getting on top of you?',
  '၇။ စိတ်မချမ်းသာလွန်း၍ အိပ်မပျော်နိုင်အောင် ဖြစ်ရပါသလား?': '7. Have you been so unhappy that you have had difficulty sleeping?',
  '၈။ ဝမ်းနည်းအားငယ်စိတ် ဖြစ်ပေါ်နေပါသလား?': '8. Have you felt sad or miserable?',
  '၉။ စိတ်မချမ်းသာလွန်း၍ ငိုကြွေးမိပါသလား?': '9. Have you been so unhappy that you have been crying?',
  '၁၀။ မိမိကိုယ်ကို ထိခိုက်နာကျင်အောင် လုပ်လိုစိတ် ပေါ်ပေါက်ဖူးပါသလား?': '10. Has the thought of harming yourself occurred to you?',
  '0 - လုံးဝမဖြစ်ပါ / အရင်အတိုင်းပါပဲ': '0 - Not at all / As much as I ever did',
  '1 - တစ်ခါတစ်ရံ အနည်းငယ်သာ': '1 - Hardly ever / Only occasionally',
  '2 - မကြာခဏ ဖြစ်တတ်ပါသည်': '2 - Yes, quite often',
  '3 - အချိန်တိုင်းလိုလို အလွန်အမင်း ဖြစ်နေသည်': '3 - Yes, most of the time',

  // === V5 Complete Pediatric Guide, Milestones & Exact-Match Fixes ===
  '၂ လ': '2 Mos',
  '၄ လ': '4 Mos',
  '၆ လ': '6 Mos',
  '၉ လ': '9 Mos',
  '၁ နှစ်': '1 Year',
  '၁ နှစ်ခွဲ': '1.5 Years',
  '၂ နှစ်': '2 Years',
  'ရှေ့': 'Central',
  'အရပ်အမြင့် (cm)': 'Height (cm)',
  '⏳ PIN အကြိမ်များစွာ မှားထားပါသည် —': '⏳ Too many wrong PIN attempts — wait',
  'စက္ကန့်စောင့်ပါ': 'seconds',
  'ရင်သွေးမှတ်တမ်း | Pregnancy & BabyCare Super-App (v19.4.5-V6)': 'BabyCare Tracker | Pregnancy & BabyCare Super-App (v19.4.5-V6)',
  '🥄 နို့မှုန့် 3 ဇွန်း တိတိ ခပ်ထည့်ပါ (ရေ 90 ml အတွက်)': '🥄 Add 3 level scoop(s) of formula (for 90 ml water)',
  '🕒 နေ့စဉ် မှတ်တမ်းအားလုံး (': '🕒 All Daily Logs (',
  'မွေးကင်းစ (၁–၄ ပတ်သား) ပြုစုမှု': 'Newborn Care (Weeks 1–4)',
  'ကလေးမျက်နှာနှင့် ၈–၁၂ လက်မအကွာမှ မေမေ/ဖေဖေ မျက်နှာပြပြီး ညင်သာစွာ စကားပြောပေးပါ။': 'Hold your face 8–12 inches from baby’s face and speak gently to build eye contact and bonding.',
  'ချက်ကြိုးခြောက်သည်အထိ သန့်ရှင်းခြောက်သွေ့အောင်ထားပါ။ တစ်နေ့ ဆီး ၆ ကြိမ်အထက် သွား/မသွား စစ်ဆေးပါ။': 'Keep the umbilical cord stump clean and dry until it falls off. Check for 6+ wet diapers daily.',
  'အသက် ၅–၈ ပတ်သား ပြုစုမှု': 'Infant Care (Weeks 5–8)',
  'အဖြူအမည်း သို့မဟုတ် အရောင်တောက်သော အရုပ်လေးများကို ဘယ်/ညာ ဖြည်းညှင်းစွာ ရွှေ့ပြပြီး မျက်လုံးလိုက်ကြည့်စေပါ။': 'Slowly move high-contrast black/white or bright toys left and right to encourage visual tracking.',
  '၂ လပြည့် ကာကွယ်ဆေးထိုးရန် ကြိုတင်ပြင်ဆင်ပါ။ နေ့စဉ် မိနစ်အနည်းငယ် မှောက်လျက် (Tummy Time) လေ့ကျင့်ပေးပါ။': 'Prepare for 2-month vaccinations. Practice a few minutes of supervised Tummy Time each day.',
  'အသက် ၂–၄ လသား ပြုစုမှု': 'Infant Care (Months 2–4)',
  'ခြူသံမြည်သော အရုပ်လေးများ လက်ထဲထည့်ကိုင်စေခြင်း၊ ရယ်မောအောင် ချော့မြှူကစားခြင်း ပြုလုပ်ပေးပါ။': 'Offer lightweight rattles to grasp and engage with smiles, cooing, and playful interaction.',
  'သွားရည်ကျများလာတတ်ပါသည်။ သန့်ရှင်းသော အဝတ်နုလေးဖြင့် ညင်သာစွာ သုတ်ပေးပါ။': 'Drooling increases around this age—gently wipe baby’s chin with a clean, soft cloth.',
  'အသက် ၄–၆ လသား ပြုစုမှု': 'Infant Care (Months 4–6)',
  'မှန်ထဲတွင် ကိုယ့်ပုံရိပ်ကိုယ် ပြန်ကြည့်စေခြင်း၊ ပက်လက်မှ မှောက်လျက်သို့ လှိမ့်နိုင်အောင် အားပေးခြင်း လုပ်ဆောင်ပါ။': 'Let baby look at their reflection in a mirror and encourage rolling from back to tummy.',
  '၆ လပြည့်လျှင် ဖြည့်စွက်စာ စတင်ကျွေးရန် အာဟာရပြင်ဆင်ပါ။': 'Prepare nutrient-rich purees to begin complementary solid foods at 6 months.',
  'အသက် ၆–၉ လသား ပြုစုမှု': 'Baby Care (Months 6–9)',
  'မျက်နှာဖုံးကွယ်တမ်း (Peek-a-boo) ကစားခြင်းနှင့် အတုံးလေးများ တစ်ခုနှင့်တစ်ခု တီးခေါက်ကစားခြင်း ပြုလုပ်ပေးပါ။': 'Play peek-a-boo and let baby bang soft blocks together to explore cause and effect.',
  'ကလေး လေးဖက်ထောက်သွားနိုင်ပြီဖြစ်၍ အိမ်တွင်းရှိ ချွန်ထက်သော အရာများနှင့် ပလပ်ပေါက်များကို လုံခြုံအောင် ဖုံးအုပ်ထားပါ။': 'Now that baby is crawling, baby-proof sharp corners and cover electrical outlets.',
  'အသက် ၉–၁၄ လသား ပြုစုမှု': 'Baby & Toddler Care (Months 9–14)',
  'ပုံပြင်စာအုပ် အထူလေးများ အတူတူဖတ်ပြခြင်း၊ ဘောလုံးအပျော့လေး လှိမ့်ပေးပြီး ပြန်ယူခိုင်းခြင်း ကစားပေးပါ။': 'Read sturdy board books together and roll a soft ball back and forth.',
  'သွားစပေါက်လာပြီဖြစ်၍ နူးညံ့သော ကလေးသွားပွတ်တံဖြင့် သွားသန့်ရှင်းရေး စတင်ပေးပါ။': 'Start gentle brushing with a soft infant toothbrush as first teeth erupt.',
  'အသက် ၁ နှစ်ခွဲနှင့် အထက် ပြုစုမှု': 'Toddler Care (18+ Months)',
  'အရောင်နှင့် ပုံသဏ္ဌာန် ခွဲခြားသည့် ဘလောက်တုံးလေးများ ဆက်ကစားခြင်း၊ သီချင်းဆိုပြခြင်း ပြုလုပ်ပါ။': 'Play with shape/color sorting blocks and sing interactive action songs together.',
  'နေ့စဉ် အာဟာရမျှတသော ထမင်းဟင်းနှင့် အသီးအနှံများ ကျွေးမွေးပါ။': 'Serve balanced daily family meals with vegetables, proteins, and fresh fruits.',
  'အာရုံခံစားမှုများ ပြောင်းလဲချိန် (Leap 1)': 'Changing Sensations (Leap 1)',
  'ပတ်ဝန်းကျင် အလင်း/အသံများကို ပိုသိလာ၍ ဂျီကျတတ်ပါသည်။ ပွေ့ဖက်နှစ်သိမ့်ပေးပါ။': 'Baby becomes more aware of lights and sounds and may be extra fussy. Offer extra cuddles.',
  'ပုံစံများကို မှတ်မိစပြုချိန် (Leap 2)': 'Recognizing Patterns (Leap 2)',
  'လက်ချောင်းလေးများကို စူးစမ်းလာပြီး မိခင်အနား ပိုကပ်တတ်ပါသည်။': 'Baby discovers their hands/fingers and seeks extra closeness and comfort.',
  'ချောမွေ့သော လှုပ်ရှားမှုများ (Leap 3)': 'Smooth Transitions (Leap 3)',
  'ခေါင်းနှင့် ခြေလက် လှုပ်ရှားမှု ပိုသွက်လာပြီး အိပ်ချိန် အနည်းငယ် ပြောင်းလဲနိုင်ပါသည်။': 'Head and limb movements become smoother; sleep schedules may temporarily shift.',
  'အဖြစ်အပျက်များကို ဆက်စပ်သိမြင်ချိန် (Leap 4)': 'Events & Sequences (Leap 4)',
  'အရုပ်လှမ်းယူခြင်း၊ အသံတုပြုခြင်းများ စတင်လာပြီး ညဘက် နိုးတတ်ပါသည်။': 'Reaching for toys and babbling begin; night wakings may temporarily increase.',
  'အကွာအဝေးနှင့် ဆက်နွှယ်မှု သိမြင်ချိန် (Leap 5)': 'Relationships & Distance (Leap 5)',
  'မေမေ/ဖေဖေ ခွဲခွာသွားမည်ကို စိုးရိမ်စိတ် (Separation Anxiety) စတင်တတ်ပါသည်။': 'Baby realizes physical distance and may begin showing separation anxiety.',
  'အမျိုးအစားခွဲခြား သိမြင်ချိန် (Leap 6)': 'Categories & Sorting (Leap 6)',
  'အစားအစာနှင့် အရုပ်များကို ခွဲခြားစူးစမ်းလာပြီး စိတ်ဆတ်တတ်ပါသည်။': 'Baby begins categorizing foods, objects, and textures and may get frustrated easily.',
  'အစီအစဉ်တကျ လုပ်ဆောင်တတ်ချိန် (Leap 7)': 'Sequences & Putting Together (Leap 7)',
  'အရာဝတ္ထုများကို နေရာချခြင်း၊ စကားလုံးများ နားလည်စပြုခြင်း ဖြစ်ပေါ်ပါသည်။': 'Baby enjoys stacking/nesting objects and begins understanding simple words.',
  'မွေးကင်းစ – ၁ လအထိ (Newborn 0–1 Month)': 'Newborn (0–1 Month)',
  'တစ်နေ့ ၁၅–၁၈ နာရီ (၂–၃ နာရီခြား တစ်ကြိမ် နို့စို့ရန် နိုးတတ်သည်)။ ညဘက်တွင် ပက်လက်အနေအထား (Back to Sleep) ဖြင့်သာ အိပ်စက်စေပါ။': '15–18 hrs/day (waking every 2–3 hrs to feed). Always place baby on their back to sleep.',
  'မွေးပြီး ၁ နာရီအတွင်း နို့ဦးရည် (Colostrum) စတိုက်ပါ။ မိခင်နို့ တစ်မျိုးတည်းသာ (Exclusive Breastfeeding) တစ်နေ့ ၈–၁၂ ကြိမ် တိုက်ပါ။ ရေ၊ ပျားရည်နှင့် အခြားအရည် လုံးဝမတိုက်ရပါ။': 'Start colostrum within 1 hour of birth. Exclusive breastfeeding 8–12 times/day. Never give water, honey, or other fluids.',
  'ကလေးမျက်နှာနှင့် ၈–၁၂ လက်မအကွာမှ မျက်လုံးချင်းဆုံ၍ ညင်သာစွာ စကားပြောပေးပါ။ အသားချင်းထိတွေ့မှု (Skin-to-Skin) များများပေးပြီး နိုးနေချိန် တစ်နေ့ ၂–၃ ကြိမ် (တစ်ကြိမ် ၃–၅ မိနစ်) မှောက်လျက်လေ့ကျင့်ခန်း (Tummy Time) စတင်ပါ။': 'Make eye contact 8–12 inches away and talk softly. Practice frequent skin-to-skin and 2–3 short Tummy Time sessions (3–5 mins) while awake.',
  'ချက်ကြိုးခြောက်သည်အထိ သန့်ရှင်းခြောက်သွေ့အောင် ထားပါ (မည်သည့်အမှုန့်မျှ မသိပ်ပါနှင့်)။ အိပ်ရာထဲတွင် ခေါင်းအုံးအမြင့်၊ စောင်အထူနှင့် အရုပ်များ မထားပါနှင့်။ မွေးစ BCG နှင့် HepB ကာကွယ်ဆေး ထိုးနှံပါ။': 'Keep umbilical cord dry without powders. Keep pillows, heavy blankets, and toys out of the crib. Get birth BCG and HepB vaccines.',
  'ကိုယ်အပူချိန် 100.4°F (38°C) အထက်တက်ခြင်း၊ ကိုယ်အေးစက်ခြင်း၊ နို့မစို့နိုင်ခြင်း၊ မွေးပြီး ၂၄ နာရီအတွင်း အသားဝါခြင်း သို့မဟုတ် တစ်နေ့ ဆီး ၆ ကြိမ်အောက် နည်းခြင်း ဖြစ်ပါက ဆေးရုံအမြန်ပြပါ။': 'Seek urgent medical care for fever ≥ 100.4°F (38°C), hypothermia, poor feeding, jaundice within 24 hrs of birth, or < 6 wet diapers/day.',
  'အသက် ၁ လ – ၃ လ (1–3 Months)': '1–3 Months',
  'တစ်နေ့ ၁၄–၁၆ နာရီ (ညဘက် ဆက်တိုက်အိပ်ချိန် ၄–၅ နာရီခန့် စတင်ရရှိလာပါမည်)။ နိုးနေနိုင်ချိန် (Wake Window) ၆၀–၉၀ မိနစ်ခန့်သာ ရှိသဖြင့် မျက်လုံးပွတ်/သမ်းလျှင် ချက်ချင်းသိပ်ပါ။': '14–16 hrs/day (longer 4–5 hr night stretches begin). Wake windows are 60–90 mins—put baby down at first sleepy cues.',
  'မိခင်နို့ သို့မဟုတ် ဖော်မြူလာနို့ တစ်ကြိမ်လျှင် 90–120 ml ခန့် (တစ်နေ့ ၇–၉ ကြိမ်) တိုက်ကျွေးပါ။ နို့တိုက်ပြီးတိုင်း ကျောလေးပုတ်၍ လေထုတ်ပေးပါ (Burping)။': 'Feed breastmilk or 90–120 ml formula 7–9 times/day. Always burp baby gently after every feed.',
  'နေ့စဉ် Tummy Time ကို တစ်နေ့ ၁၀–၁၅ မိနစ်ခန့် တိုးပေးပါ။ အဖြူအမည်း/အရောင်တောက်သော အရုပ်လေးများ ဘယ်/ညာ ရွှေ့ပြကစားခြင်းနှင့် ပြုံးပြစကားပြောခြင်း (Social Smile) ပြုလုပ်ပါ။': 'Build up to 10–15 mins of daily Tummy Time. Track high-contrast toys side-to-side and encourage social smiles.',
  'ကလေးကို ကုတင်/ဆိုဖာပေါ်တွင် တစ်ယောက်တည်း လုံးဝမထားခဲ့ပါနှင့်။ အသက် ၂ လပြည့် ကာကွယ်ဆေး (Penta-1, OPV-1, PCV-1, Rota-1) မပျက်မကွက် ထိုးနှံပါ။': 'Never leave baby unattended on a bed or sofa. Complete 2-month vaccinations (Penta-1, OPV-1, PCV-1, Rota-1) on schedule.',
  'အသံကျယ်လောင်သော်လည်း တုံ့ပြန်မှုမရှိခြင်း၊ ၂ လကျော်သည်အထိ မျက်လုံးချင်း မဆုံ/မပြုံးပြခြင်း၊ ကိုယ်လက်ပျော့ခွေလွန်းခြင်း ရှိပါက ဆရာဝန်ပြပါ။': 'Consult a doctor if baby does not react to loud sounds, lacks eye contact/smiles past 2 months, or seems unusually floppy.',
  'အသက် ၃ လ – ၆ လ (3–6 Months)': '3–6 Months',
  'တစ်နေ့ ၁၂–၁၅ နာရီ (နေ့ခင်း ၃ ကြိမ်ခန့် တစ်ရေးအိပ် + ညအိပ်ချိန် ပိုမှန်လာပါမည်)။ ၄ လဝန်းကျင်တွင် အိပ်စက်မှုပုံစံ ပြောင်းလဲခြင်း (4-Month Sleep Regression) ခေတ္တဖြစ်တတ်ပါသည်။': '12–15 hrs/day (about 3 daytime naps + steadier night sleep). Temporary 4-month sleep regression is common.',
  'မိခင်နို့ တစ်မျိုးတည်းသာ ဆက်တိုက်ပါ (တစ်ကြိမ် 120–180 ml ခန့်)။ ၆ လမပြည့်မီ ဖြည့်စွက်စာ စောမကျွေးသင့်သေးပါ (ခေါင်းခိုင်ခြင်း၊ မှီမပါဘဲ ထိုင်နိုင်ခြင်း၊ လျှာဖြင့် ပြန်မတွန်းထုတ်ခြင်း စသည့် အဆင်သင့်လက္ခဏာများ စောင့်ကြည့်ပါ)။': 'Continue exclusive milk feeds (120–180 ml/feed). Wait until 6 months and readiness signs (head control, sitting with support, loss of tongue-thrust) before solids.',
  'Tummy Time ကို တစ်နေ့ စုစုပေါင်း မိနစ် ၂၀–၃၀ အထိ တိုးပေးပါ။ ခြူသံမြည်သော အရုပ်များ လှမ်းကိုင်စေခြင်း၊ ပက်လက်မှ မှောက်လျက် လှိမ့်စေခြင်းနှင့် မှန်ထဲကြည့်စေခြင်း လေ့ကျင့်ပါ။': 'Increase Tummy Time to 20–30 mins/day total. Practice reaching for rattles, rolling over, and mirror play.',
  'ကလေး စတင်လှိမ့်တတ်ပြီဖြစ်၍ အိပ်ရာဘေး အကာအရံများ စစ်ဆေးပါ (Swaddle အနှီးထုပ်ခြင်းကို ရပ်တန့်ပါ)။ ပါးစပ်ထဲ ဝင်နိုင်သော အရုပ်အသေးလေးများ ဖယ်ရှားထားပါ။ ၄ လ ကာကွယ်ဆေး ထိုးပါ။': 'Stop swaddling once baby begins rolling and check crib rails. Keep small choking-hazard toys away. Complete 4-month vaccines.',
  '၄ လကျော်သည်အထိ ခေါင်းမထောင်နိုင်ခြင်း သို့မဟုတ် အရာဝတ္ထုများကို လက်ဖြင့် လှမ်းမကိုင်ခြင်း ရှိပါက စစ်ဆေးပါ။': 'Have a pediatrician evaluate if baby cannot hold head steady or reach for objects past 4 months.',
  'အသက် ၆ လ – ၉ လ (6–9 Months)': '6–9 Months',
  'တစ်နေ့ ၁၂–၁၄ နာရီ (နေ့ခင်း ၂ ကြိမ် တစ်ရေးအိပ် - မနက်ပိုင်း နှင့် နေ့လယ်ပိုင်း)။ ခွဲခွာရမှာ ကြောက်စိတ် (Separation Anxiety) စတင်တတ်၍ အိပ်ရာဝင်ချိန် ပုံမှန်ထားပေးပါ။': '12–14 hrs/day (2 naps: morning and afternoon). Keep bedtime routines consistent as separation anxiety emerges.',
  'မိခင်နို့အပြင် ဖြည့်စွက်စာ တစ်နေ့ ၂–၃ ကြိမ် စတင်ကျွေးပါ။ သံဓာတ်ကြွယ်ဝသော အစားအစာများ (အသား/ငါး ကြိတ်ချေ၊ ကြက်ဥအနှစ်၊ ပဲအမျိုးမျိုး၊ ဆန်ပြုတ်ပျော့ပျော့၊ ရွှေဖရုံသီး) ဦးစားပေးကျွေးပါ။ အစားအစာအသစ် တစ်မျိုးစီကို ၃ ရက်ခြား စမ်းကျွေးပါ။ ပျားရည်၊ ဆား၊ သကြား လုံးဝမထည့်ပါနှင့်။': 'Introduce solids 2–3 times/day alongside milk. Prioritize iron-rich foods (pureed meat/fish, egg yolk, lentils, soft rice, pumpkin). Introduce new foods 3 days apart; no honey, salt, or sugar.',
  'မှီစရာမလိုဘဲ ထိုင်နိုင်အောင် လေ့ကျင့်ပေးပါ။ မျက်နှာဖုံးကွယ်တမ်း (Peek-a-boo) ကစားခြင်း၊ အတုံးလေးများ လက်တစ်ဖက်မှ တစ်ဖက်သို့ ပြောင်းကိုင်စေခြင်းနှင့် စကားသံတုပခြင်း (Babbling) ပြုလုပ်ပါ။': 'Support independent sitting, play peek-a-boo, pass toys hand-to-hand, and encourage babbling sounds.',
  'လေးဖက်ထောက်သွားနိုင်ပြီဖြစ်၍ ပလပ်ပေါက်အဖုံးများ တပ်ဆင်ပါ၊ ကြမ်းပြင်ပေါ်ရှိ အမှိုက်၊ ဓာတ်ခဲအသေးနှင့် အစေ့အဆန်များ ရှင်းလင်းထားပါ။ သွားစပေါက်လာပါက ရေစိုဝတ်သန့်သန့်ဖြင့် သွားဖုံး/သွားလေးများကို တိုက်ပေးပါ။': 'Cover outlets and keep floors clear of small objects, button batteries, and nuts as crawling begins. Wipe erupting teeth/gums with a clean damp cloth.',
  'အစားအစာအသစ် ကျွေးပြီး အနီစက်ထွက်ခြင်း၊ နှုတ်ခမ်းရောင်ခြင်း သို့မဟုတ် အဆက်မပြတ် အန်ခြင်း ဖြစ်ပါက ဆေးခန်းပြပါ။ ၉ လအထိ မှီမပါဘဲ မထိုင်နိုင်ပါက စစ်ဆေးပါ။': 'Seek medical care for hives, lip swelling, or repeated vomiting after new foods, or if baby cannot sit unsupported by 9 months.',
  'အသက် ၉ လ – ၁၂ လ (9–12 Months)': '9–12 Months',
  'တစ်နေ့ ၁၂–၁၄ နာရီ (ညအိပ်ချိန် ၁၀–၁၁ နာရီ + နေ့ခင်း ၂ ကြိမ် တစ်ရေးအိပ်)။': '12–14 hrs/day (10–11 hrs at night + 2 daytime naps).',
  'ဖြည့်စွက်စာ တစ်နေ့ ၃ ကြိမ် + သရေစာ ၁–၂ ကြိမ် ကျွေးပါ။ လက်မနှင့် လက်ညှိုးသုံး၍ ကိုယ်တိုင်ကောက်စားနိုင်သော (Finger Foods / Pincer Grasp) အသီးပျော့ပျော့၊ ထမင်းပျော့ပျော့လေးများ ပေးပါ။ အစာစားချိန် ရေကျက်အေးကို ခွက်အဖွင့် (Open Cup) ဖြင့် စတင်သောက်ကျင့်ပေးပါ။': 'Offer 3 meals + 1–2 snacks daily. Encourage pincer-grasp finger foods (soft fruits, soft rice) and practice sips of cooled boiled water from an open cup.',
  'ပရိဘောဂများကို ကိုင်၍ မတ်တပ်ရပ်ခြင်း (Cruising)၊ လက်ခုပ်တီးခြင်း၊ တာ့တာပြခြင်း၊ ခွက်ထဲသို့ အတုံးလေးများ ထည့်ခြင်း/ထုတ်ခြင်းနှင့် စာအုပ်အထူလေးများ လှန်ကြည့်ခြင်း ကစားပေးပါ။': 'Practice cruising along furniture, clapping, waving bye-bye, putting blocks in/out of cups, and turning board book pages.',
  'စားပွဲထောင့်ချွန်များတွင် အကာတပ်ပါ၊ မီးဖိုချောင်နှင့် လှေကားထိပ်များတွင် အကာအရံတံခါး (Safety Gate) တပ်ဆင်ပါ။ ဘီးတပ်လမ်းလျှောက်လှည်း (Baby Walker) အသုံးမပြုပါနှင့်။ ၉ လ ကာကွယ်ဆေး (MR-1, JE) ထိုးနှံပါ။': 'Pad sharp table corners and install safety gates at stairs/kitchen. Avoid wheeled baby walkers. Get 9-month vaccines (MR-1, JE).',
  'နာမည်ခေါ်သော်လည်း လှည့်မကြည့်ခြင်း၊ လက်ညှိုးထိုးမပြတတ်ခြင်း၊ ကိုယ်အလေးချိန် မတိုးဘဲ လျော့ကျလာခြင်း ရှိပါက ဆရာဝန်နှင့် တိုင်ပင်ပါ။': 'Consult a doctor if baby does not respond to their name, does not point/gesture, or loses weight.',
  'အသက် ၁ နှစ် – ၁ နှစ်ခွဲ (12–18 Months)': '12–18 Months',
  'တစ်နေ့ ၁၁–၁၄ နာရီ (နေ့ခင်း တစ်ရေးအိပ်ချိန်ကို နေ့လယ်ပိုင်း ၁ ကြိမ်တည်း ၁.၅–၂.၅ နာရီခန့်သို့ ပြောင်းလဲလာပါမည်)။': '11–14 hrs/day (transitioning to a single afternoon nap of 1.5–2.5 hrs).',
  'မိသားစု ထမင်းဟင်း (အစပ်နှင့် ဆီလျှော့၍) တစ်နေ့ ၃ ကြိမ် + သရေစာ ၂ ကြိမ် စားသုံးနိုင်ပါပြီ။ နွားနို့စစ်စစ် (Whole Milk) နှင့် ရေကို ခွက်ဖြင့် တိုက်ကျွေးပါ (နို့ဘူးကို ဖြည်းဖြည်းချင်း ဖြတ်ပါ)။': 'Eat 3 low-spice, low-oil family meals + 2 snacks daily. Serve whole milk and water in a cup and gradually wean off bottles.',
  'လမ်းစလျှောက်ခြင်း၊ ဘောလုံးလှိမ့်ကစားခြင်း၊ အတုံး ၂–၃ တုံး ထပ်ဆင့်ခြင်း၊ ဇွန်းဖြင့် ကိုယ်တိုင်ခပ်စားကျင့်ခြင်းနှင့် ခန္ဓာကိုယ်အစိတ်အပိုင်းများ လက်ညှိုးထိုးပြခြင်း လေ့ကျင့်ပါ။': 'Practice walking, rolling balls, stacking 2–3 blocks, self-feeding with a spoon, and pointing to body parts.',
  'ရေပုံး၊ ရေကန်များအနီး ကလေးတစ်ယောက်တည်း မထားပါနှင့်။ ဆေးဝါးနှင့် အိမ်သုံးဓာတုပစ္စည်းများကို သော့ခတ်သိမ်းဆည်းပါ။ သွားစပေါက်ပြီဖြစ်၍ ဆန်စေ့ခန့် ဖလိုရိုက်သွားတိုက်ဆေးဖြင့် မနက်/ည သွားတိုက်ပေးပါ။': 'Never leave toddlers unattended near buckets or water. Lock away medicines and chemicals. Brush morning and night with a rice-grain smear of fluoride toothpaste.',
  '၁၈ လပြည့်သည်အထိ လမ်းမလျှောက်နိုင်သေးခြင်း၊ အဓိပ္ပာယ်ရှိသော စကားလုံး ၃–၅ လုံးမျှ မပြောနိုင်သေးခြင်း သို့မဟုတ် တတ်ပြီးသား စွမ်းရည်များ ပြန်ပျောက်သွားခြင်း ရှိပါက စစ်ဆေးပါ။': 'Evaluate if not walking by 18 months, speaking fewer than 3–5 meaningful words, or losing previously learned skills.',
  'အသက် ၁ နှစ်ခွဲ – ၂ နှစ် (18–24 Months)': '18–24 Months',
  'တစ်နေ့ ၁၁–၁၄ နာရီ (ညအိပ်ရာဝင်ချိန် ပုံမှန်သတ်မှတ်ပြီး သွားတိုက်ခြင်း၊ ပုံပြင်ဖတ်ပြခြင်းဖြင့် သိပ်ပါ)။': '11–14 hrs/day (keep a steady bedtime routine with toothbrushing and storytime).',
  'အသား၊ ငါး၊ ဥ၊ ပဲ၊ အသီးအရွက် မျှတအောင် ကျွေးပါ။ အစာစားနည်းလာတတ်သော်လည်း အတင်းအကျပ် မကျွေးဘဲ အာဟာရရှိသော အစာပမာဏ နည်းနည်းစီ မကြာခဏ ကျွေးပါ။ အချိုရည်နှင့် အသင့်စား မုန့်ထုပ်များ ရှောင်ပါ။': 'Serve balanced meats, fish, eggs, beans, and veggies. Offer small nutritious portions without force-feeding; avoid sugary drinks and packaged junk snacks.',
  'ပြေးလွှားခြင်း၊ ဘောလုံးကန်ခြင်း၊ စာရွက်ပေါ်တွင် ခဲတံဖြင့် ခြစ်ဆွဲခြင်း၊ ဟန်ဆောင်ကစားခြင်း (Pretend Play) နှင့် စကားလုံး ၂ လုံးတွဲ (ဥပမာ - "မေမေ ရေ") ပြောတတ်အောင် သင်ပေးပါ။': 'Encourage running, kicking a ball, scribbling with crayons, pretend play, and combining 2-word phrases (e.g., "Mama water").',
  'ဖုန်း/တီဗီ (Screen Time) ကို တတ်နိုင်သမျှ ရှောင်ကြဉ်ပါ (၂ နှစ်အောက် ကလေးများအတွက် Screen Time မသင့်တော်ပါ)။ စိတ်ဆိုးဂျီကျချိန် (Tantrums) စိတ်ရှည်စွာ နှစ်သိမ့်ပေးပါ။': 'Avoid screen time for children under 2 years. Respond calmly and patiently during toddler tantrums.',
  'မျက်လုံးချင်း မဆုံခြင်း၊ အခြားသူများနှင့် မဆက်ဆံဘဲ တစ်ယောက်တည်း နေလွန်းခြင်း၊ စကားလုံး ၂ လုံးတွဲ မပြောနိုင်သေးခြင်း ရှိပါက ဆရာဝန်ပြပါ (၁၈–၂၄ လ Autism Screening စစ်ဆေးသင့်သည်)။': 'Consult a pediatrician if avoiding eye contact, extreme social withdrawal, or no 2-word phrases (recommended 18–24 month autism screening).',
  'အသက် ၂ နှစ် – ၅ နှစ် (2–5 Years Preschool)': '2–5 Years (Preschool)',
  'တစ်နေ့ ၁၀–၁၃ နာရီ (ညဘက် ၁၀–၁၁ နာရီခန့် ကောင်းစွာ အိပ်စက်ရန် လိုအပ်ပါသည်)။': '10–13 hrs/day (including 10–11 hrs of solid nighttime sleep).',
  'မိသားစုနှင့်အတူ ထမင်းဝိုင်းတွင် ကိုယ်တိုင်ဇွန်းဖြင့် စားသုံးစေပါ။ နေ့စဉ် အသီးအရွက်၊ ပရိုတင်းနှင့် ရေလုံလောက်စွာ တိုက်ကျွေးပါ။': 'Eat together at the family table with self-feeding. Ensure daily vegetables, protein, and plenty of water.',
  'အရောင်နှင့် ပုံသဏ္ဌာန် ခွဲခြားခြင်း၊ ပုံပြင်ပြန်ပြောခိုင်းခြင်း၊ အိမ်သာတက်ကျင့်ပေးခြင်း (Potty Training) နှင့် အခြားကလေးများနှင့် အတူတကွ မျှဝေကစားခြင်း (Cooperative Play) လေ့ကျင့်ပါ။': 'Practice colors/shapes, storytelling, potty training, and cooperative play with peers.',
  'မနက်/ည ဖလိုရိုက်ပါသော ကလေးသွားတိုက်ဆေး (ပဲစေ့ခန့်) ဖြင့် သွားတိုက်ပေးပါ။ လမ်းဖြတ်ကူးရာတွင် လက်ကိုမြဲမြဲဆွဲထားပါ။ ဖုန်း/တီဗီ ကြည့်ချိန်ကို တစ်နေ့ ၁ နာရီထက် မပိုစေရပါ။': 'Brush twice daily with a pea-sized amount of fluoride toothpaste. Hold hands crossing streets and limit screen time to ≤ 1 hr/day.',
  'စကားပြောရာတွင် မိသားစုပင် နားမလည်နိုင်လောက်အောင် မပီသလွန်းခြင်း၊ အမြင်အာရုံ သို့မဟုတ် အကြားအာရုံ အားနည်းသည့် လက္ခဏာများ ရှိပါက စစ်ဆေးပါ။': 'Have speech, vision, or hearing evaluated if speech is unclear even to family or sensory difficulties are noticed.'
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
    out = out
      .replace(/တစ်ကြိမ်/g, 'per dose')
      .replace(/အသက်\s*၃\s*လအောက်/g, 'Under Age 3 Months')
      .replace(/(\d+)\s*ထုပ်/g, '$1 Pack')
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
      .replace(/(\d+(?:\.\d+)?)\s*ကြယ်/g, '$1 stars');

    for (const [myKey, enVal] of SORTED_EN_PHRASE_ENTRIES) {
      if (myKey.length < 2) continue;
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
      .replace(/။/g, '.')
      .replace(/၊/g, ',')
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

    // If new Burmese text was injected into an existing text node while in EN mode, update _origText
    if (/[\u1000-\u109F]/.test(trimmed)) {
      node._origText = trimmed;
    } else if (!node._origText) {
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
    const cur = opt.textContent.trim();
    if (/[\u1000-\u109F]/.test(cur) || !opt._origOptText) {
      opt._origOptText = cur;
    }
    const orig = opt._origOptText;
    opt.textContent = isEn ? translateToEnglishText(orig) : orig;
  });

  document.querySelectorAll('input[placeholder], textarea[placeholder]').forEach(inp => {
    const cur = inp.getAttribute('placeholder') || '';
    if (/[\u1000-\u109F]/.test(cur) || !inp._origPlaceholder) {
      inp._origPlaceholder = cur;
    }
    const orig = inp._origPlaceholder;
    if (isEn) {
      inp.setAttribute('placeholder', EN_PLACEHOLDER_MAP[orig] || translateToEnglishText(orig));
    } else {
      inp.setAttribute('placeholder', orig);
    }
  });

  document.querySelectorAll('[title], [aria-label]').forEach(el => {
    ['title', 'aria-label'].forEach(attr => {
      if (!el.hasAttribute(attr)) return;
      const cur = el.getAttribute(attr) || '';
      const cacheKey = '_orig_' + attr;
      if (/[\u1000-\u109F]/.test(cur) || !el[cacheKey]) {
        el[cacheKey] = cur;
      }
      const orig = el[cacheKey];
      el.setAttribute(attr, isEn ? translateToEnglishText(orig) : orig);
    });
  });
}

// Wrap native alert, confirm, and showToast so messages auto-translate in English mode
(function installBilingualDialogWrappers() {
  if (window.__bilingualDialogsInstalled) return;
  window.__bilingualDialogsInstalled = true;
  const _origAlert = window.alert ? window.alert.bind(window) : null;
  const _origConfirm = window.confirm ? window.confirm.bind(window) : null;
  if (_origAlert) {
    window.alert = function(msg) {
      const text = (store?.settings?.lang === 'en' && typeof msg === 'string') ? translateToEnglishText(msg) : msg;
      return _origAlert(text);
    };
  }
  if (_origConfirm) {
    window.confirm = function(msg) {
      const text = (store?.settings?.lang === 'en' && typeof msg === 'string') ? translateToEnglishText(msg) : msg;
      return _origConfirm(text);
    };
  }
  const wrapToastWhenReady = () => {
    if (typeof window.showToast === 'function' && !window.showToast.__bilingualWrapped) {
      const _origToast = window.showToast;
      const wrapped = function(msg, ...rest) {
        const text = (store?.settings?.lang === 'en' && typeof msg === 'string') ? translateToEnglishText(msg) : msg;
        return _origToast.call(this, text, ...rest);
      };
      wrapped.__bilingualWrapped = true;
      window.showToast = wrapped;
    }
  };
  wrapToastWhenReady();
  document.addEventListener('DOMContentLoaded', wrapToastWhenReady);
  setTimeout(wrapToastWhenReady, 300);
})();
