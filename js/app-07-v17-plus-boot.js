// ===== v17.0 ULTIMATE LIFETIME EDITION: User-Choice Welcome Onboarding, Twins Switcher, Night-Shift Duty, Shopping List, Vaccine Countdown, Health Passport PDF, Sibling Compare, Interactive Teething, Potty Stars, Early Screening, Time Capsule, Safety Lookup, Tantrum Tracker, Kegel Timer, Official ID Vault & Go-Bag =====

function renderNoChildWelcomeState() {
  const select = document.getElementById('childSelect');
  if (select) {
    select.innerHTML = '<option value="">👶 ကလေးအချက်အလက် ထည့်မည်</option>';
  }
  if (typeof renderNoChildEmptyCards === 'function') renderNoChildEmptyCards();
  const card = document.getElementById('profileSummaryCard');
  if (!card) return;
  card.innerHTML = `
    <div style="text-align:center; padding:8px 4px;">
      <div style="font-size:2.2rem; margin-bottom:4px;">🤱👶</div>
      <h3 style="color:var(--primary); margin-bottom:4px; font-size:1.05rem;">ရင်သွေးမှတ်တမ်း မှ ကြိုဆိုပါသည်</h3>
      <p style="font-size:0.8rem; color:var(--muted); margin-bottom:12px;">
        မိမိအသုံးပြုလိုသည့် ပုံစံကို စိတ်ကြိုက်ရွေးချယ်နိုင်ပါသည် (နောက်မှလည်း အချိန်မရွေး ပြောင်းလဲထည့်သွင်းနိုင်ပါသည်)။
      </p>
      <div style="margin-bottom:8px;">
        <button type="button" class="btn" style="width:100%; padding:10px 8px; font-size:0.84rem; background:var(--primary);" onclick="openChildModal(false)">
          👶 ကလေးအချက်အလက် ထည့်မည်
        </button>
      </div>
      <button type="button" class="btn btn-outline" style="width:100%; padding:8px; font-size:0.8rem;" onclick="startGuestDemoMode()">
        👀 အချက်အလက် မထည့်သေးဘဲ လမ်းညွှန်များ အရင်ကြည့်မည်
      </button>
    </div>
  `;
}

function startPregnancyOnlyMode() {
  const pregBtn = document.querySelector('.nav-item[onclick*="pregnancy"]');
  if (pregBtn) switchTab('pregnancy', pregBtn);
  showToast('🤰 ကိုယ်ဝန်ဆောင် စောင့်ရှောက်မှု မုဒ်သို့ ပြောင်းလဲပြီးပါပြီ');
}

function startGuestDemoMode() {
  showToast('📚 လမ်းညွှန်များနှင့် မှတ်တမ်းစနစ်များကို လွတ်လပ်စွာ ကြည့်ရှုနိုင်ပါပြီ (လိုအပ်မှ + ကလေး နှိပ်၍ ထည့်ပါ)');
}

Object.assign(CARE_ENCYCLOPEDIA_DATA, {
  tantrum: {
    cls: 'alert-amber',
    html: '<strong>😤 ဂျီကျငိုယိုခြင်း (Tantrums) ကို ငြိမ်းချမ်းစွာ ကိုင်တွယ်နည်း:</strong><br>• အသက် ၁ နှစ်ခွဲ–၃ နှစ်အတွင်း ကလေးများသည် စကားဖြင့် အပြည့်အဝ မပြောနိုင်သေး၍ ငိုယိုဆန္ဒပြတတ်ပါသည်။<br>• <strong>ပြုစုနည်း:</strong> (၁) မိဘက အရင် စိတ်တည်ငြိမ်အောင်ထားပါ၊ (၂) <em>"သားလေး ကစားချင်သေးလို့ စိတ်ဆိုးနေတာ မေမေသိတယ်"</em> ဟု စိတ်ခံစားမှုကို အသိအမှတ်ပြုပေးပါ၊ (၃) အန္တရာယ်ရှိသော အရာမှလွဲ၍ အာရုံလွှဲပေးပါ (ရိုက်နှက်ခြင်း မပြုပါနှင့်)။'
  },
  dental: {
    cls: 'alert-green',
    html: '<strong>🪥 ကလေး သွားတိုက်လေ့ကျင့်ခြင်း & သွားပိုးစားခြင်း ကာကွယ်နည်း:</strong><br>• ပထမဆုံး သွားစပေါက်သည်နှင့် နူးညံ့သော သွားပွတ်တံဖြင့် တစ်နေ့ ၂ ကြိမ် တိုက်ပေးပါ။<br>• <strong>သွားတိုက်ဆေး ပမာဏ:</strong> အသက် ၃ နှစ်အောက်တွင် <strong>ဆန်စေ့တစ်စေ့ခန့် (Smear)</strong> သာသုံးပြီး၊ ၃ နှစ်အထက်တွင် <strong>ပဲစေ့တစ်စေ့ခန့် (Pea-sized)</strong> သုံးပါ။<br>• <strong>ရှောင်ရန်:</strong> ညဘက် နို့ဗူးစို့ရင်း အိပ်ပျော်ခြင်း (Bottle Tooth Decay) ကို ရှောင်ကြဉ်ပြီး နို့သောက်ပြီးတိုင်း ရေအနည်းငယ် တိုက်ပေးပါ။'
  },
  burns: {
    cls: 'alert-red',
    html: '<strong>🩹 မတော်တဆ ထိခိုက်ဒဏ်ရာ & အပူလောင် ရှေးဦးသူနာပြု:</strong><br>• <strong>အပူလောင်ခြင်း:</strong> အပူလောင်သည့်နေရာကို <strong>ရေအေး (ပုံမှန်ရေဘုံဘိုင်ရေ) ဖြင့် မိနစ် ၁၅–၂၀ ကြာ</strong> လောင်းချပါ။ <strong>သွားတိုက်ဆေး၊ ငံပြာရည်၊ ဆီ၊ ရေခဲတုံး လုံးဝမလိမ်းပါနှင့်။</strong><br>• <strong>ဦးခေါင်းထိခိုက်မိခြင်း:</strong> ချော်လဲပြီးနောက် အန်ခြင်း၊ မှိန်းလွန်းခြင်း၊ မျက်စိသူငယ်အိမ် မညီခြင်း ရှိပါက ဆေးရုံချက်ချင်းပြပါ။'
  },
  avoid1y: {
    cls: 'alert-red',
    html: '<strong>🍯 အသက် ၁ နှစ်အောက် ကလေးငယ်များ လုံးဝမကျွေးရမည့် အစားအစာများ:</strong><br>• <strong>ပျားရည် (Honey):</strong> <em>Infant Botulism</em> ခေါ် ပြင်းထန်အဆိပ်သင့်ရောဂါ ဖြစ်စေနိုင်၍ ၁ နှစ်အောက် လုံးဝမတိုက်ရပါ။<br>• <strong>နွားနို့စစ်စစ် (Cow Milk):</strong> ကလေးကျောက်ကပ်နှင့် အစာအိမ်အတွက် ဝန်ပိစေ၍ ၁ နှစ်ပြည့်မှသာ တိုက်ပါ။<br>• <strong>ဆား၊ သကြား နှင့် အစေ့အဆန် အလုံးလိုက်:</strong> မြေပဲစေ့၊ စပျစ်သီးအလုံးလိုက်၊ သကြားလုံးများသည် လေပြွန်ထဲ နင်စေနိုင်ပါသည်။'
  },
  fp: {
    cls: 'alert-green',
    html: '<strong>🌸 မီးဖွားပြီးစ မိခင် သားဆက်ခြားနည်းလမ်းများ (Postpartum Family Planning):</strong><br>• <strong>WHO အကြံပြုချက်:</strong> မိခင်နှင့် ရင်သွေး ကျန်းမာရေးအတွက် နောက်ထပ်ကိုယ်ဝန်ကို အနည်းဆုံး <strong>၁၈ လမှ ၂၄ လ</strong> ခြားသင့်ပါသည်။<br>• <strong>နို့တိုက်မိခင်နှင့် သင့်တော်သော နည်းလမ်းများ:</strong> လက်မောင်းအရေပြားအောက်ထည့် သားဆက်ခြားပစ္စည်း (Implant)၊ သားအိမ်တွင်းထည့်ပစ္စည်း (IUD)၊ ၃ လခံထိုးဆေး (DMPA - မွေးပြီး ၆ ပတ်နောက်ပိုင်း) နှင့် Progestin သီးသန့် သောက်ဆေးများ (အီစထရိုဂျင်ပါသော ဆေးများသည် နို့ထွက်နည်းစေနိုင်၍ ရှောင်ပါ)။'
  },
  aircon: {
    cls: 'alert-amber',
    html: '<strong>❄️ ကလေးအခန်း Aircon & ပန်ကာ ဘေးကင်းစွာ အသုံးပြုနည်း:</strong><br>• အခန်းအပူချိန်ကို <strong>25°C – 26°C</strong> ဝန်းကျင်တွင် ထားပါ (အလွန်အေးလွန်းခြင်း မဖြစ်ပါစေနှင့်)။<br>• Aircon လေတိုက်ရိုက် ကလေးမျက်နှာနှင့် ကိုယ်ပေါ် မကျအောင် လေလမ်းကြောင်း (Swing) ကို အပေါ်သို့ ချိန်ထားပါ။ ၂ ပတ်တစ်ကြိမ် Aircon Filter ဆေးကြောပါ။'
  },
  medsafe: {
    cls: 'alert-red',
    html: '<strong>💊 ကလေးဆေးတိုက်နည်း အမှန် & ရှောင်ရန်အမှားများ:</strong><br>• မီးဖိုချောင်သုံး လက်ဖက်ရည်ဇွန်းအစား ဆေးဘူးပါ စကေးတိုင်း Dropper / Syringe ဖြင့်သာ တိုက်ပါ။<br>• ငိုနေချိန် လည်ချောင်းထဲ တည့်တည့်မညှစ်ဘဲ ပါးစောင်အတွင်းဘက်မှ ဖြည်းညှင်းစွာ တိုက်ပါ။<br>• အသက် ၁၆ နှစ်အောက် ကလေးများကို <strong>Aspirin</strong> လုံးဝမတိုက်ရပါ (Reye Syndrome အန္တရာယ်ရှိသည်)။'
  },
  weaning: {
    cls: 'alert-green',
    html: '<strong>🍼 မိခင်နို့ဖြတ်ခြင်း (Gentle Weaning) အဆင့်ဆင့်:</strong><br>• ရုတ်တရက် နို့ဖြတ်ခြင်းအစား ၂–၃ ပတ်အတွင်း တစ်နေ့လျှင် နို့တိုက်သည့် အကြိမ်ရေ ၁ ကြိမ်စီ လျှော့ချ၍ ဖြည်းဖြည်းချင်း ဖြတ်ပါ။<br>• မေမေ့ရင်သား တင်းမာနာကျင်ပါက ရေနွေးအိတ်ကပ်ပြီး နို့အနည်းငယ် ညှစ်ထုတ်ပေးပါ (နို့ခဲရောင်ရမ်းခြင်း Mastitis မဖြစ်စေရန်)။'
  }
});


function addBabyShoppingItem() {
  const name = document.getElementById('shopItemName')?.value.trim();
  const qty = document.getElementById('shopItemQty')?.value.trim() || '၁ ခု';
  const cost = parseInt(document.getElementById('shopItemCost')?.value || '0', 10) || 0;
  if (!name) { showToast('⚠️ ပစ္စည်းအမည် ထည့်ပါ'); return; }
  store.shoppingList = store.shoppingList || [];
  store.shoppingList.unshift({ id: 'sh_' + Date.now(), name, qty, cost, bought: false });
  saveStore();
  if (document.getElementById('shopItemName')) document.getElementById('shopItemName').value = '';
  if (document.getElementById('shopItemQty')) document.getElementById('shopItemQty').value = '';
  if (document.getElementById('shopItemCost')) document.getElementById('shopItemCost').value = '';
  renderBabyShoppingList();
}

function toggleShoppingBought(id) {
  const item = (store.shoppingList || []).find(i => i.id === id);
  if (item) { item.bought = !item.bought; saveStore(); renderBabyShoppingList(); }
}

function deleteShoppingItem(id) {
  store.shoppingList = (store.shoppingList || []).filter(i => i.id !== id);
  saveStore();
  renderBabyShoppingList();
}

function renderBabyShoppingList() {
  const box = document.getElementById('babyShoppingList');
  const totEl = document.getElementById('babyShoppingTotal');
  if (!box) return;
  const list = store.shoppingList || [];
  let total = 0;
  box.innerHTML = list.map(i => {
    total += i.cost || 0;
    return `<div style="display:flex; justify-content:space-between; align-items:center; padding:5px 8px; margin-bottom:4px; border-radius:8px; background:var(--bg); border:1px solid var(--border); font-size:0.78rem;">
      <label style="display:flex; align-items:center; gap:6px; text-decoration:${i.bought ? 'line-through' : 'none'}; opacity:${i.bought ? '0.6' : '1'}; cursor:pointer;">
        <input type="checkbox" ${i.bought ? 'checked' : ''} onchange="toggleShoppingBought('${i.id}')" />
        <span><strong>${escapeHTML(i.name)}</strong> (${i.qty}) ${i.cost ? `- ${i.cost.toLocaleString()} Ks` : ''}</span>
      </label>
      <button type="button" onclick="deleteShoppingItem('${i.id}')" style="background:none; border:none; color:var(--danger); cursor:pointer;">✕</button>
    </div>`;
  }).join('');
  if (totEl) totEl.textContent = list.length ? `💰 စုစုပေါင်း ခန့်မှန်းကုန်ကျစရိတ်: ${total.toLocaleString()} ကျပ်` : '';
}

async function shareShoppingList() {
  const list = (store.shoppingList || []).filter(i => !i.bought);
  if (!list.length) { showToast('🛒 ဝယ်ယူရန်စာရင်း မရှိသေးပါ'); return; }
  const txt = '🛒 ကလေးအသုံးအဆောင် ဝယ်ယူရန်စာရင်း:\n' + list.map((i, idx) => `${idx+1}. ${i.name} (${i.qty})${i.cost ? ' - ' + i.cost.toLocaleString() + ' Ks' : ''}`).join('\n');
  if (navigator.share) {
    try { await navigator.share({ title: 'Baby Shopping List', text: txt }); return; } catch(e) {}
  }
  navigator.clipboard?.writeText(txt);
  showToast('📋 ဝယ်ရန်စာရင်း Copy ကူးပြီးပါပြီ');
}

function renderVaccineCountdown() {
  const box = document.getElementById('vaccineCountdownBox');
  if (!box) return;
  const child = getActiveChild();
  if (!child) {
    box.innerHTML = '💉 <strong>+ ကလေး</strong> ခလုတ်မှ မွေးသက္ကရာဇ် ထည့်သွင်းလိုက်သည်နှင့် မြန်မာနိုင်ငံ EPI ကာကွယ်ဆေးထိုးရမည့် ရက်စွဲနှင့် ကျန်ရှိရက်များကို အလိုအလျောက် တွက်ချက်ပြသပေးပါမည်။';
    return;
  }
  const nextVac = MYANMAR_VACCINES.find(v => !child.vaccinesDone?.[v.id]);
  if (!nextVac) {
    box.innerHTML = '🎉 ကလေးအသက်အလိုက် ထိုးရမည့် ကာကွယ်ဆေးအားလုံး ထိုးပြီးပါပြီ!';
    return;
  }
  const dueStr = addMonthsToDate(child.dob, nextVac.ageMonths);
  const diffDays = Math.ceil((new Date(dueStr) - new Date()) / 86400000);
  const dayText = diffDays > 0 ? `နောက်ထပ် <strong>${diffDays} ရက်</strong> အကြာ` : diffDays === 0 ? '<strong>ယနေ့</strong>' : `<strong>${Math.abs(diffDays)} ရက် ကျော်လွန်နေပါသည်</strong>`;
  box.innerHTML = `⏳ <strong>နောက်ထိုးရမည့် ကာကွယ်ဆေး:</strong> ${nextVac.ageLabel} — ${nextVac.name}<br>📅 ရက်စွဲ: <strong>${dueStr}</strong> (${dayText}) • <em>ကြိုတင်ပြင်ဆင်ရန်: ကာကွယ်ဆေးမှတ်တမ်းစာအုပ်နှင့် ချောင်ချိသောအဝတ်အစား ယူသွားပါ။</em>`;
}


const PRIMARY_TEETH_20 = [
  'အပေါ် ညာ အံဆုံး၂', 'အပေါ် ညာ အံဆုံး၁', 'အပေါ် ညာ အစွယ်', 'အပေါ် ညာ ရှေ့ဘေး', 'အပေါ် ညာ ရှေ့သွား',
  'အပေါ် ဘယ် ရှေ့သွား', 'အပေါ် ဘယ် ရှေ့ဘေး', 'အပေါ် ဘယ် အစွယ်', 'အပေါ် ဘယ် အံဆုံး၁', 'အပေါ် ဘယ် အံဆုံး၂',
  'အောက် ညာ အံဆုံး၂', 'အောက် ညာ အံဆုံး၁', 'အောက် ညာ အစွယ်', 'အောက် ညာ ရှေ့ဘေး', 'အောက် ညာ ရှေ့သွား',
  'အောက် ဘယ် ရှေ့သွား', 'အောက် ဘယ် ရှေ့ဘေး', 'အောက် ဘယ် အစွယ်', 'အောက် ဘယ် အံဆုံး၁', 'အောက် ဘယ် အံဆုံး၂'
];

function togglePrimaryTooth(idx) {
  const child = getActiveChild();
  if (!child) return;
  child.primaryTeethMap = child.primaryTeethMap || {};
  if (child.primaryTeethMap[idx]) {
    delete child.primaryTeethMap[idx];
  } else {
    child.primaryTeethMap[idx] = getLocalDateStr();
  }
  saveStore();
  renderInteractiveTeethingChart();
}

function renderInteractiveTeethingChart() {
  const grid = document.getElementById('interactiveTeethingGrid');
  if (!grid) return;
  const child = getActiveChild();
  if (!child) {
    grid.innerHTML = '<div style="grid-column:1/-1; font-size:0.8rem; color:var(--muted); padding:6px 0;">👶 <strong>+ ကလေး</strong> ထည့်သွင်းပြီးပါက ငယ်သွား အချောင်း ၂၀ စလုံး၏ သွားပေါက်ရက်စွဲများကို နှိပ်၍ မှတ်သားနိုင်ပါမည်။</div>';
    return;
  }
  const map = child.primaryTeethMap || {};
  grid.innerHTML = PRIMARY_TEETH_20.map((label, i) => {
    const dt = map[i];
    return `<button type="button" onclick="togglePrimaryTooth(${i})" style="padding:6px 4px; border-radius:8px; border:1px solid ${dt ? 'var(--primary)' : 'var(--border)'}; background:${dt ? 'var(--primary-light)' : 'var(--bg)'}; font-size:0.66rem; line-height:1.25; cursor:pointer; color:var(--text);">
      <div style="font-size:0.95rem;">${dt ? '🦷' : '▫️'}</div>
      <div style="font-weight:700;">${label}</div>
      ${dt ? `<div style="color:var(--primary); font-size:0.6rem;">${dt.slice(5)}</div>` : ''}
    </button>`;
  }).join('');
}

function logPottyEvent(status) {
  const child = getActiveChild();
  if (!child) return;
  child.pottyLogs = child.pottyLogs || [];
  child.pottyLogs.unshift({ id: 'pt_' + Date.now(), status, time: getNowDateTimeStr() });
  saveStore();
  
  showToast(status === 'success' ? '⭐ အိမ်သာတက် အောင်မြင်! ကြယ် ၁ ပွင့် ရရှိပါပြီ' : '💧 မှတ်တမ်းတင်ပြီးပါပြီ (အားမလျှော့ပါနှင့်)');
}

function renderPottyTracker() {
  const badge = document.getElementById('pottyStarsBadge');
  const box = document.getElementById('pottyLogList');
  const child = getActiveChild();
  if (!box || !child) return;
  const logs = child.pottyLogs || [];
  const stars = logs.filter(l => l.status === 'success').length;
  if (badge) badge.textContent = `⭐ ${stars} ကြယ်`;
  box.innerHTML = logs.slice(0, 10).map(l => `
    <div style="padding:4px 8px; border-bottom:1px solid var(--border); display:flex; justify-content:space-between;">
      <span>${l.status === 'success' ? '⭐ အောင်မြင်သည်' : '💧 မတော်တဆ စိုသွား'}</span>
      <span style="color:var(--muted);">${l.time}</span>
    </div>
  `).join('');
}

const EARLY_SCREENING_ITEMS = [
  { id: 'es_9m', label: '၉ လ: နာမည်ခေါ်လျှင် လှည့်ကြည့်ခြင်း၊ မျက်လုံးချင်းဆုံ၍ ပြုံးပြခြင်း' },
  { id: 'es_12m', label: '၁၂ လ: တာ့တာပြခြင်း၊ လက်ညှိုးထိုးပြခြင်း၊ မေမေ/ဖေဖေ ခေါ်စပြုခြင်း' },
  { id: 'es_18m', label: '၁၈ လ: စကားလုံး အနည်းဆုံး ၆–၁၀ လုံး ပြောနိုင်ခြင်း၊ လူကြီးခိုင်းတာ နားလည်ခြင်း' },
  { id: 'es_24m', label: '၂၄ လ: စကားလုံး ၂ လုံးတွဲ (ဥပမာ- ရေပေး) ပြောနိုင်ခြင်း၊ ကလေးချင်း စိတ်ဝင်စားခြင်း' }
];

function toggleEarlyScreening(id) {
  const child = getActiveChild();
  if (!child) return;
  child.earlyScreening = child.earlyScreening || {};
  child.earlyScreening[id] = !child.earlyScreening[id];
  saveStore();
  renderEarlyScreening();
}

function renderEarlyScreening() {
  const box = document.getElementById('earlyScreeningList');
  if (!box) return;
  const child = getActiveChild();
  if (!child) {
    box.innerHTML = '<div style="font-size:0.8rem; color:var(--muted); padding:6px 0;">👶 <strong>+ ကလေး</strong> ခလုတ်မှ ကလေးအချက်အလက် ထည့်သွင်းပြီးပါက မျက်လုံးချင်းဆုံမှု၊ နာမည်ခေါ်လှည့်ကြည့်မှုနှင့် စကားပြောဖွံ့ဖြိုးမှု စောင့်ကြည့်စစ်ဆေးချက်များကို အမှန်ခြစ်မှတ်သားနိုင်ပါမည်။</div>';
    return;
  }
  const done = child.earlyScreening || {};
  box.innerHTML = EARLY_SCREENING_ITEMS.map(item => `
    <label style="display:flex; align-items:flex-start; gap:8px; padding:6px 0; border-bottom:1px solid var(--border); cursor:pointer;">
      <input type="checkbox" ${done[item.id] ? 'checked' : ''} onchange="toggleEarlyScreening('${item.id}')" style="margin-top:3px;" />
      <span>${item.label}</span>
    </label>
  `).join('');
}


function runSafetyLookup() {
  const q = (document.getElementById('safetyLookupInput')?.value || '').trim().toLowerCase();
  const box = document.getElementById('safetyLookupResults');
  if (!box) return;
  if (!q) { box.innerHTML = ''; return; }
  const matches = Object.entries(CARE_ENCYCLOPEDIA_DATA).filter(([k, v]) => v.html.toLowerCase().includes(q));
  box.innerHTML = matches.length
    ? matches.slice(0, 3).map(([k, v]) => `<div class="${v.cls}" style="margin-bottom:6px;">${v.html}</div>`).join('')
    : '<div class="alert-amber">🔎 ရှာဖွေမှုနှင့် ကိုက်ညီသော အချက်အလက် မတွေ့ပါ (ဥပမာ - ပျားရည်၊ အဖျား၊ ဝမ်း၊ ချက်ကြိုး၊ သွား၊ Aircon ဟု ရိုက်ရှာပါ)။</div>';
}

function addTantrumLog() {
  const child = getActiveChild();
  if (!child) return;
  const trigger = document.getElementById('tantrumTrigger')?.value || '';
  const note = document.getElementById('tantrumNote')?.value.trim() || '';
  child.tantrumLogs = child.tantrumLogs || [];
  child.tantrumLogs.unshift({ id: 'tn_' + Date.now(), trigger, note, time: getNowDateTimeStr() });
  saveStore();
  if (document.getElementById('tantrumNote')) document.getElementById('tantrumNote').value = '';
  
  showToast('📝 မှတ်တမ်းသွင်းပြီးပါပြီ');
}

function renderTantrumLogs() {
  const box = document.getElementById('tantrumLogList');
  const child = getActiveChild();
  if (!box || !child) return;
  box.innerHTML = (child.tantrumLogs || []).slice(0, 8).map(t => `
    <div style="padding:5px 8px; border-bottom:1px solid var(--border);">
      <strong>${t.trigger}</strong> <span style="color:var(--muted);">(${t.time})</span>${t.note ? ` — ${t.note}` : ''}
    </div>
  `).join('');
}


// ===== v18.0 CORE ENGINE: Missing Helpers, IndexedDB Unlimited Storage, SHA-256 PIN, WHO LMS Z-Score/Percentile, Dynamic Vaccines, 7/30-Day Clinical PDF & Weekly Auto-Backup =====

function getNowDateTimeStr() {
  return getLocalDateTimeStr().replace('T', ' ');
}

function getChildAgeMonths(dobStr, refDateStr = null) {
  return getAgeInMonths(dobStr, refDateStr);
}



async function hashPinSHA256(pin) {
  // salt = app constant + per-install random salt (empty for legacy PINs so old hashes still verify)
  const salt = (store && store.settings && store.settings.pinSalt) || '';
  if (!window.crypto || !crypto.subtle) return 'fallback_' + salt + pin;
  const bytes = new TextEncoder().encode('yinthway_v18_salt_' + salt + pin);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
}

const WHO_WEIGHT_LMS = {
  boy: {
    0:[0.3487,3.3464,0.14602], 1:[0.2297,4.4709,0.13395], 2:[0.1970,5.5675,0.12385],
    3:[0.1738,6.3762,0.11727], 4:[0.1553,7.0023,0.11316], 5:[0.1395,7.5105,0.11080],
    6:[0.1257,7.9340,0.10958], 9:[0.0918,8.9014,0.10981], 12:[0.0647,9.6479,0.11177],
    18:[0.0235,10.9422,0.11590], 24:[-0.0087,12.1515,0.11942]
  },
  girl: {
    0:[0.3809,3.2322,0.14171], 1:[0.1714,4.1873,0.13724], 2:[0.0962,5.1282,0.13000],
    3:[0.0402,5.8458,0.12619], 4:[-0.0050,6.4237,0.12402], 5:[-0.0430,6.8985,0.12274],
    6:[-0.0756,7.2970,0.12204], 9:[-0.1525,8.2254,0.12174], 12:[-0.2098,8.9481,0.12268],
    18:[-0.2913,10.2266,0.12554], 24:[-0.3481,11.4775,0.12867]
  }
};

function computeWhoZScoreAndPercentile(gender, ageMonths, weightKg) {
  const table = gender === 'girl' ? WHO_WEIGHT_LMS.girl : WHO_WEIGHT_LMS.boy;
  const keys = Object.keys(table).map(Number).sort((a, b) => a - b);
  let nearest = keys[0];
  for (const k of keys) if (Math.abs(k - ageMonths) < Math.abs(nearest - ageMonths)) nearest = k;
  const [L, M, S] = table[nearest];
  const z = (Math.pow(weightKg / M, L) - 1) / (L * S);
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp(-z * z / 2);
  let p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  const percentile = Math.round((z > 0 ? 1 - p : p) * 100);
  return { z: +z.toFixed(2), percentile: Math.max(1, Math.min(99, percentile)), median: M };
}

async function loadDynamicVaccines() {
  try {
    const res = await fetch('vaccines.json');
    if (res.ok) {
      const extList = await res.json();
      if (Array.isArray(extList)) {
        extList.forEach(item => {
          if (!MYANMAR_VACCINES.some(v => v.id === item.id)) MYANMAR_VACCINES.push(item);
        });
      }
    }
  } catch (e) {}
  (store.customVaccines || []).forEach(cv => {
    if (!MYANMAR_VACCINES.some(v => v.id === cv.id)) MYANMAR_VACCINES.push(cv);
  });
}

function addCustomVaccineEntry() {
  const name = prompt('ထပ်တိုးလိုသော ကာကွယ်ဆေးအမည် ရိုက်ထည့်ပါ (ဥပမာ - Influenza / Chickenpox):');
  if (!name || !name.trim()) return;
  const months = parseInt(prompt('ထိုးရမည့် အသက် (လ အရေအတွက် ဥပမာ - 12):', '12') || '12', 10);
  const entry = {
    id: 'vc_' + Date.now(),
    ageMonths: isNaN(months) ? 12 : months,
    ageLabel: `အသက် ${isNaN(months) ? 12 : months} လ (အပိုဆောင်း)`,
    name: name.trim()
  };
  store.customVaccines = store.customVaccines || [];
  store.customVaccines.push(entry);
  MYANMAR_VACCINES.push(entry);
  saveStore();
  renderVaccines();
  renderVaccineCountdown();
  showToast('💉 အပိုကာကွယ်ဆေး စာရင်းထည့်သွင်းပြီးပါပြီ');
}
function buildClinicalSummaryData(child, days) {
  const isEn = store.settings?.lang === 'en';
  const cutoff = Date.now() - days * 86400000;
  const dLogs = (child.dailyLogs || []).filter(l => {
    const t = new Date((l.time || '').replace(' ', 'T')).getTime();
    return !isNaN(t) && t >= cutoff;
  });
  const hLogs = (child.healthLogs || []).filter(h => {
    const t = new Date((h.time || '').replace(' ', 'T')).getTime();
    return !isNaN(t) && t >= cutoff;
  });
  const feeds = dLogs.filter(l => l.type.includes('နို့')).length;
  const wetCount = dLogs.filter(l => l.type.includes('ဆီး/ဝမ်း') && (l.detail || '').includes('ဆီး')).length;
  const dirtyCount = dLogs.filter(l => l.type.includes('ဆီး/ဝမ်း') && (l.detail || '').includes('ဝမ်း')).length;
  const diapers = dLogs.filter(l => l.type.includes('ဆီး') || l.type.includes('ဝမ်း') || l.type.includes('ဒိုက်ပါ')).length;
  const sleepMin = dLogs.filter(l => l.type === 'အိပ်ချိန်').reduce((a, b) => a + (b.sleepMin || 0), 0);
  const maxTemp = hLogs.filter(h => h.tempF).sort((a, b) => b.tempF - a.tempF)[0];
  const lastG = (child.growthLogs || []).slice(-1)[0];
  const medItems = hLogs.filter(h => h.med).slice(0, 12);

  const html = `
    <div style="border-bottom:2px solid #0284c7; padding-bottom:8px; margin-bottom:10px;">
      <div style="font-size:1.02rem; font-weight:800; color:#0284c7;">
        ${isEn ? `🩺 Doctor Clinical Summary (${days}-Day Report)` : `🩺 ဆရာဝန်ပြသရန် ${days} ရက်စာ ကျန်းမာရေးအကျဉ်းချုပ် (${days}-Day Summary)`}
      </div>
      <div style="font-size:0.8rem; color:var(--muted); margin-top:3px;">
        <strong>${isEn ? 'Name' : 'အမည်'}:</strong> ${escapeHTML(child.name)} |
        <strong>${isEn ? 'Age' : 'အသက်'}:</strong> ${calculateAgeText(child.dob)} |
        <strong>${isEn ? 'Blood' : 'သွေးအုပ်စု'}:</strong> ${child.blood || '-'} |
        <strong>${isEn ? 'Allergies' : 'ဓာတ်မတည့်မှု'}:</strong> ${child.allergy || (isEn ? 'None' : 'မရှိပါ')}
      </div>
    </div>

    <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:10px;">
      <div style="border:1px solid var(--border); padding:9px; border-radius:8px; background:var(--bg);">
        <div style="font-weight:700; color:var(--primary);">🍼 ${isEn ? `Feeds (${days}d)` : `နို့သောက်နှုန်း (${days} ရက်)`}</div>
        <div style="font-size:0.95rem; font-weight:800; margin-top:2px;">${feeds} ${isEn ? 'times' : 'ကြိမ်'}</div>
        <div style="font-size:0.74rem; color:var(--muted);">${isEn ? 'Avg' : 'ပျမ်းမျှ'} ${(feeds / days).toFixed(1)} / ${isEn ? 'day' : 'ရက်'}</div>
      </div>
      <div style="border:1px solid var(--border); padding:9px; border-radius:8px; background:var(--bg);">
        <div style="font-weight:700; color:var(--primary);">🧷 ${isEn ? `Pee & Poop (${days}d)` : `ဆီး / ဝမ်း (${days} ရက်)`}</div>
        <div style="font-size:0.95rem; font-weight:800; margin-top:2px;">${diapers} ${isEn ? 'times' : 'ကြိမ်'}</div>
        <div style="font-size:0.74rem; color:var(--muted);">${isEn ? `Pee ${wetCount} · Poop ${dirtyCount}` : `ဆီး ${wetCount} · ဝမ်း ${dirtyCount}`}</div>
      </div>
      <div style="border:1px solid var(--border); padding:9px; border-radius:8px; background:var(--bg);">
        <div style="font-weight:700; color:var(--danger);">🌡️ ${isEn ? 'Peak Temperature' : 'အမြင့်ဆုံး ကိုယ်အပူချိန်'}</div>
        <div style="font-size:0.92rem; font-weight:800; margin-top:2px;">${maxTemp ? maxTemp.displayTemp : (isEn ? 'No fever recorded' : 'အဖျားမှတ်တမ်း မရှိပါ')}</div>
        <div style="font-size:0.74rem; color:var(--muted);">${maxTemp ? maxTemp.time : '-'}</div>
      </div>
      <div style="border:1px solid var(--border); padding:9px; border-radius:8px; background:var(--bg);">
        <div style="font-weight:700; color:var(--success);">⚖️ ${isEn ? 'Latest Weight & Sleep' : 'ကိုယ်အလေးချိန် & အိပ်ချိန်'}</div>
        <div style="font-size:0.92rem; font-weight:800; margin-top:2px;">${lastG?.weight ? `${lastG.weight} kg` : (child.birthWeight ? `${child.birthWeight} kg` : '-')}</div>
        <div style="font-size:0.74rem; color:var(--muted);">${isEn ? `Sleep: ${(sleepMin / 60).toFixed(1)} hrs` : `အိပ်ချိန်စုစုပေါင်း: ${(sleepMin / 60).toFixed(1)} နာရီ`}</div>
      </div>
    </div>

    <div style="font-weight:700; margin-bottom:5px; color:var(--primary);">💊 ${isEn ? 'Recent Medications & Fever Logs' : 'လတ်တလော တိုက်ထားသော ဆေးဝါးနှင့် ကျန်းမာရေးမှတ်တမ်း'}</div>
    <ul style="padding-left:18px; margin:0 0 8px; font-size:0.82rem;">
      ${medItems.map(h => `<li style="margin-bottom:4px;"><strong>${h.time}</strong> — ${h.med} ${h.displayTemp ? `(${h.displayTemp})` : ''} ${h.note ? `· ${h.note}` : ''}</li>`).join('')
        || `<li>${isEn ? 'No medication records in this period.' : 'ဤကာလအတွင်း ဆေးမှတ်တမ်း မရှိပါ။'}</li>`}
    </ul>
  `;

  const plainText = [
    `🩺 ${child.name} - ${days}-Day Clinical Summary`,
    `Age: ${calculateAgeText(child.dob)} | Blood: ${child.blood || '-'} | Allergies: ${child.allergy || 'None'}`,
    `• Feeds (${days}d): ${feeds} times (avg ${(feeds / days).toFixed(1)}/day)`,
    `• Diapers (${days}d): ${diapers} times (Pee: ${wetCount}, Poop: ${dirtyCount})`,
    `• Peak Temp: ${maxTemp ? `${maxTemp.displayTemp} (${maxTemp.time})` : 'None'}`,
    `• Weight: ${lastG?.weight ? `${lastG.weight} kg (${lastG.date})` : '-'}`,
    `• Recent Meds: ${medItems.map(h => `${h.time} ${h.med}`).join('; ') || 'None'}`
  ].join('\n');

  return { html, plainText };
}






// ===== v19.4.5: A4 Pediatric Health Passport, 3-Day Advance Vaccine Notifications & Widget Deep-Link =====
function printPediatricHealthPassport() {
  const child = getActiveChild();
  if (!child) return;
  const ageText = calculateAgeText(child.dob);
  const doneCount = MYANMAR_VACCINES.filter(v => child.vaccinesDone && child.vaccinesDone[v.id]).length;
  const teethCount = Object.keys(child.teethErupted || {}).length;
  const logs = child.growthLogs || [];
  const latestG = logs[logs.length - 1] || {};
  const whoSummary = evaluateWHO(child, logs);

  const vacRows = MYANMAR_VACCINES.map(v => {
    const d = child.vaccinesDone ? child.vaccinesDone[v.id] : null;
    return `<tr>
      <td>${v.ageLabel}</td>
      <td><strong>${v.name}</strong></td>
      <td>${d ? `<span style="color:#15803d;font-weight:700;">✅ ထိုးပြီး (${d})</span>` : '<span style="color:#b45309;">⏳ မထိုးရသေး</span>'}</td>
    </tr>`;
  }).join('');

  const growthRows = logs.slice(-8).map(g => `<tr>
    <td>${g.date}</td>
    <td>${getAgeInMonths(child.dob, g.date)} လ</td>
    <td>${g.weight != null ? g.weight + ' kg' : '-'}</td>
    <td>${g.height != null ? g.height + ' cm' : '-'}</td>
    <td>${g.head != null ? g.head + ' cm' : '-'}</td>
  </tr>`).join('') || '<tr><td colspan="5">ကြီးထွားမှု မှတ်တမ်း မရှိသေးပါ</td></tr>';

  const medRows = (child.healthLogs || []).filter(h => h.med || h.temp).slice(0, 8).map(h => `<tr>
    <td>${h.time}</td>
    <td>${h.displayTemp || (h.temp ? h.temp + '°F' : '-')}</td>
    <td>${h.med || '-'}</td>
    <td>${h.note || '-'}</td>
  </tr>`).join('') || '<tr><td colspan="4">ဆေးဝါးနှင့် အဖျားမှတ်တမ်း မရှိသေးပါ</td></tr>';

  const html = `<!DOCTYPE html><html lang="my"><head><meta charset="UTF-8">
  <title>Pediatric Health Passport - ${escapeHTML(child.name)}</title>
  <style>
    @page { size: A4; margin: 14mm; }
    body { font-family: 'Pyidaungsu', 'Myanmar Text', sans-serif; color: #0f172a; line-height: 1.5; font-size: 12.5px; }
    .passport-banner { background: linear-gradient(135deg, #0369a1, #2563eb); color: #fff; padding: 16px 20px; border-radius: 12px; display: flex; justify-content: space-between; align-items: center; }
    .passport-banner h1 { margin: 0; font-size: 19px; }
    .meta-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 12px 0; }
    .meta-box { border: 1px solid #cbd5e1; border-radius: 8px; padding: 8px 10px; background: #f8fafc; }
    h2 { font-size: 14px; color: #0369a1; border-bottom: 1.5px solid #bae6fd; padding-bottom: 4px; margin: 14px 0 8px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 10px; font-size: 11.8px; }
    th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; }
    th { background: #e0f2fe; color: #0c4a6e; }
    .footer-sign { margin-top: 18px; display: flex; justify-content: space-between; font-size: 11px; color: #475569; border-top: 1px dashed #94a3b8; padding-top: 8px; }
  </style></head><body>
    <div class="passport-banner">
      <div>
        <h1>📘 ကလေးကျန်းမာရေး မှတ်တမ်းစာအုပ် (Pediatric Health Passport)</h1>
        <div>ရင်သွေးမှတ်တမ်း · Official Clinical Summary</div>
      </div>
      <div style="text-align:right;">
        <div><strong>ထုတ်ယူသည့်ရက်:</strong> ${getLocalDateStr()}</div>
        <div><strong>ကာကွယ်ဆေးပြီးစီးမှု:</strong> ${doneCount} / ${MYANMAR_VACCINES.length}</div>
      </div>
    </div>

    <div class="meta-grid">
      <div class="meta-box"><strong>အမည်:</strong> ${escapeHTML(child.name)} (${child.gender === 'boy' ? 'သား' : 'သမီး'})</div>
      <div class="meta-box"><strong>မွေးနေ့ / အသက်:</strong> ${child.dob} (${ageText})</div>
      <div class="meta-box"><strong>သွေးအုပ်စု:</strong> ${child.blood || 'မသိရသေး'}</div>
      <div class="meta-box"><strong>မွေးစ ကိုယ်အလေးချိန်:</strong> ${child.birthWeight ? child.birthWeight + ' kg' : '-'}</div>
      <div class="meta-box"><strong>နောက်ဆုံး တိုင်းတာမှု:</strong> ${latestG.weight ? latestG.weight + ' kg' : '-'} / ${latestG.height ? latestG.height + ' cm' : '-'}</div>
      <div class="meta-box"><strong>ငယ်သွားပေါက်မှု & ဓာတ်မတည့်:</strong> ${teethCount}/20 ချောင်း · ${child.allergy || 'မရှိပါ'}</div>
    </div>

    <div style="padding:8px 12px; background:#f0f9ff; border:1px solid #bae6fd; border-radius:8px; margin-bottom:10px;">
      <strong>WHO ကြီးထွားမှု သုံးသပ်ချက်:</strong> ${whoSummary}
    </div>

    <h2>💉 ၁။ ကာကွယ်ဆေးထိုးနှံမှု မှတ်တမ်း (Immunization Record)</h2>
    <table><thead><tr><th>အသက်အရွယ်</th><th>ကာကွယ်ဆေးအမည်</th><th>အခြေအနေ</th></tr></thead><tbody>${vacRows}</tbody></table>

    <h2>📈 ၂။ ကြီးထွားမှု မှတ်တမ်း (Growth & Anthropometry)</h2>
    <table><thead><tr><th>ရက်စွဲ</th><th>အသက်</th><th>ကိုယ်အလေးချိန်</th><th>အရပ်</th><th>ဦးခေါင်းလုံးပတ်</th></tr></thead><tbody>${growthRows}</tbody></table>

    <h2>🏥 ၃။ ဆေးဝါးနှင့် ကျန်းမာရေး မှတ်တမ်း (Clinical & Medication Log)</h2>
    <table><thead><tr><th>အချိန်</th><th>ကိုယ်အပူချိန်</th><th>တိုက်ကျွေးသောဆေး</th><th>မှတ်ချက်</th></tr></thead><tbody>${medRows}</tbody></table>

    <div class="footer-sign">
      <span>Generated by ရင်သွေးမှတ်တမ်း (BabyCare Super-App v19.4.5)</span>
      <span>ဆရာဝန် လက်မှတ် / မှတ်ချက်: ___________________________</span>
    </div>
    <script>window.onload = function(){ window.print(); };</script>
  </body></html>`;

  const w = window.open('', '_blank');
  if (w) {
    w.document.write(html);
    w.document.close();
  } else {
    triggerAndroidSafeDownload(html, 'text/html', `${child.name}-Health-Passport-${getLocalDateStr()}.html`);
    showToast('📘 Pediatric Health Passport ဖိုင် သိမ်းဆည်းပြီးပါပြီ');
  }
}

async function scheduleAdvanceVaccineNotifications() {
  const child = getActiveChild();
  if (!child || !child.dob) return;
  const dob = new Date(child.dob);
  if (isNaN(dob.getTime())) return;

  const Cap = window.Capacitor;
  const hasCapNotif = Cap && Cap.Plugins && Cap.Plugins.LocalNotifications;
  const now = new Date();
  const notifs = [];
  let nid = 8500;

  MYANMAR_VACCINES.forEach(v => {
    if (child.vaccinesDone && child.vaccinesDone[v.id]) return;
    const dueDate = new Date(dob);
    dueDate.setDate(dueDate.getDate() + Math.round((v.months || 0) * 30.4375));
    dueDate.setHours(9, 0, 0, 0);

    const preDate = new Date(dueDate);
    preDate.setDate(preDate.getDate() - 3);
    if (preDate > now && (preDate - now) < 60 * 86400000) {
      notifs.push({
        id: nid++,
        title: `💉 ကာကွယ်ဆေးထိုးရန် ၃ ရက်အလို (${child.name})`,
        body: `${v.name} (${v.ageLabel}) ထိုးနှံရန် ၃ ရက်သာ လိုပါတော့သည်။`,
        schedule: { at: preDate }
      });
    }
    if (dueDate > now && (dueDate - now) < 60 * 86400000) {
      notifs.push({
        id: nid++,
        title: `💉 ယနေ့ ကာကွယ်ဆေးထိုးရမည့်ရက် (${child.name})`,
        body: `${v.name} (${v.ageLabel}) ထိုးနှံရမည့် နေ့ရက် ဖြစ်ပါသည်။`,
        schedule: { at: dueDate }
      });
    }
  });

  if (hasCapNotif && notifs.length > 0) {
    try {
      const perm = await Cap.Plugins.LocalNotifications.checkPermissions();
      if (perm.display === 'granted') {
        await Cap.Plugins.LocalNotifications.schedule({ notifications: notifs });
      }
    } catch (e) {}
  }
}

function initV18Suite() {
  loadDynamicVaccines().then(() => {
    if (getActiveChild()) {
      renderVaccines();
      renderVaccineCountdown();
      scheduleAdvanceVaccineNotifications();
    }
    handleWidgetQuickLogDeepLink();
  });
}


// ===== v19.1: Backup to phone Downloads (offline) + restore from file =====
function getDownloadSaverPlugin() {
  const Cap = window.Capacitor;
  if (!Cap) return null;
  if (Cap.Plugins && Cap.Plugins.DownloadSaver) return Cap.Plugins.DownloadSaver;
  try { if (typeof Cap.registerPlugin === 'function') return Cap.registerPlugin('DownloadSaver'); } catch (e) {}
  return null;
}

function storeHasUserData() {
  return !!(store && Array.isArray(store.children) && store.children.length > 0);
}

function markBackupDone() {
  store.lastBackupAt = getLocalDateStr();
  saveStore();
  applySettingsUI();
  checkBackupReminder();
}

// Returns true when the file was saved. `silent` = automatic backup (no alert on failure).
async function saveBackupToDownloads(silent) {
  if (silent !== true) silent = false;
  if (!storeHasUserData()) {
    if (!silent) alert('Backup သိမ်းရန် မှတ်တမ်း မရှိသေးပါ။');
    return false;
  }
  const name = `BabyCare-Backup-${getLocalDateStr()}.json`;
  const prevBackupAt = store.lastBackupAt;
  store.lastBackupAt = getLocalDateStr(); // so the saved file itself carries the date
  const data = JSON.stringify(store);
  store.lastBackupAt = prevBackupAt;
  const native = getDownloadSaverPlugin();
  try {
    if (native && window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) {
      const res = await native.save({ name, data, mime: 'application/json' });
      markBackupDone();
      showToast('✅ Backup သိမ်းပြီး: ' + (res && res.path ? res.path : 'Download/BabyCare'));
      if (!silent) alert('Backup ဖိုင်ကို ' + (res && res.path ? res.path : 'Download/BabyCare') + ' ထဲတွင် သိမ်းပြီးပါပြီ။');
      return true;
    }
    // Browser / PWA fallback: normal file download
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    markBackupDone();
    showToast('✅ Backup ဖိုင် Download လုပ်ပြီးပါပြီ');
    return true;
  } catch (e) {
    if (!silent) alert('Backup မသိမ်းနိုင်ပါ: ' + (e && e.message ? e.message : e));
    return false;
  }
}

// Imported backups are untrusted: replace < and > in every text value with full-width look-alikes
// so no value can ever become markup when rendered with innerHTML (photos/data-URLs are unaffected).
function neutralizeImportedHtml(v) {
  if (typeof v === 'string') return v.replace(/</g, '\uFF1C').replace(/>/g, '\uFF1E');
  if (Array.isArray(v)) return v.map(neutralizeImportedHtml);
  if (v && typeof v === 'object') {
    const o = {};
    Object.keys(v).forEach(k => { o[k] = neutralizeImportedHtml(v[k]); });
    return o;
  }
  return v;
}

function validateBackupData(data) {
  if (!data || typeof data !== 'object' || !Array.isArray(data.children)) return false;
  return data.children.every(c => c && typeof c === 'object' && c.id && c.name !== undefined);
}

function restoreBackupFile(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    let data;
    try { data = JSON.parse(e.target.result); } catch (err) { alert('ဖိုင်ဖတ်မရပါ။ BabyCare Backup (.json) ဖိုင် ဟုတ်/မဟုတ် စစ်ပါ။'); return; }
    if (!validateBackupData(data)) { alert('ဤဖိုင်သည် BabyCare Backup ပုံစံ မမှန်ပါ။'); return; }
    data = neutralizeImportedHtml(data);
    const info = `${data.children.length} ဦး (${data.children.map(c => c.name).join(', ')})`;
    if (!confirm(`လက်ရှိ မှတ်တမ်းအားလုံးကို Backup ဖိုင်ဖြင့် အစားထိုးမည် — ကလေး ${info}\nသေချာပါသလား?`)) return;
    // keep the current data once, in case the user picked the wrong file
    try { localStorage.setItem('babycare_pre_restore', JSON.stringify(store)); } catch (err) {}
    store = data;
    if (typeof normalizeStore === 'function') {
      normalizeStore();
    } else {
      if (!store.settings) store.settings = { dark: false, weightUnit: 'kg', lengthUnit: 'cm', pinCode: null };
      if (!store.emergencyContacts) store.emergencyContacts = [];
      if (!store.momCareLogs) store.momCareLogs = [];
      if (!store.momWaterByDate) store.momWaterByDate = {};
      if (!store.familyHealth || typeof store.familyHealth !== 'object') {
        store.familyHealth = { fatherBlood: 'မသိရသေး', motherBlood: 'မသိရသေး', drugAllergy: '' };
      }
    }
    if (!store.activeChildId || !store.children.some(c => c.id === store.activeChildId)) store.activeChildId = store.children[0] ? store.children[0].id : null;
    saveStore();
    applySettingsUI();
    closeSettings();
    if (store.children.length === 0) renderNoChildWelcomeState(); else renderAll();
    showToast('✅ ဒေတာ ပြန်သွင်းပြီးပါပြီ');
  };
  reader.readAsText(file);
  event.target.value = '';
}

function toggleAutoBackup() {
  const el = document.getElementById('autoBackupToggle');
  store.settings.autoBackup = !!(el && el.checked);
  saveStore();
}

function checkBackupReminder() {
  const banner = document.getElementById('backupReminderBanner');
  if (!banner) return;
  const child = getActiveChild();
  const total = (child?.dailyLogs?.length || 0) + (child?.growthLogs?.length || 0) + (child?.healthLogs?.length || 0);
  const last = store.lastBackupAt ? new Date(store.lastBackupAt) : null;
  const days = last ? (Date.now() - last.getTime()) / 86400000 : 999;
  if (total >= 5 && days >= 7) {
    banner.innerHTML = `
      <div class="reminder-banner" style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
        <span>💾 Backup သိမ်းတာ ${last ? Math.floor(days) + ' ရက်ရှိပါပြီ' : 'မသိမ်းရသေးပါ'}။</span>
        <button class="btn-sm" style="background:var(--warning); color:white;" onclick="saveBackupToDownloads()">အခုသိမ်းမည်</button>
      </div>`;
  } else {
    banner.innerHTML = '';
  }
}

// Called once on startup: weekly automatic backup into Download/BabyCare (Android app only).
async function runAutoBackupIfDue() {
  const t = document.getElementById('autoBackupToggle');
  if (t) t.checked = store.settings.autoBackup !== false;
  checkBackupReminder();
  const isNative = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  if (!isNative || store.settings.autoBackup === false || !storeHasUserData()) return;
  const last = store.lastBackupAt ? new Date(store.lastBackupAt) : null;
  const days = last ? (Date.now() - last.getTime()) / 86400000 : 999;
  if (days >= 7) await saveBackupToDownloads(true);
}


// ===== v19.2: daily snapshots (kept in IndexedDB, 7 days) =====
const SNAP_PREFIX = 'snap_';
const SNAP_KEEP = 7;

async function createDailySnapshot(force) {
  if (!idbOk || !storeHasUserData()) return false; // never overwrite good snapshots with an empty store
  const key = SNAP_PREFIX + getLocalDateStr();
  try {
    if (!force && await idbGet(key)) return false;
    await idbSet(key, JSON.stringify(store));
    const keys = (await idbKeys()).filter(k => typeof k === 'string' && k.startsWith(SNAP_PREFIX)).sort();
    for (const old of keys.slice(0, Math.max(0, keys.length - SNAP_KEEP))) await idbDel(old);
    return true;
  } catch (e) { return false; }
}

async function renderSnapshotUI() {
  const box = document.getElementById('snapshotBox');
  if (!box) return;
  let keys = [];
  try { keys = idbOk ? (await idbKeys()).filter(k => typeof k === 'string' && k.startsWith(SNAP_PREFIX)).sort().reverse() : []; } catch (e) {}
  const rows = keys.map(k => `<div style="display:flex;justify-content:space-between;align-items:center;font-size:0.8rem;padding:4px 0;border-bottom:1px dashed var(--border);">
      <span>🗂️ ${k.slice(SNAP_PREFIX.length)}</span>
      <button type="button" class="btn-sm" style="background:var(--primary);" onclick="restoreSnapshot('${k}')">ပြန်ထားမည်</button></div>`).join('');
  box.innerHTML = `<div style="font-weight:700;font-size:0.82rem;margin:4px 0;">🛟 နေ့စဉ် အလိုအလျောက် Snapshot (${SNAP_KEEP} ရက်စာ)</div>` +
    (rows || '<div style="font-size:0.76rem;color:var(--muted);">Snapshot မရှိသေးပါ</div>');
}

async function restoreSnapshot(key) {
  try {
    const raw = await idbGet(key);
    const data = raw ? JSON.parse(raw) : null;
    if (!validateBackupData(data)) { alert('Snapshot မတွေ့ပါ/ပျက်စီးနေပါသည်။'); return; }
    if (!confirm(`${key.slice(SNAP_PREFIX.length)} ရက်နေ့ Snapshot ဖြင့် လက်ရှိမှတ်တမ်းကို အစားထိုးမည်။ သေချာပါသလား?`)) return;
    await createDailySnapshot(true); // keep the current data as today's snapshot first
    store = data;
    normalizeStore();
    if (!store.activeChildId || !store.children.some(c => c.id === store.activeChildId)) store.activeChildId = store.children[0] ? store.children[0].id : null;
    await flushStore();
    closeSettings();
    if (store.children.length === 0) renderNoChildWelcomeState(); else renderAll();
    showToast('✅ Snapshot မှ ပြန်ထားပြီးပါပြီ');
  } catch (e) { alert('ပြန်ထားမရပါ။'); }
}

// ===== Boot: load data from IndexedDB first, then start the app =====
window.onload = async () => {
  try { await loadStore(); } catch (e) { normalizeStore(); }
  init();
  createDailySnapshot(false).then(renderSnapshotUI).catch(() => {});
};

function initBilingualObserver() {
  if (typeof MutationObserver === 'undefined' || !document.body) return;
  let queued = false;
  const obs = new MutationObserver(() => {
    if (store.settings?.lang !== 'en' || queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      if (store.settings?.lang === 'en') applyDeepBilingualDOM('en');
    });
  });
  obs.observe(document.body, { childList: true, subtree: true });
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initBilingualObserver);
} else {
  initBilingualObserver();
}
