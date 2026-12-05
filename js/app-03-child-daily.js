// ===== Child Management =====
function openChildModal(isFirst = false) {
  document.getElementById('editChildId').value = '';
  document.getElementById('modalTitle').innerText = isFirst ? '👶 ပထမဆုံး ကလေးအချက်အလက် ထည့်သွင်းပါ' : '👶 ကလေးအသစ် ထည့်သွင်းရန်';
  document.getElementById('cName').value = '';
  document.getElementById('cDob').value = getLocalDateStr();
  document.getElementById('cGender').value = 'girl';
  document.getElementById('cBlood').value = 'မသိရသေး';
  document.getElementById('cBirthWeight').value = '';
  if (document.getElementById('cGestWeeks')) document.getElementById('cGestWeeks').value = '';
  if (document.getElementById('cDeliveryMode')) document.getElementById('cDeliveryMode').value = 'သာမန် (Normal)';
  if (document.getElementById('cHospitalName')) document.getElementById('cHospitalName').value = '';
  if (document.getElementById('cHealthCardNo')) document.getElementById('cHealthCardNo').value = '';
  if (document.getElementById('cPediatricianName')) document.getElementById('cPediatricianName').value = '';
  if (document.getElementById('cPediatricianPhone')) document.getElementById('cPediatricianPhone').value = '';
  document.getElementById('cAllergy').value = '';
  document.getElementById('deleteChildBtn').style.display = 'none';
  tempPhotoBase64 = null;
  updatePhotoPreviewUI(null);
  document.getElementById('childModal').classList.add('open');
}

function editCurrentChild() {
  const child = getActiveChild();
  if (!child) {
    renderNoChildWelcomeState();
    return;
  }
  document.getElementById('editChildId').value = child.id;
  document.getElementById('modalTitle').innerText = '✏️ ကလေးအချက်အလက် ပြင်ဆင်ရန်';
  document.getElementById('cName').value = child.name;
  document.getElementById('cDob').value = child.dob;
  document.getElementById('cGender').value = child.gender;
  document.getElementById('cBlood').value = child.blood;
  document.getElementById('cBirthWeight').value = child.birthWeight || '';
  if (document.getElementById('cGestWeeks')) document.getElementById('cGestWeeks').value = child.gestationalWeeks || '';
  if (document.getElementById('cDeliveryMode')) document.getElementById('cDeliveryMode').value = child.deliveryMode || 'သာမန် (Normal)';
  if (document.getElementById('cHospitalName')) document.getElementById('cHospitalName').value = child.hospitalName || '';
  if (document.getElementById('cHealthCardNo')) document.getElementById('cHealthCardNo').value = child.healthCardNo || '';
  if (document.getElementById('cPediatricianName')) document.getElementById('cPediatricianName').value = child.pediatricianName || '';
  if (document.getElementById('cPediatricianPhone')) document.getElementById('cPediatricianPhone').value = child.pediatricianPhone || '';
  document.getElementById('cAllergy').value = child.allergy || '';
  document.getElementById('deleteChildBtn').style.display = store.children.length > 1 ? 'block' : 'none';
  tempPhotoBase64 = child.photo || null;
  updatePhotoPreviewUI(tempPhotoBase64);
  document.getElementById('childModal').classList.add('open');
}

function closeChildModal() {
  document.getElementById('childModal').classList.remove('open');
  if (store.children.length === 0) {
    renderNoChildWelcomeState();
    if (typeof renderSafetyChecklist === 'function') renderSafetyChecklist();
    if (typeof renderRecipeStoryLibrary === 'function') renderRecipeStoryLibrary();
    if (typeof renderDiaperSizePredictor === 'function') renderDiaperSizePredictor();
    if (typeof renderVaccineCountdown === 'function') renderVaccineCountdown();
    if (typeof renderInteractiveTeethingChart === 'function') renderInteractiveTeethingChart();
    if (typeof renderEarlyScreening === 'function') renderEarlyScreening();
  }
}


function purgeDemoChildrenIfRealAdded() {
  const prevLen = (store.children || []).length;
  store.children = (store.children || []).filter(c =>
    !c.isDemo &&
    !String(c.id || '').startsWith('demo_') &&
    !String(c.name || '').includes('မောင်မင်းခန့်') &&
    !String(c.name || '').includes('(Demo)')
  );
  return prevLen - store.children.length;
}

function saveChild() {
  const name = document.getElementById('cName').value.trim();
  const dob = document.getElementById('cDob').value;
  if (!name || !dob) {
    alert('ကလေးအမည်နှင့် မွေးသက္ကရာဇ် မဖြစ်မနေ ဖြည့်စွက်ပါ။');
    return;
  }
  const editId = document.getElementById('editChildId').value;
  const gender = document.getElementById('cGender').value;
  const blood = document.getElementById('cBlood').value;
  const birthWeight = parseFloat(document.getElementById('cBirthWeight').value) || null;
  const gestationalWeeks = parseInt(document.getElementById('cGestWeeks')?.value, 10) || null;
  const deliveryMode = document.getElementById('cDeliveryMode')?.value || 'သာမန် (Normal)';
  const hospitalName = document.getElementById('cHospitalName')?.value.trim() || '';
  const healthCardNo = document.getElementById('cHealthCardNo')?.value.trim() || '';
  const pediatricianName = document.getElementById('cPediatricianName')?.value.trim() || '';
  const pediatricianPhone = document.getElementById('cPediatricianPhone')?.value.trim() || '';
  const allergy = document.getElementById('cAllergy').value.trim() || 'မရှိပါ';

  if (typeof pushUndoSnapshot === 'function') pushUndoSnapshot('ကလေးပရိုဖိုင်');

  if (editId) {
    const child = store.children.find(c => c.id === editId);
    if (child) {
      const wasDemo = child.isDemo || String(child.id).startsWith('demo_') || String(child.name).includes('မောင်မင်းခန့်');
      Object.assign(child, {
        name, dob, gender, blood, birthWeight,
        gestationalWeeks, deliveryMode, hospitalName, healthCardNo, pediatricianName, pediatricianPhone,
        allergy, photo: tempPhotoBase64
      });
      if (wasDemo && !name.includes('မောင်မင်းခန့်') && !name.includes('(Demo)')) {
        delete child.isDemo;
        if (String(child.id).startsWith('demo_')) {
          const newId = 'c_' + Date.now();
          child.id = newId;
          store.activeChildId = newId;
        }
      }
    }
  } else {
    const newChild = {
      id: 'c_' + Date.now(),
      name, dob, gender, blood, birthWeight,
      gestationalWeeks, deliveryMode, hospitalName, healthCardNo, pediatricianName, pediatricianPhone,
      allergy,
      photo: tempPhotoBase64,
      milkStashMl: 0,
      stockItems: [],
      vaccinesDone: {},
      growthLogs: birthWeight ? [{ id: 'g_birth', date: dob, weight: birthWeight, height: null, head: null }] : [],
      dailyLogs: [],
      milestonesDone: {},
      teethErupted: {},
      foodTrials: [],
      doctorVisits: [],
      jaundiceLogs: [],
      cordCare: { fallDate: '', logs: [] },
      memoryNotes: [],
      healthLogs: []
    };
    const removedDemos = purgeDemoChildrenIfRealAdded();
    store.children.push(newChild);
    store.activeChildId = newChild.id;
    saveStore();
    document.getElementById('childModal').classList.remove('open');
    renderAll();
    checkVaccineReminders();
    showToast(removedDemos > 0
      ? '✅ ကလေးအချက်အလက် သိမ်းဆည်းပြီး နမူနာ (Demo) ကို အလိုအလျောက် ဖယ်ရှားလိုက်ပါပြီ'
      : '✅ ကလေးအချက်အလက် သိမ်းဆည်းပြီးပါပြီ');
    return;
  }
  saveStore();
  document.getElementById('childModal').classList.remove('open');
  renderAll();
  checkVaccineReminders();
  showToast('✅ ကလေးအချက်အလက် သိမ်းဆည်းပြီးပါပြီ');
}

function deleteCurrentChild() {
  if (!confirm('ဤကလေး၏ မှတ်တမ်းအားလုံးကို ဖျက်ပစ်ရန် သေချာပါသလား?')) return;
  store.children = store.children.filter(c => c.id !== store.activeChildId);
  store.activeChildId = store.children[0]?.id || null;
  saveStore();
  document.getElementById('childModal').classList.remove('open');
  if (store.children.length === 0) renderNoChildWelcomeState();
  else renderAll();
}

function switchChild() {
  store.activeChildId = document.getElementById('childSelect').value;
  saveStore();
  renderAll();
  checkVaccineReminders();
}

function switchTab(tabName, btn) {
  const _ac = typeof getActiveChild === 'function' ? getActiveChild() : null;
  if (_ac && typeof renderSmartFeedWakeAndTrends === 'function') renderSmartFeedWakeAndTrends(_ac);
  document.querySelectorAll('.tab-section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
  document.getElementById('tab-' + tabName).classList.add('active');
  btn.classList.add('active');
  if (tabName === 'vaccines') { renderVaccines(); if (typeof renderVaccineCountdown === 'function') renderVaccineCountdown(); }
  if (tabName === 'growth') { renderGrowth(); renderDiaperSizePredictor(); }
  if (tabName === 'daily') renderDaily();
  if (tabName === 'milestones') {
    renderMilestones();
    drawMilestoneCardCanvas();
    if (typeof renderSafetyChecklist === 'function') renderSafetyChecklist();
    if (typeof renderRecipeStoryLibrary === 'function') renderRecipeStoryLibrary();
    if (typeof renderCareGuideTopic === 'function') renderCareGuideTopic();
    if (typeof renderInteractiveTeethingChart === 'function') renderInteractiveTeethingChart();
    if (typeof renderEarlyScreening === 'function') renderEarlyScreening();
  }
  if (tabName === 'health') {
    renderHealth();
    updateDoseHint();
    if (typeof renderEPDSQuestions === 'function') renderEPDSQuestions();
    if (typeof renderParentingMyths === 'function') renderParentingMyths();
    if (typeof renderMomCare === 'function') renderMomCare();
    if (typeof renderEmergencyContacts === 'function') renderEmergencyContacts();
    if (typeof renderDoctorDirectory === 'function') renderDoctorDirectory();
    if (typeof renderMedicalVault === 'function') renderMedicalVault();
  }
}


function adjustStockQty(id, delta) {
  const child = getActiveChild();
  const item = (child.stockItems || []).find(s => s.id === id);
  if (!item) return;
  item.qty = Math.max(0, item.qty + delta);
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

function deleteStockItem(id) {
  if (!confirm('ဤပစ္စည်းစာရင်းကို ဖျက်ရန် သေချာပါသလား?')) return;
  const child = getActiveChild();
  child.stockItems = (child.stockItems || []).filter(s => s.id !== id);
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


// ===== Monthly Photo Milestone Card Generator =====
function handleMilestoneCardPhoto(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      milestoneCardImg = img;
      drawMilestoneCardCanvas();
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
  event.target.value = '';
}

function drawMilestoneCardCanvas() {
  const canvas = document.getElementById('milestoneCardCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const child = getActiveChild();

  // Gradient Frame Background
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, '#e0f2fe');
  grad.addColorStop(0.5, '#fdf2f8');
  grad.addColorStop(1, '#fef3c7');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Decorative Border
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 6;
  ctx.strokeRect(14, 14, W - 28, H - 28);

  // Photo Box on Left
  const px = 38, py = 45, pSize = 230;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px - 6, py - 6, pSize + 12, pSize + 12);

  if (milestoneCardImg) {
    const minSide = Math.min(milestoneCardImg.width, milestoneCardImg.height);
    const sx = (milestoneCardImg.width - minSide) / 2;
    const sy = (milestoneCardImg.height - minSide) / 2;
    ctx.drawImage(milestoneCardImg, sx, sy, minSide, minSide, px, py, pSize, pSize);
  } else {
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(px, py, pSize, pSize);
    ctx.fillStyle = '#0369a1';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    const isEnCanvas = typeof store !== 'undefined' && store.settings?.lang === 'en';
    ctx.fillText(isEnCanvas ? '👶 Choose Photo' : '👶 ဓာတ်ပုံရွေးပါ', px + pSize / 2, py + pSize / 2);
  }

  // Right Side Text Details
  const isEnCanvas = typeof store !== 'undefined' && store.settings?.lang === 'en';
  ctx.textAlign = 'left';
  const tx = 295;
  const titleTxt = document.getElementById('mcTitle')?.value.trim() || (isEnCanvas ? 'Monthly Milestone' : 'လပြည့် အမှတ်တရ');
  const noteTxt = document.getElementById('mcNote')?.value.trim() || (isEnCanvas ? 'Growing up healthy and happy!' : 'ကျန်းမာပျော်ရွှင်စွာ ကြီးပြင်းလာပါပြီ');
  const cName = child ? child.name : (isEnCanvas ? 'Little One' : 'ရင်သွေးလေး');
  const latestW = (child?.growthLogs || []).filter(g => g.weight != null).slice(-1)[0];
  const latestH = (child?.growthLogs || []).filter(g => g.height != null).slice(-1)[0];

  ctx.fillStyle = '#be185d';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(titleTxt, tx, 80);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`👶 ${cName}`, tx, 120);

  ctx.fillStyle = '#334155';
  ctx.font = '16px sans-serif';
  if (child) ctx.fillText(`🎂 မွေးနေ့: ${child.dob}`, tx, 155);
  if (latestW) ctx.fillText(`⚖️ ကိုယ်အလေးချိန်: ${latestW.weight} kg`, tx, 185);
  if (latestH) ctx.fillText(`📏 အရပ်အမြင့်: ${latestH.height} cm`, tx, 215);

  // Bottom Note Box
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillRect(38, 305, W - 76, 75);
  ctx.fillStyle = '#0369a1';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(`✨ ${noteTxt}`, 54, 348);
}

function downloadMilestoneCard() {
  drawMilestoneCardCanvas();
  const canvas = document.getElementById('milestoneCardCanvas');
  const dataUrl = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = `milestone-card-${getLocalDateStr()}.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  showToast('📸 Milestone Card ပုံ သိမ်းဆည်းပြီးပါပြီ');
}

// ===== Mom Care & Postpartum Check-in =====
function addMomWaterGlass() {
  const today = getLocalDateStr();
  store.momWaterByDate[today] = (store.momWaterByDate[today] || 0) + 1;
  saveStore();
  renderMomCare();
  showToast(`💧 မေမေ ရေ ${store.momWaterByDate[today]} ခွက်မြောက် သောက်ပြီးပါပြီ`);
}

function saveMomCheckin() {
  const mood = document.getElementById('momMood').value;
  const note = document.getElementById('momNote').value.trim();
  store.momCareLogs.unshift({
    id: 'mom_' + Date.now(),
    time: getLocalDateTimeStr().replace('T', ' '),
    mood,
    note
  });
  saveStore();
  document.getElementById('momNote').value = '';
  renderMomCare();
  showToast('🌸 မိခင်ကျန်းမာရေး မှတ်တမ်းသိမ်းပြီးပါပြီ');
}

function deleteMomCheckin(id) {
  store.momCareLogs = (store.momCareLogs || []).filter(m => m.id !== id);
  saveStore();
  renderMomCare();
}

function renderMomCare() {
  const today = getLocalDateStr();
  const count = store.momWaterByDate[today] || 0;
  const waterEl = document.getElementById('momWaterCountDisplay');
  if (waterEl) waterEl.textContent = `${count} / 8 ခွက်`;

  const listEl = document.getElementById('momCheckinList');
  if (!listEl) return;
  const logs = store.momCareLogs || [];
  listEl.innerHTML = logs.length === 0 ? '' : logs.slice(0, 10).map(m => `
    <div class="list-item">
      <div>
        <div style="font-weight:700; font-size:0.86rem;">${m.mood} · <span style="color:var(--muted); font-size:0.78rem;">${m.time}</span></div>
        ${m.note ? `<div style="font-size:0.82rem; color:var(--muted);">${m.note}</div>` : ''}
      </div>
      <button class="btn-sm" style="background:#fee2e2; color:var(--danger);" onclick="deleteMomCheckin('${m.id}')">ဖျက်</button>
    </div>`).join('');
}

// ===== Emergency Hospital & Doctor Directory =====
function addEmergencyContact() {
  const name = document.getElementById('emgName').value.trim();
  const phone = document.getElementById('emgPhone').value.trim();
  if (!name || !phone) {
    alert('ဆရာဝန်/ဆေးရုံအမည်နှင့် ဖုန်းနံပါတ် ဖြည့်ပါ။');
    return;
  }
  store.emergencyContacts.unshift({ id: 'emg_' + Date.now(), name, phone, isDefault: false });
  saveStore();
  document.getElementById('emgName').value = '';
  document.getElementById('emgPhone').value = '';
  renderEmergencyContacts();
  showToast('🚑 အရေးပေါ် ဖုန်းနံပါတ် ထည့်ပြီးပါပြီ');
}

function deleteEmergencyContact(id) {
  store.emergencyContacts = (store.emergencyContacts || []).filter(c => c.id !== id);
  saveStore();
  renderEmergencyContacts();
}

function renderEmergencyContacts() {
  const listEl = document.getElementById('emergencyContactList');
  if (!listEl) return;
  const allContacts = [...(store.emergencyContacts || []), ...DEFAULT_EMERGENCY_HOSPITALS];
  listEl.innerHTML = allContacts.map(c => `
    <div class="list-item" style="align-items:center;">
      <div>
        <div style="font-weight:700; font-size:0.88rem;">${escapeHTML(c.name)}</div>
        <div style="font-size:0.82rem; color:var(--muted);">📞 ${c.phone}</div>
      </div>
      <div style="display:flex; gap:6px; align-items:center;">
        <a href="tel:${c.phone}" class="call-btn">📞 ဖုန်းခေါ်ရန်</a>
        ${!c.isDefault ? `<button class="btn-sm" style="background:#fee2e2; color:var(--danger);" onclick="deleteEmergencyContact('${c.id}')">ဖျက်</button>` : ''}
      </div>
    </div>`).join('');
}

// ===== Global Search & Age-Based Care Guide Modals =====
function openSearchModal() {
  document.getElementById('globalSearchInput').value = '';
  document.getElementById('globalSearchResults').innerHTML = `<div class="empty-state"><p>ရှာဖွေလိုသော စကားလုံး ရိုက်ထည့်ပါ</p></div>`;
  document.getElementById('searchModal').classList.add('open');
  setTimeout(() => document.getElementById('globalSearchInput').focus(), 100);
}
function closeSearchModal() {
  document.getElementById('searchModal').classList.remove('open');
}

function runGlobalSearch() {
  const q = document.getElementById('globalSearchInput').value.trim().toLowerCase();
  const resEl = document.getElementById('globalSearchResults');
  if (!q) {
    resEl.innerHTML = `<div class="empty-state"><p>ရှာဖွေလိုသော စကားလုံး ရိုက်ထည့်ပါ</p></div>`;
    return;
  }
  const child = getActiveChild();
  if (!child) return;

  let results = [];
  (child.dailyLogs || []).forEach(d => {
    if ((d.type + ' ' + d.detail + ' ' + d.time).toLowerCase().includes(q)) {
      results.push({ tag: '🍼 နေ့စဉ်', title: `${d.type} (${d.time})`, sub: d.detail });
    }
  });
  (child.healthLogs || []).forEach(h => {
    if ((h.med + ' ' + (h.displayTemp || '') + ' ' + h.time).toLowerCase().includes(q)) {
      results.push({ tag: '💊 ဆေး/အဖျား', title: `${h.time} ${h.displayTemp || ''}`, sub: h.med });
    }
  });
  (child.foodTrials || []).forEach(f => {
    if ((f.name + ' ' + f.note + ' ' + f.date).toLowerCase().includes(q)) {
      results.push({ tag: '🥣 အစားအစာ', title: `${escapeHTML(f.name)} (${f.date})`, sub: f.note || f.reaction });
    }
  });
  (child.doctorVisits || []).forEach(v => {
    if ((v.docName + ' ' + v.diag + ' ' + v.date).toLowerCase().includes(q)) {
      results.push({ tag: '🩺 ဆေးခန်း', title: `${v.date} · ${v.docName}`, sub: v.diag });
    }
  });
  (child.memoryNotes || []).forEach(m => {
    if ((m.note + ' ' + m.date).toLowerCase().includes(q)) {
      results.push({ tag: '📝 အမှတ်တရ', title: m.date, sub: m.note });
    }
  });

  resEl.innerHTML = results.length === 0
    ? `<div class="empty-state"><p>"${q}" နှင့် ကိုက်ညီသော မှတ်တမ်း မတွေ့ပါ</p></div>`
    : results.map(r => `
      <div class="list-item">
        <div>
          <span class="badge badge-info">${r.tag}</span>
          <strong style="font-size:0.86rem; margin-left:4px;">${r.title}</strong>
          <div style="font-size:0.82rem; color:var(--muted); margin-top:2px;">${r.sub || '-'}</div>
        </div>
      </div>`).join('');
}

function openGuideModal() {
  const child = getActiveChild();
  const ageM = child ? getAgeInMonths(child.dob) : 0;
  const isEn = store.settings?.lang === 'en';
  const container = document.getElementById('ageGuideContent');
  container.innerHTML = AGE_CARE_GUIDES.map(g => {
    const isCurrent = ageM >= g.minM && ageM < g.maxM;
    const title = isEn ? g.titleEn : g.title;
    const sleep = isEn ? g.sleepEn : g.sleep;
    const feed = isEn ? g.feedEn : g.feed;
    const play = isEn ? g.playEn : g.play;
    const safety = isEn ? g.safetyEn : g.safety;
    const redFlag = isEn ? g.redFlagEn : g.redFlag;
    return `
      <div class="guide-card ${isCurrent ? 'current-age' : ''}" style="margin-bottom:10px;">
        <div style="font-weight:700; color:var(--primary); margin-bottom:6px; font-size:0.92rem;">
          ${title} ${isCurrent ? `<span class="badge badge-success">${isEn ? 'Current Age' : 'လက်ရှိအသက်အရွယ်'}</span>` : ''}
        </div>
        <div><strong>😴 ${isEn ? 'Sleep' : 'အိပ်စက်ချိန်'}:</strong> ${sleep}</div>
        <div style="margin-top:4px;"><strong>🍼 ${isEn ? 'Nutrition' : 'အာဟာရနှင့် အစားအစာ'}:</strong> ${feed}</div>
        <div style="margin-top:4px;"><strong>🧸 ${isEn ? 'Play & Stimulation' : 'ကစားနည်းနှင့် ဖွံ့ဖြိုးမှု'}:</strong> ${play}</div>
        <div style="margin-top:4px;"><strong>🛡️ ${isEn ? 'Safety & Hygiene' : 'ဘေးကင်းရေးနှင့် ကျန်းမာရေး'}:</strong> ${safety}</div>
        <div style="margin-top:5px; padding:5px 8px; border-radius:6px; background:rgba(239,68,68,0.12); color:var(--danger); font-size:0.8rem;">
          <strong>🚨 ${isEn ? 'When to See a Doctor' : 'ဆရာဝန် အမြန်ပြသင့်သည့် လက္ခဏာ'}:</strong> ${redFlag}
        </div>
      </div>`;
  }).join('');
  document.getElementById('guideModal').classList.add('open');
}
function closeGuideModal() {
  document.getElementById('guideModal').classList.remove('open');
}


function renderWeeklyCareTip(child) {
  const el = document.getElementById('weeklyCareTipCard');
  if (!el || !child) return;
  const ageW = getAgeInWeeks(child.dob);
  const tip = WEEKLY_CARE_TIPS.find(t => ageW <= t.maxW) || WEEKLY_CARE_TIPS[WEEKLY_CARE_TIPS.length - 1];
  el.innerHTML = `
    <div class="weekly-tip-card">
      <div style="font-weight:700; margin-bottom:3px;">💡 ${tip.title} (အသက် ${ageW} ပတ်)</div>
      <div><strong>🧸 ကစားနည်း:</strong> ${tip.play}</div>
      <div style="margin-top:2px;"><strong>🩺 ကျန်းမာရေး:</strong> ${tip.health}</div>
    </div>`;
}

// ===== Wonder Weeks, Doctor Follow-up & Backup Reminders =====
function renderWonderWeeksBanner(child) {
  const el = document.getElementById('wonderWeekBanner');
  if (!el || !child) return;
  const ageWeeks = getAgeInWeeks(child.dob);
  const activeLeap = WONDER_WEEKS.find(w => Math.abs(w.week - ageWeeks) <= 1);
  if (!activeLeap) {
    el.innerHTML = '';
    return;
  }
  el.innerHTML = `
    <div class="wonder-banner">
      <strong>🧠 Wonder Week အသိပေးချက် (အသက် ${ageWeeks} ပတ်):</strong> ${activeLeap.title}<br>
      <span style="font-size:0.8rem;">${activeLeap.desc}</span>
    </div>`;
}

function renderDoctorFollowupBanner(child) {
  const el = document.getElementById('doctorFollowupBanner');
  if (!el || !child) return;
  const today = getLocalDateStr();
  const upcoming = (child.doctorVisits || []).filter(v => v.followup && v.followup >= today);
  if (upcoming.length === 0) {
    el.innerHTML = '';
    return;
  }
  upcoming.sort((a, b) => new Date(a.followup) - new Date(b.followup));
  const nextV = upcoming[0];
  el.innerHTML = `
    <div class="reminder-banner" style="background:var(--primary-light); border-color:var(--primary); color:var(--text);">
      <strong>🩺 ဆေးခန်းပြန်ပြရမည့် ရက်ချိန်း:</strong> ${nextV.followup} (${nextV.docName || 'ဆေးခန်း'})
    </div>`;
}



// ===== Preterm Adjusted / Corrected Age Calculator (for < 37 Weeks Gestation) =====
function getPretermAdjustedAgeInfo(dobStr, gestWeeks) {
  const gw = parseInt(gestWeeks, 10);
  if (!dobStr || isNaN(gw) || gw >= 37 || gw < 22) return null;
  const dob = new Date(dobStr + 'T00:00:00');
  if (isNaN(dob.getTime())) return null;
  const now = new Date();
  const weeksEarly = 40 - gw;
  const adjustedDob = new Date(dob.getTime() + weeksEarly * 7 * 86400000);
  const chronoDays = Math.max(0, Math.floor((now - dob) / 86400000));
  const adjDays = Math.floor((now - adjustedDob) / 86400000);
  let adjText = '';
  if (adjDays < 0) {
    const remW = Math.ceil(Math.abs(adjDays) / 7);
    adjText = `မွေးရက်စေ့ရန် ${remW} ပတ်ခန့် လိုသေးသည် (Corrected: 0 ရက်)`;
  } else {
    const months = Math.floor(adjDays / 30.4375);
    const remDays = Math.max(0, Math.round(adjDays - months * 30.4375));
    const weeks = Math.floor(adjDays / 7);
    adjText = months > 0 ? `${months} လ ${remDays} ရက် (${weeks} ပတ်)` : `${weeks} ပတ် (${adjDays} ရက်)`;
  }
  const adjMonths = Math.max(0, adjDays / 30.4375);
  return {
    isPreterm: true,
    gestWeeks: gw,
    weeksEarly,
    chronoDays,
    adjDays,
    adjMonths,
    adjText
  };
}

// ===== Render All =====
function renderAll() {
  if ((store.children || []).length > 1) {
    const hasReal = store.children.some(c =>
      !c.isDemo &&
      !String(c.id || '').startsWith('demo_') &&
      !String(c.name || '').includes('မောင်မင်းခန့်') &&
      !String(c.name || '').includes('(Demo)')
    );
    if (hasReal) {
      const removed = purgeDemoChildrenIfRealAdded();
      if (removed > 0) {
        if (!store.children.some(c => c.id === store.activeChildId)) {
          store.activeChildId = store.children[0]?.id || null;
        }
        saveStore();
      }
    }
  }
  applySettingsUI();
  applyV10DisplaySettings();
  const select = document.getElementById('childSelect');
  select.innerHTML = store.children.map(c =>
    `<option value="${c.id}" ${c.id === store.activeChildId ? 'selected' : ''}>${c.gender === 'boy' ? '👦' : '👧'} ${escapeHTML(c.name)}</option>`
  ).join('');

  const child = getActiveChild();
  if (!child) return;
  if (typeof renderMicronutrientLogs === 'function') renderMicronutrientLogs();

  const nextVac = MYANMAR_VACCINES.find(v => !child.vaccinesDone[v.id]);
  const nextVacText = nextVac
    ? `${nextVac.ageLabel} (${addMonthsToDate(child.dob, nextVac.ageMonths)})`
    : 'ကာကွယ်ဆေးအားလုံး ထိုးပြီးပါပြီ ✅';

  const avatarHtml = child.photo
    ? `<img src="${child.photo}" class="avatar-img" alt="${escapeHTML(child.name)}" />`
    : `<div class="avatar-fallback">${child.gender === 'boy' ? '👦' : '👧'}</div>`;

  document.getElementById('profileSummaryCard').innerHTML = `
    <div style="display:flex; gap:12px; align-items:center; margin-bottom:10px;">
      ${avatarHtml}
      <div style="flex:1;">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <div style="font-size:1.12rem; font-weight:700;">${escapeHTML(child.name)}</div>
          <span class="badge badge-info">သွေး: ${child.blood}</span>
        </div>
        <div style="font-size:0.83rem; color:var(--muted);">အသက် - ${calculateAgeText(child.dob)}</div>
        ${(() => {
          const adj = getPretermAdjustedAgeInfo(child.dob, child.gestationalWeeks);
          return adj ? `<div style="font-size:0.79rem; color:#0369a1; font-weight:700;">🎯 ပြင်ဆင်တွက်ချက်အသက် (Adjusted Age): ${adj.adjText}</div>` : '';
        })()}
        <div style="font-size:0.78rem; color:var(--muted);">မွေးနေ့ - ${child.dob}</div>
      </div>
    </div>
    <div style="font-size:0.82rem; background:var(--bg); padding:8px 10px; border-radius:10px; border:1px solid var(--border);">
      <div><strong>💉 နောက်ထိုးရမည့် ကာကွယ်ဆေး:</strong> <span style="color:var(--primary); font-weight:700;">${nextVacText}</span></div>
      <div style="margin-top:2px;"><strong>⚠️ ဓာတ်မတည့်မှု:</strong> ${escapeHTML(child.allergy || 'မရှိပါ')}</div>
      ${(child.gestationalWeeks || child.deliveryMode || child.hospitalName || child.healthCardNo) ? `
        <div style="margin-top:4px; padding-top:4px; border-top:1px dashed var(--border); font-size:0.78rem; color:var(--muted);">
          ${child.gestationalWeeks ? `🤰 ကိုယ်ဝန်သက်တမ်း: <strong>${child.gestationalWeeks} ပတ်</strong> · ` : ''}
          ${child.deliveryMode ? `🏥 ${escapeHTML(child.deliveryMode)}` : ''}
          ${child.hospitalName ? `<br>🏨 ဆေးရုံ: <strong>${escapeHTML(child.hospitalName)}</strong>` : ''}
          ${child.healthCardNo ? ` · 🪪 ကတ်နံပါတ်: <strong>${escapeHTML(child.healthCardNo)}</strong>` : ''}
        </div>` : ''}
      ${(child.pediatricianName || child.pediatricianPhone) ? `
        <div style="margin-top:4px; font-size:0.78rem;">
          🩺 ကလေးဆရာဝန်: <strong>${escapeHTML(child.pediatricianName || '-')}</strong>
          ${child.pediatricianPhone ? ` · <a href="tel:${escapeHTML(child.pediatricianPhone)}" style="color:var(--primary); font-weight:700; text-decoration:none;">📞 ${escapeHTML(child.pediatricianPhone)}</a>` : ''}
        </div>` : ''}
    </div>
  `;

  renderWonderWeeksBanner(child);
  renderWeeklyCareTip(child);
  renderDoctorFollowupBanner(child);
  renderDaily();
  renderVaccines();
  renderGrowth();
  renderMilestones();
  renderHealth();
  updateDoseHint();
}

// ===== Last Breast Side Indicator =====

// ===== Smart Predictors: Next Feeding & SweetSpot Nap =====


// ===== One-Tap Instant Log with Toast & Vibration =====
function quickLogPreset(kind) {
  const child = getActiveChild();
  if (!child) {
    showToast('⚠️ ကလေးအချက်အလက် အရင်ရွေးပါ');
    return;
  }
  const isEn = store.settings?.lang === 'en';
  const nowMs = Date.now();
  const nowStr = getLocalDateTimeStr().replace('T', ' ');

  // guard against accidental double taps (same button within 2 seconds)
  if (window.__lastQuickLog && window.__lastQuickLog.kind === kind && nowMs - window.__lastQuickLog.t < 2000) {
    showToast(isEn ? '⏳ Already logged just now' : '⏳ ခုနက မှတ်ပြီးသားပါ');
    return;
  }
  window.__lastQuickLog = { kind, t: nowMs };
  try { if (navigator.vibrate) navigator.vibrate(30); } catch (e) {}

  if (kind === 'temp') {
    const rawTemp = prompt(
      isEn ? 'Enter body temperature (e.g. 98.6 °F or 37.0 °C):' : '🌡️ ကလေးကိုယ်အပူချိန် ရိုက်ထည့်ပါ (ဥပမာ - 98.6 သို့မဟုတ် 37.2):',
      '98.6'
    );
    if (rawTemp === null) return;
    const num = parseFloat(String(rawTemp).trim());
    if (isNaN(num) || num < 30 || num > 112) {
      showToast(isEn ? '⚠️ Invalid temperature' : '⚠️ အပူချိန် ဂဏန်းမှန်ကန်စွာ ထည့်ပါ');
      return;
    }
    const isC = num < 45;
    const tempC = isC ? +num.toFixed(1) : +((num - 32) * 5 / 9).toFixed(1);
    const tempF = isC ? +((num * 9 / 5) + 32).toFixed(1) : +num.toFixed(1);
    const displayTemp = isC ? `${tempC}°C (${tempF}°F)` : `${tempF}°F (${tempC}°C)`;
    const isFever = tempC >= 38.0;
    if (typeof pushUndoSnapshot === 'function') pushUndoSnapshot('အပူချိန်');
    child.healthLogs = child.healthLogs || [];
    child.healthLogs.unshift({
      id: 'h_' + nowMs,
      time: nowStr,
      temp: tempF,
      tempC,
      unit: isC ? 'C' : 'F',
      displayTemp,
      symptom: isFever ? 'အဖျားရှိ (အမြန်စစ်ဆေး)' : 'ပုံမှန်စစ်ဆေး',
      med: '',
      dose: '',
      cooldownHrs: 0
    });
    child.dailyLogs = child.dailyLogs || [];
    child.dailyLogs.unshift({
      id: 'd_' + nowMs,
      type: 'ကိုယ်အပူချိန်',
      time: nowStr,
      detail: `${displayTemp} ${isFever ? '🚨 အဖျားရှိ' : '✅ ပုံမှန်'}`,
      rawDetail: displayTemp,
      sleepMin: 0,
      bottleMl: 0
    });
    saveStore();
    renderDaily();
    if (typeof renderHealth === 'function') renderHealth();
    showToast(isFever
      ? `🌡️ အပူချိန် ${displayTemp} မှတ်သားပြီးပါပြီ (⚠️ အဖျားရှိနေပါသည်)`
      : `🌡️ အပူချိန် ${displayTemp} အမြန်မှတ်တမ်း သိမ်းပြီးပါပြီ`);
    return;
  }

  if (kind === 'med') {
    if (typeof pushUndoSnapshot === 'function') pushUndoSnapshot('ဆေးတိုက်ပြီး');
    child.healthLogs = child.healthLogs || [];
    child.healthLogs.unshift({
      id: 'h_' + nowMs,
      time: nowStr,
      temp: null,
      tempC: null,
      unit: 'F',
      displayTemp: '-',
      symptom: 'ဆေးတိုက်မှတ်တမ်း',
      med: 'ဆေးတိုက်ပြီး (One-Tap)',
      dose: '',
      cooldownHrs: 4
    });
    instantLog('ဆေးတိုက်ပြီး', 'ဆေးတိုက်ပြီး (အမြန်မှတ်တမ်း)', true);
    if (typeof renderHealth === 'function') renderHealth();
    return;
  }

  if (kind === 'sleep') {
    if (typeof pushUndoSnapshot === 'function') pushUndoSnapshot('အိပ်ပျော်ပြီ');
    child.activeSleepStartMs = nowMs;
    child.activeSleepStartStr = nowStr;
    saveStore();
    renderDaily();
    showToast(isEn ? `😴 Sleep started at ${nowStr.slice(11, 16)} — tap "Woke Up" when baby wakes!` : `😴 အိပ်ပျော်ချိန် (${nowStr.slice(11, 16)}) မှတ်သားပြီးပါပြီ — နိုးလာပါက "အိပ်ရာနိုးပြီ" နှိပ်ပါ`);
    return;
  }

  if (kind === 'wake') {
    if (child.activeSleepStartMs) {
      if (typeof pushUndoSnapshot === 'function') pushUndoSnapshot('အိပ်ရာနိုးပြီ');
      const diffMin = Math.max(1, Math.round((nowMs - child.activeSleepStartMs) / 60000));
      const startStr = child.activeSleepStartStr || nowStr;
      delete child.activeSleepStartMs;
      delete child.activeSleepStartStr;
      const hrs = Math.floor(diffMin / 60);
      const mins = diffMin % 60;
      const durLabel = hrs > 0 ? `${hrs} နာရီ ${mins} မိနစ်` : `${mins} မိနစ်`;
      child.dailyLogs = child.dailyLogs || [];
      child.dailyLogs.unshift({
        id: 'd_' + nowMs,
        type: 'အိပ်ချိန်',
        time: startStr,
        detail: `ကြာချိန် - ${durLabel} (${startStr.slice(11, 16)} → ${nowStr.slice(11, 16)})`,
        rawDetail: `ကြာချိန် - ${durLabel}`,
        sleepMin: diffMin,
        bottleMl: 0
      });
      saveStore();
      renderDaily();
      showToast(isEn ? `☀️ Woke up! Sleep logged: ${hrs}h ${mins}m` : `☀️ အိပ်ရာနိုးပြီ! အိပ်ချိန် ${durLabel} အလိုအလျောက် မှတ်တမ်းဝင်သွားပါပြီ`);
      return;
    }
    instantLog('နိုးထချိန်', 'ကလေး အိပ်ရာနိုးပြီ');
    return;
  }

  const presets = {
    feed: { type: 'မိခင်နို့တိုက်', detail: 'အမြန်မှတ်တမ်း (မိခင်နို့တိုက်ပြီး)' },
    pee:  { type: 'ဆီး/ဝမ်း', detail: 'ဆီး (Wet)' },
    poop: { type: 'ဆီး/ဝမ်း', detail: 'ဝမ်း (Dirty) (အဝါရောင် (ပုံမှန်))' }
  };
  const p = presets[kind];
  if (!p) return;
  instantLog(p.type, p.detail);
}

function cancelActiveSleepTimer() {
  const child = getActiveChild();
  if (!child) return;
  delete child.activeSleepStartMs;
  delete child.activeSleepStartStr;
  saveStore();
  renderDaily();
}

function instantLog(type, detailText, skipUndo = false) {
  const child = getActiveChild();
  if (!child) {
    showToast('⚠️ ကလေးအချက်အလက် အရင်ရွေးပါ');
    return;
  }
  if (!skipUndo && typeof pushUndoSnapshot === 'function') pushUndoSnapshot(type);
  child.dailyLogs = child.dailyLogs || [];
  const nowStr = getLocalDateTimeStr().replace('T', ' ');
  const isTwinBatch = false;
  const targets = isTwinBatch ? store.children : [child];
  targets.forEach((tChild, idx) => {
    tChild.dailyLogs = tChild.dailyLogs || [];
    tChild.dailyLogs.unshift({
      id: 'd_' + (Date.now() + idx),
      type: String(type),
      time: nowStr,
      detail: String(detailText || ''),
      rawDetail: String(detailText || ''),
      sleepMin: 0,
      bottleMl: 0
    });
  });
  saveStore();
  renderDaily();
  const isEn = store.settings?.lang === 'en';
  const labelMap = {
    'မိခင်နို့တိုက်': isEn ? 'Breastfeeding' : 'နို့တိုက်ပြီး',
    'ဆီး/ဝမ်း': detailText.includes('ဝမ်း') ? (isEn ? 'Poop (Dirty)' : 'ဝမ်းသွားပြီ') : (isEn ? 'Pee (Wet)' : 'ဆီးသွားပြီ'),
    'နိုးထချိန်': isEn ? 'Woke Up' : 'အိပ်ရာနိုးပြီ'
  };
  const niceName = labelMap[type] || type;
  showToast(isEn ? `✅ ${niceName} logged (${nowStr.slice(11, 16)})` : `✅ ${niceName} မှတ်တမ်းဝင်သွားပါပြီ (${nowStr.slice(11, 16)})`);
}

function renderSmartFeedWakeAndTrends(child) {
  const isEn = store.settings?.lang === 'en';
  const sleepBadgeBox = document.getElementById('activeSleepBadgeBox');
  if (sleepBadgeBox) {
    if (child && child.activeSleepStartMs) {
      const elapsedMin = Math.max(1, Math.round((Date.now() - child.activeSleepStartMs) / 60000));
      const h = Math.floor(elapsedMin / 60);
      const m = elapsedMin % 60;
      sleepBadgeBox.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; background:#eef2ff; border:1px solid #c7d2fe; color:#3730a3; padding:6px 10px; border-radius:8px; font-size:0.78rem; font-weight:700;">
          <span>😴 ${isEn ? `Sleeping since ${child.activeSleepStartStr?.slice(11, 16)} (${h}h ${m}m)` : `အိပ်ပျော်နေဆဲ: ${child.activeSleepStartStr?.slice(11, 16)} မှစ၍ (${h > 0 ? h + ' နာရီ ' : ''}${m} မိနစ်)`}</span>
          <button type="button" class="btn-sm" style="background:#e0e7ff; color:#3730a3; padding:2px 7px;" onclick="cancelActiveSleepTimer()">✕</button>
        </div>`;
    } else {
      sleepBadgeBox.innerHTML = '';
    }
  }

  const predBox = document.getElementById('smartFeedWakePredictorBox');
  const trendBox = document.getElementById('weeklyTrendBadgeBox');
  if (!child) return;

  const logs = child.dailyLogs || [];
  const ageMonths = getAgeInMonths(child.dob);

  // Age-based recommended feed interval (hours) & wake window (minutes)
  const feedIntervalMin = ageMonths < 1 ? 150 : (ageMonths < 4 ? 180 : (ageMonths < 8 ? 210 : 240));
  const wakeWindowMin = ageMonths < 1 ? 60 : (ageMonths < 3 ? 90 : (ageMonths < 6 ? 135 : (ageMonths < 12 ? 195 : 270)));

  const lastFeed = logs.find(l => l.type === 'မိခင်နို့တိုက်' || l.type === 'နို့ဘူးတိုက်');
  const lastWake = logs.find(l => l.type === 'နိုးထချိန်' || l.type === 'အိပ်ချိန်');

  let feedText = isEn ? 'No feeding logged yet' : 'နို့တိုက်မှတ်တမ်း မရှိသေးပါ';
  if (lastFeed) {
    const fMs = new Date(lastFeed.time.replace(' ', 'T')).getTime();
    if (!isNaN(fMs)) {
      const nextFeedMs = fMs + feedIntervalMin * 60000;
      const remMin = Math.round((nextFeedMs - Date.now()) / 60000);
      if (remMin > 0) {
        const rh = Math.floor(remMin / 60), rm = remMin % 60;
        feedText = isEn
          ? `Next feed in ${rh}h ${rm}m`
          : `နောက်တစ်ကြိမ် နို့တိုက်ရန် ${rh > 0 ? rh + ' နာရီ ' : ''}${rm} မိနစ် လိုပါသေးသည်`;
      } else {
        feedText = isEn
          ? `Feed due now (${Math.abs(remMin)}m past)`
          : `နို့တိုက်ချိန် ရောက်ပါပြီ (${Math.abs(remMin)} မိနစ် ကျော်နေပါပြီ)`;
      }
    }
  }

  let wakeText = isEn ? 'Tap "Woke Up" to track wake window' : 'နိုးထချိန် မှတ်ပါက အိပ်ချိန် ခန့်မှန်းပေးပါမည်';
  if (child.activeSleepStartMs) {
    wakeText = isEn ? 'Baby is currently sleeping 💤' : 'ကလေး အိပ်ပျော်နေပါသည် 💤';
  } else if (lastWake) {
    let wMs = new Date(lastWake.time.replace(' ', 'T')).getTime();
    if (lastWake.type === 'အိပ်ချိန်' && lastWake.sleepMin) {
      wMs += lastWake.sleepMin * 60000;
    }
    if (!isNaN(wMs)) {
      const nextNapMs = wMs + wakeWindowMin * 60000;
      const remNap = Math.round((nextNapMs - Date.now()) / 60000);
      if (remNap > 0) {
        const nh = Math.floor(remNap / 60), nm = remNap % 60;
        wakeText = isEn
          ? `Next nap in ${nh}h ${nm}m`
          : `နောက်တစ်ကြိမ် အိပ်ချိန်တန်ရန် ${nh > 0 ? nh + ' နာရီ ' : ''}${nm} မိနစ်`;
      } else {
        wakeText = isEn
          ? `Ready for sleep now! 🌙`
          : `အိပ်ချိန်တန်ပါပြီ 🌙`;
      }
    }
  }

  if (predBox) {
    predBox.innerHTML = `
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; font-size:0.75rem;">
        <div style="background:#fdf2f8; border:1px solid #fbcfe8; color:#9d174d; padding:7px 9px; border-radius:9px; font-weight:700;">
          🍼 ${feedText}
        </div>
        <div style="background:#f5f3ff; border:1px solid #ddd6fe; color:#5b21b6; padding:7px 9px; border-radius:9px; font-weight:700;">
          ⏰ ${wakeText}
        </div>
      </div>`;
  }

  // 7-Day Trend Comparison Badge (This Week vs Last Week)
  if (trendBox) {
    const now = Date.now();
    const d7 = 7 * 86400000;
    const thisWk = logs.filter(l => {
      const t = new Date(l.time.replace(' ', 'T')).getTime();
      return !isNaN(t) && t >= now - d7;
    });
    const prevWk = logs.filter(l => {
      const t = new Date(l.time.replace(' ', 'T')).getTime();
      return !isNaN(t) && t >= now - 2 * d7 && t < now - d7;
    });
    const fThis = thisWk.filter(l => l.type.includes('နို့')).length;
    const fPrev = prevWk.filter(l => l.type.includes('နို့')).length;
    const sThisHrs = (thisWk.reduce((a, b) => a + (b.sleepMin || 0), 0) / 60).toFixed(1);
    const dThis = thisWk.filter(l => l.type === 'ဆီး/ဝမ်း').length;

    const fDiff = fThis - fPrev;
    const fArrow = fPrev === 0 ? '' : (fDiff >= 0 ? ` (+${fDiff})` : ` (${fDiff})`);
    trendBox.innerHTML = `
      <div style="background:var(--bg); border:1px solid var(--border); padding:6px 10px; border-radius:8px; font-size:0.74rem; color:var(--text); display:flex; justify-content:space-between; flex-wrap:wrap; gap:6px;">
        <span>📊 <strong>${isEn ? '7-Day Trend:' : '၇ ရက်စာ အကျဉ်းချုပ်:'}</strong></span>
        <span>🍼 ${fThis}${fArrow} ${isEn ? 'feeds' : 'ကြိမ်'} · 😴 ${sThisHrs}h · 🧷 ${dThis} ${isEn ? 'diapers' : 'ကြိမ်'}</span>
      </div>`;
  }

  // Age-Smart UI Filter:
  // 1) Hide Teething Chart if baby < 3 months old
  const teethGrid = document.getElementById('interactiveTeethingGrid');
  if (teethGrid) {
    const teethCard = teethGrid.closest('.card');
    if (teethCard) {
      teethCard.style.display = ageMonths < 3 ? 'none' : '';
    }
  }
  // 2) Auto-show Potty Training & Tantrum/Sleep Regression cards only when baby is 18+ months old
  const showToddlerCards = ageMonths >= 18;
  const pottyWrap = document.getElementById('ageGatePottyCard');
  if (pottyWrap) {
    pottyWrap.style.display = showToddlerCards ? '' : 'none';
    if (showToddlerCards && typeof renderPottyTracker === 'function') renderPottyTracker();
  }
  const tantrumWrap = document.getElementById('ageGateTantrumCard');
  if (tantrumWrap) {
    tantrumWrap.style.display = showToddlerCards ? '' : 'none';
    if (showToddlerCards && typeof renderTantrumLogs === 'function') renderTantrumLogs();
  }
}




// ===== 24-Hour Visual Timeline Grid =====
function render24hTimeline(logs, dateStr) {
  const container = document.getElementById('timeline24hGrid');
  if (!container) return;
  const dayLogs = logs.filter(l => l.time.startsWith(dateStr));

  let cellsHtml = '';
  for (let h = 0; h < 24; h++) {
    const hh = String(h).padStart(2, '0');
    const hourLogs = dayLogs.filter(l => l.time.slice(11, 13) === hh);
    const hasFeed = hourLogs.some(l => l.type.includes('နို့'));
    const hasSleep = hourLogs.some(l => l.type.includes('အိပ်') || l.type.includes('နိုး'));
    const hasDiaper = hourLogs.some(l => l.type.includes('ဆီး/ဝမ်း'));

    cellsHtml += `
      <div class="t24-cell">
        <div>${hh}</div>
        <div class="t24-dots">
          ${hasFeed ? '<span class="t24-dot dot-feed"></span>' : ''}
          ${hasSleep ? '<span class="t24-dot dot-sleep"></span>' : ''}
          ${hasDiaper ? '<span class="t24-dot dot-diaper"></span>' : ''}
        </div>
      </div>`;
  }
  container.innerHTML = cellsHtml;
}

// ===== Daily Care, Hydration Target, Day/Night Sleep & Permanent Storage =====
function quickPreset(type) {
  cancelEditDaily();
  const sel = document.getElementById('dType');
  sel.value = type;
  document.getElementById('dTime').value = getLocalDateTimeStr();
  onDailyTypeChange();
  document.getElementById('dDetail').focus();
}

function onDailyTypeChange() {
  const type = document.getElementById('dType')?.value;
  const sideGroup = document.getElementById('breastSideGroup');
  const diaperGroup = document.getElementById('diaperTypeGroup');
  const detailLabel = document.getElementById('dDetailLabel');
  if (!sideGroup) return;

  sideGroup.style.display = type === 'မိခင်နို့တိုက်' ? 'block' : 'none';
  if (diaperGroup) diaperGroup.style.display = type === 'ဆီး/ဝမ်း' ? 'block' : 'none';
  onDiaperKindChange();

  if (detailLabel) {
    if (type === 'မိခင်နို့တိုက်') detailLabel.textContent = 'ကြာချိန် (မိနစ်)';
    else if (type === 'နို့ဘူးတိုက်') detailLabel.textContent = 'ပမာဏ (ml)';
    else if (type === 'အိပ်ချိန်') detailLabel.textContent = 'ကြာချိန် (ဥပမာ - 90 မိနစ် သို့မဟုတ် 2 နာရီ)';
    else if (type === 'ဆီး/ဝမ်း') detailLabel.textContent = 'ထပ်ဆောင်း မှတ်ချက်';
    else detailLabel.textContent = 'အသေးစိတ်';
  }
}

function onDiaperKindChange() {
  const kind = document.getElementById('dDiaperKind')?.value || '';
  const colorWrap = document.getElementById('diaperColorWrap');
  if (colorWrap) {
    colorWrap.style.display = kind.includes('ဝမ်း') ? 'block' : 'none';
  }
}

function editDailyLog(id) {
  const child = getActiveChild();
  const log = child.dailyLogs.find(d => d.id === id);
  if (!log) return;

  document.getElementById('editDailyId').value = log.id;
  document.getElementById('dailyFormTitle').textContent = '✏️ မှတ်တမ်း ပြင်ဆင်ရန်';
  document.getElementById('cancelEditDailyBtn').style.display = 'inline-block';
  document.getElementById('saveDailyBtn').textContent = 'ပြင်ဆင်ချက် သိမ်းမည်';
  document.getElementById('dType').value = log.type;
  document.getElementById('dTime').value = log.time.replace(' ', 'T').slice(0, 16);
  onDailyTypeChange();
  document.getElementById('dDetail').value = log.rawDetail || log.detail || '';
  document.getElementById('dailyFormCard').scrollIntoView({ behavior: 'smooth' });
}

function cancelEditDaily() {
  document.getElementById('editDailyId').value = '';
  document.getElementById('dailyFormTitle').textContent = '🍼 အသေးစိတ် မှတ်တမ်းသွင်းရန်';
  document.getElementById('cancelEditDailyBtn').style.display = 'none';
  document.getElementById('saveDailyBtn').textContent = 'မှတ်တမ်းထည့်မည်';
  document.getElementById('dDetail').value = '';
}

function addDailyLog() {
  const child = getActiveChild();
  const editId = document.getElementById('editDailyId').value;
  const type = document.getElementById('dType').value;
  const time = document.getElementById('dTime').value.replace('T', ' ');
  const rawDetail = document.getElementById('dDetail').value.trim();
  let detail = rawDetail;
  const side = document.getElementById('dSide')?.value || '';
  const diaperKind = document.getElementById('dDiaperKind')?.value || '';
  const diaperColor = document.getElementById('dDiaperColor')?.value || '';

  if (!time) {
    alert('အချိန်ကို ရွေးချယ်ပါ။');
    return;
  }

  let sleepMin = 0;
  let bottleMl = 0;
  if (type === 'မိခင်နို့တိုက်' && side && !editId) {
    detail = `${side} — ${detail || ''}`.trim();
  } else if (type === 'ဆီး/ဝမ်း' && !editId) {
    const colorPart = diaperKind.includes('ဝမ်း') ? ` (${diaperColor})` : '';
    detail = `${diaperKind}${colorPart}${detail ? ' — ' + detail : ''}`;
  } else if (type === 'နို့ဘူးတိုက်') {
    const m = detail.match(/(\d+(\.\d+)?)/);
    if (m) bottleMl = parseFloat(m[1]);
  } else if (type === 'အိပ်ချိန်') {
    const hMatch = detail.match(/(\d+)\s*(နာရီ|h|hr)/i);
    const mMatch = detail.match(/(\d+)\s*(မိနစ်|m|min)/i);
    if (hMatch) sleepMin += parseInt(hMatch[1], 10) * 60;
    if (mMatch) sleepMin += parseInt(mMatch[1], 10);
    if (!hMatch && !mMatch) {
      const num = parseFloat(detail);
      if (!isNaN(num)) sleepMin = num <= 12 ? Math.round(num * 60) : Math.round(num);
    }
  }

  if (typeof pushUndoSnapshot === 'function') pushUndoSnapshot(type);
  if (editId) {
    const idx = child.dailyLogs.findIndex(d => d.id === editId);
    if (idx !== -1) {
      child.dailyLogs[idx] = { ...child.dailyLogs[idx], type, time, detail, rawDetail, sleepMin, bottleMl };
    }
    cancelEditDaily();
    showToast('✅ မှတ်တမ်း ပြင်ဆင်ပြီးပါပြီ');
  } else {
    const isTwinBatch = false;
    const targets = isTwinBatch ? store.children : [child];
    targets.forEach((tChild, idx) => {
      tChild.dailyLogs.unshift({ id: 'd_' + (Date.now() + idx), type, time, detail, rawDetail, sleepMin, bottleMl });
      tChild.dailyLogs.sort((a, b) => new Date(b.time.replace(' ', 'T')) - new Date(a.time.replace(' ', 'T')));
    });
    document.getElementById('dDetail').value = '';
    showToast(isTwinBatch
      ? `👯 ကလေး ${targets.length} ဦးလုံးအတွက် ${type} မှတ်တမ်းသိမ်းပြီးပါပြီ`
      : `✅ ${type} မှတ်တမ်းသိမ်းပြီးပါပြီ`);
  }

  child.dailyLogs.sort((a, b) => new Date(b.time.replace(' ', 'T')) - new Date(a.time.replace(' ', 'T')));
  saveStore();
  renderDaily();
}

function deleteDaily(id) {
  if (!confirm('ဤမှတ်တမ်းကို ဖျက်ရန် သေချာပါသလား?')) return;
  if (typeof pushUndoSnapshot === 'function') pushUndoSnapshot('မှတ်တမ်းဖျက်ခြင်း');
  const child = getActiveChild();
  child.dailyLogs = child.dailyLogs.filter(d => d.id !== id);
  saveStore();
  renderDaily();
  showToast('🗑️ မှတ်တမ်း ဖျက်ပြီးပါပြီ');
}

function clearDailyDateFilter() {
  const el = document.getElementById('dailyFilterDate');
  if (el) el.value = '';
  renderDaily();
}

function renderDaily() {
  const child = getActiveChild();
  if (!child) return;
  const logs = child.dailyLogs || [];
  const today = getLocalDateStr();
  const yestObj = new Date();
  yestObj.setDate(yestObj.getDate() - 1);
  const yesterday = getLocalDateStr(yestObj);

  const filterDate = document.getElementById('dailyFilterDate')?.value || '';
  const targetDateForGrid = filterDate || today;
  render24hTimeline(logs, targetDateForGrid);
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

  const todayLogs = logs.filter(l => l.time.startsWith(today));
  const yestLogs = logs.filter(l => l.time.startsWith(yesterday));

  const milkLogs = todayLogs.filter(l => l.type === 'မိခင်နို့တိုက်' || l.type === 'နို့ဘူးတိုက်');
  const yestMilkCount = yestLogs.filter(l => l.type === 'မိခင်နို့တိုက်' || l.type === 'နို့ဘူးတိုက်').length;
  const totalMl = milkLogs.reduce((acc, l) => acc + (l.bottleMl || 0), 0);

  // Daily Hydration & Milk Target Progress
  const hydBox = document.getElementById('hydrationTargetBox');
  if (hydBox) {
    const wLogs = (child.growthLogs || []).filter(g => g.weight != null);
    const latestW = wLogs.length ? wLogs[wLogs.length - 1].weight : (child.birthWeight || 4.0);
    const targetMl = Math.min(950, Math.round(latestW * 150));
    const estTotalMl = totalMl + (todayLogs.filter(l => l.type === 'မိခင်နို့တိုက်').length * 80);
    const pct = Math.min(100, Math.round((estTotalMl / targetMl) * 100));
    hydBox.innerHTML = `
      <div class="hydration-bar-wrap">
        <div style="display:flex; justify-content:space-between; font-size:0.78rem; font-weight:700;">
          <span>💧 တစ်နေ့တာ နို့/ရေဓာတ် ပန်းတိုင် (${latestW} kg အရ)</span>
          <span style="color:var(--primary);">~${estTotalMl} / ${targetMl} ml (${pct}%)</span>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%;"></div></div>
      </div>`;
  }

  // Sleep & Day vs Night Sleep Analytics
  const sleepLogs = todayLogs.filter(l => l.type === 'အိပ်ချိန်');
  const totalSleepMin = sleepLogs.reduce((acc, l) => acc + (l.sleepMin || 0), 0);
  const yestSleepMin = yestLogs.filter(l => l.type === 'အိပ်ချိန်').reduce((acc, l) => acc + (l.sleepMin || 0), 0);
  const sH = Math.floor(totalSleepMin / 60);
  const sM = totalSleepMin % 60;

  let daySleepMin = 0, nightSleepMin = 0;
  sleepLogs.forEach(s => {
    const hr = parseInt(s.time.slice(11, 13), 10);
    if (hr >= 7 && hr < 19) daySleepMin += (s.sleepMin || 0);
    else nightSleepMin += (s.sleepMin || 0);
  });
  const dnBox = document.getElementById('dayNightSleepBox');
  if (dnBox) {
    dnBox.innerHTML = `
      <div class="day-night-box">
        <span>☀️ <strong>နေ့ခင်းအိပ် (Naps):</strong> ${(daySleepMin / 60).toFixed(1)} နာရီ</span>
        <span>🌙 <strong>ညဘက်အိပ် (Night):</strong> ${(nightSleepMin / 60).toFixed(1)} နာရီ</span>
      </div>`;
  }

  const diaperLogs = todayLogs.filter(l => l.type === 'ဆီး/ဝမ်း');
  const wetCount = diaperLogs.filter(l => l.detail.includes('ဆီး')).length;
  const dirtyCount = diaperLogs.filter(l => l.detail.includes('ဝမ်း')).length;
  const yestWetCount = yestLogs.filter(l => l.type === 'ဆီး/ဝမ်း' && l.detail.includes('ဆီး')).length;

  const solidLogs = todayLogs.filter(l => l.type === 'ဖြည့်စွက်စာ');

  const glanceEl = document.getElementById('todayGlanceGrid');
  if (glanceEl) {
    glanceEl.innerHTML = `
      <div class="glance-item glance-pink">
        <div class="glance-label">🍼 နို့တိုက်အကြိမ်</div>
        <div class="glance-val">${milkLogs.length} ကြိမ်</div>
        <div class="glance-sub">${totalMl > 0 ? `${totalMl} ml · ` : ''}မနေ့က ${yestMilkCount} ကြိမ်</div>
      </div>
      <div class="glance-item glance-purple">
        <div class="glance-label">😴 အိပ်ချိန်စုစုပေါင်း</div>
        <div class="glance-val">${totalSleepMin > 0 ? `${sH}နာရီ ${sM}မိနစ်` : `${sleepLogs.length} ကြိမ်`}</div>
        <div class="glance-sub">မနေ့က ${(yestSleepMin / 60).toFixed(1)} နာရီ</div>
      </div>
      <div class="glance-item glance-amber">
        <div class="glance-label">🧷 ဆီး / ဝမ်း</div>
        <div class="glance-val">${diaperLogs.length} ကြိမ်</div>
        <div class="glance-sub">ဆီး ${wetCount} (မနေ့က ${yestWetCount}) · ဝမ်း ${dirtyCount}</div>
      </div>
      <div class="glance-item glance-green">
        <div class="glance-label">🥣 ဖြည့်စွက်စာ</div>
        <div class="glance-val">${solidLogs.length} ကြိမ်</div>
        <div class="glance-sub">ဒီနေ့ ကျွေးပြီး</div>
      </div>
    `;
  }

  const insightEl = document.getElementById('dailyInsightBox');
  if (insightEl) {
    const currentHour = new Date().getHours();
    if (currentHour >= 14 && yestWetCount >= 4 && wetCount <= 1) {
      insightEl.innerHTML = `<div class="reminder-banner" style="margin-bottom:0;">💧 <strong>သတိပြုရန်:</strong> ဒီနေ့ ဆီးသွားသည့်အကြိမ်ရေ ယမန်နေ့ထက် နည်းနေပါသည်။ ကလေး ရေဓာတ်ပြည့်ဝစေရန် နို့/ရေ ပိုတိုက်ပေးပါ။</div>`;
    } else {
      insightEl.innerHTML = '';
    }
  }

  const totalCountEl = document.getElementById('totalDailyCount');
  if (totalCountEl) totalCountEl.textContent = logs.length;

  const visibleLogs = filterDate ? logs.filter(l => l.time.startsWith(filterDate)) : logs;

  document.getElementById('dailyList').innerHTML = visibleLogs.length === 0
    ? `<div class="empty-state"><div class="icon">🍼</div><p>${filterDate ? filterDate + ' ရက်စွဲတွင် မှတ်တမ်းမရှိပါ' : 'နေ့စဉ် မှတ်တမ်း မရှိသေးပါ'}</p></div>`
    : visibleLogs.map(d => `
      <div class="list-item">
        <div style="flex:1;">
          <div style="font-weight:700; font-size:0.9rem;">${d.type} · <span style="color:var(--primary);">${d.time}</span></div>
          <div style="font-size:0.85rem; color:var(--muted);">${d.detail || '-'}</div>
        </div>
        <div style="display:flex; gap:4px;">
          <button class="btn-sm" style="background:var(--primary-light); color:var(--primary);" onclick="editDailyLog('${d.id}')">ပြင်</button>
          <button class="btn-sm" style="background:#fee2e2; color:var(--danger);" onclick="deleteDaily('${d.id}')">ဖျက်</button>
        </div>
      </div>`).join('');

  drawSleepChart(logs);
  // keep the "sleeping since ..." badge in step with every log change (it used to refresh only once a minute)
  if (typeof renderSmartFeedWakeAndTrends === 'function') renderSmartFeedWakeAndTrends(child);
}


function switchDailyChartMetric(metric) {
  activeDailyChartMetric = metric;
  document.getElementById('dChartTabSleep')?.classList.toggle('active', metric === 'sleep');
  document.getElementById('dChartTabFeed')?.classList.toggle('active', metric === 'feed');
  document.getElementById('dChartTabDiaper')?.classList.toggle('active', metric === 'diaper');
  renderDaily();
}

function drawSleepChart(logs) {
  const canvas = document.getElementById('sleepChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  const isDark = document.body.classList.contains('dark');
  const textColor = isDark ? '#94a3b8' : '#64748b';
  const metric = activeDailyChartMetric || 'sleep';
  const barColor = metric === 'sleep'
    ? (isDark ? '#a78bfa' : '#7c3aed')
    : metric === 'feed'
      ? (isDark ? '#f472b6' : '#ec4899')
      : (isDark ? '#fbbf24' : '#f59e0b');
  const unitSuffix = metric === 'sleep' ? 'h' : 'x';
  const rangeVal = document.getElementById('sleepChartRange')?.value || '7';

  const getMetricValue = (filteredLogs) => {
    if (metric === 'sleep') {
      const mins = filteredLogs.filter(l => l.type === 'အိပ်ချိန်').reduce((a, l) => a + (l.sleepMin || 0), 0);
      return +(mins / 60).toFixed(1);
    } else if (metric === 'feed') {
      return filteredLogs.filter(l => l.type === 'မိခင်နို့တိုက်' || l.type === 'နို့ဘူးတိုက်').length;
    } else {
      return filteredLogs.filter(l => l.type === 'ဆီး/ဝမ်း').length;
    }
  };

  let buckets = [];
  if (rangeVal === 'all') {
    const monthKeys = [...new Set(logs.map(l => l.time.slice(0, 7)))].sort();
    buckets = monthKeys.length > 0
      ? monthKeys.map(m => ({ label: m.slice(2), val: getMetricValue(logs.filter(l => l.time.startsWith(m))) }))
      : [{ label: getLocalDateStr().slice(2, 7), val: 0 }];
  } else {
    const numDays = parseInt(rangeVal, 10) || 7;
    for (let i = numDays - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = getLocalDateStr(d);
      const label = numDays <= 14 ? key.slice(5) : key.slice(8);
      buckets.push({ label, val: getMetricValue(logs.filter(l => l.time.startsWith(key))) });
    }
  }

  const avgVal = buckets.length ? (buckets.reduce((s, b) => s + b.val, 0) / buckets.length).toFixed(1) : 0;
  const sumEl = document.getElementById('dailyChartSummaryText');
  if (sumEl) {
    const labelMap = { sleep: 'ပျမ်းမျှ အိပ်ချိန်', feed: 'ပျမ်းမျှ နို့တိုက်အကြိမ်', diaper: 'ပျမ်းမျှ ဆီး/ဝမ်း အကြိမ်' };
    sumEl.textContent = `📊 ${labelMap[metric]}: ${avgVal}${unitSuffix} / ရက်`;
  }

  const maxV = Math.max(metric === 'sleep' ? 12 : 8, ...buckets.map(d => d.val));
  const padL = 28, padR = 14, padT = 22, padB = 26;
  const chartW = W - padL - padR;
  const chartH = H - padT - padB;
  const slotW = chartW / buckets.length;
  const barW = Math.max(4, slotW * 0.55);

  ctx.strokeStyle = isDark ? '#334155' : '#e2e8f0';
  ctx.beginPath();
  ctx.moveTo(padL, padT + chartH);
  ctx.lineTo(padL + chartW, padT + chartH);
  ctx.stroke();

  buckets.forEach((d, i) => {
    const x = padL + i * slotW + (slotW - barW) / 2;
    const bh = (d.val / maxV) * chartH;
    const y = padT + chartH - bh;

    ctx.fillStyle = barColor;
    ctx.fillRect(x, y, barW, bh);

    ctx.fillStyle = textColor;
    ctx.font = buckets.length > 15 ? '8px sans-serif' : '10px sans-serif';
    ctx.textAlign = 'center';
    if (buckets.length <= 15 || i % 2 === 0) {
      ctx.fillText(d.label, x + barW / 2, H - 8);
    }
    if (d.val > 0 && buckets.length <= 15) {
      ctx.fillText(`${d.val}${unitSuffix}`, x + barW / 2, y - 4);
    }
  });
}

