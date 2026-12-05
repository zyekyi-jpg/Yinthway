// ===== 1. Vaccines =====
function renderVaccines() {
  const child = getActiveChild();
  if (!child) return;
  let doneCount = 0;
  const html = MYANMAR_VACCINES.map(v => {
    const isDone = !!child.vaccinesDone[v.id];
    if (isDone) doneCount++;
    const dueDate = addMonthsToDate(child.dob, v.ageMonths);
    const isOverdue = !isDone && new Date(dueDate) < new Date();
    const isSoon = !isDone && !isOverdue && (new Date(dueDate) - new Date()) / (1000*60*60*24) <= 14;
    return `
      <div class="list-item">
        <div style="display:flex; gap:10px; align-items:flex-start; flex:1;">
          <input type="checkbox" class="check-box" ${isDone ? 'checked' : ''} onchange="toggleVaccine('${v.id}')" />
          <div>
            <div style="font-weight:700; font-size:0.9rem;">${v.ageLabel}</div>
            <div style="font-size:0.82rem; color:var(--muted);">${decorateVaccineName(v.name)}</div>
            <div style="font-size:0.8rem; margin-top:2px;">
              ${isDone
                ? `<span class="badge badge-success">✅ ထိုးပြီး ${child.vaccinesDone[v.id]}</span>`
                : isOverdue
                  ? `<span class="badge badge-danger">⏰ ကျော်လွန် - ${dueDate}</span>`
                  : isSoon
                    ? `<span class="badge badge-warning">📅 မကြာမီ - ${dueDate}</span>`
                    : `<span class="badge badge-info">📅 ${dueDate}</span>`}
            </div>
          </div>
        </div>
      </div>`;
  }).join('');
  document.getElementById('vaccineList').innerHTML = html;
  document.getElementById('vacProgressBadge').textContent = `${doneCount}/${MYANMAR_VACCINES.length}`;
}

function toggleVaccine(vacId) {
  const child = getActiveChild();
  if (child.vaccinesDone[vacId]) delete child.vaccinesDone[vacId];
  else child.vaccinesDone[vacId] = getLocalDateStr();
  saveStore();
  renderAll();
  checkVaccineReminders();
  showToast('💉 ကာကွယ်ဆေးမှတ်တမ်း ပြင်ဆင်ပြီးပါပြီ');
}

function checkVaccineReminders() {
  const banner = document.getElementById('reminderBanner');
  if (!banner) return;
  const child = getActiveChild();
  if (!child) { banner.innerHTML = ''; return; }

  const dueSoon = MYANMAR_VACCINES.filter(v => {
    if (child.vaccinesDone[v.id]) return false;
    const due = new Date(addMonthsToDate(child.dob, v.ageMonths));
    return (due - new Date()) / (1000 * 60 * 60 * 24) <= 14;
  });

  if (dueSoon.length === 0) {
    banner.innerHTML = '';
    return;
  }
  const items = dueSoon.map(v => {
    const due = addMonthsToDate(child.dob, v.ageMonths);
    const overdue = new Date(due) < new Date();
    return `${overdue ? '⚠️ ကျော်လွန်' : '📅'} ${v.ageLabel} (${due})`;
  }).join(' · ');
  banner.innerHTML = `<div class="reminder-banner"><strong>ကာကွယ်ဆေး သတိပေးချက်:</strong> ${items}</div>`;
}

// ===== 2. Growth (Weight, Height & Head Size Charts) =====
function switchGrowthChartMetric(metric) {
  activeGrowthMetric = metric;
  document.getElementById('gChartTabWeight').classList.toggle('active', metric === 'weight');
  document.getElementById('gChartTabHeight').classList.toggle('active', metric === 'height');
  document.getElementById('gChartTabHead').classList.toggle('active', metric === 'head');
  renderGrowth();
}

function addGrowth() {
  const child = getActiveChild();
  const date = document.getElementById('gDate').value;
  const weight = fromInputWeight(document.getElementById('gWeight').value);
  const height = fromInputLength(document.getElementById('gHeight').value);
  const head = fromInputLength(document.getElementById('gHead').value);

  if (!date || (weight == null && height == null && head == null)) {
    alert('ရက်စွဲနှင့် တိုင်းတာချက် အနည်းဆုံး တစ်ခု ထည့်သွင်းပါ။');
    return;
  }
  child.growthLogs.push({ id: 'g_' + Date.now(), date, weight, height, head });
  child.growthLogs.sort((a, b) => new Date(a.date) - new Date(b.date));
  saveStore();
  document.getElementById('gWeight').value = '';
  document.getElementById('gHeight').value = '';
  document.getElementById('gHead').value = '';
  renderGrowth();
  updateDoseHint();
  showToast('📏 ကြီးထွားမှု မှတ်တမ်းသိမ်းပြီးပါပြီ');
}

function deleteGrowth(id) {
  if (!confirm('ဤတိုင်းတာမှု မှတ်တမ်းကို ဖျက်ရန် သေချာပါသလား?')) return;
  const child = getActiveChild();
  child.growthLogs = child.growthLogs.filter(g => g.id !== id);
  saveStore();
  renderGrowth();
  updateDoseHint();
}

function getClosestRef(table, ageM) {
  const keys = Object.keys(table).map(Number).sort((a, b) => a - b);
  let closest = keys[0], minDiff = Math.abs(ageM - closest);
  for (const k of keys) {
    const d = Math.abs(ageM - k);
    if (d < minDiff) { minDiff = d; closest = k; }
  }
  return { age: closest, value: table[closest] };
}

function evaluateWHO(child, logs) {
  const latestWithWeight = logs.slice().reverse().find(l => l.weight != null);
  if (!latestWithWeight) {
    return `<div class="empty-state"><div class="icon">📏</div><p>WHO စံနှုန်းစစ်ဆေးရန် ကိုယ်အလေးချိန် ထည့်သွင်းပါ</p></div>`;
  }
  const ageM = getAgeInMonths(child.dob, latestWithWeight.date);
  const isBoy = child.gender === 'boy';
  const wRef = getClosestRef(isBoy ? WHO_WEIGHT_BOY : WHO_WEIGHT_GIRL, ageM);
  const expected = wRef.value;

  const lmsRes = computeWhoZScoreAndPercentile(child.gender, ageM, latestWithWeight.weight);
  let statusHtml = '';
  if (lmsRes.z < -2) {
    statusHtml = `<span class="badge badge-danger">⚠️ ကိုယ်အလေးချိန် နည်းနေသည် (Z-Score: ${lmsRes.z} | ${lmsRes.percentile}th Percentile)</span>`;
  } else if (lmsRes.z > 2) {
    statusHtml = `<span class="badge badge-warning">⚠️ ကိုယ်အလေးချိန် များနေသည် (Z-Score: +${lmsRes.z} | ${lmsRes.percentile}th Percentile)</span>`;
  } else {
    statusHtml = `<span class="badge badge-success">✅ ပုံမှန်ကြီးထွားမှု (Z-Score: ${lmsRes.z >= 0 ? '+' + lmsRes.z : lmsRes.z} | WHO ${lmsRes.percentile}th Percentile)</span>`;
  }

  const latestHeight = logs.slice().reverse().find(l => l.height != null);
  const latestHead = logs.slice().reverse().find(l => l.head != null);
  let extra = '';
  if (latestHeight) {
    const hRef = getClosestRef(isBoy ? WHO_LENGTH_BOY : WHO_LENGTH_GIRL, getAgeInMonths(child.dob, latestHeight.date));
    extra += `<div style="margin-top:4px;">အရပ်: <strong>${formatLength(latestHeight.height)}</strong> (WHO ပျမ်းမျှ ~${formatLength(hRef.value)} @ ${hRef.age} လ)</div>`;
  }
  if (latestHead) {
    const hdRef = getClosestRef(isBoy ? WHO_HEAD_BOY : WHO_HEAD_GIRL, getAgeInMonths(child.dob, latestHead.date));
    extra += `<div style="margin-top:4px;">ဦးခေါင်းလုံးပတ်: <strong>${formatLength(latestHead.head)}</strong> (WHO ပျမ်းမျှ ~${formatLength(hdRef.value)} @ ${hdRef.age} လ)</div>`;
  }

  return `
    <div style="background:var(--bg); padding:10px; border-radius:10px; font-size:0.85rem;">
      <div>${statusHtml}</div>
      <div style="margin-top:5px;">နောက်ဆုံးတိုင်းတာချက် (${latestWithWeight.date}) — အသက် ~${ageM.toFixed(1)} လ</div>
      <div>ကိုယ်အလေးချိန်: <strong>${formatWeight(latestWithWeight.weight)}</strong> | WHO ပျမ်းမျှ (${wRef.age} လ): <strong>${formatWeight(expected)}</strong></div>
      ${extra}
    </div>`;
}

function renderGrowth() {
  const child = getActiveChild();
  if (!child) return;
  const logs = child.growthLogs || [];
  document.getElementById('whoAssessment').innerHTML = evaluateWHO(child, logs);

  document.getElementById('growthList').innerHTML = logs.length === 0
    ? `<div class="empty-state"><div class="icon">📊</div><p>တိုင်းတာမှု မှတ်တမ်း မရှိသေးပါ</p></div>`
    : logs.slice().reverse().map(g => `
      <div class="list-item">
        <div>
          <div style="font-weight:700; font-size:0.9rem;">📅 ${g.date} (အသက် ${getAgeInMonths(child.dob, g.date)} လ)</div>
          <div style="font-size:0.85rem;">
            ${g.weight != null ? `⚖️ ${formatWeight(g.weight)}` : ''}
            ${g.height != null ? ` | 📏 ${formatLength(g.height)}` : ''}
            ${g.head != null ? ` | 🗣️ ${formatLength(g.head)}` : ''}
          </div>
        </div>
        <button class="btn-sm" style="background:#fee2e2; color:var(--danger);" onclick="deleteGrowth('${g.id}')">ဖျက်</button>
      </div>`).join('');

  drawGrowthCanvas(logs, child);
}

function drawGrowthCanvas(logs, child) {
  const canvas = document.getElementById('growthChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  const isDark = document.body.classList.contains('dark');
  const textColor = isDark ? '#94a3b8' : '#64748b';
  const axisColor = isDark ? '#475569' : '#cbd5e1';
  const lineColor = activeGrowthMetric === 'weight' ? '#0284c7' : (activeGrowthMetric === 'height' ? '#16a34a' : '#8b5cf6');
  const pointColor = '#ec4899';
  const refColor = isDark ? '#64748b' : '#94a3b8';

  const validLogs = logs.filter(l => l[activeGrowthMetric] != null);
  if (validLogs.length === 0) {
    ctx.fillStyle = textColor;
    ctx.font = '13px sans-serif';
    ctx.fillText('ဂရပ်ပြသရန် တိုင်းတာမှု မှတ်တမ်းထည့်ပါ', 55, H / 2);
    return;
  }

  const pad = 38;
  const w = W - pad * 2;
  const h = H - pad * 2;
  const vals = validLogs.map(l => l[activeGrowthMetric]);
  const margin = activeGrowthMetric === 'weight' ? 2.2 : 5.5;
  const minV = Math.max(0, Math.floor(Math.min(...vals) - margin));
  const maxV = Math.ceil(Math.max(...vals) + margin);

  ctx.strokeStyle = axisColor;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(pad, pad);
  ctx.lineTo(pad, pad + h);
  ctx.lineTo(pad + w, pad + h);
  ctx.stroke();

  if (child) {
    const isBoy = child.gender === 'boy';
    const table = activeGrowthMetric === 'weight'
      ? (isBoy ? WHO_WEIGHT_BOY : WHO_WEIGHT_GIRL)
      : activeGrowthMetric === 'height'
        ? (isBoy ? WHO_LENGTH_BOY : WHO_LENGTH_GIRL)
        : (isBoy ? WHO_HEAD_BOY : WHO_HEAD_GIRL);

    // WHO 3rd - 97th Percentile Shaded Normal Band
    const bandRatio = activeGrowthMetric === 'weight' ? 0.16 : 0.065;
    const coords97 = [];
    const coords3 = [];
    validLogs.forEach((l, i) => {
      const ageM = getAgeInMonths(child.dob, l.date);
      const ref = getClosestRef(table, ageM).value;
      const x = pad + (validLogs.length === 1 ? w / 2 : (i / (validLogs.length - 1)) * w);
      const y97 = pad + h - (((ref * (1 + bandRatio)) - minV) / (maxV - minV || 1)) * h;
      const y3 = pad + h - (((ref * (1 - bandRatio)) - minV) / (maxV - minV || 1)) * h;
      coords97.push({ x, y: Math.max(pad, Math.min(pad + h, y97)) });
      coords3.push({ x, y: Math.max(pad, Math.min(pad + h, y3)) });
    });

    if (coords97.length > 1) {
      ctx.fillStyle = isDark ? 'rgba(56, 189, 248, 0.10)' : 'rgba(2, 132, 199, 0.08)';
      ctx.beginPath();
      coords97.forEach((pt, idx) => idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y));
      for (let idx = coords3.length - 1; idx >= 0; idx--) {
        ctx.lineTo(coords3[idx].x, coords3[idx].y);
      }
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.45)' : 'rgba(100, 116, 139, 0.4)';
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      coords97.forEach((pt, idx) => idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y));
      ctx.stroke();

      ctx.beginPath();
      coords3.forEach((pt, idx) => idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y));
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // 50th Percentile WHO Median Curve
    ctx.strokeStyle = refColor;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    validLogs.forEach((l, i) => {
      const ageM = getAgeInMonths(child.dob, l.date);
      const ref = getClosestRef(table, ageM).value;
      const x = pad + (validLogs.length === 1 ? w / 2 : (i / (validLogs.length - 1)) * w);
      const y = pad + h - ((ref - minV) / (maxV - minV || 1)) * h;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = textColor;
    ctx.font = '10px sans-serif';
    ctx.fillText('WHO Band: 3rd – 50th – 97th Percentile', pad + 4, pad - 10);
  }

  ctx.strokeStyle = lineColor;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  validLogs.forEach((l, i) => {
    const x = pad + (validLogs.length === 1 ? w / 2 : (i / (validLogs.length - 1)) * w);
    const y = pad + h - ((l[activeGrowthMetric] - minV) / (maxV - minV || 1)) * h;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.stroke();

  validLogs.forEach((l, i) => {
    const x = pad + (validLogs.length === 1 ? w / 2 : (i / (validLogs.length - 1)) * w);
    const y = pad + h - ((l[activeGrowthMetric] - minV) / (maxV - minV || 1)) * h;
    ctx.fillStyle = pointColor;
    ctx.beginPath();
    ctx.arc(x, y, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = isDark ? '#f1f5f9' : '#1e293b';
    ctx.font = '11px sans-serif';
    const labelStr = activeGrowthMetric === 'weight'
      ? formatWeight(l.weight).replace(' ', '')
      : formatLength(l[activeGrowthMetric]).replace(' ', '');
    ctx.fillText(labelStr, x - 16, y - 8);
  });
}

// ===== 4. Milestones, Baby Teeth Chart & Solid Food Allergy =====
function toggleTooth(toothId) {
  const child = getActiveChild();
  if (!child) return;
  child.teethErupted = child.teethErupted || {};
  if (child.teethErupted[toothId]) {
    delete child.teethErupted[toothId];
    showToast('🦷 သွားမှတ်တမ်း ဖြုတ်လိုက်ပါပြီ');
  } else {
    child.teethErupted[toothId] = getLocalDateStr();
    showToast('🦷 သွားအသစ် စပေါက်ကြောင်း မှတ်သားပြီးပါပြီ');
  }
  saveStore();
  renderMilestones();
}

function renderBabyTeethChart(child) {
  const container = document.getElementById('babyTeethChart');
  const badge = document.getElementById('teethCountBadge');
  if (!container) return;
  const erupted = child.teethErupted || {};
  const count = Object.keys(erupted).length;
  if (badge) badge.textContent = `${count}/20 ချောင်း`;

  const renderRow = (list) => list.map(t => {
    const dateStr = erupted[t.id];
    return `
      <button type="button" class="tooth-btn ${dateStr ? 'erupted' : ''}" onclick="toggleTooth('${t.id}')" title="${dateStr || 'မပေါက်သေးပါ'}">
        <span>${dateStr ? '🦷' : '○'}</span>
        <span>${t.label}</span>
      </button>`;
  }).join('');

  container.innerHTML = `
    <div class="teeth-arch-label">▲ အပေါ်သွားတန်း (ညာ ◄ ► ဘယ်)</div>
    <div class="teeth-row">${renderRow(UPPER_TEETH)}</div>
    <div class="teeth-row">${renderRow(LOWER_TEETH)}</div>
    <div class="teeth-arch-label">▼ အောက်သွားတန်း (ညာ ◄ ► ဘယ်)</div>
  `;
}

function renderMilestones() {
  const child = getActiveChild();
  if (!child) return;

  renderBabyTeethChart(child);

  const adjInfo = (typeof getPretermAdjustedAgeInfo === 'function')
    ? getPretermAdjustedAgeInfo(child.dob, child.gestationalWeeks)
    : null;
  const effMonths = adjInfo ? adjInfo.adjMonths : getAgeInMonths(child.dob);
  const adjBannerEl = document.getElementById('pretermAdjustedAgeBanner');
  if (adjBannerEl) {
    if (adjInfo) {
      adjBannerEl.innerHTML = `
        <div class="alert-green" style="background:#e0f2fe; border-color:#0284c7; color:#0c4a6e; font-size:0.8rem; line-height:1.45;">
          <strong>🎯 စောမွေးကလေး အသက်ပြင်တွက်ချက်မှု (Preterm Adjusted Age):</strong><br>
          ကိုယ်ဝန် <strong>${adjInfo.gestWeeks} ပတ်</strong> ဖြင့် (${adjInfo.weeksEarly} ပတ်စော၍) မွေးဖွားထားသဖြင့် ဖွံ့ဖြိုးမှုမှတ်တိုင်များကို <strong>Adjusted Age (${adjInfo.adjText})</strong> ဖြင့် တွက်ချက်ပြသထားပါသည်။
        </div>`;
    } else {
      adjBannerEl.innerHTML = '';
    }
  }

  const milestoneMonthsMap = { m_2m: 2, m_4m: 4, m_6m: 6, m_9m: 9, m_12m: 12, m_18m: 18, m_24m: 24 };
  document.getElementById('milestoneList').innerHTML = MILESTONES_DATA.map(m => {
    const done = !!child.milestonesDone[m.id];
    const targetM = milestoneMonthsMap[m.id] || 0;
    const isCurrentStage = !done && effMonths >= (targetM - 1.5) && effMonths <= (targetM + 1.5);
    return `
      <div class="list-item" style="${isCurrentStage ? 'border:1.5px solid #0284c7; background:#f0f9ff;' : ''}">
        <div style="display:flex; gap:10px; align-items:flex-start; flex:1;">
          <input type="checkbox" class="check-box" ${done ? 'checked' : ''} onchange="toggleMilestone('${m.id}')" />
          <div>
            <div style="font-weight:700;">${m.age} ${isCurrentStage ? `<span class="badge badge-info">${adjInfo ? 'Adjusted Age ကိုက်ညီအဆင့်' : 'လက်ရှိအရွယ်'}</span>` : ''}</div>
            <div style="font-size:0.85rem; color:var(--muted);">${m.text}</div>
          </div>
        </div>
      </div>`;
  }).join('');

  const foods = child.foodTrials || [];
  document.getElementById('foodTrialList').innerHTML = foods.length === 0 ? '' : foods.map(f => {
    const badge = f.reaction === 'allergy'
      ? `<span class="badge badge-danger">🚨 ဓာတ်မတည့်ပါ</span>`
      : f.reaction === 'mild'
        ? `<span class="badge badge-warning">⚠️ အနည်းငယ်မတည့်</span>`
        : `<span class="badge badge-success">✅ အဆင်ပြေ</span>`;
    return `
      <div class="list-item">
        <div>
          <div style="font-weight:700; font-size:0.9rem;">🥣 ${escapeHTML(f.name)} · ${badge}</div>
          <div style="font-size:0.8rem; color:var(--muted);">${f.date}${f.note ? ' — ' + f.note : ''}</div>
        </div>
        <button class="btn-sm" style="background:#fee2e2; color:var(--danger);" onclick="deleteFoodTrial('${f.id}')">ဖျက်</button>
      </div>`;
  }).join('');

  document.getElementById('memoryList').innerHTML = (child.memoryNotes || []).map(n => `
    <div class="list-item">
      <div><strong>✨ ${n.date}:</strong> ${n.note}</div>
      <button class="btn-sm" style="background:#fee2e2; color:var(--danger);" onclick="deleteMemory('${n.id}')">ဖျက်</button>
    </div>`).join('') || '';
}

function toggleMilestone(id) {
  const child = getActiveChild();
  if (child.milestonesDone[id]) delete child.milestonesDone[id];
  else child.milestonesDone[id] = true;
  saveStore();
  renderMilestones();
  showToast('🌟 ဖွံ့ဖြိုးမှု မှတ်တိုင် သိမ်းပြီးပါပြီ');
}

function addFoodTrial() {
  const child = getActiveChild();
  const date = document.getElementById('fDate').value;
  const name = document.getElementById('fName').value.trim();
  const reaction = document.getElementById('fReaction').value;
  const note = document.getElementById('fNote').value.trim();
  if (!date || !name) {
    alert('ရက်စွဲနှင့် အစားအစာအမည် ဖြည့်ပါ။');
    return;
  }
  child.foodTrials = child.foodTrials || [];
  child.foodTrials.unshift({ id: 'ft_' + Date.now(), date, name, reaction, note });
  saveStore();
  document.getElementById('fName').value = '';
  document.getElementById('fNote').value = '';
  renderMilestones();
  showToast('🥣 ဖြည့်စွက်စာ မှတ်တမ်းသိမ်းပြီးပါပြီ');
}

function deleteFoodTrial(id) {
  if (!confirm('ဤမှတ်တမ်းကို ဖျက်ရန် သေချာပါသလား?')) return;
  const child = getActiveChild();
  child.foodTrials = (child.foodTrials || []).filter(f => f.id !== id);
  saveStore();
  renderMilestones();
}

function addMemoryNote() {
  const child = getActiveChild();
  const date = document.getElementById('mDate').value;
  const note = document.getElementById('mNote').value.trim();
  if (!date || !note) {
    alert('နေ့စွဲနှင့် အကြောင်းအရာ ဖြည့်ပါ။');
    return;
  }
  child.memoryNotes = child.memoryNotes || [];
  child.memoryNotes.unshift({ id: 'mem_' + Date.now(), date, note });
  saveStore();
  document.getElementById('mNote').value = '';
  renderMilestones();
  showToast('📝 အမှတ်တရ မှတ်စု သိမ်းပြီးပါပြီ');
}

function deleteMemory(id) {
  if (!confirm('ဤအမှတ်တရ မှတ်စုကို ဖျက်ရန် သေချာပါသလား?')) return;
  const child = getActiveChild();
  child.memoryNotes = (child.memoryNotes || []).filter(n => n.id !== id);
  saveStore();
  renderMilestones();
}

// ===== 5. Health, Doctor Visits, Medication Cooldown & Jaundice =====
function addDoctorVisit() {
  const child = getActiveChild();
  const date = document.getElementById('docDate').value;
  const docName = document.getElementById('docName').value.trim();
  const diag = document.getElementById('docDiag').value.trim();
  const followup = document.getElementById('docFollowup').value;
  if (!date || (!docName && !diag)) {
    alert('ရက်စွဲနှင့် ဆရာဝန်အမည် သို့မဟုတ် ရောဂါမှတ်ချက် ဖြည့်ပါ။');
    return;
  }
  child.doctorVisits = child.doctorVisits || [];
  child.doctorVisits.unshift({ id: 'doc_' + Date.now(), date, docName, diag, followup });
  saveStore();
  document.getElementById('docName').value = '';
  document.getElementById('docDiag').value = '';
  document.getElementById('docFollowup').value = '';
  renderHealth();
  renderDoctorFollowupBanner(child);
  showToast('🩺 ဆေးခန်းမှတ်တမ်း သိမ်းပြီးပါပြီ');
}

function deleteDoctorVisit(id) {
  if (!confirm('ဤဆေးခန်းမှတ်တမ်းကို ဖျက်ရန် သေချာပါသလား?')) return;
  const child = getActiveChild();
  child.doctorVisits = (child.doctorVisits || []).filter(v => v.id !== id);
  saveStore();
  renderHealth();
  renderDoctorFollowupBanner(child);
}

function renderMedCooldown() {
  const banner = document.getElementById('medCooldownBanner');
  if (!banner) return;
  const child = getActiveChild();
  const medLogs = (child?.healthLogs || []).filter(h => h.cooldownHrs && h.cooldownHrs > 0 && h.med);
  if (medLogs.length === 0) {
    banner.innerHTML = '';
    return;
  }
  const latest = medLogs[0];
  const givenDate = new Date(latest.time.replace(' ', 'T'));
  const nextDoseDate = new Date(givenDate.getTime() + latest.cooldownHrs * 3600000);
  const diffMin = Math.round((nextDoseDate.getTime() - Date.now()) / 60000);
  const nextTimeStr = `${String(nextDoseDate.getHours()).padStart(2, '0')}:${String(nextDoseDate.getMinutes()).padStart(2, '0')}`;

  if (diffMin > 0) {
    const h = Math.floor(diffMin / 60);
    const m = diffMin % 60;
    banner.innerHTML = `
      <div class="cooldown-card">
        <div style="font-size:0.8rem; font-weight:700; color:var(--primary);">⏳ သောက်ဆေး Cooldown စောင့်ကြည့်ချက်</div>
        <div style="font-size:0.92rem; font-weight:700; margin-top:2px;">နောက်တစ်ကြိမ် ဆေးတိုက်ရန် ${h > 0 ? `${h} နာရီ ` : ''}${m} မိနစ် လိုပါသေးသည် (${nextTimeStr} မှတိုက်ရန်)</div>
        <div style="font-size:0.78rem; color:var(--muted);">နောက်ဆုံးတိုက်ခဲ့သည့်ဆေး: ${latest.med} (${latest.time.slice(11, 16)})</div>
      </div>`;
  } else {
    banner.innerHTML = `
      <div class="cooldown-card ready">
        <div style="font-size:0.82rem; font-weight:700; color:var(--success);">✅ ဆေးတိုက်ရန် သတ်မှတ်အချိန် (${latest.cooldownHrs} နာရီ) ပြည့်ပါပြီ</div>
        <div style="font-size:0.8rem; color:var(--muted);">လိုအပ်ပါက (${latest.med}) ထပ်မံတိုက်ကျွေးနိုင်ပါပြီ</div>
      </div>`;
  }
}

function addJaundiceLog() {
  const child = getActiveChild();
  if (!child) return;
  const date = document.getElementById('jDate').value || getLocalDateStr();
  const level = document.getElementById('jLevel').value;
  const rawBili = parseFloat(document.getElementById('jBilirubin')?.value);
  const rawPhoto = parseFloat(document.getElementById('jPhotoHours')?.value);
  const bilirubin = !isNaN(rawBili) ? +rawBili.toFixed(1) : null;
  const photoHours = !isNaN(rawPhoto) ? +rawPhoto.toFixed(1) : null;
  const note = document.getElementById('jNote').value.trim();
  if (typeof pushUndoSnapshot === 'function') pushUndoSnapshot('အသားဝါမှတ်တမ်း');
  child.jaundiceLogs = child.jaundiceLogs || [];
  child.jaundiceLogs.unshift({
    id: 'j_' + Date.now(),
    date,
    level,
    bilirubin,
    photoHours,
    note
  });
  saveStore();
  if (document.getElementById('jBilirubin')) document.getElementById('jBilirubin').value = '';
  if (document.getElementById('jPhotoHours')) document.getElementById('jPhotoHours').value = '';
  document.getElementById('jNote').value = '';
  renderHealth();
  showToast(bilirubin && bilirubin >= 15
    ? `🚨 Bilirubin ${bilirubin} mg/dL မြင့်နေပါသည် — ဆရာဝန် အမြန်ပြသပါ`
    : '☀️ အသားဝါ / မီးပြချိန် မှတ်တမ်းသိမ်းပြီးပါပြီ');
}

function deleteJaundice(id) {
  if (!confirm('ဤမှတ်တမ်းကို ဖျက်ရန် သေချာပါသလား?')) return;
  const child = getActiveChild();
  if (typeof pushUndoSnapshot === 'function') pushUndoSnapshot('အသားဝါမှတ်တမ်းဖျက်ခြင်း');
  child.jaundiceLogs = (child.jaundiceLogs || []).filter(j => j.id !== id);
  saveStore();
  renderHealth();
}

// ===== Umbilical Cord Care Tracker =====
function saveCordFallDate() {
  const child = getActiveChild();
  if (!child) return;
  if (typeof pushUndoSnapshot === 'function') pushUndoSnapshot('ချက်ကြိုးကြွေရက်');
  child.cordCare = child.cordCare || { fallDate: '', logs: [] };
  child.cordCare.fallDate = document.getElementById('cordFallDate')?.value || '';
  saveStore();
  renderCordCare();
  showToast('🩹 ချက်ကြိုးကြွေသည့် ရက်စွဲ သိမ်းဆည်းပြီးပါပြီ');
}

function addCordCareLog() {
  const child = getActiveChild();
  if (!child) return;
  const date = document.getElementById('cordCheckDate')?.value || getLocalDateStr();
  const status = document.getElementById('cordCheckStatus')?.value || 'ခြောက်သွေ့သန့်ရှင်း (ပုံမှန်)';
  const note = document.getElementById('cordNote')?.value.trim() || '';
  if (typeof pushUndoSnapshot === 'function') pushUndoSnapshot('ချက်ကြိုးစစ်ဆေးမှု');
  child.cordCare = child.cordCare || { fallDate: '', logs: [] };
  child.cordCare.logs = child.cordCare.logs || [];
  child.cordCare.logs.unshift({ id: 'cc_' + Date.now(), date, status, note });
  saveStore();
  if (document.getElementById('cordNote')) document.getElementById('cordNote').value = '';
  renderCordCare();
  showToast(status.includes('🚨')
    ? '🚨 ချက်တိုင် နီရဲ/အရည်ထွက် လက္ခဏာတွေ့ရသဖြင့် ဆရာဝန် အမြန်ပြသပါ'
    : '🩹 ချက်ကြိုး ဂရုစိုက်မှု မှတ်တမ်းသိမ်းပြီးပါပြီ');
}

function deleteCordCareLog(id) {
  if (!confirm('ဤချက်ကြိုးမှတ်တမ်းကို ဖျက်ရန် သေချာပါသလား?')) return;
  const child = getActiveChild();
  if (!child || !child.cordCare) return;
  if (typeof pushUndoSnapshot === 'function') pushUndoSnapshot('ချက်ကြိုးမှတ်တမ်းဖျက်ခြင်း');
  child.cordCare.logs = (child.cordCare.logs || []).filter(l => l.id !== id);
  saveStore();
  renderCordCare();
}

function renderCordCare() {
  const child = getActiveChild();
  if (!child) return;
  child.cordCare = child.cordCare || { fallDate: '', logs: [] };
  const fallInput = document.getElementById('cordFallDate');
  if (fallInput) fallInput.value = child.cordCare.fallDate || '';
  const checkDateEl = document.getElementById('cordCheckDate');
  if (checkDateEl && !checkDateEl.value) checkDateEl.value = getLocalDateStr();

  const badge = document.getElementById('cordStatusBadge');
  const sumBox = document.getElementById('cordCareSummaryBox');
  const logs = child.cordCare.logs || [];
  const hasRedFlag = logs.some(l => String(l.status).includes('🚨'));

  if (child.cordCare.fallDate) {
    const dobMs = new Date(child.dob + 'T00:00:00').getTime();
    const fallMs = new Date(child.cordCare.fallDate + 'T00:00:00').getTime();
    const dayNum = (!isNaN(dobMs) && !isNaN(fallMs)) ? Math.max(1, Math.round((fallMs - dobMs) / 86400000)) : null;
    if (badge) {
      badge.className = 'badge badge-success';
      badge.textContent = '✅ ကြွေကျပြီး';
    }
    if (sumBox) {
      sumBox.innerHTML = `<div class="alert-green" style="font-size:0.8rem;">🎉 <strong>${child.cordCare.fallDate}</strong> တွင် ချက်ကြိုးကြွေကျပြီးပါပြီ${dayNum ? ` (မွေးပြီး <strong>${dayNum} ရက်မြောက်</strong>)` : ''}။</div>`;
    }
  } else {
    if (badge) {
      badge.className = hasRedFlag ? 'badge badge-danger' : 'badge badge-info';
      badge.textContent = hasRedFlag ? '🚨 ဆရာဝန်ပြရန်' : 'စောင့်ကြည့်ဆဲ';
    }
    if (sumBox) sumBox.innerHTML = '';
  }

  const listEl = document.getElementById('cordCareList');
  if (listEl) {
    listEl.innerHTML = logs.length === 0 ? '' : logs.map(l => {
      const isAlert = String(l.status).includes('🚨');
      return `
        <div class="list-item" style="${isAlert ? 'border-color:#ef4444; background:#fef2f2;' : ''}">
          <div>
            <div style="font-weight:700; font-size:0.86rem;">🩹 ${l.date} · ${escapeHTML(l.status)}</div>
            <div style="font-size:0.8rem; color:var(--muted);">${escapeHTML(l.note || '-')}</div>
          </div>
          <button class="btn-sm" style="background:#fee2e2; color:var(--danger);" onclick="deleteCordCareLog('${l.id}')">ဖျက်</button>
        </div>`;
    }).join('');
  }
}

function addHealthLog() {
  const child = getActiveChild();
  const time = document.getElementById('hTime').value.replace('T', ' ');
  let tempVal = parseFloat(document.getElementById('hTemp').value);
  const unit = (document.getElementById('hTempUnit') || { value: 'C' }).value;
  const med = document.getElementById('hMed').value.trim();
  const cooldownHrs = parseInt(document.getElementById('hCooldownHrs')?.value || '0', 10);

  if ((!tempVal && tempVal !== 0) && !med) {
    alert('ကိုယ်အပူချိန် သို့မဟုတ် ဆေးမှတ်တမ်း တစ်ခုခုဖြည့်ပါ။');
    return;
  }
  let tempF = null, tempC = null, displayTemp = null;
  if (!isNaN(tempVal)) {
    if (unit === 'C') {
      tempC = tempVal;
      tempF = +(tempVal * 9 / 5 + 32).toFixed(1);
      displayTemp = `${tempVal}°C (${tempF}°F)`;
    } else {
      tempF = tempVal;
      tempC = +((tempVal - 32) * 5 / 9).toFixed(1);
      displayTemp = `${tempVal}°F (${tempC}°C)`;
    }
  }
  child.healthLogs.unshift({ id: 'h_' + Date.now(), time, temp: tempF, tempC, unit, displayTemp, med, cooldownHrs });
  saveStore();
  document.getElementById('hTemp').value = '';
  document.getElementById('hMed').value = '';
  renderHealth();
  if (cooldownHrs > 0 && med) { scheduleNativeReminder(Date.now() % 100000, '💊 ဆေးတိုက်ချိန်တန်ပါပြီ', `${child.name} အတွက် ${med} တိုက်ကျွေးရန် အချိန်ရောက်ပါပြီ`, new Date(Date.now() + cooldownHrs * 3600000)); }
  showToast('💊 ကျန်းမာရေး မှတ်တမ်းသိမ်းပြီးပါပြီ');
}

function deleteHealth(id) {
  if (!confirm('ဤမှတ်တမ်းကို ဖျက်ရန် သေချာပါသလား?')) return;
  const child = getActiveChild();
  child.healthLogs = child.healthLogs.filter(h => h.id !== id);
  saveStore();
  renderHealth();
}

function renderHealth() {
  const child = getActiveChild();
  if (!child) return;

  renderMedCooldown();
  renderMomCare();
  renderEmergencyContacts();

  const docs = child.doctorVisits || [];
  const docEl = document.getElementById('doctorVisitList');
  if (docEl) {
    docEl.innerHTML = docs.length === 0 ? '' : docs.map(v => `
      <div class="list-item">
        <div>
          <div style="font-weight:700; font-size:0.88rem;">🩺 ${v.date} · ${v.docName || 'ဆေးခန်း'}</div>
          <div style="font-size:0.82rem; color:var(--muted);">${v.diag || '-'} ${v.followup ? `· <span class="badge badge-info">ပြန်ပြရန်: ${v.followup}</span>` : ''}</div>
        </div>
        <button class="btn-sm" style="background:#fee2e2; color:var(--danger);" onclick="deleteDoctorVisit('${v.id}')">ဖျက်</button>
      </div>`).join('');
  }

  const jDateEl = document.getElementById('jDate');
  if (jDateEl && !jDateEl.value) jDateEl.value = getLocalDateStr();
  const jLogs = child.jaundiceLogs || [];
  const totalPhotoHrs = jLogs.reduce((acc, x) => acc + (parseFloat(x.photoHours) || 0), 0);
  const jBadgeEl = document.getElementById('jaundiceDayBadge');
  if (jBadgeEl) {
    jBadgeEl.textContent = totalPhotoHrs > 0 ? `မီးပြချိန်စုစုပေါင်း: ${totalPhotoHrs} နာရီ` : 'ပထမ ၂ ပတ် စောင့်ကြည့်';
  }
  const jEl = document.getElementById('jaundiceList');
  if (jEl) {
    jEl.innerHTML = jLogs.length === 0 ? '' : jLogs.map(j => {
      const biliVal = j.bilirubin != null ? parseFloat(j.bilirubin) : null;
      const highBili = biliVal !== null && biliVal >= 15;
      const metrics = [
        biliVal !== null ? `🧪 Bilirubin: <strong>${biliVal} mg/dL</strong>${highBili ? ' <span class="badge badge-danger">မြင့်သည်</span>' : ''}` : '',
        j.photoHours ? `💡 မီးပြချိန်: <strong>${j.photoHours} နာရီ</strong>` : ''
      ].filter(Boolean).join(' · ');
      return `
        <div class="list-item" style="${highBili || String(j.level).includes('🚨') ? 'border-color:#ef4444; background:#fef2f2;' : ''}">
          <div>
            <div style="font-weight:700; font-size:0.88rem;">☀️ ${j.date} · ${escapeHTML(j.level)}</div>
            ${metrics ? `<div style="font-size:0.81rem; color:#0369a1; margin-top:2px;">${metrics}</div>` : ''}
            <div style="font-size:0.82rem; color:var(--muted);">${escapeHTML(j.note || '-')}</div>
          </div>
          <button class="btn-sm" style="background:#fee2e2; color:var(--danger);" onclick="deleteJaundice('${j.id}')">ဖျက်</button>
        </div>`;
    }).join('');
  }
  renderCordCare();

  document.getElementById('healthList').innerHTML = (child.healthLogs || []).length === 0
    ? `<div class="empty-state"><div class="icon">🤒</div><p>နေမကောင်းမှတ်တမ်း မရှိသေးပါ</p></div>`
    : (child.healthLogs || []).map(h => {
      const highFever = (h.temp && parseFloat(h.temp) >= 100.4) || (h.tempC && parseFloat(h.tempC) >= 38.0);
      const tempShow = h.displayTemp || (h.temp ? `${h.temp}°F` : '');
      return `
        <div class="list-item">
          <div>
            <div style="font-weight:700; font-size:0.9rem;">
              🕒 ${h.time}
              ${tempShow ? `<span class="badge ${highFever ? 'badge-danger' : 'badge-warning'}">🌡️ ${tempShow}</span>` : ''}
            </div>
            <div style="font-size:0.86rem; margin-top:2px;">${h.med || '-'} ${h.cooldownHrs ? `(${h.cooldownHrs} နာရီခြား)` : ''}</div>
          </div>
          <button class="btn-sm" style="background:#fee2e2; color:var(--danger);" onclick="deleteHealth('${h.id}')">ဖျက်</button>
        </div>`;
    }).join('');
  drawFeverChart(child?.healthLogs || []);
}

function drawFeverChart(logs) {
  const canvas = document.getElementById('feverChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  const isDark = document.body.classList.contains('dark');
  const textColor = isDark ? '#94a3b8' : '#64748b';
  const tempLogs = logs.filter(l => l.temp != null || l.tempC != null).slice(0, 12).reverse();
  if (tempLogs.length === 0) {
    ctx.fillStyle = textColor;
    ctx.font = '12px sans-serif';
    ctx.fillText('ကိုယ်အပူချိန် မှတ်တမ်းထည့်ပါက အတက်အကျ ဂရပ်ပြသပါမည်', 32, H / 2);
    return;
  }
  const vals = tempLogs.map(l => l.tempC != null ? l.tempC : +((l.temp - 32) * 5 / 9).toFixed(1));
  const minV = Math.min(36.0, Math.floor(Math.min(...vals) - 0.5));
  const maxV = Math.max(39.5, Math.ceil(Math.max(...vals) + 0.5));
  const padL = 34, padR = 18, padT = 22, padB = 24;
  const cW = W - padL - padR, cH = H - padT - padB;

  const y38 = padT + cH - ((38.0 - minV) / (maxV - minV || 1)) * cH;
  ctx.strokeStyle = '#ef4444';
  ctx.setLineDash([4, 4]);
  ctx.beginPath(); ctx.moveTo(padL, y38); ctx.lineTo(padL + cW, y38); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#ef4444'; ctx.font = '9px sans-serif'; ctx.fillText('38°C အဖျား', padL + 4, y38 - 3);

  ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2.5; ctx.beginPath();
  tempLogs.forEach((l, i) => {
    const x = padL + (tempLogs.length === 1 ? cW / 2 : (i / (tempLogs.length - 1)) * cW);
    const y = padT + cH - ((vals[i] - minV) / (maxV - minV || 1)) * cH;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.stroke();

  tempLogs.forEach((l, i) => {
    const x = padL + (tempLogs.length === 1 ? cW / 2 : (i / (tempLogs.length - 1)) * cW);
    const y = padT + cH - ((vals[i] - minV) / (maxV - minV || 1)) * cH;
    ctx.fillStyle = vals[i] >= 38.0 ? '#dc2626' : '#16a34a';
    ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = isDark ? '#f1f5f9' : '#1e293b';
    ctx.font = '10px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(`${vals[i]}°`, x, y - 7);
    ctx.fillStyle = textColor;
    ctx.fillText(l.time.slice(11, 16), x, H - 7);
  });
}

function updateDoseHint() {
  const el = document.getElementById('doseHint');
  if (!el) return;
  const child = getActiveChild();
  const logs = (child?.growthLogs || []).filter(l => l.weight != null);
  const latest = logs[logs.length - 1];
  if (!latest || !latest.weight) {
    el.textContent = 'ကိုယ်အလေးချိန် မှတ်တမ်းထည့်ပါ';
    return;
  }
  const w = latest.weight;
  const low = (w * 10).toFixed(0);
  const high = (w * 15).toFixed(0);
  const mlLow = ((w * 10) / 120 * 5).toFixed(1);
  const mlHigh = ((w * 15) / 120 * 5).toFixed(1);
  el.innerHTML = `<strong>${formatWeight(w)}</strong> → ခန့်မှန်း ${low}–${high} mg (120mg/5ml ဆေးရည် ${mlLow}–${mlHigh} ml) တစ်ကြိမ်`;
}

// ===== 6. Doctor Report, CSV Export & Direct Share =====
function buildReportHTML(child) {
  const vacRows = MYANMAR_VACCINES.map(v => `
    <tr>
      <td>${v.ageLabel}</td>
      <td>${v.name}</td>
      <td>${child.vaccinesDone[v.id] ? '✅ ထိုးပြီး (' + child.vaccinesDone[v.id] + ')' : '⏳ မထိုးရသေး'}</td>
    </tr>`).join('');

  const growthRows = (child.growthLogs || []).map(g => `
    <tr>
      <td>${g.date}</td>
      <td>${g.weight != null ? g.weight + ' kg' : '-'}</td>
      <td>${g.height != null ? g.height + ' cm' : '-'}</td>
      <td>${g.head != null ? g.head + ' cm' : '-'}</td>
    </tr>`).join('');

  const foodRows = (child.foodTrials || []).map(f => `
    <tr>
      <td>${f.date}</td>
      <td>${escapeHTML(f.name)}</td>
      <td>${f.reaction === 'allergy' ? '🚨 ဓာတ်မတည့်' : (f.reaction === 'mild' ? '⚠️ အနည်းငယ်မတည့်' : '✅ အဆင်ပြေ')}</td>
    </tr>`).join('');

  const healthRows = (child.healthLogs || []).map(h => `
    <tr>
      <td>${h.time}</td>
      <td>${h.displayTemp || (h.temp ? h.temp + '°F' : '-')}</td>
      <td>${h.med || '-'}</td>
    </tr>`).join('');

  const teethCount = Object.keys(child.teethErupted || {}).length;

  const fam = store.familyHealth || {};
  return `
    <h2 style="color:#0284c7; margin-bottom:6px;">👶 ရင်သွေးမှတ်တမ်း - ဆရာဝန်ပြသရန် အကျဉ်းချုပ်</h2>
    <p><strong>အမည်:</strong> ${escapeHTML(child.name)} | <strong>ကျား/မ:</strong> ${child.gender === 'boy' ? 'သား' : 'သမီး'} | <strong>မွေးနေ့:</strong> ${child.dob} (${calculateAgeText(child.dob)})</p>
    <p><strong>သွေးအုပ်စု:</strong> ${child.blood} | <strong>မွေးစ ကိုယ်အလေးချိန်:</strong> ${child.birthWeight || '-'} kg | <strong>ကိုယ်ဝန်သက်တမ်း:</strong> ${child.gestationalWeeks ? child.gestationalWeeks + ' ပတ်' : '-'} | <strong>မွေးဖွားပုံ:</strong> ${escapeHTML(child.deliveryMode || '-')}</p>
    <p><strong>ဆေးရုံ:</strong> ${escapeHTML(child.hospitalName || '-')} | <strong>ကျန်းမာရေးကတ်:</strong> ${escapeHTML(child.healthCardNo || '-')} | <strong>ဆရာဝန်:</strong> ${escapeHTML(child.pediatricianName || '-')} ${child.pediatricianPhone ? '(' + escapeHTML(child.pediatricianPhone) + ')' : ''}</p>
    <p style="margin-bottom:10px;"><strong>သွားပေါက်:</strong> ${teethCount}/20 ချောင်း | <strong>ဓာတ်မတည့်မှု:</strong> ${escapeHTML(child.allergy || 'မရှိပါ')} | <strong>မိဘသွေး:</strong> ဖခင်(${fam.fatherBlood || '-'}) / မိခင်(${fam.motherBlood || '-'}) | <strong>မိသားစုဆေးမတည့်မှု:</strong> ${escapeHTML(fam.drugAllergy || 'မရှိပါ')}</p>

    <h4>၁။ ကာကွယ်ဆေးထိုး မှတ်တမ်း (မြန်မာ EPI)</h4>
    <table><tr><th>အသက်</th><th>ကာကွယ်ဆေး</th><th>အခြေအနေ</th></tr>${vacRows}</table>

    <h4>၂။ ကြီးထွားမှု တိုင်းတာချက် မှတ်တမ်း</h4>
    <table><tr><th>ရက်စွဲ</th><th>ကိုယ်အလေးချိန်</th><th>အရပ်</th><th>ဦးခေါင်းလုံးပတ်</th></tr>${growthRows || '<tr><td colspan="4">မှတ်တမ်းမရှိပါ</td></tr>'}</table>

    <h4>💊 ပဋိဇီဝဆေး သောက်သုံးမှု မှတ်တမ်း</h4>
    <table><tr><th>ဆေးအမည်</th><th>စတင်ရက်</th><th>တိုးတက်မှု</th></tr>${
      (child.abxCourses || []).map(c => {
        const done = Object.values(c.checkedDays || {}).filter(Boolean).length;
        return `<tr><td>${escapeHTML(c.name)}</td><td>${c.startDate}</td><td>${done}/${c.days} ရက် သောက်ပြီး</td></tr>`;
      }).join('') || '<tr><td colspan="3">မှတ်တမ်းမရှိပါ</td></tr>'
    }</table>

    <h4>၃။ ဖြည့်စွက်စာနှင့် ဓာတ်မတည့်မှု မှတ်တမ်း</h4>
    <table><tr><th>ရက်စွဲ</th><th>အစားအစာ</th><th>အခြေအနေ</th></tr>${foodRows || '<tr><td colspan="3">မှတ်တမ်းမရှိပါ</td></tr>'}</table>

    <h4>၄။ အဖျားနှင့် ဆေးတိုက်မှတ်တမ်း</h4>
    <table><tr><th>အချိန်</th><th>ကိုယ်အပူချိန်</th><th>ဆေး / လက္ခဏာ</th></tr>${healthRows || '<tr><td colspan="3">မှတ်တမ်းမရှိပါ</td></tr>'}</table>

    <h4>၅။ မွေးကင်းစ အသားဝါ (Jaundice / Phototherapy) နှင့် ချက်ကြိုးမှတ်တမ်း</h4>
    <p style="font-size:0.85rem; margin-bottom:6px;"><strong>🩹 ချက်ကြိုးကြွေသည့်ရက်:</strong> ${child.cordCare?.fallDate || 'မကြွေသေး / မဖြည့်ရသေး'}</p>
    <table><tr><th>ရက်စွဲ</th><th>အသားဝါအခြေအနေ</th><th>Bilirubin (mg/dL)</th><th>မီးပြချိန် (နာရီ)</th><th>မှတ်ချက်</th></tr>${
      (child.jaundiceLogs || []).map(j => `<tr><td>${j.date}</td><td>${escapeHTML(j.level)}</td><td>${j.bilirubin != null ? j.bilirubin : '-'}</td><td>${j.photoHours != null ? j.photoHours : '-'}</td><td>${escapeHTML(j.note || '-')}</td></tr>`).join('') || '<tr><td colspan="5">မှတ်တမ်းမရှိပါ</td></tr>'
    }</table>
  `;
}

function buildPlainSummaryText(child) {
  const doneVacs = MYANMAR_VACCINES.filter(v => child.vaccinesDone[v.id]).map(v => `${v.ageLabel} (${child.vaccinesDone[v.id]})`).join(', ') || 'မရှိသေး';
  const latestG = (child.growthLogs || []).slice(-1)[0];
  const gText = latestG ? `${latestG.date}: ${latestG.weight || '-'}kg / ${latestG.height || '-'}cm` : 'မရှိသေး';
  const allergies = (child.foodTrials || []).filter(f => f.reaction !== 'ok').map(f => f.name).join(', ') || child.allergy;
  return `👶 ရင်သွေးမှတ်တမ်း - ${child.name}
မွေးနေ့: ${child.dob} (${calculateAgeText(child.dob)})
သွေးအုပ်စု: ${child.blood} | ဓာတ်မတည့်မှု: ${allergies}
💉 ထိုးပြီးကာကွယ်ဆေး: ${doneVacs}
📏 နောက်ဆုံးကြီးထွားမှု: ${gText}`;
}

let unifiedReportDays = 7;

function buildUnifiedDoctorReportHTML(child, days = 7) {
  const clinHtml = (typeof buildClinicalSummaryData === 'function')
    ? buildClinicalSummaryData(child, days).html
    : '';
  const fullHtml = buildReportHTML(child);
  return `
    <div id="unifiedReportCaptureArea" style="background:#ffffff; color:#0f172a; padding:14px; border-radius:10px;">
      ${clinHtml}
      <hr style="border:none; border-top:1.5px dashed #cbd5e1; margin:14px 0;" />
      ${fullHtml}
    </div>
  `;
}

function switchUnifiedReportDays(days) {
  unifiedReportDays = days;
  document.getElementById('repMode7Btn')?.classList.toggle('active', days === 7);
  document.getElementById('repMode30Btn')?.classList.toggle('active', days === 30);
  const child = getActiveChild();
  const box = document.getElementById('reportPreviewContent');
  if (child && box) {
    box.innerHTML = buildUnifiedDoctorReportHTML(child, days);
  }
}

function openReportModal(days = 7) {
  const child = getActiveChild();
  if (!child) {
    showToast('⚠️ ကလေးအချက်အလက် အရင်ရွေးပါ');
    return;
  }
  unifiedReportDays = days;
  switchUnifiedReportDays(days);
  document.getElementById('reportModal').classList.add('open');
}

function openClinicalSummaryModal(days = 7) {
  openReportModal(days);
}

async function saveReportScreenshotToGallery() {
  const child = getActiveChild();
  if (!child) return;
  const captureEl = document.getElementById('unifiedReportCaptureArea') || document.getElementById('reportPreviewContent');
  if (!captureEl) return;

  showToast('📸 Screenshot ရိုက်ယူနေပါသည်...');

  try {
    const fileName = `${child.name}-doctor-report-${unifiedReportDays}d-${getLocalDateStr()}.png`;

    // Build clean high-DPI PNG image directly from the report content so it works 100% offline & in Android WebView
    const scale = 2;
    const width = 760;

    // Extract structured text & table lines from captureEl cleanly
    const blocks = [];
    const walkNodes = (node) => {
      if (!node) return;
      if (node.nodeType === Node.TEXT_NODE) {
        const t = node.textContent.replace(/\s+/g, ' ').trim();
        if (t) blocks.push({ type: 'text', text: t });
        return;
      }
      if (node.nodeType !== Node.ELEMENT_NODE) return;
      const tag = node.tagName.toUpperCase();
      if (tag === 'H2') {
        blocks.push({ type: 'h2', text: node.innerText.trim() });
      } else if (tag === 'H4') {
        blocks.push({ type: 'h4', text: node.innerText.trim() });
      } else if (tag === 'TR') {
        const cells = Array.from(node.querySelectorAll('th, td')).map(c => c.innerText.replace(/\s+/g, ' ').trim());
        const isHeader = !!node.querySelector('th');
        if (cells.length) blocks.push({ type: isHeader ? 'th' : 'tr', cells });
      } else if (tag === 'LI' || tag === 'P') {
        const t = node.innerText.replace(/\s+/g, ' ').trim();
        if (t) blocks.push({ type: 'p', text: t });
      } else if (tag === 'DIV' && node.children.length === 0) {
        const t = node.innerText.replace(/\s+/g, ' ').trim();
        if (t) blocks.push({ type: 'p', text: t });
      } else if (tag === 'DIV' && node.style && node.style.border && node.style.padding) {
        const t = node.innerText.replace(/\s+/g, ' | ').trim();
        if (t) blocks.push({ type: 'card', text: t });
      } else {
        Array.from(node.childNodes).forEach(walkNodes);
      }
    };
    walkNodes(captureEl);

    // Measure required canvas height
    const measureCanvas = document.createElement('canvas');
    const mCtx = measureCanvas.getContext('2d');
    const padX = 28;
    const maxW = width - padX * 2;

    const wrapText = (ctx, text, font, maxWidth) => {
      ctx.font = font;
      const words = text.split(' ');
      const lines = [];
      let cur = '';
      for (const w of words) {
        const test = cur ? cur + ' ' + w : w;
        if (ctx.measureText(test).width > maxWidth && cur) {
          lines.push(cur);
          cur = w;
        } else {
          cur = test;
        }
      }
      if (cur) lines.push(cur);
      return lines.length ? lines : [''];
    };

    const drawOps = [];
    let curY = 28;

    // Header Banner
    drawOps.push({ kind: 'banner', y: curY, h: 62 });
    curY += 76;

    for (const b of blocks) {
      if (b.type === 'h2') {
        const lines = wrapText(mCtx, b.text, 'bold 17px sans-serif', maxW);
        drawOps.push({ kind: 'h2', lines, y: curY });
        curY += lines.length * 24 + 10;
      } else if (b.type === 'h4') {
        curY += 6;
        const lines = wrapText(mCtx, b.text, 'bold 15px sans-serif', maxW);
        drawOps.push({ kind: 'h4', lines, y: curY });
        curY += lines.length * 22 + 8;
      } else if (b.type === 'card') {
        const lines = wrapText(mCtx, b.text, 'bold 13.5px sans-serif', maxW - 20);
        const h = lines.length * 20 + 14;
        drawOps.push({ kind: 'card', lines, y: curY, h });
        curY += h + 8;
      } else if (b.type === 'th' || b.type === 'tr') {
        const colW = maxW / b.cells.length;
        const cellLines = b.cells.map(c => wrapText(mCtx, c, b.type === 'th' ? 'bold 12.5px sans-serif' : '12.5px sans-serif', colW - 12));
        const maxRows = Math.max(...cellLines.map(cl => cl.length));
        const rowH = maxRows * 18 + 12;
        drawOps.push({ kind: b.type, cellLines, colW, y: curY, h: rowH });
        curY += rowH;
      } else {
        const lines = wrapText(mCtx, b.text, '13.5px sans-serif', maxW);
        drawOps.push({ kind: 'p', lines, y: curY });
        curY += lines.length * 20 + 6;
      }
    }

    curY += 24;
    const canvas = document.createElement('canvas');
    canvas.width = width * scale;
    canvas.height = curY * scale;
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);

    // White background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, curY);

    for (const op of drawOps) {
      if (op.kind === 'banner') {
        ctx.fillStyle = '#0284c7';
        ctx.fillRect(padX, op.y, maxW, op.h);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 18px sans-serif';
        ctx.fillText(`👶 ရင်သွေးမှတ်တမ်း - ဆရာဝန်ပြသရန် အစီရင်ခံစာ (${unifiedReportDays} ရက်စာ)`, padX + 16, op.y + 26);
        ctx.font = '13px sans-serif';
        ctx.fillText(`ကလေးအမည်: ${child.name} | ရက်စွဲ: ${getLocalDateStr()}`, padX + 16, op.y + 48);
      } else if (op.kind === 'h2') {
        ctx.fillStyle = '#0369a1';
        ctx.font = 'bold 17px sans-serif';
        op.lines.forEach((ln, idx) => ctx.fillText(ln, padX, op.y + 18 + idx * 24));
      } else if (op.kind === 'h4') {
        ctx.fillStyle = '#0284c7';
        ctx.font = 'bold 15px sans-serif';
        op.lines.forEach((ln, idx) => ctx.fillText(ln, padX, op.y + 16 + idx * 22));
      } else if (op.kind === 'card') {
        ctx.fillStyle = '#f0f9ff';
        ctx.fillRect(padX, op.y, maxW, op.h);
        ctx.strokeStyle = '#bae6fd';
        ctx.strokeRect(padX, op.y, maxW, op.h);
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 13.5px sans-serif';
        op.lines.forEach((ln, idx) => ctx.fillText(ln, padX + 10, op.y + 20 + idx * 20));
      } else if (op.kind === 'th' || op.kind === 'tr') {
        ctx.fillStyle = op.kind === 'th' ? '#e0f2fe' : '#ffffff';
        ctx.fillRect(padX, op.y, maxW, op.h);
        ctx.strokeStyle = '#cbd5e1';
        ctx.strokeRect(padX, op.y, maxW, op.h);
        ctx.fillStyle = op.kind === 'th' ? '#0c4a6e' : '#1e293b';
        ctx.font = op.kind === 'th' ? 'bold 12.5px sans-serif' : '12.5px sans-serif';
        op.cellLines.forEach((cl, cIdx) => {
          const cellX = padX + cIdx * op.colW;
          if (cIdx > 0) {
            ctx.beginPath();
            ctx.moveTo(cellX, op.y);
            ctx.lineTo(cellX, op.y + op.h);
            ctx.stroke();
          }
          cl.forEach((ln, lIdx) => {
            ctx.fillText(ln, cellX + 6, op.y + 18 + lIdx * 18);
          });
        });
      } else if (op.kind === 'p') {
        ctx.fillStyle = '#1e293b';
        ctx.font = '13.5px sans-serif';
        op.lines.forEach((ln, idx) => ctx.fillText(ln, padX, op.y + 16 + idx * 20));
      }
    }

    const dataUrl = canvas.toDataURL('image/png');

    // If Capacitor DownloadSaver plugin or native Android bridge exists, save directly to Gallery/Pictures/Downloads
    if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.DownloadSaver) {
      try {
        const base64Data = dataUrl.split(',')[1];
        await window.Capacitor.Plugins.DownloadSaver.saveFile({
          fileName: fileName,
          mimeType: 'image/png',
          base64Data: base64Data,
          directory: 'Pictures'
        });
        showToast('✅ Screenshot ကို ဖုန်း Gallery ထဲသို့ သိမ်းဆည်းပြီးပါပြီ');
        return;
      } catch (nativeErr) {}
    }

    // Standard browser / WebView download trigger (appears immediately in Android Gallery / Downloads)
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('✅ Screenshot ပုံကို Gallery / Downloads ထဲသို့ သိမ်းဆည်းပြီးပါပြီ');
  } catch (err) {
    console.error(err);
    showToast('⚠️ Screenshot သိမ်းရာတွင် အခက်အခဲရှိပါသည်');
  }
}

function closeReportModal() {
  document.getElementById('reportModal').classList.remove('open');
}

async function shareReport() {
  const child = getActiveChild();
  if (!child) return;
  const text = buildPlainSummaryText(child);
  if (navigator.share) {
    try {
      await navigator.share({ title: `${child.name} - ကျန်းမာရေးမှတ်တမ်း`, text });
      return;
    } catch (e) {}
  }
  copyReportText();
}

async function triggerAndroidSafeDownload(contentStr, mimeType, fileName) {
  const safeName = (fileName.replace(/[^A-Za-z0-9._-]/g, '_').replace(/^_+/, '') || `babycare-export-${getLocalDateStr()}.txt`);
  const native = (typeof getDownloadSaverPlugin === 'function') ? getDownloadSaverPlugin() : (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.DownloadSaver);
  if (native && window.Capacitor && (!window.Capacitor.isNativePlatform || window.Capacitor.isNativePlatform())) {
    try {
      const res = await native.save({
        name: safeName,
        data: contentStr,
        mime: mimeType
      });
      return res?.path || `Download/BabyCare/${safeName}`;
    } catch (nativeErr) {
      console.warn('Native DownloadSaver text fallback:', nativeErr);
    }
  }
  const blob = new Blob([contentStr], { type: `${mimeType};charset=utf-8` });
  const blobUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = blobUrl;
  a.download = safeName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
  return safeName;
}

async function downloadReportFile() {
  const child = getActiveChild();
  if (!child) return;
  const fullHtml = `<!DOCTYPE html><html lang="my"><head><meta charset="UTF-8"><title>${escapeHTML(child.name)} - ကျန်းမာရေးမှတ်တမ်း</title>
  <style>body{font-family:'Pyidaungsu',sans-serif;padding:20px;color:#1e293b}table{width:100%;border-collapse:collapse;margin:8px 0 16px;font-size:13px}th,td{border:1px solid #cbd5e1;padding:7px;text-align:left}th{background:#f1f5f9}</style>
  </head><body>${buildUnifiedDoctorReportHTML(child, unifiedReportDays)}</body></html>`;
  const savedPath = await triggerAndroidSafeDownload(fullHtml, 'text/html', `${child.name}-report-${getLocalDateStr()}.html`);
  showToast(`📄 အစီရင်ခံစာ HTML ဖိုင်ကို (${savedPath}) ထဲသို့ သိမ်းဆည်းပြီးပါပြီ`);
}

async function exportCSVReport() {
  const child = getActiveChild();
  if (!child) return;
  let rows = [['Category', 'Date/Time', 'Item/Type', 'Details']];
  (child.dailyLogs || []).forEach(d => rows.push(['Daily', d.time, d.type, d.detail || '']));
  (child.growthLogs || []).forEach(g => rows.push(['Growth', g.date, 'Measurement', `Weight:${g.weight || ''}kg Height:${g.height || ''}cm Head:${g.head || ''}cm`]));
  (child.healthLogs || []).forEach(h => rows.push(['Health', h.time, h.displayTemp || '', h.med || '']));
  (child.foodTrials || []).forEach(f => rows.push(['Food', f.date, f.name, `${f.reaction} ${f.note || ''}`]));
  (child.doctorVisits || []).forEach(v => rows.push(['DoctorVisit', v.date, v.docName || '', `${v.diag || ''} Followup:${v.followup || ''}`]));

  const csvContent = '\uFEFF' + rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
  const savedPath = await triggerAndroidSafeDownload(csvContent, 'text/csv', `${child.name}-records-${getLocalDateStr()}.csv`);
  showToast(`📊 Excel (.CSV) ဖိုင်ကို (${savedPath}) ထဲသို့ ထုတ်ယူပြီးပါပြီ`);
}

function copyReportText() {
  const child = getActiveChild();
  if (!child) return;
  const text = buildPlainSummaryText(child);
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => alert('အစီရင်ခံစာ စာသားကို Copy ကူးပြီးပါပြီ။'));
  } else {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    alert('အစီရင်ခံစာ စာသားကို Copy ကူးပြီးပါပြီ။');
  }
}

