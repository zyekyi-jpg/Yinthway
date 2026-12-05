// ===== js/modules-v18.3.js: WHO Pneumonia 60s Breath Counter, Micronutrient/Deworming Tracker & Room Temp TOG Dressing Guide =====

let breathTimerInterval = null;
let breathSecondsLeft = 60;
let breathTapCount = 0;
let breathRunning = false;

function resetBreathCounter() {
  if (breathTimerInterval) {
    clearInterval(breathTimerInterval);
    breathTimerInterval = null;
  }
  breathSecondsLeft = 60;
  breathTapCount = 0;
  breathRunning = false;
  const tEl = document.getElementById('breathTimerDisplay');
  const cEl = document.getElementById('breathCountDisplay');
  const rEl = document.getElementById('breathResultBox');
  if (tEl) tEl.textContent = '60s';
  if (cEl) cEl.textContent = '0 ကြိမ်';
  if (rEl) rEl.innerHTML = '';
}

function tapBreathCounter() {
  if (!breathRunning && breathSecondsLeft === 60) {
    breathRunning = true;
    breathTimerInterval = setInterval(() => {
      breathSecondsLeft--;
      const tEl = document.getElementById('breathTimerDisplay');
      if (tEl) tEl.textContent = breathSecondsLeft + 's';
      if (breathSecondsLeft <= 0) {
        clearInterval(breathTimerInterval);
        breathTimerInterval = null;
        breathRunning = false;
        evaluateBreathRateResult();
      }
    }, 1000);
  }
  if (breathSecondsLeft > 0) {
    breathTapCount++;
    const cEl = document.getElementById('breathCountDisplay');
    if (cEl) cEl.textContent = breathTapCount + ' ကြိမ်';
  }
}

function evaluateBreathRateResult() {
  const rEl = document.getElementById('breathResultBox');
  if (!rEl) return;
  const child = typeof getActiveChild === 'function' ? getActiveChild() : null;
  const ageM = child && typeof getAgeInMonths === 'function' ? getAgeInMonths(child.dob) : 6;
  let threshold = 50;
  let ageGroupLabel = '၂ လ မှ ၁၂ လအတွင်း';
  if (ageM < 2) {
    threshold = 60;
    ageGroupLabel = '၂ လအောက် မွေးကင်းစ';
  } else if (ageM >= 12) {
    threshold = 40;
    ageGroupLabel = '၁ နှစ် မှ ၅ နှစ်အတွင်း';
  }

  if (breathTapCount >= threshold) {
    rEl.innerHTML = `<div class="alert-red">🚨 <strong>အသက်ရှူနှုန်း မြန်နေပါသည် (${breathTapCount} ကြိမ်/မိနစ်)!</strong><br/>${ageGroupLabel} အတွက် WHO စံနှုန်း (${threshold} ကြိမ်/မိနစ်) ထက် ကျော်လွန်နေပါသည်။ အဆုတ်ရောင်ရောဂါ (Pneumonia) လက္ခဏာ ဖြစ်နိုင်သဖြင့် ဆေးရုံ/ဆေးခန်းသို့ ချက်ချင်းပြသပါ။</div>`;
  } else {
    rEl.innerHTML = `<div class="alert-green">✅ <strong>အသက်ရှူနှုန်း ပုံမှန်ဖြစ်ပါသည် (${breathTapCount} ကြိမ်/မိနစ်)</strong><br/>${ageGroupLabel} အတွက် ပုံမှန်နှုန်း (${threshold} ကြိမ်/မိနစ် အောက်) အတွင်း ရှိပါသည်။ ရင်ဘတ်ချိုင့်ဝင်ခြင်း ရှိ/မရှိ ဆက်လက်စောင့်ကြည့်ပါ။</div>`;
  }
}

function addMicronutrientLog() {
  const child = typeof getActiveChild === 'function' ? getActiveChild() : null;
  if (!child) {
    if (typeof showToast === 'function') showToast('⚠️ ကလေးအချက်အလက် အရင်ရွေးပါ');
    return;
  }
  const type = document.getElementById('microType')?.value || 'Vitamin A (ဗီတာမင် A)';
  const date = document.getElementById('microDate')?.value || (typeof getLocalDateStr === 'function' ? getLocalDateStr() : new Date().toISOString().slice(0, 10));
  const note = document.getElementById('microNote')?.value.trim() || '';

  const dObj = new Date(date);
  if (!isNaN(dObj.getTime())) {
    dObj.setMonth(dObj.getMonth() + (type.includes('Iron') ? 1 : 6));
  }
  const nextDue = !isNaN(dObj.getTime()) ? dObj.toISOString().slice(0, 10) : '';

  child.micronutrientLogs = child.micronutrientLogs || [];
  child.micronutrientLogs.unshift({
    id: 'mic_' + Date.now(),
    type,
    date,
    nextDue,
    note
  });
  if (typeof saveStore === 'function') saveStore();
  const noteEl = document.getElementById('microNote');
  if (noteEl) noteEl.value = '';
  renderMicronutrientLogs();
  if (typeof showToast === 'function') showToast(`💊 ${type} မှတ်တမ်း သိမ်းဆည်းပြီးပါပြီ`);
}

function deleteMicronutrientLog(id) {
  const child = typeof getActiveChild === 'function' ? getActiveChild() : null;
  if (!child) return;
  child.micronutrientLogs = (child.micronutrientLogs || []).filter(m => m.id !== id);
  if (typeof saveStore === 'function') saveStore();
  renderMicronutrientLogs();
}

function renderMicronutrientLogs() {
  const box = document.getElementById('micronutrientList');
  if (!box) return;
  const child = typeof getActiveChild === 'function' ? getActiveChild() : null;
  const list = child?.micronutrientLogs || [];
  if (list.length === 0) {
    box.innerHTML = '<div style="font-size:0.78rem; color:var(--muted);">မှတ်တမ်း မရှိသေးပါ (အသက် ၆ လပြည့်လျှင် Vitamin A စတင်မှတ်သားနိုင်ပါသည်)။</div>';
    return;
  }
  box.innerHTML = list.map(m => `
    <div class="list-item">
      <div>
        <div style="font-weight:700; font-size:0.83rem;">💊 ${m.type}</div>
        <div style="font-size:0.74rem; color:var(--muted);">တိုက်သည့်ရက်: <strong>${m.date}</strong>${m.nextDue ? ` | နောက်တစ်ကြိမ်: <span style="color:var(--primary); font-weight:700;">${m.nextDue}</span>` : ''}${m.note ? ` (${m.note})` : ''}</div>
      </div>
      <button type="button" class="btn-sm" style="background:#fee2e2; color:var(--danger);" onclick="deleteMicronutrientLog('${m.id}')">ဖျက်</button>
    </div>
  `).join('');
}

const ROOM_DRESSING_GUIDE = {
  "18": "🧥 <strong>16°C – 19°C (အေးမြသောအခန်း · 2.5 TOG):</strong> အတွင်းခံ Bodysuit လက်ရှည် + ခြေအိတ်ပါ ညအိပ်ဝတ်စုံအထူ (Sleepsuit) + 2.5 TOG အိပ်အိတ် (Sleep Sack) ဝတ်ပေးပါ။ မျက်နှာပေါ် စောင်အုပ်မိခြင်း မရှိစေရန် ဂရုစိုက်ပါ။",
  "21": "👕 <strong>20°C – 22°C (သင့်တင့်အေးမြ · 1.5–2.0 TOG):</strong> ချည်သား Bodysuit လက်တို + ညအိပ်ဝတ်စုံ လက်ရှည် + ပါးလွှာသော ချည်စောင်/အိပ်အိတ် ဝတ်ပေးပါ။",
  "24": "👚 <strong>23°C – 25°C (ပုံမှန် Aircon အခန်း · 1.0 TOG):</strong> ချည်သား အင်္ကျီလက်ရှည်ပါးပါး နှင့် ဘောင်းဘီရှည် (သို့မဟုတ် Romper) တစ်ထပ်သာ ဝတ်ပေးပါ။ Aircon လေတိုက်ရိုက် မထိစေရန် ဂရုစိုက်ပါ။",
  "27": "🩳 <strong>26°C – 28°C (နွေးသောရာသီ · 0.5 TOG):</strong> ချည်သား စွပ်ကျယ်/လက်တို နှင့် ဘောင်းဘီတို ပါးပါးသာ ဝတ်ပေးပါ။ စောင်ထူထူ မခြုံပါနှင့်။",
  "30": "☀️ <strong>29°C နှင့်အထက် (ပူအိုက်သောရာသီ · 0.2 TOG):</strong> အလွန်ပါးလွှာသော ချည်သားစွပ်ကျယ် သို့မဟုတ် ဒိုက်ပါတစ်ထည်တည်းဖြင့် ထားနိုင်ပါသည်။ လည်ပင်းဂုတ်ပိုး ချွေးစို/မစို မကြာခဏ စမ်းကြည့်ပါ (SIDS အပူလွန်ကဲမှု ကာကွယ်ရန်)။"
};

function evaluateRoomTempDressing() {
  const temp = document.getElementById('roomTempSelect')?.value || '24';
  const ctx = document.getElementById('sleepContextSelect')?.value || 'aircon';
  const box = document.getElementById('roomTempDressingResult');
  if (!box) return;
  const extra = ctx === 'aircon'
    ? '<br/><span style="font-size:0.76rem; color:var(--muted);">❄️ Aircon/ပန်ကာ ဖွင့်ထားပါက လေကြောင်းကို ကလေးကိုယ်ပေါ် တိုက်ရိုက်မကျစေဘဲ နံရံဘက်သို့ လှည့်ထားပါ။</span>'
    : '<br/><span style="font-size:0.76rem; color:var(--muted);">🌬️ ပြတင်းပေါက် လေဝင်လေထွက် ကောင်းမွန်ပါစေ၊ ခြင်ထောင် လုံခြုံစွာ ချထားပါ။</span>';
  box.innerHTML = (ROOM_DRESSING_GUIDE[temp] || ROOM_DRESSING_GUIDE["24"]) + extra;
}

window.addEventListener('DOMContentLoaded', () => {
  const md = document.getElementById('microDate');
  if (md && !md.value) md.value = new Date().toISOString().slice(0, 10);
  renderMicronutrientLogs();
  evaluateRoomTempDressing();
});
