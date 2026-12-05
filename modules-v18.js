// ===== js/modules-v18.js: Modular Extensions for v18.1 =====

function escapeHTML(v) {
  return String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function refreshTargetedSuite() {
  if (typeof renderPregnancySuite === 'function') renderPregnancySuite();
  if (typeof updateLastNursingSideBadge === 'function') updateLastNursingSideBadge();
  if (typeof checkAutoNightMode === 'function') checkAutoNightMode();
}

async function unlockWithBiometrics() {
  const errEl = document.getElementById('pinErrorMsg');
  try {
    const CapBio = window.Capacitor?.Plugins?.NativeBiometric
      || (typeof window.Capacitor?.registerPlugin === 'function' && window.Capacitor.isNativePlatform?.()
          ? window.Capacitor.registerPlugin('NativeBiometric') : null);
    if (CapBio) {
      const avail = await CapBio.isAvailable().catch(() => ({ isAvailable: false }));
      if (!avail || !avail.isAvailable) {
        if (errEl) errEl.textContent = 'ℹ️ ဤဖုန်းတွင် လက်ဗွေ/မျက်နှာ မသတ်မှတ်ရသေးပါ — PIN ဖြင့် ဖွင့်ပါ';
        return;
      }
      await CapBio.verifyIdentity({
        reason: 'ရင်သွေးမှတ်တမ်း ဖွင့်ရန် လက်ဗွေဖြင့် အတည်ပြုပါ',
        title: 'Biometric Unlock'
      });
      document.getElementById('pinLockOverlay').style.display = 'none';
      showToast('👆 လက်ဗွေဖြင့် အောင်မြင်စွာ ဖွင့်ပြီးပါပြီ');
      return;
    }
    if (window.PublicKeyCredential && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()) {
      const challenge = new Uint8Array(16);
      crypto.getRandomValues(challenge);
      let credIdB64 = store.settings?.webauthnCredId;
      if (!credIdB64) {
        const cred = await navigator.credentials.create({
          publicKey: {
            challenge,
            rp: { name: 'ရင်သွေးမှတ်တမ်း' },
            user: { id: new Uint8Array([1, 2, 3, 4]), name: 'parent@yinthway', displayName: 'Parent' },
            pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
            authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required' },
            timeout: 30000
          }
        });
        if (cred) {
          store.settings.webauthnCredId = btoa(String.fromCharCode(...new Uint8Array(cred.rawId)));
          saveStore();
          document.getElementById('pinLockOverlay').style.display = 'none';
          showToast('👆 Biometric စနစ် ချိတ်ဆက်ပြီး ဖွင့်လှစ်ပြီးပါပြီ');
          return;
        }
      } else {
        const rawId = Uint8Array.from(atob(credIdB64), c => c.charCodeAt(0));
        const assertion = await navigator.credentials.get({
          publicKey: {
            challenge,
            allowCredentials: [{ type: 'public-key', id: rawId }],
            userVerification: 'required',
            timeout: 30000
          }
        });
        if (assertion) {
          document.getElementById('pinLockOverlay').style.display = 'none';
          showToast('👆 Biometric ဖြင့် ဖွင့်လှစ်ပြီးပါပြီ');
          return;
        }
      }
    }
    if (errEl) errEl.textContent = 'ℹ️ ဤစက်တွင် Biometric မရပါသဖြင့် ဂဏန်း ၄ လုံး PIN ဖြင့် ဖွင့်ပါ';
  } catch (e) {
    if (errEl) errEl.textContent = '⚠️ Biometric မအောင်မြင်ပါ — PIN နံပါတ် ရိုက်ထည့်ပါ';
  }
}

async function scheduleRepeatingNativeReminder(notifId, title, body, triggerAt, intervalMins, isRepeating) {
  const tone = typeof getSelectedNotificationTone === 'function' ? getSelectedNotificationTone() : 'lullaby';
  const preset = (typeof NOTIFICATION_TONE_PRESETS !== 'undefined' && NOTIFICATION_TONE_PRESETS[tone])
    ? NOTIFICATION_TONE_PRESETS[tone]
    : { channelId: 'babycare_tone_lullaby', androidRaw: 'tone_lullaby' };

  const Cap = window.Capacitor;
  if (Cap?.Plugins?.LocalNotifications) {
    try {
      if (typeof ensureAndroidNotificationChannels === 'function') {
        await ensureAndroidNotificationChannels();
      }
      await Cap.Plugins.LocalNotifications.registerActionTypes({
        types: [{
          id: 'FEED_MED_ACTIONS',
          actions: [
            { id: 'ACTION_DONE', title: '✅ တိုက်ပြီး (Done)' },
            { id: 'ACTION_SNOOZE', title: '💤 10m Snooze' }
          ]
        }]
      });
      // Capacitor's `every + count` repeats at fixed units (hourly x N), not "every N minutes".
      // So schedule the next few real occurrences explicitly: ids notifId*10 + k.
      const stepMs = Math.max(1, intervalMins || 60) * 60000;
      const occurrences = isRepeating ? 6 : 1;
      const notifs = [];
      for (let k = 0; k < occurrences; k++) {
        const o = {
          id: notifId * 10 + k,
          title,
          body,
          channelId: preset.channelId,
          actionTypeId: 'FEED_MED_ACTIONS',
          schedule: { at: new Date(new Date(triggerAt).getTime() + k * stepMs) }
        };
        if (preset.androidRaw) o.sound = preset.androidRaw;
        notifs.push(o);
      }
      try { await Cap.Plugins.LocalNotifications.cancel({ notifications: notifs.map(n => ({ id: n.id })) }); } catch (e) {}
      await Cap.Plugins.LocalNotifications.schedule({ notifications: notifs });
      return;
    } catch (e) {}
  }
  const delayMs = Math.max(1000, triggerAt.getTime() - Date.now());
  setTimeout(() => {
    if (typeof previewNotificationSound === 'function') previewNotificationSound();
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(title, { body, icon: 'icons/icon-192.png', silent: tone === 'silent' });
      } catch (e) {}
    }
  }, Math.min(delayMs, 2147483647));
}

function registerRepeatingAlarmActionListeners() {
  const Cap = window.Capacitor;
  if (Cap?.Plugins?.LocalNotifications) {
    try {
      Cap.Plugins.LocalNotifications.addListener('localNotificationActionPerformed', (ev) => {
        const notifId = ev?.notification?.id;
        const alm = (store.customAlarms || []).find(a => a.notifId === notifId || a.notifId === Math.floor(notifId / 10));
        if (!alm) return;
        if (ev.actionId === 'ACTION_DONE') markAlarmDone(alm.id);
        else if (ev.actionId === 'ACTION_SNOOZE') snoozeScheduledAlarm(alm.id, 10);
      });
    } catch (e) {}
  }
}

function handleWidgetQuickLogDeepLink(urlStr) {
  try {
    let params;
    if (urlStr) {
      params = new URL(urlStr).searchParams;
    } else {
      params = new URLSearchParams(window.location.search);
    }
    const action = params.get('quicklog');
    if (!action) return;
    // each widget tap carries a unique nonce (t=...) so the same tap is never logged twice
    const nonce = params.get('t');
    if (nonce) {
      let last = null;
      try { last = localStorage.getItem('babycare_last_quicklog_nonce'); } catch (e) {}
      if (last === nonce) return;
    }
    const child = getActiveChild();
    if (!child) return;
    const valid = ['feed', 'pee', 'poop', 'sleep'];
    if (valid.includes(action)) {
      if (nonce) { try { localStorage.setItem('babycare_last_quicklog_nonce', nonce); } catch (e) {} }
      // Same record shapes as the in-app One-Tap buttons, so counts, timeline and charts include widget taps.
      if (action === 'feed') instantLog('မိခင်နို့တိုက်', '⚡ Widget - မိခင်နို့တိုက်ပြီး');
      else if (action === 'pee') instantLog('ဆီး/ဝမ်း', 'ဆီး (Wet) ⚡ Widget');
      else if (action === 'poop') instantLog('ဆီး/ဝမ်း', 'ဝမ်း (Dirty) ⚡ Widget');
      else if (action === 'sleep') quickLogPreset(child.activeSleepStartMs ? 'wake' : 'sleep');
      if (!urlStr) window.history.replaceState({}, document.title, window.location.pathname);
    }
  } catch (e) {}
}

// Android widget buttons open the app with an intent URL; Capacitor delivers it through @capacitor/app
async function initWidgetDeepLinkListener() {
  const AppPlugin = window.Capacitor?.Plugins?.App;
  if (!AppPlugin) return;
  try {
    AppPlugin.addListener('appUrlOpen', (ev) => { if (ev && ev.url) handleWidgetQuickLogDeepLink(ev.url); });
  } catch (e) {}
  try {
    const launch = await AppPlugin.getLaunchUrl();
    if (launch && launch.url) handleWidgetQuickLogDeepLink(launch.url);
  } catch (e) {}
}

// Android 12+/14: exact alarms are off by default, so ask once to open the system toggle
async function ensureExactAlarmPermission() {
  try {
    const LN = window.Capacitor?.Plugins?.LocalNotifications;
    if (!LN || !LN.checkExactNotificationSetting) return;
    const st = await LN.checkExactNotificationSetting();
    if (st && st.exact_alarm === 'denied' && !(store.settings && store.settings.exactAlarmAsked)) {
      store.settings.exactAlarmAsked = true;
      saveStore();
      if (confirm('⏰ သတိပေးချက်များ အချိန်မှန်မှန် ပေးနိုင်ရန် "Alarms & reminders" ခွင့်ပြုချက် လိုအပ်ပါသည်။ ယခု ဖွင့်မလား?')) {
        await LN.changeExactNotificationSetting();
      }
    }
  } catch (e) {}
}

function calculateORSDose() {
  const wInput = document.getElementById('orsWeightKg');
  const child = getActiveChild();
  if (wInput && !wInput.value && child?.growthLogs?.length) {
    const lastW = child.growthLogs.slice().reverse().find(g => g.weight != null);
    if (lastW) wInput.value = lastW.weight;
  }
  const kg = parseFloat(wInput?.value) || 0;
  const plan = document.getElementById('orsSeverity')?.value || 'planA';
  const box = document.getElementById('orsResultBox');
  if (!box) return;
  if (plan === 'planC') {
    box.innerHTML = '<div class="alert-red">🚨 <strong>အရေးပေါ် (WHO Plan C):</strong> မျက်တွင်းချိုင့်ခြင်း၊ နုံးခွေခြင်း၊ ရေမသောက်နိုင်ခြင်းသည် ပြင်းထန်ရေဓာတ်ခန်းခြောက်မှု ဖြစ်ပါသည်။ အကြောဆေးသွင်းရန် နီးစပ်ရာ ဆေးရုံသို့ ချက်ချင်းသွားပါ!</div>';
    return;
  }
  if (kg <= 0) {
    box.innerHTML = 'ကိုယ်အလေးချိန် ထည့်သွင်းပါက WHO စံနှုန်း ORS ဓာတ်ဆားရည် တိုက်ရမည့် ပမာဏကို တွက်ချက်ပေးပါမည်။';
    return;
  }
  const ageM = child ? getAgeInMonths(child.dob) : 12;
  if (plan === 'planA') {
    const perStool = ageM < 24 ? '50 – 100 ml (လက်ဖက်ရည်ပန်းကန် တစ်ဝက်ခန့်)' : '100 – 200 ml (ဖန်ခွက်တစ်ဝက် မှ တစ်ခွက်)';
    box.innerHTML = `💧 <strong>WHO Plan A (အိမ်တွင်းကုသမှု):</strong> ဝမ်းတစ်ကြိမ်သွားပြီးတိုင်း ORS ဓာတ်ဆားရည် <strong>${perStool}</strong> ကို ဇွန်းဖြင့် ဖြည်းဖြည်းချင်း တိုက်ပါ။ မိခင်နို့ ဆက်တိုက်ပါ။`;
  } else {
    const min4h = Math.round(kg * 75);
    box.innerHTML = `⚠️ <strong>WHO Plan B (၄ နာရီအတွင်း ပြန်လည်ဖြည့်တင်းမှု):</strong> ${kg} kg အတွက် ပထမ ၄ နာရီအတွင်း ORS ဓာတ်ဆားရည် စုစုပေါင်း <strong>${min4h} ml</strong> (75 ml/kg) ကို အနည်းငယ်စီ မကြာခဏ တိုက်ပါ။ ၄ နာရီပြည့်လျှင် ပြန်စစ်ဆေးပါ။`;
  }
}

window.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    handleWidgetQuickLogDeepLink();
    initWidgetDeepLinkListener();
    ensureExactAlarmPermission();
  }, 600);
});
