// ===== js/extras-v19.4.5.js: reminder health check, "more" menu, empty states, live widget status, vaccine tags =====

// ---------- "⋯ More" header menu ----------
function toggleMoreMenu(ev) {
  if (ev) ev.stopPropagation();
  const m = document.getElementById('moreMenu');
  if (m) m.classList.toggle('open');
}
function closeMoreMenu() {
  const m = document.getElementById('moreMenu');
  if (m) m.classList.remove('open');
}
document.addEventListener('click', (e) => {
  const wrap = document.querySelector('.more-wrap');
  if (wrap && !wrap.contains(e.target)) closeMoreMenu();
});

// ---------- Empty states shown before any child is added ----------
function renderNoChildEmptyCards() {
  const hint = (txt) => `<div class="empty-hint">${txt}<br>
    <button type="button" class="btn btn-sm" style="margin-top:8px; background:var(--primary); color:#fff; padding:8px 14px;" onclick="openChildModal(false)">👶 ကလေးအချက်အလက် ထည့်မည်</button></div>`;
  const glance = document.getElementById('todayGlanceGrid');
  if (glance) glance.innerHTML = hint('ကလေးအချက်အလက် ထည့်လိုက်လျှင် ဒီနေရာတွင် ဒီနေ့ နို့တိုက်၊ အိပ်စက်၊ ဆီး/ဝမ်း အကျဉ်းချုပ် ပေါ်လာပါမည်။');
  const tl = document.getElementById('timeline24hGrid');
  if (tl) tl.innerHTML = hint('နေ့စဉ်မှတ်တမ်း သွင်းသည်နှင့် ၂၄ နာရီ အချိန်ဇယား ဒီနေရာတွင် ပေါ်လာပါမည်။');
  ['smartFeedWakePredictorBox', 'weeklyTrendBadgeBox', 'hydrationTargetBox', 'dayNightSleepBox', 'dailyInsightBox'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = '';
  });
}

// ---------- Vaccine names: tag private / optional vaccines (not in the basic EPI list) ----------
const PRIVATE_VACCINE_RE = /Influenza|Varicella|Hepatitis A|Hep A|ရာသီတုပ်ကွေး|ရေကျောက်|အသည်းရောင်အေ/i;
function decorateVaccineName(name) {
  return String(name == null ? '' : name).split(' + ').map(part => {
    const safe = escapeHTML(part);
    return PRIVATE_VACCINE_RE.test(part) ? `<span class="vac-private">🏷️ ${safe}</span>` : safe;
  }).join(' + ');
}

// ---------- Reminder health check ----------
function isNativeApp() {
  return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
}

function reminderBrandTips() {
  const ua = navigator.userAgent || '';
  const tips = {
    xiaomi: ['Xiaomi / Redmi / POCO', 'Settings → Apps → Manage apps → ရင်သွေးမှတ်တမ်း → Autostart ဖွင့်ပါ၊ Battery saver → "No restrictions" ရွေးပါ။'],
    oppo: ['OPPO / realme / OnePlus', 'Settings → Battery → ရင်သွေးမှတ်တမ်း → "Allow background activity" နှင့် Auto-launch ဖွင့်ပါ။'],
    vivo: ['vivo / iQOO', 'Settings → Battery → Background power consumption → ရင်သွေးမှတ်တမ်း → "Allow" ရွေးပါ၊ Autostart ဖွင့်ပါ။'],
    huawei: ['Huawei / Honor', 'Settings → Battery → App launch → ရင်သွေးမှတ်တမ်း → "Manage manually" ပြီး Auto-launch၊ Secondary launch၊ Run in background အားလုံး ဖွင့်ပါ။'],
    samsung: ['Samsung', 'Settings → Apps → ရင်သွေးမှတ်တမ်း → Battery → "Unrestricted" ရွေးပါ၊ Device care → Sleeping apps ထဲမှ ဖယ်ပါ။'],
    infinix: ['Infinix / Tecno / itel', 'Phone Master (သို့) Settings → Battery → App launch/Autostart ကို ရင်သွေးမှတ်တမ်းအတွက် ဖွင့်ပါ၊ Battery optimisation ကို "Don\'t optimise" ရွေးပါ။']
  };
  let key = null;
  if (/Xiaomi|Redmi|POCO|MIUI|\bMi \b/i.test(ua)) key = 'xiaomi';
  else if (/OPPO|realme|OnePlus|CPH\d/i.test(ua)) key = 'oppo';
  else if (/vivo|iQOO/i.test(ua)) key = 'vivo';
  else if (/HUAWEI|HONOR/i.test(ua)) key = 'huawei';
  else if (/SAMSUNG|SM-/i.test(ua)) key = 'samsung';
  else if (/Infinix|TECNO|itel/i.test(ua)) key = 'infinix';
  const rows = key ? [tips[key]] : Object.values(tips);
  return rows.map(r => `<div style="margin-bottom:6px;"><strong>${escapeHTML(r[0])}:</strong> ${escapeHTML(r[1])}</div>`).join('');
}

async function openReminderHealth() {
  closeSettings();
  const modal = document.getElementById('reminderHealthModal');
  if (!modal) return;
  modal.classList.add('open');
  await renderReminderHealth();
}
function closeReminderHealth() {
  const modal = document.getElementById('reminderHealthModal');
  if (modal) modal.classList.remove('open');
}

async function renderReminderHealth() {
  const body = document.getElementById('reminderHealthBody');
  if (!body) return;
  const row = (ok, label, extra) => `<div class="rh-row ${ok === true ? 'rh-ok' : ok === false ? 'rh-bad' : 'rh-info'}">
    <span>${ok === true ? '✅' : ok === false ? '⚠️' : 'ℹ️'} ${label}</span>${extra || ''}</div>`;
  if (!isNativeApp()) {
    body.innerHTML = row(null, 'ဤစစ်ဆေးမှုသည် Android APK အတွက်သာ ဖြစ်ပါသည်။ Browser တွင် app ဖွင့်ထားမှသာ သတိပေးချက် ထွက်ပါမည်။');
    return;
  }
  const LN = window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications;
  let html = '';
  if (!LN) {
    body.innerHTML = row(false, 'Notification plugin မတွေ့ပါ။');
    return;
  }
  try {
    const p = await LN.checkPermissions();
    const ok = p && p.display === 'granted';
    html += row(ok, 'Notification ခွင့်ပြုချက်', ok ? '' : '<button type="button" class="btn-sm" onclick="rhRequestPerm()">ခွင့်ပြုမည်</button>');
  } catch (e) { html += row(false, 'Notification ခွင့်ပြုချက် စစ်မရပါ'); }
  try {
    if (LN.checkExactNotificationSetting) {
      const s = await LN.checkExactNotificationSetting();
      const ok = !s || s.exact_alarm !== 'denied';
      html += row(ok, 'အချိန်မှန် Alarm (Alarms & reminders)', ok ? '' : '<button type="button" class="btn-sm" onclick="rhOpenExact()">ဖွင့်မည်</button>');
    }
  } catch (e) {}
  try {
    const pend = await LN.getPending();
    const n = (pend && pend.notifications ? pend.notifications.length : 0);
    html += row(null, `စောင့်ဆိုင်းနေသော သတိပေးချက် ${n} ခု`);
  } catch (e) {}
  html += `<div class="rh-actions">
      <button type="button" class="btn-sm" style="background:#0284c7;color:#fff;" onclick="rhTestReminder()">🔔 ၁ မိနစ်နောက် စမ်းသပ်ချက်</button>
      <button type="button" class="btn-sm" style="background:#059669;color:#fff;" onclick="rhRescheduleAll()">🔄 သတိပေးချက်အားလုံး ပြန်ချိန်မည်</button>
    </div>
    <div class="rh-tips"><strong>🔋 ဖုန်းအမျိုးအစားအလိုက် Battery ဆက်တင်</strong><br>
    ${reminderBrandTips()}
    <div style="margin-top:6px;">စမ်းသပ်ချက်ကို app ပိတ်ပြီး ၁ မိနစ် စောင့်ကြည့်ပါ။ မလာလျှင် အထက်ပါ battery ဆက်တင်ကို ပြင်ပါ။</div></div>`;
  body.innerHTML = html;
}

async function rhRequestPerm() {
  try { await window.Capacitor.Plugins.LocalNotifications.requestPermissions(); } catch (e) {}
  renderReminderHealth();
}
async function rhOpenExact() {
  try { await window.Capacitor.Plugins.LocalNotifications.changeExactNotificationSetting(); } catch (e) {}
  setTimeout(renderReminderHealth, 800);
}
async function rhTestReminder() {
  try {
    const LN = window.Capacitor.Plugins.LocalNotifications;
    await LN.schedule({ notifications: [{ id: 99901, title: '🔔 စမ်းသပ် သတိပေးချက်', body: 'ဤစာ ရောက်လာလျှင် Reminder အလုပ်လုပ်ပါသည်။', schedule: { at: new Date(Date.now() + 60000) } }] });
    showToast('🔔 ၁ မိနစ်အတွင်း စမ်းသပ်ချက် ရောက်လာပါမည် — app ပိတ်ထားနိုင်ပါသည်');
  } catch (e) { showToast('⚠️ စမ်းသပ်ချက် ချိန်မရပါ'); }
  setTimeout(renderReminderHealth, 500);
}

// Re-register every upcoming reminder (alarms + vaccine notices). Runs on app start and from the health check.
async function rescheduleAllReminders(silent) {
  let n = 0;
  try {
    const now = Date.now();
    for (const alm of (store.customAlarms || [])) {
      const stepMs = Math.max(1, alm.mins || 60) * 60000;
      let at = new Date(alm.triggerAtIso || now).getTime();
      if (at <= now) {
        if (!alm.repeating) continue;
        at += Math.ceil((now - at) / stepMs) * stepMs;
        alm.triggerAtIso = new Date(at).toISOString();
      }
      await scheduleRepeatingNativeReminder(alm.notifId, `⏰ ${alm.title}`, `သတ်မှတ်ထားသော အချိန် (${alm.mins} မိနစ်) ပြည့်ပါပြီ။`, new Date(at), alm.mins, alm.repeating);
      n++;
    }
    saveStore();
    if (typeof scheduleAdvanceVaccineNotifications === 'function') await scheduleAdvanceVaccineNotifications();
  } catch (e) {}
  if (!silent) showToast(`🔄 သတိပေးချက် ${n} ခု ပြန်ချိန်ပြီး (ကာကွယ်ဆေး သတိပေးချက်ပါ)`);
}
async function rhRescheduleAll() { await rescheduleAllReminders(false); renderReminderHealth(); }

async function startupReminderCheck() {
  if (!isNativeApp()) return;
  const LN = window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications;
  if (!LN) return;
  try {
    await rescheduleAllReminders(true);
    const p = await LN.checkPermissions();
    if (p && p.display === 'denied' && !store.settings.notifDeniedWarned) {
      store.settings.notifDeniedWarned = true;
      saveStore();
      showToast('⚠️ Notification ပိတ်ထားသဖြင့် သတိပေးချက် မလာနိုင်ပါ — ⚙️ ဆက်တင် → Reminder စစ်ဆေးရန် ကိုနှိပ်ပါ');
    }
  } catch (e) {}
}

// ---------- Live widget status (last feed / pee / poop / sleep) ----------
function buildWidgetStatusText() {
  const child = (typeof getActiveChild === 'function') ? getActiveChild() : null;
  if (!child) return 'ကလေး မထည့်ရသေးပါ';
  const logs = child.dailyLogs || [];
  const today = (typeof getLocalDateStr === 'function') ? getLocalDateStr() : '';
  const fmt = (t) => (t.startsWith(today) ? t.slice(11, 16) : t.slice(5, 16));
  const lastOf = (pred) => {
    let best = null;
    logs.forEach(l => { if (l.time && pred(l) && (!best || l.time > best)) best = l.time; });
    return best ? fmt(best) : '-';
  };
  const detail = (l) => String(l.detail || '');
  const feed = lastOf(l => l.type === 'မိခင်နို့တိုက်' || l.type === 'နို့ဘူးတိုက်');
  const pee = lastOf(l => (l.type === 'ဆီး/ဝမ်း' && detail(l).includes('ဆီး')) || l.type === 'ဆီးသွား');
  const poop = lastOf(l => (l.type === 'ဆီး/ဝမ်း' && detail(l).includes('ဝမ်း')) || l.type === 'ဝမ်းသွား');
  const sleep = child.activeSleepStartStr
    ? child.activeSleepStartStr.slice(11, 16) + ' ${store.settings?.lang === 'en' ? ' sleeping since' : ' မှ အိပ်နေ'}'
    : lastOf(l => l.type === 'အိပ်ချိန်' || l.type === 'အိပ်စက်ချိန်');
  return `${child.name}  🤱 ${feed}  💧 ${pee}  💩 ${poop}  😴 ${sleep}`;
}
let _widgetSyncTimer = null;
function syncWidgetStatus() {
  try {
    if (!isNativeApp() || typeof getDownloadSaverPlugin !== 'function') return;
    const plugin = getDownloadSaverPlugin();
    if (plugin && plugin.setWidgetStatus) plugin.setWidgetStatus({ text: buildWidgetStatusText() }).catch(() => {});
  } catch (e) {}
}
function syncWidgetStatusSoon() {
  clearTimeout(_widgetSyncTimer);
  _widgetSyncTimer = setTimeout(syncWidgetStatus, 1500);
}

window.addEventListener('DOMContentLoaded', () => {
  // keep the widget text fresh: after each full render and whenever the app goes to the background
  if (typeof window.renderAll === 'function') {
    const baseRenderAll = window.renderAll;
    window.renderAll = function () { const r = baseRenderAll.apply(this, arguments); syncWidgetStatusSoon(); return r; };
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) syncWidgetStatus(); });
  setTimeout(startupReminderCheck, 2500);
});
