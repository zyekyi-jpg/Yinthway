// ===== v11.0: Twin Comparison Table & Smart 7-Day Routine Builder =====
function renderTwinComparisonAndRoutine() {
  const child = getActiveChild();
  const isEn = store.settings?.lang === 'en';
  const compBox = document.getElementById('twinComparisonTableBox');
  if (compBox) {
    if (store.children.length <= 1) {
      compBox.innerHTML = `<div style="font-size:0.8rem; color:var(--muted);">${isEn ? 'Add 2 or more children to view side-by-side growth & feeding comparison.' : 'ကလေး ၂ ဦးနှင့်အထက် ရှိပါက ကြီးထွားမှုနှင့် နို့သောက်နှုန်း နှိုင်းယှဉ်ဇယားကို ဤနေရာတွင် ပြသပေးပါမည်။'}</div>`;
    } else {
      const today = getLocalDateStr();
      const rows = store.children.map(c => {
        const lastG = (c.growthLogs || []).slice(-1)[0];
        const todayLogs = (c.dailyLogs || []).filter(l => l.time.startsWith(today));
        const feeds = todayLogs.filter(l => l.type.includes('နို့')).length;
        const sleepM = todayLogs.reduce((acc, l) => acc + (l.sleepMin || 0), 0);
        return `<tr>
          <td><strong>${escapeHTML(c.name)}</strong></td>
          <td>${lastG && lastG.weight != null ? formatWeight(lastG.weight) : '-'}</td>
          <td>${feeds} ${isEn ? 'feeds' : 'ကြိမ်'}</td>
          <td>${(sleepM / 60).toFixed(1)} hr</td>
        </tr>`;
      }).join('');
      compBox.innerHTML = `<table style="width:100%; border-collapse:collapse; font-size:0.8rem;">
        <tr style="background:var(--primary-light);">
          <th style="padding:5px; text-align:left;">${isEn ? 'Child' : 'ကလေးအမည်'}</th>
          <th style="padding:5px; text-align:left;">${isEn ? 'Weight' : 'ကိုယ်အလေးချိန်'}</th>
          <th style="padding:5px; text-align:left;">${isEn ? 'Today Feeds' : 'ယနေ့နို့'}</th>
          <th style="padding:5px; text-align:left;">${isEn ? 'Today Sleep' : 'ယနေ့အိပ်ချိန်'}</th>
        </tr>${rows}
      </table>`;
    }
  }

  const routBox = document.getElementById('smartRoutineBox');
  if (routBox && child) {
    const logs = child.dailyLogs || [];
    const feedLogs = logs.filter(l => l.type.includes('နို့')).slice(0, 14);
    let avgGapHrs = 3.0;
    if (feedLogs.length >= 2) {
      let totalDiff = 0, cnt = 0;
      for (let i = 0; i < feedLogs.length - 1; i++) {
        const t1 = new Date(feedLogs[i].time.replace(' ', 'T')).getTime();
        const t2 = new Date(feedLogs[i+1].time.replace(' ', 'T')).getTime();
        const diffH = (t1 - t2) / 3600000;
        if (diffH > 0.5 && diffH < 8) { totalDiff += diffH; cnt++; }
      }
      if (cnt > 0) avgGapHrs = +(totalDiff / cnt).toFixed(1);
    }
    const ageM = getAgeInMonths(child.dob);
    const wakeWin = ageM < 3 ? '1 – 1.5 hrs' : (ageM < 6 ? '1.5 – 2.5 hrs' : (ageM < 12 ? '2.5 – 3.5 hrs' : '4 – 5 hrs'));
    routBox.innerHTML = isEn
      ? `<strong>⏰ Suggested Schedule for ${escapeHTML(child.name)}:</strong> Feed every <strong>~${avgGapHrs} hrs</strong> based on recent logs. Recommended awake window between naps: <strong>${wakeWin}</strong>.`
      : `<strong>⏰ ${escapeHTML(child.name)} အတွက် အကြံပြု အချိန်ဇယား:</strong> လွန်ခဲ့သော ရက်များ၏ မှတ်တမ်းအရ ပျမ်းမျှ <strong>${avgGapHrs} နာရီခြား</strong> တစ်ကြိမ် နို့တိုက်သင့်ပြီး၊ တစ်ရေးအိပ်ချိန် တစ်ခုနှင့်တစ်ခုကြား နိုးနေချိန် (Awake Window) <strong>${wakeWin}</strong> ခန့် ထားသင့်ပါသည်။`;
  }
}

// ===== v11.0: Hand-Me-Down & Baby Gear Inventory =====
const BABY_RECIPES_DATA = [
  { age: '6–8 လ (6–8M)', title: 'ရွှေဖရုံသီးနှင့် ဆန်ပြုတ်ပျော့ (Pumpkin Rice Puree)', desc: 'ဆန်နို့ဆီဗူး ၁/၄ ခွက်ကို ရေဖြင့် နူးအိအောင်ပြုတ်ပြီး ပြုတ်ပြီးသား ရွှေဖရုံသီး ၂ တုံးနှင့် ရောကြိတ်ကျွေးပါ။ ဆား/သကြား မထည့်ရ။' },
  { age: '8–10 လ (8–10M)', title: 'ကြက်ဥအနှစ်နှင့် အာလူးထောင်း (Egg Yolk & Potato Mash)', desc: 'ကျက်အောင်ပြုတ်ထားသော ကြက်ဥအနှစ် တစ်ဝက်နှင့် ပြုတ်ပြီးသား အာလူးကို မိခင်နို့ (သို့) ရေနွေးအနည်းငယ်ဖြင့် ချေကျွေးပါ။' },
  { age: '10–12 လ (10–12M)', title: 'ငါးအသားလွှာနှင့် ဟင်းနုနွယ် ထမင်းပျော့ (Fish & Spinach Soft Rice)', desc: 'အရိုးစင်အောင်နွှင်ထားသော ငါးပြုတ်၊ ဟင်းနုနွယ်ရွက်နုပ်နုပ်စင်းနှင့် ထမင်းပျော့ကို သံလွင်ဆီ ၂ စက်ခန့်ထည့်၍ ကျွေးပါ။' },
  { age: '12–24 လ (12–24M)', title: 'ကြက်သားနှင့် မုန်လာဥနီ ခေါက်ဆွဲပြုတ် (Chicken Carrot Noodle Soup)', desc: 'ကြက်သားနုပ်နုပ်စင်း၊ မုန်လာဥနီအတုံးသေးလေးများနှင့် ဂျုံခေါက်ဆွဲပျော့ပျော့ကို အချိုမှုန့်မပါဘဲ ပြုတ်ကျွေးပါ။' }
];
function stopStoryPlayback() {}
function switchLibraryTab() {
  renderRecipeStoryLibrary();
}

function renderRecipeStoryLibrary() {
  const box = document.getElementById('recipeStoryContainer');
  if (!box) return;
  box.innerHTML = BABY_RECIPES_DATA.map(r => `
    <div class="guide-card" style="margin-bottom:8px;">
      <div style="font-weight:700; color:var(--primary);">${r.age} · ${r.title}</div>
      <div style="margin-top:3px;">${r.desc}</div>
    </div>
  `).join('');
}

// ===== v11.0: Weight-Based Paracetamol Safe Dose Calculator =====
function calculateSafeMedDose() {
  const wInput = document.getElementById('doseWeightKg');
  const child = getActiveChild();
  if (wInput && !wInput.value && child && child.growthLogs && child.growthLogs.length > 0) {
    const lastW = child.growthLogs.slice().reverse().find(g => g.weight != null);
    if (lastW) wInput.value = lastW.weight;
  }
  const box = document.getElementById('safeDoseResultBox');
  if (!box) return;
  const ageM = child ? getAgeInMonths(child.dob) : 6;
  if (child && ageM < 3) {
    box.innerHTML = '<div class="alert-red">🚨 <strong>အသက် ၃ လအောက် အရေးကြီးသတိပေးချက်:</strong> အသက် ၃ လအောက် ကလေးငယ်များကို ဆရာဝန်ညွှန်ကြားချက်မပါဘဲ အဖျားကျဆေး လုံးဝမတိုက်ရပါ။ ကိုယ်ပူပါက ဆေးရုံ/ဆရာဝန် ချက်ချင်းပြပါ။</div>';
    return;
  }
  const kg = parseFloat(wInput?.value) || 0;
  if (kg <= 0) {
    box.innerHTML = 'ကိုယ်အလေးချိန် (3 kg – 45 kg) ထည့်သွင်းပါက စံနှုန်း Paracetamol ဆေးပမာဏနှင့် ၂၄ နာရီ အများဆုံးတိုက်ခွင့်ကို တွက်ချက်ပေးပါမည်။';
    return;
  }
  if (kg < 3 || kg > 45) {
    box.innerHTML = '<div class="alert-red">⚠️ ကိုယ်အလေးချိန် တန်ဖိုး မှားယွင်းနေနိုင်ပါသည် (3 kg မှ 45 kg အတွင်းသာ ထည့်သွင်းပါ)။</div>';
    return;
  }
  const strength = parseFloat(document.getElementById('doseMedType')?.value) || 120;
  const minMg = +(kg * 10).toFixed(0);
  const maxMg = +(kg * 15).toFixed(0);
  const max24hMg = +(kg * 60).toFixed(0);
  const unitVol = strength === 100 ? 1 : 5;
  const minMl = +((minMg / strength) * unitVol).toFixed(1);
  const maxMl = +((maxMg / strength) * unitVol).toFixed(1);
  const max24hMl = +((max24hMg / strength) * unitVol).toFixed(1);
  box.innerHTML = `💊 <strong>တစ်ကြိမ်တိုက်ရန် စံနှုန်းပမာဏ (${kg} kg အတွက်):</strong> <strong>${minMl} ml မှ ${maxMl} ml</strong> (${minMg}–${maxMg} mg)<br>⏳ <strong>အကြိမ်ရေ:</strong> ၄ မှ ၆ နာရီခြား တစ်ကြိမ် (၂၄ နာရီအတွင်း အများဆုံး ၄ ကြိမ် / စုစုပေါင်း <strong>${max24hMl} ml [${max24hMg} mg]</strong> ထက် မကျော်ရပါ)။<br><em style="color:var(--danger);">⚠️ ဆေးမတိုက်မီ ဆရာဝန်နှင့် အမြဲတိုင်ပင်အတည်ပြုပါ။</em>`;
}
function changeCalendarMonth(delta) {
  calendarCursorDate = new Date(calendarCursorDate.getFullYear(), calendarCursorDate.getMonth() + delta, 1);
  renderMonthlyCalendar();
}

function selectCalendarDay(dateStr) {
  selectedCalendarDayStr = dateStr;
  const filterInput = document.getElementById('dailyFilterDate');
  if (filterInput) {
    filterInput.value = dateStr;
  }
  renderDaily();
}

function renderMonthlyCalendar() {
  const grid = document.getElementById('monthlyCalendarGrid');
  const label = document.getElementById('calendarMonthLabel');
  const detailBox = document.getElementById('calendarDayDetailBox');
  const child = getActiveChild();
  if (!grid || !child) return;

  const year = calendarCursorDate.getFullYear();
  const month = calendarCursorDate.getMonth();
  const monthNamesEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  if (label) label.textContent = `${monthNamesEn[month]} ${year}`;

  const firstDayWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayStr = getLocalDateStr();

  const dayFlags = {};
  const addFlag = (dStr, key) => {
    if (!dStr) return;
    const pureDate = dStr.slice(0, 10);
    dayFlags[pureDate] = dayFlags[pureDate] || { daily: 0, health: 0, vg: 0 };
    dayFlags[pureDate][key]++;
  };
  (child.dailyLogs || []).forEach(d => addFlag(d.time, 'daily'));
  (child.healthLogs || []).forEach(h => addFlag(h.time, 'health'));
  (child.doctorVisits || []).forEach(v => addFlag(v.date, 'health'));
  Object.values(child.vaccinesDone || {}).forEach(vd => addFlag(vd, 'vg'));
  (child.growthLogs || []).forEach(g => addFlag(g.date, 'vg'));

  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  let html = '<div style="display:grid; grid-template-columns:repeat(7, 1fr); gap:3px; text-align:center; font-size:0.72rem;">';
  weekdays.forEach(w => { html += `<div style="font-weight:700; color:var(--muted); padding:3px 0;">${w}</div>`; });
  for (let empty = 0; empty < firstDayWeekday; empty++) html += '<div></div>';
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const fl = dayFlags[dateStr] || { daily: 0, health: 0, vg: 0 };
    const isSel = dateStr === selectedCalendarDayStr;
    const isToday = dateStr === todayStr;
    const bg = isSel ? 'var(--primary)' : (isToday ? 'var(--primary-light)' : 'var(--bg)');
    const fg = isSel ? 'white' : 'var(--text)';
    const dots = [
      fl.daily ? '<span style="color:#0284c7;">●</span>' : '',
      fl.health ? '<span style="color:#ef4444;">●</span>' : '',
      fl.vg ? '<span style="color:#10b981;">●</span>' : ''
    ].join('');
    html += `<button type="button" onclick="selectCalendarDay('${dateStr}')" style="background:${bg}; color:${fg}; border:1px solid ${isToday ? 'var(--primary)' : 'var(--border)'}; border-radius:8px; padding:4px 2px; cursor:pointer; display:flex; flex-direction:column; align-items:center; min-height:38px;">
      <span style="font-weight:700; font-size:0.76rem;">${day}</span>
      <span style="font-size:0.55rem; line-height:1;">${dots || '&nbsp;'}</span>
    </button>`;
  }
  html += '</div>';
  grid.innerHTML = html;

  if (detailBox && selectedCalendarDayStr) {
    const dLogs = (child.dailyLogs || []).filter(d => d.time.startsWith(selectedCalendarDayStr));
    const hLogs = (child.healthLogs || []).filter(h => h.time.startsWith(selectedCalendarDayStr));
    const gLogs = (child.growthLogs || []).filter(g => g.date === selectedCalendarDayStr);
    const totalItems = dLogs.length + hLogs.length + gLogs.length;
    if (totalItems === 0) {
      detailBox.innerHTML = `<div style="font-size:0.78rem; color:var(--muted); background:var(--bg); padding:7px 10px; border-radius:8px;">📅 <strong>${selectedCalendarDayStr}</strong> — မှတ်တမ်းမရှိသေးပါ</div>`;
    } else {
      const items = [
        ...dLogs.map(d => `• ${d.time.slice(11,16)} ${d.type} ${d.detail ? '(' + d.detail + ')' : ''}`),
        ...hLogs.map(h => `• 🩺 ${h.time.slice(11,16)} ကိုယ်အပူချိန် ${h.displayTemp || h.temp || ''} ${h.med ? '/ ' + h.med : ''}`),
        ...gLogs.map(g => `• 📈 ကြီးထွားမှု: ${g.weight ? g.weight + 'kg ' : ''}${g.height ? g.height + 'cm' : ''}`)
      ];
      detailBox.innerHTML = `<div class="alert-green" style="font-size:0.78rem;"><strong>📅 ${selectedCalendarDayStr} (${totalItems} ခု):</strong><br>${items.join('<br>')}</div>`;
    }
  }
}

// ===== v14.0: Native Feed & Medicine Alarm Scheduler =====
function scheduleCustomFeedMedAlarm() {
  const titleInput = document.getElementById('customAlarmTitle');
  const mins = parseInt(document.getElementById('customAlarmMinutes')?.value || '180', 10);
  const isRepeating = !!document.getElementById('alarmRepeatCheck')?.checked;
  const child = getActiveChild();
  const titleText = titleInput?.value.trim() || `${child ? child.name : 'ရင်သွေး'} - နို့တိုက်/ဆေးတိုက်ချိန်`;
  const triggerAt = new Date(Date.now() + mins * 60000);
  const alarmId = Math.floor(2000 + (Date.now() % 7000));

  scheduleRepeatingNativeReminder(alarmId, `⏰ ${titleText}`, `သတ်မှတ်ထားသော အချိန် (${mins} မိနစ်) ပြည့်ပါပြီ။`, triggerAt, mins, isRepeating);

  store.customAlarms = store.customAlarms || [];
  store.customAlarms.unshift({
    id: 'alm_' + Date.now(),
    notifId: alarmId,
    title: titleText,
    triggerAtIso: triggerAt.toISOString(),
    mins,
    repeating: isRepeating,
    doneCount: 0
  });
  saveStore();
  if (titleInput) titleInput.value = '';
  renderScheduledAlarms();
  showToast(`🔔 ${triggerAt.toTimeString().slice(0,5)} တွင် ${isRepeating ? 'Repeating ' : ''}သတိပေးရန် ချိန်ထားပြီးပါပြီ`);
}

function markAlarmDone(id) {
  const alm = (store.customAlarms || []).find(a => a.id === id);
  if (!alm) return;
  alm.doneCount = (alm.doneCount || 0) + 1;
  const child = getActiveChild();
  if (child) {
    child.dailyLogs = child.dailyLogs || [];
    child.dailyLogs.unshift({
      id: 'd_' + Date.now(),
      type: alm.title.includes('ဆေး') ? 'ဆေးတိုက်ပြီး' : 'မိခင်နို့တိုက်',
      time: getNowDateTimeStr(),
      detail: `✅ Alarm Done: ${alm.title}`
    });
  }
  if (alm.repeating) {
    const nextAt = new Date(Date.now() + alm.mins * 60000);
    alm.triggerAtIso = nextAt.toISOString();
    scheduleRepeatingNativeReminder(alm.notifId, `⏰ ${alm.title}`, `နောက်တစ်ကြိမ် (${alm.mins} မိနစ်) ပြည့်ပါပြီ။`, nextAt, alm.mins, true);
    showToast(`✅ တိုက်ပြီးမှတ်သားပြီး! နောက်တစ်ကြိမ် ${nextAt.toTimeString().slice(0,5)} သို့ ရွှေ့ထားပါသည်`);
  } else {
    store.customAlarms = store.customAlarms.filter(a => a.id !== id);
    showToast('✅ တိုက်ပြီးမှတ်တမ်း သွင်းပြီးပါပြီ');
  }
  saveStore();
  renderScheduledAlarms();
  if (child) renderDaily();
}

function snoozeScheduledAlarm(id, snoozeMins = 10) {
  const alm = (store.customAlarms || []).find(a => a.id === id);
  if (!alm) return;
  const snoozeAt = new Date(Date.now() + snoozeMins * 60000);
  alm.triggerAtIso = snoozeAt.toISOString();
  scheduleRepeatingNativeReminder(alm.notifId, `⏰ [Snooze] ${alm.title}`, `${snoozeMins} မိနစ် Snooze ပြည့်ပါပြီ။`, snoozeAt, alm.mins, alm.repeating);
  saveStore();
  renderScheduledAlarms();
  showToast(`💤 ${snoozeMins} မိနစ် Snooze လုပ်ထားပါသည် (${snoozeAt.toTimeString().slice(0,5)})`);
}

function deleteScheduledAlarm(id) {
  store.customAlarms = (store.customAlarms || []).filter(a => a.id !== id);
  saveStore();
  renderScheduledAlarms();
}

function renderScheduledAlarms() {
  const box = document.getElementById('scheduledAlarmsList');
  if (!box) return;
  const now = Date.now();
  const list = (store.customAlarms || []).filter(a => a.repeating || new Date(a.triggerAtIso).getTime() > now - 7200000);
  box.innerHTML = list.length === 0 ? '' : list.map(a => {
    const dt = new Date(a.triggerAtIso);
    const isDue = dt.getTime() <= now;
    return `<div class="list-item" style="flex-direction:column; align-items:stretch; gap:6px;">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <div>
          <div style="font-weight:700; font-size:0.84rem;">${isDue ? '🔔' : '⏰'} ${a.title} ${a.repeating ? '<span class="badge badge-info">🔁 Repeat</span>' : ''}</div>
          <div style="font-size:0.74rem; color:var(--muted);">သတိပေးချိန်: <strong>${dt.toTimeString().slice(0, 5)}</strong> (${a.mins} မိနစ်ခြား)${a.doneCount ? ` | တိုက်ပြီး: ${a.doneCount} ကြိမ်` : ''}</div>
        </div>
        <button type="button" class="btn-sm" style="background:#fee2e2; color:var(--danger);" onclick="deleteScheduledAlarm('${a.id}')">ဖျက်</button>
      </div>
      <div style="display:flex; gap:6px;">
        <button type="button" class="btn-sm" style="flex:1; background:var(--success); color:white; font-weight:700;" onclick="markAlarmDone('${a.id}')">✅ တိုက်ပြီး (Done)</button>
        <button type="button" class="btn-sm btn-outline" style="flex:1;" onclick="snoozeScheduledAlarm('${a.id}', 10)">💤 10m Snooze</button>
      </div>
    </div>`;
  }).join('');
}

// ===== v14.0: Full Pregnancy Care Suite =====
const BABY_SIZE_BY_WEEK = [
  { maxW: 6, icon: '🌱', mm: 'နှမ်းစေ့ / ပဲစေ့အရွယ် (Poppy / Sweet Pea)', en: 'Sweet Pea size' },
  { maxW: 9, icon: '🍇', mm: 'စပျစ်သီးလုံး အရွယ် (Grape)', en: 'Grape size' },
  { maxW: 12, icon: '🍋', mm: 'သံပရာသီး အရွယ် (Lime)', en: 'Lime size' },
  { maxW: 16, icon: '🥑', mm: 'ထောပတ်သီး အရွယ် (Avocado)', en: 'Avocado size' },
  { maxW: 20, icon: '🍌', mm: 'ငှက်ပျောသီး အရွယ် (Banana)', en: 'Banana size' },
  { maxW: 24, icon: '🌽', mm: 'ပြောင်းဖူးတစ်ဖူး အရွယ် (Ear of Corn)', en: 'Ear of Corn size' },
  { maxW: 28, icon: '🍆', mm: 'ခရမ်းသီးကြီး အရွယ် (Eggplant)', en: 'Eggplant size' },
  { maxW: 32, icon: '🥥', mm: 'အုန်းသီးတစ်လုံး အရွယ် (Coconut)', en: 'Coconut size' },
  { maxW: 36, icon: '🍍', mm: 'နာနတ်သီး အရွယ် (Pineapple)', en: 'Pineapple size' },
  { maxW: 42, icon: '🍉', mm: 'ဖရဲသီးကြီး အရွယ် (Watermelon)', en: 'Watermelon size' }
];

const HOSPITAL_BAG_ITEMS = [
  { id: 'hb_1', text: '📄 ဗိုက်အပ်စာအုပ်၊ Ultrasound မှတ်တမ်း၊ သွေးစစ်ချက်နှင့် မှတ်ပုံတင်', textEn: '📄 Prenatal record book, ultrasound reports, lab results & ID' },
  { id: 'hb_2', text: '👶 မွေးကင်းစ ကလေးအင်္ကျီ၊ ဦးထုပ်၊ လက်အိတ်၊ ခြေအိတ် (၃–၄ စုံ)', textEn: '👶 Newborn outfits, hats, mittens & socks (3–4 sets)' },
  { id: 'hb_3', text: '🧷 Newborn Diaper (သေးသေး) ၁ ထုပ် နှင့် ရေစိုတစ်ရှူး (Wet Wipes)', textEn: '🧷 Pack of Newborn diapers & gentle baby wipes' },
  { id: 'hb_4', text: '🧣 ကလေးပတ်စောင် (Swaddle) နှင့် နူးညံ့သော မျက်နှာသုတ်ပဝါ', textEn: '🧣 Soft swaddle blankets & baby washcloths' },
  { id: 'hb_5', text: '👚 မိခင်ဝတ်ရန် ရှေ့ကြယ်သီးပါ နို့တိုက်အင်္ကျီ နှင့် ထဘီ/ဘောင်းဘီ', textEn: '👚 Front-opening nursing gowns/shirts for mom' },
  { id: 'hb_6', text: '🩹 မီးဖွားပြီးသုံး လစဉ်သုံးပစ္စည်း (Maternity Pads) နှင့် တစ်ကိုယ်ရေသုံးပစ္စည်း', textEn: '🩹 Heavy-duty maternity pads & personal toiletries' },
  { id: 'hb_7', text: '🔌 ဖုန်းအားသွင်းကြိုး၊ Power Bank နှင့် အရေးပေါ် အသုံးစရိတ်', textEn: '🔌 Phone charger, power bank & emergency cash' }
];







// ===== v15.0: Warm Edition — Last-Breast Side Memory, Auto Night Mode, Nursing Lamp, Photo Timeline, Trimester Diet, Print PDF & Care Encyclopedia =====

function toggleNursingLamp() {
  const ov = document.getElementById('nursingLampOverlay');
  if (!ov) return;
  const isOpen = ov.style.display === 'flex';
  ov.style.display = isOpen ? 'none' : 'flex';
  ov.style.opacity = '1';
}

function adjustLampBrightness(val) {
  const ov = document.getElementById('nursingLampOverlay');
  if (ov) ov.style.opacity = Math.max(0.25, parseInt(val, 10) / 100);
}

function toggleAutoNightSetting() {
  store.settings = store.settings || {};
  store.settings.autoNightAfter10PM = !!document.getElementById('autoNightModeToggle')?.checked;
  saveStore();
  checkAutoNightMode();
  showToast(store.settings.autoNightAfter10PM ? '🌙 ည ၁၀ နာရီကျော် Auto Dark Mode ဖွင့်ပြီးပါပြီ' : '☀️ Auto Dark Mode ပိတ်လိုက်ပါပြီ');
}

function checkAutoNightMode() {
  const cb = document.getElementById('autoNightModeToggle');
  if (cb) cb.checked = !!store.settings?.autoNightAfter10PM;
  if (store.settings?.autoNightAfter10PM) {
    const hr = new Date().getHours();
    if (hr >= 22 || hr < 6) {
      document.body.classList.add('dark-mode');
    }
  }
}


const CARE_ENCYCLOPEDIA_DATA = {
  jaundice: {
    cls: 'alert-amber',
    html: '<strong>🟡 မွေးကင်းစ အသားဝါခြင်း (Newborn Jaundice):</strong><br>• မွေးပြီး ၂–၃ ရက်အတွင်း မျက်နှာနှင့် မျက်လုံးဖြူ အနည်းငယ်ဝါတတ်ပါသည်။<br>• <strong>ပြုစုနည်း:</strong> မိခင်နို့ကို ၂ နာရီခြားတစ်ခါ (တစ်နေ့ ၈–၁၂ ကြိမ်) ဝဝတိုက်ပေးပါ — ဆီးနှင့် ဝမ်းမှတစ်ဆင့် အဝါဓာတ် (Bilirubin) မြန်မြန်ထွက်သွားစေရန် ဖြစ်ပါသည်။<br>• <strong>ဆေးရုံပြရန်:</strong> မွေးပြီး ၂၄ နာရီအတွင်း ချက်ချင်းဝါလျှင် (သို့) ခြေဖဝါး/လက်ဖဝါးအထိ ဝါလာပြီး နို့မစို့တော့ဘဲ မှိန်းနေလျှင် ချက်ချင်းဆေးရုံပြပါ။'
  },
  cord: {
    cls: 'alert-green',
    html: '<strong>🩹 ချက်ကြိုး ထိန်းသိမ်းစောင့်ရှောက်မှု (Umbilical Cord Care):</strong><br>• ချက်ကြိုးသည် ပုံမှန်အားဖြင့် မွေးပြီး ၇–၁၄ ရက်အတွင်း အလိုအလျောက် ကြွေကျပါသည်။<br>• <strong>ပြုစုနည်း:</strong> အမြဲတမ်း သန့်ရှင်းခြောက်သွေ့အောင်ထားပါ (Dry Cord Care)။ ဒိုက်ပါဝတ်လျှင် ချက်တိုင်အောက်ဘက်သို့ ခေါက်ဝတ်ပေးပါ။<br>• <strong>ရှောင်ရန်:</strong> ချက်တိုင်ပေါ်သို့ နနွင်းမှုန့်၊ ဆေးရွက်ကြီး၊ ပရုတ်ဆီ သို့မဟုတ် မည်သည့်အမှုန့်မျှ မသိပ်ပါနှင့် (မေးခိုင်ပိုးနှင့် ပြင်းထန်ပိုးဝင်နိုင်သည်)။ အနံ့နံခြင်း/ပြည်ထွက်ခြင်း/အနီရောင်ရောင်ရမ်းခြင်း ရှိလျှင် ဆရာဝန်ပြပါ။'
  },
  colic: {
    cls: 'alert-green',
    html: '<strong>😢 လေနာခြင်းနှင့် ညနေပိုင်း ငိုခြင်း (Colic & Soothing):</strong><br>• အသက် ၂ ပတ်မှ ၃ လအတွင်း ညနေပိုင်းတွင် အကြောင်းရင်းမရှိ ငိုတတ်ပါသည်။<br>• <strong>ချော့မြှူနည်း (5 S Method):</strong> (၁) အနှီးနွေးနွေးလေးဖြင့် လုံခြုံစွာထုပ်ပါ (Swaddle - လှိမ့်တတ်လျှင် ရပ်ပါ)၊ (၂) ဘေးတစောင်းလေး ပွေ့ချီပါ၊ (၃) နားနားတွင် ရှူး...ရှူး ဟု ညင်သာစွာ အသံပြုပါ၊ (၄) ဖြည်းညှင်းစွာ လွှဲပေးပါ၊ (၅) နို့တိုက်ပြီးတိုင်း ကျောလေးပုတ်၍ လေထုတ်ပေးပါ (Burping)။'
  },
  postpartum: {
    cls: 'alert-green',
    html: '<strong>🌸 မီးဖွားပြီးစ မိခင်စောင့်ရှောက်မှု (Postpartum Mom Care):</strong><br>• <strong>အာဟာရ:</strong> မီးဖွားပြီးစ မိခင်သည် အသား၊ ငါး၊ ကြက်ဥ၊ ပဲအမျိုးမျိုးနှင့် ဟင်းသီးဟင်းရွက် စုံလင်စွာ စားသုံးရပါမည် (အစားအသောက် အလွန်အကျွံ ရှောင်ခြင်းကြောင့် မိခင်သွေးအားနည်းခြင်း၊ ဗီတာမင် B1 ချို့တဲ့ခြင်းနှင့် နို့ထွက်နည်းခြင်း ဖြစ်တတ်ပါသည်)။<br>• <strong>အနားယူခြင်း:</strong> ကလေးအိပ်ချိန်တွင် မိခင်ပါ လိုက်အိပ်ပါ။ ခွဲမွေး/ရိုးရိုးမွေး ချုပ်ရိုးနေရာကို နေ့စဉ် သန့်ရှင်းခြောက်သွေ့အောင် ထားပါ။<br>• <strong>စိတ်ကျန်းမာရေး:</strong> မီးဖွားပြီး ၂ ပတ်ကျော်သည်အထိ အလွန်အမင်း ဝမ်းနည်းငိုကြွေးခြင်း၊ အိပ်မပျော်ခြင်း (Postpartum Depression) ရှိပါက မိသားစုနှင့် ဆရာဝန်ထံ တိုင်ပင်ပါ။'
  },
  momdanger: {
    cls: 'alert-red',
    html: '<strong>🩸 မီးဖွားပြီးစ မိခင် အရေးပေါ် လက္ခဏာများ (Postpartum Mom Red Flags):</strong><br>• မီးဖွားပြီးနောက် ၁ နာရီအတွင်း လစဉ်သုံးဂွမ်းထုပ် (Pad) တစ်ခုလုံး ရွှဲနစ်အောင် သွေးအလွန်အကျွံ ဆင်းခြင်း (သို့) သွေးခဲအကြီးကြီးများ ဆင်းခြင်း။<br>• ကိုယ်အပူချိန် <strong>38°C (100.4°F) အထက်</strong> ဖျားခြင်း၊ ချမ်းတုန်ခြင်း သို့မဟုတ် မီးနေသွေး အနံ့အလွန်ဆိုးရွားခြင်း။<br>• ခေါင်းအလွန်အမင်း ကိုက်ခြင်း၊ မျက်စိပြာဝေခြင်း (သွေးတိုး/ကိုယ်ဝန်ဆိပ်တက် အန္တရာယ်) သို့မဟုတ် ရင်ဘတ်အောင့်ခြင်း၊ အသက်ရှူမဝခြင်း။<br>• ခြေသလုံး တစ်ဖက်တည်း နီရဲရောင်ရမ်း၍ နာကျင်ခြင်း (DVT သွေးခဲပိတ်ဆို့မှု လက္ခဏာ)။'
  },
  danger: {
    cls: 'alert-red',
    html: '<strong>🚨 မွေးကင်းစ ကလေး အရေးပေါ် အန္တရာယ်လက္ခဏာများ (ချက်ချင်း ဆေးရုံသွားပါ):</strong><br>• ကိုယ်အပူချိန် <strong>100.4°F (38°C) အထက်</strong> တက်ခြင်း သို့မဟုတ် ကိုယ်အေးစက်နေခြင်း (< 36.5°C)။<br>• အသက်ရှူမြန်ခြင်း (တစ်မိနစ် အကြိမ် ၆၀ အထက်)၊ ရင်ဘတ်ချိုင့်ဝင်၍ အသက်ရှူရခက်ခြင်း သို့မဟုတ် နှုတ်ခမ်းပြာနှမ်းခြင်း။<br>• နို့လုံးဝမစို့နိုင်ခြင်း၊ တိုက်သမျှ အန်ထုတ်ခြင်း (အထူးသဖြင့် အစိမ်းရောင်အန်ခြင်း)၊ မှိန်းလွန်း၍ နှိုးရခက်ခြင်း သို့မဟုတ် တက်ခြင်း။<br>• ချက်တိုင်နီရဲပြည်ထွက်ခြင်း သို့မဟုတ် ၆ နာရီအတွင်း ဆီးလုံးဝမသွားခြင်း။'
  },
  poop: {
    cls: 'alert-amber',
    html: '<strong>💩 မွေးကင်းစ ကလေး ဝမ်းအရောင် ဇယား (Baby Stool Color Guide):</strong><br>• <strong>အမည်းရောင် စေးကပ်ကပ် (Meconium):</strong> မွေးပြီး ပထမ ၁–၂ ရက်အတွင်း ပုံမှန်ဖြစ်ပါသည်။ ၃ ရက်ကျော်သည်အထိ အမည်းရောင်သာ သွားနေလျှင် နို့ဝင်နည်းနေခြင်း ဖြစ်နိုင်သည်။<br>• <strong>အဝါရောင် အစေ့အဆန် (Mustard Yellow):</strong> မိခင်နို့စို့ကလေး၏ အကောင်းဆုံး ပုံမှန်ဝမ်းအရောင် ဖြစ်ပါသည်။<br>• <strong>အစိမ်းရောင် (Green):</strong> ဖော်မြူလာနို့ သို့မဟုတ် သံဓာတ်ဆေးကြောင့် ဖြစ်တတ်ပြီး ပုံမှန်ဖြစ်ပါသည်။<br>• <strong>🚨 အန္တရာယ်အရောင် ၃ မျိုး (ချက်ချင်း ဆေးရုံပြပါ):</strong> <strong>အဖြူဖျော့ဖျော့/မြေဖြူရောင်</strong> (သည်းခြေလမ်းကြောင်းပိတ်ခြင်း Biliary Atresia)၊ <strong>အနီရောင် သွေးပါခြင်း</strong>၊ <strong>ကတ္တရာစေးကဲ့သို့ အမည်းရောင်</strong> (မွေးပြီး ၃ ရက်နောက်ပိုင်း)။'
  },
  fontanelle: {
    cls: 'alert-green',
    html: '<strong>👶 ငယ်ထိပ် နှင့် ဦးခေါင်းပုံစံ ထိန်းသိမ်းမှု (Fontanelle Care):</strong><br>• <strong>ပုံမှန်အခြေအနေ:</strong> မွေးကင်းစ ငယ်ထိပ် (Anterior Fontanelle) သည် အသက် ၉ လမှ ၁၈ လအတွင်း ပိတ်သွားပါသည်။ ငိုနေချိန်တွင် အနည်းငယ် ဖောင်းလာတတ်ပြီး ငြိမ်နေချိန်တွင် ပြားနေပါသည်။<br>• <strong>ဦးခေါင်းပြားခြင်း ကာကွယ်ရန်:</strong> နိုးနေချိန်တွင် မှောက်လျက် (Tummy Time) ကစားပေးပါ၊ အိပ်စက်ချိန်တွင် ခေါင်းဘယ်/ညာ တစ်လှည့်စီ လှည့်ပေးပါ။<br>• <strong>🚨 အရေးပေါ် လက္ခဏာ:</strong> ကလေး ငြိမ်နေချိန်မှာပင် ငယ်ထိပ် အလွန်အမင်း <strong>ချိုင့်ဝင်နေလျှင်</strong> (ရေဓာတ်ခန်းခြောက်ခြင်း) သို့မဟုတ် <strong>တင်းမာဖောင်းကြွနေလျှင်</strong> (ဦးနှောက်အမြှေးရောင်/ဖိအားများခြင်း) ချက်ချင်း ဆေးရုံပြပါ။'
  },
  recipes: {
    cls: 'alert-green',
    html: '<strong>🥣 ၆ လ – ၁ နှစ် ဖြည့်စွက်စာ အာဟာရ ချက်ပြုတ်နည်းများ:</strong><br>• <strong>၁။ ကြက်ဥအနှစ် ရွှေဖရုံသီး ဆန်ပြုတ် (၆ လ+):</strong> ဆန်နူးနူးပြုတ်ထဲသို့ ပြုတ်ပြီးကြိတ်ချေထားသော ရွှေဖရုံသီး ၂ ဇွန်း၊ ကြက်ဥအနှစ် တစ်ဝက်နှင့် သံလွင်ဆီ/ဟင်းရွက်ဆီ တစ်စက်ခန့် ရောမွှေကျွေးပါ။<br>• <strong>၂။ ငါးအသားလွှာနှင့် ဟင်းနုနွယ် စွပ်ပြုတ် (၇ လ+):</strong> အရိုးသေချာနွှင်ထားသော ငါးပြုတ်အသား ကြိတ်ချေ၊ အာလူးပြုတ်နှင့် ဟင်းနုနွယ်ရွက်နု ကြိတ်ချေရော၍ ကျွေးပါ (သံဓာတ်နှင့် Omega-3 ကြွယ်ဝသည်)။<br>• <strong>၃။ ငှက်ပျောသီး ထောပတ်သီး ကြိတ်ချေ (၆ လ+):</strong> ငှက်ပျောသီးမှည့် တစ်ဝက်နှင့် ထောပတ်သီးမှည့် ၂ ဇွန်းကို မိခင်နို့ အနည်းငယ်ရော၍ ချေကျွေးပါ (ချက်ပြုတ်ရန် မလိုပါ)။'
  },
  choking: {
    cls: 'alert-red',
    html: '<strong>🚑 ၁ နှစ်အောက် ကလေး နို့သီး/အစာနင် ရှေးဦးသူနာပြု (Infant Choking First Aid):</strong><br>• ကလေး အသံမထွက်နိုင်ဘဲ မျက်နှာပြာနှမ်းလာပါက ချက်ချင်း အောက်ပါအတိုင်း လုပ်ဆောင်ပါ (ပါးစပ်ထဲ လက်နှိုက်မရှာပါနှင့် — ပိုနက်သွားနိုင်သည်) —<br>• <strong>အဆင့် (၁) ကျောပုတ်ခြင်း (5 Back Blows):</strong> ကလေးကို မိမိလက်ဖျံပေါ်တွင် မှောက်လျက်တင်ပြီး ခေါင်းကို ကိုယ်ထည်ထက် နိမ့်ထားပါ။ လက်ဖနောင့်ဖြင့် ပခုံးရိုးနှစ်ခုကြားကို <strong>၅ ကြိမ်</strong> ခပ်ပြင်းပြင်း ပုတ်ထုတ်ပါ။<br>• <strong>အဆင့် (၂) ရင်ဘတ်ဖိခြင်း (5 Chest Thrusts):</strong> မထွက်သေးပါက ပက်လက်ပြန်လှန်ပြီး ရင်ညွန့်ရိုးအလယ် (နို့သီးခေါင်းနှစ်ခုကြား အောက်နား) ကို လက်ညှိုးနှင့် လက်ခလယ် ၂ ချောင်းဖြင့် <strong>၅ ကြိမ်</strong> ဖိတွန်းပါ။ ပစ္စည်းထွက်လာသည်အထိ ၅ ကြိမ်စီ တစ်လှည့်စီ လုပ်ဆောင်ပြီး အရေးပေါ် (192) ခေါ်ပါ။'
  },
  weather: {
    cls: 'alert-green',
    html: '<strong>🌤️ မြန်မာရာသီဥတုအလိုက် ကလေး အဝတ်ဝတ်ဆင်နည်း:</strong><br>• <strong>နွေရာသီ (အပူချိန်မြင့်ချိန်):</strong> ချည်သားပါးပါး ပွပွချောင်ချောင် (Cotton) တစ်ထပ်သာ ဝတ်ပေးပါ။ ဦးထုပ်/ခြေအိတ် ချွတ်ထားပြီး ရေဓာတ်မခန်းခြောက်စေရန် နို့မကြာခဏ တိုက်ပါ။<br>• <strong>မိုးရာသီနှင့် ဆောင်းရာသီ:</strong> လူကြီးဝတ်ထားသည့် အလွှာထက် <strong>တစ်ထပ်သာ ပိုဝတ်ပေးပါ</strong> (ဥပမာ - အတွင်းခံ ချည်သားအင်္ကျီ + အပေါ်ထပ် လက်ရှည်ပါး)။<br>• <strong>စစ်ဆေးနည်း:</strong> ကလေး၏ ခြေဖျားလက်ဖျား အေးနေတတ်သော်လည်း <strong>လည်ကုပ်နှင့် ရင်ဘတ်</strong> ကို စမ်းကြည့်ပါ — နွေးနေလျှင် အနေတော်ဖြစ်ပြီး ချွေးစေးထွက်နေလျှင် အဝတ်အပို ချွတ်ပေးပါ။'
  },
  skin: {
    cls: 'alert-green',
    html: '<strong>🧴 မွေးကင်းစ အရေပြား၊ မိတ်ဖုနှင့် ဒိုက်ပါလောင် ကာကွယ်ကုသနည်း:</strong><br>• <strong>ဒိုက်ပါလောင်ခြင်း (Diaper Rash):</strong> ဒိုက်ပါကို ၂–၃ နာရီခြား တစ်ခါ လဲပေးပါ။ သန့်ရှင်းပြီးတိုင်း ခြောက်သွေ့အောင်သုတ်ကာ Zinc Oxide ပါသော Barrier Cream လိမ်းပေးပါ (ပေါင်ဒါမှုန့် မသုံးပါနှင့်)။<br>• <strong>မိတ်ဖုထွက်ခြင်း (Heat Rash):</strong> အဝတ်ပါးပါး ဝတ်ပေးပြီး အေးမြသော အခန်းတွင် ထားပါ၊ ရိုးရိုးရေဖြင့် ရေချိုးပေးပါ။<br>• <strong>ဦးရေပြား အဖတ်လန်ခြင်း (Cradle Cap):</strong> ရေမချိုးမီ အုန်းဆီစစ်စစ် သို့မဟုတ် Baby Oil အနည်းငယ် လိမ်းထားပြီး ဘီးနုနုလေးဖြင့် ညင်သာစွာ ဖီးချပေးပါ။'
  },
  ors: {
    cls: 'alert-amber',
    html: '<strong>💧 WHO စံနှုန်း ဓာတ်ဆားရည် ဖျော်စပ်နည်းနှင့် တိုက်ကျွေးနည်း (ORS):</strong><br>• <strong>ဖျော်စပ်နည်း:</strong> ကျိုချက်ပြီး အအေးခံထားသော ရေသန့် <strong>၁ လီတာ (1000 ml / ရေသန့်ဗူးကြီး ၁ ဗူး)</strong> ထဲသို့ ဓာတ်ဆားထုပ် (ORS) ၁ ထုပ်လုံးကို အပြည့်ထည့်ဖျော်ပါ (ရေနည်းလွန်း/များလွန်း မဖြစ်စေရ)။<br>• <strong>သိမ်းဆည်းချိန်:</strong> ဖျော်ပြီးသား ဓာတ်ဆားရည်ကို <strong>၂၄ နာရီအတွင်းသာ</strong> တိုက်ရမည် — ၂၄ နာရီကျော်လျှင် သွန်ပစ်ပြီး အသစ်ဖျော်ပါ။<br>• <strong>တိုက်ကျွေးပုံ:</strong> ဝမ်းတစ်ကြိမ်သွားပြီးတိုင်း ၂ နှစ်အောက် ကလေးကို <strong>50–100 ml</strong> (လက်ဖက်ရည်ပန်းကန်လုံး တစ်ဝက်ခန့်) ဇွန်းလေးဖြင့် ဖြည်းဖြည်းချင်း တိုက်ပါ။'
  },
  safety: {
    cls: 'alert-green',
    html: '<strong>🏠 ကလေးအတွက် အိမ်တွင်း လုံခြုံရေး အဓိက ၅ ချက်:</strong><br>• <strong>၁။ အိပ်စက်မှု လုံခြုံရေး:</strong> ပက်လက်သာ သိပ်ပါ (Back to Sleep)။ အိပ်ရာထဲတွင် ခေါင်းအုံး၊ စောင်ထူ၊ ခြင်ထောင်ကြိုးရှည်များ မရှိစေရပါ။<br>• <strong>၂။ ရေနစ်ခြင်း ကာကွယ်ရေး:</strong> ရေချိုးဇလုံနှင့် ရေပုံးများကို သုံးပြီးတိုင်း ချက်ချင်းသွန်မှောက်ထားပါ (ရေ ၂ လက်မခန့်ပင် ကလေးငယ်အတွက် အန္တရာယ်ရှိသည်)။<br>• <strong>၃။ မျိုချမိခြင်း ကာကွယ်ရေး:</strong> ဓာတ်ခဲအသေး (Button Battery)၊ အကြွေစေ့၊ ပဲစေ့နှင့် ဆေးလုံးများကို ကလေးလက်လှမ်းမမီရာ သော့ခတ်သိမ်းပါ။<br>• <strong>၄။ အပူလောင်ခြင်း ကာကွယ်ရေး:</strong> ရေနွေးဓာတ်ဘူး၊ ဟင်းအိုးပူနှင့် မီးပူတို့ကို စားပွဲအစွန်းတွင် မထားပါနှင့်။'
  },
  latch: {
    cls: 'alert-green',
    html: '<strong>🤱 နို့ထွက်ကောင်းစေရန်နှင့် နို့သီးခေါင်း မနာစေရန် နို့တိုက်နည်း (Good Latch):</strong><br>• <strong>မှန်ကန်သော ငုံမိပုံ (Latch):</strong> ကလေးပါးစပ် ကျယ်ကျယ်ဟချိန်တွင် နို့သီးခေါင်းသာမက <strong>နို့သီးခေါင်းပတ်လည် အမည်းဝိုင်း (Areola) အောက်ခြေအများစုကိုပါ</strong> ငုံမိစေပါ။ ကလေးမေးစေ့သည် မိခင်ရင်သားနှင့် ထိကပ်နေပြီး အောက်နှုတ်ခမ်း အပြင်သို့ လန်ထွက်နေရပါမည်။<br>• <strong>နို့ထွက်ကောင်းစေရန်:</strong> နို့ကို ၂–၃ နာရီခြား တစ်ကြိမ် (ညဘက်အပါအဝင်) မှန်မှန်တိုက်ပါ (နို့စို့လေ နို့ထွက်များလေ ဖြစ်သည်)။ ရေနှင့် ဟင်းရည်များများ သောက်ပါ။'
  },
  tantrum: {
    cls: 'alert-green',
    html: '<strong>😤 ကလေး စိတ်ဆိုးဂျီကျငိုယိုခြင်း ကိုင်တွယ်နည်း (Toddler Tantrums):</strong><br>• အသက် ၁–၃ နှစ်အရွယ်တွင် မိမိလိုချင်တာကို စကားဖြင့် အပြည့်အဝ မပြောနိုင်သေး၍ ငိုယိုဂျီကျတတ်ပါသည်။<br>• <strong>ကိုင်တွယ်နည်း:</strong> မိဘက အော်ဟစ်ရိုက်နှက်ခြင်း မပြုဘဲ စိတ်အေးအေးထားပါ။ ကလေးအန္တရာယ်မဖြစ်အောင် ဘေးနားတွင် ရှိနေပေးပြီး ငိုသံအနည်းငယ် လျော့သွားမှ ဖက်ထား၍ "သား/သမီး စိတ်ဆိုးနေတာ မေမေသိတယ်နော်" ဟု ခံစားချက်ကို နားလည်ပေးကြောင်း ပြောပြပါ။'
  },
  dental: {
    cls: 'alert-green',
    html: '<strong>🪥 ကလေး သွားတိုက်နည်းနှင့် သွားပိုးစားခြင်း ကာကွယ်ရေး:</strong><br>• <strong>သွားမပေါက်မီ (0–6 လ):</strong> နို့တိုက်ပြီးတိုင်း ရေကျက်အေးစွတ်ထားသော ပိတ်စသန့်သန့်ဖြင့် သွားဖုံးလေးများကို ညင်သာစွာ ပွတ်တိုက်သန့်စင်ပေးပါ။<br>• <strong>သွားစပေါက်ချိန် – ၃ နှစ်:</strong> ပထမဆုံး သွားစပေါက်သည်နှင့် မနက်/ည <strong>ဖလိုရိုက်သွားတိုက်ဆေး ဆန်စေ့တစ်စေ့ခန့် (Smear)</strong> ဖြင့် သွားတိုက်ပေးပါ။<br>• <strong>၃ နှစ် – ၆ နှစ်:</strong> သွားတိုက်ဆေး <strong>ပဲစေ့တစ်စေ့ခန့် (Pea-sized)</strong> အသုံးပြုပြီး သွားတိုက်ပြီးတိုင်း ထွေးထုတ်ခိုင်းပါ။ ညအိပ်ခါနီး နို့ဘူးစို့လျက် အိပ်ပျော်ခြင်းကို ရှောင်ကြဉ်ပါ။'
  },
  burns: {
    cls: 'alert-red',
    html: '<strong>🩹 ထိခိုက်ဒဏ်ရာနှင့် အပူလောင်ခြင်း ရှေးဦးသူနာပြု (Burns First Aid):</strong><br>• <strong>ချက်ချင်းလုပ်ရန်:</strong> အပူလောင်သည့် နေရာကို <strong>ရိုးရိုးရေအေး (Cool Running Water) ဖြင့် မိနစ် ၂၀ ကြာ</strong> လောင်းဆေးပေးပါ။ အဝတ်အစားနှင့် လက်ဝတ်ရတနာများကို ညင်သာစွာ ဖယ်ရှားပါ (အရေပြားတွင် ကပ်နေပါက အတင်းမခွာပါနှင့်)။<br>• <strong>🚫 လုံးဝမလုပ်ရန်:</strong> သွားတိုက်ဆေး၊ ထောပတ်၊ ဆီ၊ ငံပြာရည်၊ ရေခဲတုံး လုံးဝမလိမ်း/မတင်ပါနှင့် (အသားပိုလောင်စေပြီး ပိုးဝင်စေသည်)။ အရည်ကြည်ဖုများကို မဖောက်ပါနှင့်။ မျက်နှာ/လက်/ခြေထောက် သို့မဟုတ် လက်ဖဝါးအရွယ်ထက် ကြီးလျှင် ဆေးရုံအမြန်သွားပါ။'
  },
  avoid1y: {
    cls: 'alert-red',
    html: '<strong>🍯 အသက် ၁ နှစ်အောက် ကလေး လုံးဝမကျွေးရမည့် အစားအစာ ၇ မျိုး:</strong><br>• <strong>၁။ ပျားရည် (Honey):</strong> Infant Botulism အဆိပ်သင့်ပြီး အသက်အန္တရာယ် ရှိနိုင်ပါသည်။<br>• <strong>၂။ ဆား နှင့် ငံပြာရည်/အချိုမှုန့်:</strong> မွေးကင်းစ ကျောက်ကပ်က ဆားဓာတ်များကို မစွန့်ထုတ်နိုင်သေးပါ။<br>• <strong>၃။ သကြား နှင့် အချိုရည်များ:</strong> အဝလွန်ခြင်းနှင့် သွားပိုးစားခြင်း ဖြစ်စေသည်။<br>• <strong>၄။ နွားနို့စစ်စစ် (Cow’s Milk):</strong> ၁ နှစ်အောက်တွင် သံဓာတ်ချို့တဲ့ သွေးအားနည်းရောဂါ ဖြစ်စေနိုင်၍ အဓိကနို့အဖြစ် မတိုက်ရပါ။<br>• <strong>၅။ မြေပဲ/အစေ့အဆန် အလုံးလိုက်၊ စပျစ်သီးအလုံးလိုက်၊ သကြားလုံး:</strong> လေပြွန်ထဲ နင်နိုင်ပါသည်။<br>• <strong>၆။ ကြက်ဥအစိမ်း/မကျက်တကျက် နှင့် ငါးကြီးများ (ငါးမန်း၊ ဓားရှည်ငါး — မာကျူရီဓာတ်ပါဝင်မှုမြင့်သည်)။</strong>'
  },
  fp: {
    cls: 'alert-green',
    html: '<strong>🌸 မီးဖွားပြီးစ မိခင် သားဆက်ခြားနည်းလမ်းများ (Postpartum Family Planning):</strong><br>• <strong>WHO အကြံပြုချက်:</strong> မိခင်နှင့် ကလေး ကျန်းမာရေးအတွက် ကိုယ်ဝန်တစ်ခုနှင့် တစ်ခုကြား <strong>အနည်းဆုံး ၂ နှစ် (၂၄ လ)</strong> ခြားသင့်ပါသည်။<br>• <strong>နို့တိုက်မိခင် သုံးနိုင်သော နည်းလမ်းများ:</strong> (၁) <strong>LAM နည်းလမ်း</strong> (မွေးပြီး ၆ လအတွင်း မိခင်နို့တစ်မျိုးတည်းသာ နေ့ညမပြတ်တိုက်ပြီး ရာသီပြန်မလာသေးပါက ၉၈% ကာကွယ်နိုင်သည်)၊ (၂) <strong>Progestin-only သားဆက်ခြားဆေးပြား (Mini-pill)</strong>၊ (၃) <strong>လက်မောင်းအရေပြားအောက်ထည့် ဆေးတောင့် (Implant)</strong>၊ (၄) <strong>သားအိမ်တွင်းထည့် ပစ္စည်း (IUD)</strong> — ယင်းတို့သည် မိခင်နို့ထွက်နှုန်းကို မထိခိုက်စေပါ။ ဟော်မုန်း ၂ မျိုးပါ ဆေးကတ် (Estrogen ပါသောဆေး) ကို မွေးပြီး ၆ လအတွင်း ရှောင်ကြဉ်ပါ။'
  },
  aircon: {
    cls: 'alert-green',
    html: '<strong>❄️ ကလေးအခန်း Aircon နှင့် ပန်ကာ ဘေးကင်းစွာ အသုံးပြုနည်း:</strong><br>• <strong>သင့်တော်သော အပူချိန်:</strong> Aircon ကို <strong>25°C – 26°C</strong> ကြားတွင် ထားပါ (အေးလွန်းခြင်း မရှိစေရ)။ လေထုအလွန်အမင်း မခြောက်စေရန် ရေခွက်တစ်ခွက် အခန်းထဲ ချထားနိုင်ပါသည်။<br>• <strong>လေတိုက်ရိုက် မထိုးစေရန်:</strong> Aircon လေတိုက်ရိုက်ကျသည့် နေရာနှင့် ပန်ကာတိုက်ရိုက်ထိုးသည့် နေရာတွင် ကလေးအိပ်ရာ မထားပါနှင့် (ပန်ကာကို နံရံဘက်လှည့်၍ လေလှည့်ပတ်စေပါ)။<br>• <strong>သန့်ရှင်းရေး:</strong> ဖုန်မှုန့်နှင့် ဓာတ်မတည့်မှု ကာကွယ်ရန် Aircon Filter ကို ၂ ပတ်တစ်ခါ ဆေးကြောပါ။'
  },
  medsafe: {
    cls: 'alert-amber',
    html: '<strong>💊 ကလေး ဆေးတိုက်နည်း အမှန် နှင့် ဘေးကင်းရေး:</strong><br>• <strong>တိုင်းတာမှု အမှန်:</strong> အိမ်သုံး လက်ဖက်ရည်ဇွန်း (Teaspoon) များသည် အရွယ်အစား မတူညီသဖြင့် <strong>ဆေးတိုက် Syringe သို့မဟုတ် Dropper ဖြင့်သာ ml အတိအကျ</strong> တိုင်းတိုက်ပါ။<br>• <strong>တိုက်ကျွေးပုံ:</strong> ကလေးကို မတ်မတ်လေး ပွေ့ချီပြီး လည်ချောင်းတည့်တည့် မဟုတ်ဘဲ <strong>ပါးစောင်အတွင်းဘက် (Inner Cheek)</strong> သို့ ဖြည်းဖြည်းချင်း ညှစ်တိုက်ပါ (ဆေးသီးခြင်း ကာကွယ်ရန်)။<br>• <strong>🚫 ရှောင်ရန်:</strong> နှာခေါင်းပိတ်၍ အတင်းတိုက်ခြင်း၊ ဆေးကို နို့ဘူးထဲ ရောထည့်ခြင်း နှင့် အသက် ၁၆ နှစ်အောက် ကလေးများကို Aspirin တိုက်ခြင်း လုံးဝရှောင်ကြဉ်ပါ။'
  },
  weaning: {
    cls: 'alert-green',
    html: '<strong>🍼 မိခင်နို့ ဖြည်းဖြည်းချင်း စနစ်တကျ ဖြတ်နည်း (Gentle Weaning):</strong><br>• <strong>WHO အကြံပြုချက်:</strong> မိခင်နို့ကို အသက် ၂ နှစ်နှင့်အထက်အထိ ဖြည့်စွက်စာနှင့် တွဲဖက်တိုက်ကျွေးနိုင်ပါသည်။ နို့ဖြတ်လိုပါက ရုတ်တရက် မဖြတ်ဘဲ <strong>၂–၄ ပတ်ခန့် အချိန်ယူ၍</strong> ဖြည်းဖြည်းချင်း လျှော့ချပါ။<br>• <strong>အဆင့်ဆင့် လျှော့ချပုံ:</strong> (၁) နေ့ခင်းပိုင်း နို့စို့ချိန် တစ်ကြိမ်ချင်းစီကို အရင်လျှော့ပြီး အစာ/သရေစာ သို့မဟုတ် ရေခွက်ဖြင့် အစားထိုးပါ၊ (၂) ညအိပ်ရာဝင်ချိန် နို့စို့ခြင်းကို နောက်ဆုံးမှ ဖြတ်ပြီး ပုံပြင်ဖတ်ပြခြင်း/ဖက်အိပ်ခြင်းဖြင့် အစားထိုးပါ။<br>• <strong>မိခင် ရင်သားတင်းခြင်း သက်သာစေရန်:</strong> ရုတ်တရက် နို့ပြတ်သွား၍ ရင်သားနာကျင်တင်းမာလာပါက နို့အနည်းငယ် ညှစ်ထုတ်ပေးခြင်းနှင့် ရေအေးဝတ်ကပ်ခြင်း ပြုလုပ်ပါ (ရင်သားရောင်ရမ်းပိုးဝင်ခြင်း Mastitis မဖြစ်စေရန်)။'
  }
};

function renderCareGuideTopic(key = 'jaundice') {
  const box = document.getElementById('careGuideTopicBox');
  if (!box) return;
  Object.keys(CARE_ENCYCLOPEDIA_DATA).forEach(k => {
    const b = document.getElementById('cgBtn_' + k);
    if (b) {
      b.style.background = k === key ? 'var(--secondary)' : 'var(--bg)';
      b.style.color = k === key ? 'white' : 'var(--text)';
    }
  });
  const item = CARE_ENCYCLOPEDIA_DATA[key] || CARE_ENCYCLOPEDIA_DATA.jaundice;
  box.innerHTML = `<div class="${item.cls}">${item.html}</div>`;
}

function handlePhotoJournalUpload(ev) {
  const file = ev.target.files?.[0];
  if (!file) return;
  const caption = document.getElementById('pjCaption')?.value.trim() || 'အမှတ်တရ ဓာတ်ပုံ';
  const dateStr = document.getElementById('pjDate')?.value || getLocalDateStr();
  const reader = new FileReader();
  reader.onload = function(e) {
    const img = new Image();
    img.onload = function() {
      const maxW = 480;
      const scale = Math.min(1, maxW / img.width);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.72);

      store.photoJournal = store.photoJournal || [];
      store.photoJournal.unshift({ id: 'pj_' + Date.now(), caption, date: dateStr, img: dataUrl });
      store.photoJournal = store.photoJournal.slice(0, 24);
      saveStore();
      if (document.getElementById('pjCaption')) document.getElementById('pjCaption').value = '';
      renderPhotoJournal();
  initV16Suite();
      showToast('🖼️ အမှတ်တရ ဓာတ်ပုံ သိမ်းဆည်းပြီးပါပြီ');
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
  ev.target.value = '';
}

function deletePhotoJournalItem(id) {
  store.photoJournal = (store.photoJournal || []).filter(p => p.id !== id);
  saveStore();
  renderPhotoJournal();
  initV16Suite();
}

function renderPhotoJournal() {
  const box = document.getElementById('photoJournalGallery');
  const dateInput = document.getElementById('pjDate');
  if (dateInput && !dateInput.value) dateInput.value = getLocalDateStr();
  if (!box) return;
  const arr = store.photoJournal || [];
  box.innerHTML = arr.length === 0 ? '' : arr.map(p => `
    <div style="background:var(--bg); border:1px solid var(--border); border-radius:10px; overflow:hidden; position:relative;">
      <img src="${p.img}" alt="${p.caption}" style="width:100%; height:130px; object-fit:cover; display:block;" />
      <div style="padding:6px 8px;">
        <div style="font-weight:700; font-size:0.78rem;">${p.caption}</div>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:2px;">
          <span style="font-size:0.7rem; color:var(--muted);">📅 ${p.date}</span>
          <button type="button" onclick="deletePhotoJournalItem('${p.id}')" style="background:none; border:none; color:var(--danger); font-size:0.72rem; cursor:pointer;">ဖျက်</button>
        </div>
      </div>
    </div>
  `).join('');
}


// ===== v16.0 COMPLETE SUITE: Voice Log, Wake-Window, Milk Stash, Caregiver Card, Post-Vaccine Watcher, Diaper Size, Expanded Encyclopedia, Medical Vault, Clinic Directory, Contraction Timer & Family Sync =====
Object.assign(CARE_ENCYCLOPEDIA_DATA, {
  poop: {
    cls: 'alert-amber',
    html: '<strong>💩 ကလေး ဝမ်းအရောင် ခွဲခြမ်းစိတ်ဖြာ ဇယား (Poop Color Decoder):</strong><br>• <strong>မီးခိုးစိမ်း/အမည်းပျစ်ပျစ် (Meconium):</strong> မွေးပြီး ပထမ ၂–၃ ရက်အတွင်း ပုံမှန်ဖြစ်သည်။<br>• <strong>အဝါရောင် အစေ့လေးများပါဝမ်း:</strong> မိခင်နို့စို့ကလေးများ၏ အကောင်းဆုံး ပုံမှန်ဝမ်းဖြစ်သည်။<br>• <strong>အစိမ်းရောင်ဝမ်း:</strong> နို့ဦးရည် (Foremilk) အသောက်များခြင်း သို့မဟုတ် သံဓာတ်ဆေးကြောင့် ဖြစ်တတ်သည် (ပုံမှန်)။<br>• <strong>🚨 ဆရာဝန်ချက်ချင်းပြရန်:</strong> မြေဖြူရောင်/အဖြူရောင်ဖျော့ဖျော့ဝမ်း၊ အနီရောင်သွေးစပါဝမ်း သို့မဟုတ် ကတ္တရာစေးလို မည်းနက်ဝမ်း (မွေးပြီး ၄ ရက်နောက်ပိုင်း)။'
  },
  fontanelle: {
    cls: 'alert-green',
    html: '<strong>👶 မွေးကင်းစ ငယ်ထိပ် & ဦးခေါင်းပုံစံ ထိန်းသိမ်းနည်း:</strong><br>• <strong>ငယ်ထိပ်ပျော့ (Anterior Fontanelle):</strong> ပုံမှန်အားဖြင့် အသက် ၉ လမှ ၁၈ လအတွင်း တဖြည်းဖြည်း ပိတ်သွားပါသည်။<br>• <strong>ခေါင်းပြားမသွားစေရန်:</strong> ကလေးနိုးနေချိန်တွင် နေ့စဉ် မှောက်လျက် (Tummy Time) ကစားပေးခြင်းနှင့် အိပ်စက်ချိန်တွင် ဦးခေါင်းဘယ်/ညာ တစ်လှည့်စီ စောင်းပေးခြင်း ပြုလုပ်ပါ။<br>• <strong>🚨 သတိပြုရန်:</strong> ငယ်ထိပ် အလွန်ချိုင့်ဝင်နေလျှင် ရေဓာတ်ခန်းခြောက်ခြင်း လက္ခဏာဖြစ်ပြီး၊ ကလေးမငိုဘဲ ငယ်ထိပ်ဖောင်းကြွတင်းမာနေလျှင် ဆရာဝန်ချက်ချင်းပြပါ။'
  },
  recipes: {
    cls: 'alert-green',
    html: '<strong>🥣 အသက် ၆ လမှ ၂ နှစ် မြန်မာ့ဖြည့်စွက်စာ ချက်နည်းများ:</strong><br>• <strong>၆–၇ လ (အနှစ်ပျော့):</strong> ဆန်ပြုတ်ကျဲကျဲထဲသို့ ပြုတ်ပြီးကြိတ်ချေထားသော ရွှေဖရုံသီး (သို့) ကန်စွန်းဥနှင့် မိခင်နို့/ဆီစစ်စစ် ၂ စက် ရောကျွေးပါ (ဆား/အချိုမှုန့် လုံးဝမထည့်ပါနှင့်)။<br>• <strong>၈–၁၀ လ (အသား/ငါး စတင်ခြင်း):</strong> အရိုးနွှင်ပြီး ကြေညက်အောင်ချေထားသော ငါးမြစ်ချင်း/ငါးကြင်းအသားလွှာ၊ ကြက်ဥအနှစ်ကျက်ကျက် နှင့် ဟင်းနုနွယ်ရွက်နုပ်နုပ်စဉ်း ဆန်ပြုတ်။<br>• <strong>၁ နှစ်အထက် (မိသားစုထမင်းပျော့):</strong> ထမင်းပျော့ပျော့၊ ပဲနီလေးပြုတ်၊ ကြက်သားနုပ်နုပ်စဉ်းနှင့် အသီးအနှံ အတုံးသေးလေးများ ကိုယ်တိုင်ကိုင်စားစေပါ (Finger Foods)။'
  },
  choking: {
    cls: 'alert-red',
    html: '<strong>🚑 ကလေး နို့သီး/အစာနင် ရှေးဦးသူနာပြုစုနည်း (Infant Choking First Aid):</strong><br>• ကလေး အသံမထွက်နိုင်ဘဲ မျက်နှာပြာနှမ်းလာပါက ချက်ချင်းလုပ်ဆောင်ပါ—<br>• <strong>အဆင့် (၁) ကျောပုတ်ခြင်း (5 Back Blows):</strong> ကလေးကို မိမိလက်ဖျံပေါ်တွင် မှောက်လျက် (ဦးခေါင်းကို ကိုယ်ထည်ထက် အနည်းငယ်နှိမ့်၍) တင်ပြီး လက်ဖနောင့်ဖြင့် ပခုံးရိုးနှစ်ခုကြားကို ၅ ချက် ခပ်ဆတ်ဆတ် ပုတ်ပေးပါ။<br>• <strong>အဆင့် (၂) ရင်ဘတ်ဖိခြင်း (5 Chest Thrusts):</strong> မထွက်သေးပါက ပက်လက်လှန်ပြီး ရင်ညွန့်ရိုးအလယ်တည့်တည့်ကို လက်ညှိုးနှင့်လက်ခလယ် ၂ ချောင်းဖြင့် ၅ ချက် ဖိပေးပါ။ ပစ္စည်းထွက်လာသည်အထိ တစ်လှည့်စီ လုပ်ဆောင်ပါ။'
  },
  weather: {
    cls: 'alert-amber',
    html: '<strong>🌤️ ရာသီဥတုအလိုက် ကလေးအဝတ်အစား ဝတ်ဆင်ပေးနည်း:</strong><br>• <strong>နွေရာသီ (အပူချိန် 30°C အထက်):</strong> ချည်သားပါးပါး လက်တို ၁ ထပ်သာ ဝတ်ပေးပါ။ လည်ပင်းနှင့် ကျောကုန်းကို စမ်းကြည့်၍ ချွေးစေးထွက်နေပါက အဝတ်လျှော့ဝတ်ပေးပါ (မိတ်ဖုနှင့် အပူရှပ်ခြင်း ကာကွယ်ရန်)။<br>• <strong>မိုးရာသီ & ဆောင်းရာသီ:</strong> လူကြီးဝတ်ထားသည့် အလွှာအရေအတွက်ထက် <strong>၁ ထပ် ပိုဝတ်ပေးပါ (Adult + 1 Layer Rule)</strong>။ ခြေအိတ်ပါးပါး စွပ်ပေးထားပါ။'
  },
  skin: {
    cls: 'alert-green',
    html: '<strong>🧴 မွေးကင်းစ အရေပြား & ဒိုက်ပါလောင်ခြင်း ဂရုစိုက်နည်း:</strong><br>• <strong>ဒိုက်ပါလောင်ခြင်း (Diaper Rash):</strong> ဒိုက်ပါလဲတိုင်း ရေနွေးနွေးနှင့် ဂွမ်းစဖြင့် သန့်စင်ပြီး ခြောက်အောင်သုတ်ကာ Zinc Oxide ပါသော Barrier Cream လိမ်းပေးပါ။ တစ်နေ့ ၁၅ မိနစ်ခန့် ဒိုက်ပါချွတ်၍ လေသလပ်ခံပါ။<br>• <strong>နို့ပွေး/ဦးရေပြားအဖတ်လန်ခြင်း (Cradle Cap):</strong> ရေမချိုးမီ အုန်းဆီစစ်စစ် အနည်းငယ် လိမ်းထားပြီး ၁၅ မိနစ်အကြာတွင် ဘီးနုနုလေးဖြင့် ညင်သာစွာ ဖြီးချပေးပါ။'
  },
  ors: {
    cls: 'alert-amber',
    html: '<strong>💧 ဝမ်းလျှောချိန် ဓာတ်ဆားဖျော်နည်း & ရေဓာတ်ခန်းခြောက်ခြင်း လက္ခဏာ:</strong><br>• <strong>ORS ဖျော်စပ်နည်း အမှန်:</strong> ဓာတ်ဆားထုပ် အညွှန်းပါအတိုင်း ရေကျက်အေး (ဥပမာ 1 Liter သို့မဟုတ် 200ml) အတိအကျဖြင့်သာ ဖျော်ပါ။ ဖျော်ပြီး ၂၄ နာရီကျော်လျှင် သွန်ပစ်ပါ။<br>• <strong>🚨 ရေဓာတ်ခန်းခြောက်ခြင်း လက္ခဏာ:</strong> ငိုသော်လည်း မျက်ရည်မထွက်ခြင်း၊ နှုတ်ခမ်းနှင့် လျှာခြောက်သွေ့ခြင်း၊ ငယ်ထိပ်ချိုင့်ဝင်ခြင်း၊ ၆ နာရီအတွင်း ဆီးလုံးဝမသွားခြင်း ဖြစ်ပါက ဆေးရုံချက်ချင်းပြပါ။'
  },
  safety: {
    cls: 'alert-green',
    html: '<strong>🏠 အိမ်တွင်း ကလေးဘေးကင်းလုံခြုံရေး စစ်ဆေးချက် (Baby-Proofing):</strong><br>• ကလေးအိပ်ရာထဲတွင် ခေါင်းအုံးအပျော့ကြီးများ၊ စောင်ထူကြီးများနှင့် အရုပ်များ မထားပါနှင့် (အသက်ရှူကျပ်ခြင်း ကာကွယ်ရန်)။<br>• လေးဖက်ထောက်သွားချိန်မှစ၍ လျှပ်စစ်ပလပ်ပေါက်များကို အဖုံးပိတ်ထားပါ၊ ရေပုံးများထဲ ရေအပြည့်မထည့်ထားပါနှင့်၊ ဆေးဝါးနှင့် ခြင်ဆေးဘူးများကို ကလေးလက်လှမ်းမမီရာ အမြင့်တွင် သိမ်းပါ။'
  },
  latch: {
    cls: 'alert-green',
    html: '<strong>🤱 မိခင်နို့စို့ပုံ မှန်ကန်ရေး & နို့ထွက်ကောင်းစေရန် (Latch & Supply):</strong><br>• <strong>မှန်ကန်သော နို့စို့ပုံ (Good Latch):</strong> ကလေးပါးစပ် ကျယ်ကျယ်ဟပြီး နို့သီးခေါင်းသာမက နို့သီးခေါင်းပတ်လည် အမည်းဝိုင်း (Areola) အောက်ပိုင်းကိုပါ ငုံမိရပါမည်။ မေမေ့နို့သီးခေါင်း နာကျင်ခြင်း မရှိရပါ။<br>• <strong>နို့ထွက်ကောင်းစေရန်:</strong> နို့များများညှစ်/တိုက်ပေးခြင်း (Supply & Demand)၊ ရေတစ်နေ့ ၈–၁၀ ခွက်သောက်ခြင်း၊ ဟင်းချိုရည်ပူပူ၊ ပဲဟင်းရည်နှင့် စိတ်ဖိစီးမှု လျှော့ချခြင်းတို့ ပြုလုပ်ပါ။'
  }
});

// 1. Smart Wake-Window & Next Feeding Predictor

// (Unified into primary startVoiceQuickLog handler)


// 3. Breastmilk Pumping & Freezer Stash Expiry Tracker




// 5. Post-Vaccine Symptom & Fever Watcher
function addPostVaccineLog() {
  const child = getActiveChild();
  if (!child) return;
  const vacName = document.getElementById('pvVacName')?.value.trim() || 'ကာကွယ်ဆေး';
  const tempF = parseFloat(document.getElementById('pvTempF')?.value || '0');
  const symptom = document.getElementById('pvSymptom')?.value || '';
  child.postVaccineLogs = child.postVaccineLogs || [];
  child.postVaccineLogs.unshift({ id: 'pv_' + Date.now(), vacName, tempF, symptom, time: getNowDateTimeStr() });
  saveStore();
  renderPostVaccineLogs();
  if (tempF >= 101 || symptom.includes('101°F')) {
    showToast('🚨 အဖျား 101°F အထက်ရှိပါက ဆရာဝန်နှင့် ချက်ချင်းတိုင်ပင်ပါ!');
  } else {
    showToast('🌡️ ဆေးထိုးပြီး လက္ခဏာ မှတ်တမ်းတင်ပြီးပါပြီ');
  }
}

function renderPostVaccineLogs() {
  const box = document.getElementById('postVaccineLogList');
  const child = getActiveChild();
  if (!box || !child) return;
  box.innerHTML = (child.postVaccineLogs || []).slice(0, 8).map(l => `
    <div style="padding:6px 8px; margin-bottom:4px; border-radius:8px; background:var(--bg); border:1px solid var(--border); font-size:0.78rem;">
      <strong>💉 ${l.vacName}</strong> (${l.time}) — ${l.tempF ? `<strong>${l.tempF}°F</strong> • ` : ''}${l.symptom}
    </div>
  `).join('');
}

// 6. Smart Diaper & Clothes Size Predictor
function renderDiaperSizePredictor() {
  const box = document.getElementById('diaperSizePredictorBox');
  if (!box) return;
  const child = getActiveChild();
  if (!child) {
    box.innerHTML = '👶 အပေါ်ညာဘက်ထောင့်ရှိ <strong>+ ကလေး</strong> ခလုတ်မှ ကလေးအချက်အလက်နှင့် ကိုယ်အလေးချိန် (kg) ထည့်သွင်းလိုက်ပါက ဒိုက်ပါဆိုဒ် (NB/S/M/L/XL)၊ တစ်နေ့ကုန်ကျနိုင်ခြေနှင့် အဝတ်အစားဆိုဒ်ကို အလိုအလျောက် တွက်ချက်ပြသပေးပါမည်။';
    return;
  }
  const recs = child.growthRecords || [];
  const latestW = recs.length ? parseFloat(recs[recs.length - 1].weightKg) : 0;
  if (!latestW) {
    box.innerHTML = '📏 အပေါ်တွင် ကိုယ်အလေးချိန် (kg) တစ်ကြိမ် ထည့်သွင်းလိုက်ပါက ဒိုက်ပါဆိုဒ် (NB/S/M/L/XL) နှင့် တစ်နေ့ကုန်ကျနိုင်ခြေကို အလိုအလျောက် တွက်ချက်ပေးပါမည်။';
    return;
  }
  let size = 'NB (Newborn)', perDay = '8–10 ခု', clothes = '0–3 Months (56–62 cm)';
  if (latestW >= 12) { size = 'XL (12–17 kg)'; perDay = '4–5 ခု'; clothes = '18–24 Months (86–92 cm)'; }
  else if (latestW >= 9) { size = 'L (9–14 kg)'; perDay = '5–6 ခု'; clothes = '12–18 Months (80–86 cm)'; }
  else if (latestW >= 6) { size = 'M (6–11 kg)'; perDay = '6–7 ခု'; clothes = '6–12 Months (68–80 cm)'; }
  else if (latestW >= 4) { size = 'S (4–8 kg)'; perDay = '7–8 ခု'; clothes = '3–6 Months (62–68 cm)'; }

  box.innerHTML = `<div class="alert-green">
    • လက်ရှိ ကိုယ်အလေးချိန်: <strong>${latestW} kg</strong><br>
    • သင့်တော်သော ဒိုက်ပါဆိုဒ်: <strong>${size}</strong> (တစ်နေ့ ပျမ်းမျှ <strong>${perDay}</strong> ကုန်နိုင်သည်)<br>
    • ခန့်မှန်း အဝတ်အစားဆိုဒ်: <strong>${clothes}</strong>
  </div>`;
}

// 7. Medical Vault (Prescription & Ultrasound Photo Storage)
function handleMedicalVaultUpload(ev) {
  const file = ev.target.files?.[0];
  if (!file) return;
  const title = document.getElementById('mvTitle')?.value.trim() || 'ဆေးစာရွက်မှတ်တမ်း';
  const dateStr = document.getElementById('mvDate')?.value || getLocalDateStr();
  const reader = new FileReader();
  reader.onload = function(e) {
    const img = new Image();
    img.onload = function() {
      const scale = Math.min(1, 560 / img.width);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      store.medicalVault = store.medicalVault || [];
      store.medicalVault.unshift({ id: 'mv_' + Date.now(), title, date: dateStr, img: canvas.toDataURL('image/jpeg', 0.75) });
      store.medicalVault = store.medicalVault.slice(0, 20);
      saveStore();
      if (document.getElementById('mvTitle')) document.getElementById('mvTitle').value = '';
      renderMedicalVault();
      showToast('🗂️ ဆေးစာရွက်ဓာတ်ပုံ သိမ်းဆည်းပြီးပါပြီ');
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
  ev.target.value = '';
}

function deleteMedicalVaultItem(id) {
  store.medicalVault = (store.medicalVault || []).filter(m => m.id !== id);
  saveStore();
  renderMedicalVault();
}

function renderMedicalVault() {
  const box = document.getElementById('medicalVaultList');
  const dIn = document.getElementById('mvDate');
  if (dIn && !dIn.value) dIn.value = getLocalDateStr();
  if (!box) return;
  box.innerHTML = (store.medicalVault || []).map(m => `
    <div style="background:var(--bg); border:1px solid var(--border); border-radius:8px; overflow:hidden;">
      <img src="${m.img}" alt="${m.title}" style="width:100%; height:110px; object-fit:cover; display:block;" />
      <div style="padding:5px 7px;">
        <div style="font-weight:700; font-size:0.75rem;">${m.title}</div>
        <div style="display:flex; justify-content:space-between; font-size:0.68rem; color:var(--muted);">
          <span>${m.date}</span>
          <button type="button" onclick="deleteMedicalVaultItem('${m.id}')" style="background:none; border:none; color:var(--danger); cursor:pointer;">ဖျက်</button>
        </div>
      </div>
    </div>
  `).join('');
}

// 8. Pediatrician & OG Clinic Directory
function addDoctorDirectoryEntry() {
  const name = document.getElementById('docDirName')?.value.trim();
  const phone = document.getElementById('docDirPhone')?.value.trim();
  const note = document.getElementById('docDirNote')?.value.trim();
  if (!name) { showToast('⚠️ ဆရာဝန်/ဆေးခန်းအမည် ထည့်ပါ'); return; }
  store.doctorDirectory = store.doctorDirectory || [];
  store.doctorDirectory.unshift({ id: 'doc_' + Date.now(), name, phone, note });
  saveStore();
  if (document.getElementById('docDirName')) document.getElementById('docDirName').value = '';
  if (document.getElementById('docDirPhone')) document.getElementById('docDirPhone').value = '';
  if (document.getElementById('docDirNote')) document.getElementById('docDirNote').value = '';
  renderDoctorDirectory();
  showToast('🩺 ဆေးခန်းလိပ်စာ သိမ်းဆည်းပြီးပါပြီ');
}

function deleteDoctorDirectoryEntry(id) {
  store.doctorDirectory = (store.doctorDirectory || []).filter(d => d.id !== id);
  saveStore();
  renderDoctorDirectory();
}

function renderDoctorDirectory() {
  const box = document.getElementById('doctorDirectoryList');
  if (!box) return;
  box.innerHTML = (store.doctorDirectory || []).map(d => `
    <div style="display:flex; justify-content:space-between; align-items:center; padding:6px 8px; margin-bottom:5px; border-radius:8px; background:var(--bg); border:1px solid var(--border); font-size:0.78rem;">
      <div>
        <strong>🩺 ${escapeHTML(d.name)}</strong> ${d.note ? `<span style="color:var(--muted);">(${d.note})</span>` : ''}<br>
        ${d.phone ? `<a href="tel:${d.phone}" style="color:var(--primary); font-weight:700; text-decoration:none;">📞 ${d.phone}</a>` : ''}
      </div>
      <button type="button" onclick="deleteDoctorDirectoryEntry('${d.id}')" style="background:none; border:none; color:var(--danger); cursor:pointer;">✕</button>
    </div>
  `).join('');
}




// Breastmilk Pumping & Freezer Stash Expiry Tracker
function addMilkStashItem() {
  const amt = document.getElementById('bmStashAmount')?.value.trim();
  const storage = document.getElementById('bmStashStorage')?.value || 'fridge';
  const timeVal = document.getElementById('bmStashTime')?.value || getNowDateTimeStr();
  if (!amt) { showToast('⚠️ ပမာဏ ရိုက်ထည့်ပါ'); return; }

  const startDt = new Date(timeVal.replace(' ', 'T'));
  const hoursMap = { room: 4, fridge: 96, freezer: 4320 };
  const labelMap = { room: 'အခန်းအပူချိန် (၄ နာရီ)', fridge: 'ရေခဲသေတ္တာအောက်ထပ် (၄ ရက်)', freezer: 'ခဲခန်း (၆ လ)' };
  const expDt = new Date((isNaN(startDt) ? Date.now() : startDt.getTime()) + (hoursMap[storage] || 96) * 3600000);
  const expStr = `${expDt.getFullYear()}-${String(expDt.getMonth()+1).padStart(2,'0')}-${String(expDt.getDate()).padStart(2,'0')} ${String(expDt.getHours()).padStart(2,'0')}:${String(expDt.getMinutes()).padStart(2,'0')}`;

  store.milkStash = store.milkStash || [];
  store.milkStash.unshift({ id: 'ms_' + Date.now(), amt, storageLabel: labelMap[storage], expStr, expMs: expDt.getTime() });
  saveStore();
  if (document.getElementById('bmStashAmount')) document.getElementById('bmStashAmount').value = '';
  renderMilkStashList();
  showToast('🧊 နို့ရည်သိမ်းဆည်းမှု မှတ်တမ်းတင်ပြီးပါပြီ');
}

function deleteMilkStashItem(id) {
  store.milkStash = (store.milkStash || []).filter(m => m.id !== id);
  saveStore();
  renderMilkStashList();
}

function renderMilkStashList() {
  const box = document.getElementById('milkStashList');
  const timeIn = document.getElementById('bmStashTime');
  if (timeIn && !timeIn.value) timeIn.value = getNowDateTimeStr();
  if (!box) return;
  const now = Date.now();
  box.innerHTML = (store.milkStash || []).map(m => {
    const expired = m.expMs && m.expMs < now;
    return `<div style="display:flex; justify-content:space-between; align-items:center; padding:6px 8px; margin-bottom:5px; border-radius:8px; background:${expired ? '#fee2e2' : 'var(--bg)'}; border:1px solid var(--border); font-size:0.78rem;">
      <div>
        <strong>🍼 ${m.amt}</strong> • ${m.storageLabel}<br>
        <span style="color:${expired ? 'var(--danger)' : 'var(--success)'}; font-weight:600;">${expired ? '⚠️ သက်တမ်းကုန်ဆုံးပြီ' : '⏳ သက်တမ်းကုန်မည့်အချိန်'}: ${m.expStr}</span>
      </div>
      <button type="button" onclick="deleteMilkStashItem('${m.id}')" style="background:none; border:none; color:var(--danger); cursor:pointer;">✕</button>
    </div>`;
  }).join('');
}

function initV16Suite() {
  renderMilkStashList();
  renderPostVaccineLogs();
  renderDiaperSizePredictor();
  renderMedicalVault();
  renderDoctorDirectory();
}


