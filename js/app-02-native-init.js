// ===== Native Android Capacitor Bridge (Notifications, Back Button, StatusBar) =====
function initCapacitorNative() {
  const Cap = window.Capacitor;
  if (!Cap || !Cap.Plugins) return;

  // 1. Android Hardware Back Button Handler
  if (Cap.Plugins.App) {
    Cap.Plugins.App.addListener('backButton', () => {
      const openModal = document.querySelector('.modal.open');
      if (openModal) {
        openModal.classList.remove('open');
      } else {
        Cap.Plugins.App.exitApp();
      }
    });
  }

  // 2. Status Bar Color Sync
  if (Cap.Plugins.StatusBar) {
    try {
      Cap.Plugins.StatusBar.setBackgroundColor({ color: '#0284c7' });
    } catch (e) {}
  }
}


// ===== Custom Notification Sound Engine (v19.4.5) =====
const NOTIFICATION_TONE_PRESETS = {
  lullaby: {
    labelMy: 'ချော့သိပ်သံစဉ် (Gentle Lullaby)',
    labelEn: 'Gentle Lullaby',
    wavFile: 'sounds/tone_lullaby.wav',
    androidRaw: 'tone_lullaby',
    channelId: 'babycare_tone_lullaby',
    notes: [[523.25, 0.24], [659.25, 0.24], [783.99, 0.32], [1046.5, 0.42]]
  },
  chime: {
    labelMy: 'ကြည်လင်ခေါင်းလောင်းသံ (Soft Chime)',
    labelEn: 'Soft Chime',
    wavFile: 'sounds/tone_chime.wav',
    androidRaw: 'tone_chime',
    channelId: 'babycare_tone_chime',
    notes: [[659.25, 0.18], [880.0, 0.22], [1174.66, 0.34]]
  },
  bell: {
    labelMy: 'နှိုးစက်ခေါင်းလောင်းသံ (Clear Bell)',
    labelEn: 'Clear Bell',
    wavFile: 'sounds/tone_bell.wav',
    androidRaw: 'tone_bell',
    channelId: 'babycare_tone_bell',
    notes: [[783.99, 0.15], [783.99, 0.15], [1046.5, 0.38]]
  },
  marimba: {
    labelMy: 'မာရင်ဘာ ဂီတသံ (Sweet Marimba)',
    labelEn: 'Sweet Marimba',
    wavFile: 'sounds/tone_marimba.wav',
    androidRaw: 'tone_marimba',
    channelId: 'babycare_tone_marimba',
    notes: [[440.0, 0.16], [554.37, 0.16], [659.25, 0.16], [880.0, 0.3]]
  },
  custom: {
    labelMy: 'ကိုယ်ပိုင် အသံဖိုင် (Custom Audio)',
    labelEn: 'Custom Audio File',
    wavFile: null,
    androidRaw: 'tone_chime',
    channelId: 'babycare_tone_chime',
    notes: [[587.33, 0.2], [880.0, 0.3]]
  },
  silent: {
    labelMy: 'အသံပိတ် / တုန်ခါမှုသာ (Silent)',
    labelEn: 'Silent / Vibrate Only',
    wavFile: null,
    androidRaw: null,
    channelId: 'babycare_tone_silent',
    notes: []
  }
};

function getSelectedNotificationTone() {
  return store.settings?.notifTone || 'lullaby';
}

function syncNotificationToneUI() {
  const tone = getSelectedNotificationTone();
  const customName = store.settings?.customToneName || '';
  ['alarmToneSelect', 'settingsToneSelect'].forEach(id => {
    const el = document.getElementById(id);
    if (el && el.value !== tone) el.value = tone;
  });
  const showCustom = tone === 'custom';
  const r1 = document.getElementById('customTonePickerRow');
  const r2 = document.getElementById('settingsCustomToneRow');
  if (r1) r1.style.display = showCustom ? 'flex' : 'none';
  if (r2) r2.style.display = showCustom ? 'flex' : 'none';
  const n1 = document.getElementById('customToneFileName');
  const n2 = document.getElementById('settingsCustomToneName');
  if (n1) n1.textContent = customName ? `🎵 ${customName}` : '';
  if (n2) n2.textContent = customName ? `🎵 ${customName}` : '';
}

async function ensureAndroidNotificationChannels() {
  const Cap = window.Capacitor;
  if (!Cap?.Plugins?.LocalNotifications?.createChannel) return;
  const channels = [
    { id: 'babycare_tone_lullaby', name: 'Gentle Lullaby Alerts', sound: 'tone_lullaby', importance: 4, vibration: true },
    { id: 'babycare_tone_chime', name: 'Soft Chime Alerts', sound: 'tone_chime', importance: 4, vibration: true },
    { id: 'babycare_tone_bell', name: 'Clear Bell Alerts', sound: 'tone_bell', importance: 5, vibration: true },
    { id: 'babycare_tone_marimba', name: 'Sweet Marimba Alerts', sound: 'tone_marimba', importance: 4, vibration: true },
    { id: 'babycare_tone_silent', name: 'Silent / Vibrate Alerts', importance: 3, vibration: true }
  ];
  for (const ch of channels) {
    try { await Cap.Plugins.LocalNotifications.createChannel(ch); } catch (e) {}
  }
}

function setNotificationSoundPref(toneKey) {
  if (!store.settings) store.settings = {};
  store.settings.notifTone = toneKey;
  saveStore();
  syncNotificationToneUI();
  ensureAndroidNotificationChannels();
  initV18Suite(); // v19.1: loads vaccines.json, IDB fallback, vaccine notifications, widget deep link (was never called)
  runAutoBackupIfDue();
  previewNotificationSound(toneKey);
  const isEn = store.settings?.lang === 'en';
  const preset = NOTIFICATION_TONE_PRESETS[toneKey] || NOTIFICATION_TONE_PRESETS.lullaby;
  showToast(isEn
    ? `🔔 Notification sound: ${preset.labelEn}`
    : `🔔 သတိပေးချက်အသံ: ${preset.labelMy}`);
}

function handleCustomNotificationAudioUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  if (file.size > 2.5 * 1024 * 1024) {
    alert('အသံဖိုင်အရွယ်အစား 2.5MB ထက် မကြီးရပါ (တိုတောင်းသော Notification အသံဖိုင် ရွေးပါ)။');
    event.target.value = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = (e) => {
    if (!store.settings) store.settings = {};
    store.settings.notifTone = 'custom';
    store.settings.customToneDataUrl = e.target.result;
    store.settings.customToneName = file.name;
    saveStore();
    syncNotificationToneUI();
    previewNotificationSound('custom');
    showToast(`🎵 ကိုယ်ပိုင်အသံဖိုင် (${file.name}) သိမ်းဆည်းပြီးပါပြီ`);
  };
  reader.readAsDataURL(file);
  event.target.value = '';
}

function playSynthNotificationFallback(notes) {
  if (!notes || !notes.length) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    let startAt = ctx.currentTime + 0.02;
    notes.forEach(([freq, dur]) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startAt);
      gain.gain.setValueAtTime(0.001, startAt);
      gain.gain.exponentialRampToValueAtTime(0.32, startAt + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, startAt + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startAt);
      osc.stop(startAt + dur + 0.02);
      startAt += dur + 0.05;
    });
    setTimeout(() => { try { ctx.close(); } catch (e) {} }, Math.ceil((startAt - ctx.currentTime + 0.3) * 1000));
  } catch (e) {}
}

function previewNotificationSound(overrideTone = null) {
  const tone = overrideTone || getSelectedNotificationTone();
  if (tone === 'silent') {
    if (navigator.vibrate) navigator.vibrate([180, 90, 180]);
    return;
  }
  if (tone === 'custom' && store.settings?.customToneDataUrl) {
    try {
      const audio = new Audio(store.settings.customToneDataUrl);
      audio.volume = 0.85;
      audio.play().catch(() => playSynthNotificationFallback(NOTIFICATION_TONE_PRESETS.custom.notes));
      return;
    } catch (e) {}
  }
  const preset = NOTIFICATION_TONE_PRESETS[tone] || NOTIFICATION_TONE_PRESETS.lullaby;
  if (preset.wavFile) {
    try {
      const audio = new Audio(preset.wavFile);
      audio.volume = 0.85;
      audio.play().catch(() => playSynthNotificationFallback(preset.notes));
      return;
    } catch (e) {}
  }
  playSynthNotificationFallback(preset.notes);
}

async function requestNativeNotificationPerm() {
  previewNotificationSound();
  const tone = getSelectedNotificationTone();
  const preset = NOTIFICATION_TONE_PRESETS[tone] || NOTIFICATION_TONE_PRESETS.lullaby;
  const Cap = window.Capacitor;
  if (Cap && Cap.Plugins && Cap.Plugins.LocalNotifications) {
    try {
      const res = await Cap.Plugins.LocalNotifications.requestPermissions();
      if (res.display === 'granted') {
        await ensureAndroidNotificationChannels();
        const notifObj = {
          id: 1001,
          title: '👶 ရင်သွေးမှတ်တမ်း သတိပေးချက်',
          body: `ရွေးချယ်ထားသော အသံ (${preset.labelMy}) ဖြင့် စမ်းသပ်နေပါသည်။`,
          channelId: preset.channelId,
          schedule: { at: new Date(Date.now() + 1500) }
        };
        if (preset.androidRaw) notifObj.sound = preset.androidRaw;
        await Cap.Plugins.LocalNotifications.schedule({ notifications: [notifObj] });
        showToast('🔔 Android အသံမြည် သတိပေးချက် စမ်းသပ်ပြီးပါပြီ');
        return;
      }
    } catch (e) {}
  }
  if ('Notification' in window) {
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      new Notification('👶 ရင်သွေးမှတ်တမ်း', {
        body: `သတိပေးချက် စနစ် အလုပ်လုပ်နေပါပြီ! (${preset.labelMy})`,
        icon: 'icons/icon-192.png',
        silent: tone === 'silent'
      });
      showToast('🔔 သတိပေးချက် စနစ် ဖွင့်ပြီးပါပြီ');
    } else {
      alert('ဖုန်း Settings ထဲတွင် Notification ခွင့်ပြုချက် ဖွင့်ပေးပါ။');
    }
  }
}

async function scheduleNativeReminder(idNum, title, body, triggerDate) {
  if (!triggerDate || triggerDate <= new Date()) return;
  const tone = getSelectedNotificationTone();
  const preset = NOTIFICATION_TONE_PRESETS[tone] || NOTIFICATION_TONE_PRESETS.lullaby;
  const Cap = window.Capacitor;
  if (Cap && Cap.Plugins && Cap.Plugins.LocalNotifications) {
    try {
      await ensureAndroidNotificationChannels();
      const notifObj = {
        id: idNum,
        title,
        body,
        channelId: preset.channelId,
        schedule: { at: triggerDate }
      };
      if (preset.androidRaw) notifObj.sound = preset.androidRaw;
      await Cap.Plugins.LocalNotifications.schedule({ notifications: [notifObj] });
    } catch (e) {}
  }
}

// ===== Init =====
function init() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persist().catch(() => {});
  }
  initCapacitorNative();
  checkPinOnStartup();
  applySettingsUI();
  applyV10DisplaySettings();
  syncNotificationToneUI();
  ensureAndroidNotificationChannels();

  const today = getLocalDateStr();
  const nowLocal = getLocalDateTimeStr();
  ['gDate', 'mDate', 'fDate', 'jDate', 'docDate', 'expDate'].forEach(id => {
    if (document.getElementById(id)) document.getElementById(id).value = today;
  });
  if (document.getElementById('dTime')) document.getElementById('dTime').value = nowLocal;
  if (document.getElementById('hTime')) document.getElementById('hTime').value = nowLocal;
  if (document.getElementById('todayDateBadge')) document.getElementById('todayDateBadge').textContent = today;
  setInterval(() => {
    renderSmartFeedWakeAndTrends(getActiveChild());
    renderMedCooldown();
  }, 60000);

  if (store.children.length === 0) {
    renderNoChildWelcomeState();
    if (typeof renderSafetyChecklist === 'function') renderSafetyChecklist();
    if (typeof renderRecipeStoryLibrary === 'function') renderRecipeStoryLibrary();
    if (typeof renderCareGuideTopic === 'function') renderCareGuideTopic();
    if (typeof renderDiaperSizePredictor === 'function') renderDiaperSizePredictor();
    if (typeof renderVaccineCountdown === 'function') renderVaccineCountdown();
    if (typeof renderInteractiveTeethingChart === 'function') renderInteractiveTeethingChart();
    if (typeof renderEarlyScreening === 'function') renderEarlyScreening();
    if (typeof renderEPDSQuestions === 'function') renderEPDSQuestions();
    if (typeof renderParentingMyths === 'function') renderParentingMyths();
    if (typeof renderMomCare === 'function') renderMomCare();
    if (typeof renderEmergencyContacts === 'function') renderEmergencyContacts();
    if (typeof renderDoctorDirectory === 'function') renderDoctorDirectory();
    if (typeof renderMedicalVault === 'function') renderMedicalVault();
  } else {
    if (!store.activeChildId) store.activeChildId = store.children[0].id;
    renderAll();
    checkVaccineReminders();
  }
  registerRepeatingAlarmActionListeners();
  onDailyTypeChange();
  drawMilestoneCardCanvas();
}

function getActiveChild() {
  return store.children.find(c => c.id === store.activeChildId);
}

function calculateAgeText(dobStr) {
  const dob = new Date(dobStr);
  const now = new Date();
  let months = (now.getFullYear() - dob.getFullYear()) * 12 + (now.getMonth() - dob.getMonth());
  let days = now.getDate() - dob.getDate();
  if (days < 0) { months--; days += 30; }
  if (months < 0) return 'မမွေးဖွားသေးပါ';
  const years = Math.floor(months / 12);
  const remMonths = months % 12;
  if (years > 0) return `${years} နှစ် ${remMonths} လ (${days} ရက်)`;
  if (remMonths === 0) return `မွေးကင်းစ (${days} ရက်သား)`;
  return `${remMonths} လ နှင့် ${days} ရက်`;
}

function getAgeInMonths(dobStr, targetDateStr = null) {
  const dob = new Date(dobStr);
  const target = targetDateStr ? new Date(targetDateStr) : new Date();
  const diffDays = (target - dob) / (1000 * 60 * 60 * 24);
  return Math.max(0, +(diffDays / 30.4375).toFixed(1));
}

function getAgeInWeeks(dobStr) {
  const dob = new Date(dobStr);
  const diffDays = (new Date() - dob) / (1000 * 60 * 60 * 24);
  return Math.max(0, Math.floor(diffDays / 7));
}

function addMonthsToDate(dobStr, months) {
  // Month arithmetic in UTC, clamped to the last day of the target month
  // (e.g. 31 Aug + 6 months = 28/29 Feb, not 3 Mar).
  const d = new Date(dobStr);
  if (isNaN(d.getTime())) return '';
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + Number(months || 0));
  const lastDay = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, lastDay));
  return d.toISOString().split('T')[0];
}

// ===== Child Photo Upload =====
function handleChildPhoto(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const size = 200;
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      const minSide = Math.min(img.width, img.height);
      const sx = (img.width - minSide) / 2;
      const sy = (img.height - minSide) / 2;
      ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
      tempPhotoBase64 = canvas.toDataURL('image/jpeg', 0.8);
      updatePhotoPreviewUI(tempPhotoBase64);
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
  event.target.value = '';
}

function updatePhotoPreviewUI(photoData) {
  const preview = document.getElementById('cPhotoPreview');
  const placeholder = document.getElementById('cPhotoPlaceholder');
  const removeBtn = document.getElementById('btnRemovePhoto');
  if (photoData) {
    preview.src = photoData;
    preview.style.display = 'block';
    placeholder.style.display = 'none';
    removeBtn.style.display = 'inline-block';
  } else {
    preview.src = '';
    preview.style.display = 'none';
    placeholder.style.display = 'flex';
    removeBtn.style.display = 'none';
  }
}

function removeChildPhoto() {
  tempPhotoBase64 = null;
  updatePhotoPreviewUI(null);
}

