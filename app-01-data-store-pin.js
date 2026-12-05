// ===== Myanmar EPI Schedule (WHO SEARO Factsheet 2024) =====
const MYANMAR_VACCINES = [
  { id: 'v_birth', ageMonths: 0, ageLabel: 'မွေးကင်းစ (၂၄ နာရီအတွင်း)', name: 'BCG (တီဘီ) + HepB (အသည်းရောင်ဘီ မွေးစ)' },
  { id: 'v_2m', ageMonths: 2, ageLabel: 'အသက် ၂ လ', name: 'Penta-1 (DTP-Hib-HepB) + OPV-1 + PCV-1 + Rota-1' },
  { id: 'v_4m', ageMonths: 4, ageLabel: 'အသက် ၄ လ', name: 'Penta-2 + OPV-2 + PCV-2 + Rota-2 + IPV-1' },
  { id: 'v_6m', ageMonths: 6, ageLabel: 'အသက် ၆ လ', name: 'Penta-3 + OPV-3 + PCV-3 (+ Vitamin A စတင်နိုင်)' },
  { id: 'v_9m', ageMonths: 9, ageLabel: 'အသက် ၉ လ', name: 'MR-1 (ဝက်သက်-ဂျိုက်သိုး) + JE (ဂျပန်ဦးနှောက်ရောင်)' },
  { id: 'v_18m', ageMonths: 18, ageLabel: 'အသက် ၁ နှစ်ခွဲ (၁၈ လ)', name: 'MR-2 + Penta/DPT Booster' }
];

// Default Emergency Pediatric Hospitals in Myanmar
const DEFAULT_EMERGENCY_HOSPITALS = [
  { id: 'emg_ygh', name: 'ရန်ကုန်ကလေးဆေးရုံကြီး (ဟယ်လ်ပင်လမ်း)', phone: '01222807', isDefault: true },
  { id: 'emg_yankin', name: 'ရန်ကင်းကလေးဆေးရုံကြီး (ရန်ကုန်)', phone: '01542971', isDefault: true },
  { id: 'emg_mdy', name: 'မန္တလေး ခုတင်-၅၅၀ ကလေးဆေးရုံကြီး', phone: '024036051', isDefault: true },
  { id: 'emg_amb', name: 'အရေးပေါ် လူနာတင်ယာဉ် (Myanmar Rescue)', phone: '192', isDefault: true }
];

const MILESTONES_DATA = [
  { id: 'm_2m', age: '၂ လ', text: 'လူကြီးမျက်နှာကိုကြည့်ပြီး ပြန်ပြုံးပြနိုင်ခြင်း၊ အသံလာရာဘက် လှည့်ကြည့်ခြင်း' },
  { id: 'm_4m', age: '၄ လ', text: 'မှောက်လျက်ထားလျှင် ခေါင်းကို ၉၀ ဒီဂရီ မတ်မတ်ထောင်နိုင်ခြင်း၊ အသံထွက်ရယ်မောခြင်း' },
  { id: 'm_6m', age: '၆ လ', text: 'ပက်လက်မှ မှောက်လျက်သို့ လှိမ့်နိုင်ခြင်း၊ အမှီအတွယ်ဖြင့် ထိုင်နိုင်ခြင်း' },
  { id: 'm_9m', age: '၉ လ', text: 'အကူအညီမပါဘဲ ခါးမတ်မတ်ထိုင်နိုင်ခြင်း၊ လေးဖက်ထောက်သွားခြင်း၊ မေမေ/ဖေဖေ ခေါ်စပြုခြင်း' },
  { id: 'm_12m', age: '၁ နှစ်', text: 'ပရိဘောဂများကို ကိုင်၍ မတ်တပ်ရပ်နိုင်ခြင်း၊ လက်တွဲ၍ လမ်းလျှောက်နိုင်ခြင်း' },
  { id: 'm_18m', age: '၁ နှစ်ခွဲ', text: 'တစ်ယောက်တည်း လမ်းကောင်းကောင်းလျှောက်နိုင်ခြင်း၊ စကားလုံး ၅–၁၀ လုံးခန့် ပြောနိုင်ခြင်း' },
  { id: 'm_24m', age: '၂ နှစ်', text: 'ပြေးနိုင်ခြင်း၊ ဘောလုံးကန်နိုင်ခြင်း၊ စကားလုံး ၂ လုံးတွဲ (ဥပမာ - ရေသောက်မယ်) ပြောနိုင်ခြင်း' }
];


// Weekly Care & Stimulation Tips by Month/Week
const WEEKLY_CARE_TIPS = [
  { maxW: 4, title: 'မွေးကင်းစ (၁–၄ ပတ်သား) ပြုစုမှု', play: 'ကလေးမျက်နှာနှင့် ၈–၁၂ လက်မအကွာမှ မေမေ/ဖေဖေ မျက်နှာပြပြီး ညင်သာစွာ စကားပြောပေးပါ။', health: 'ချက်ကြိုးခြောက်သည်အထိ သန့်ရှင်းခြောက်သွေ့အောင်ထားပါ။ တစ်နေ့ ဆီး ၆ ကြိမ်အထက် သွား/မသွား စစ်ဆေးပါ။' },
  { maxW: 8, title: 'အသက် ၅–၈ ပတ်သား ပြုစုမှု', play: 'အဖြူအမည်း သို့မဟုတ် အရောင်တောက်သော အရုပ်လေးများကို ဘယ်/ညာ ဖြည်းညှင်းစွာ ရွှေ့ပြပြီး မျက်လုံးလိုက်ကြည့်စေပါ။', health: '၂ လပြည့် ကာကွယ်ဆေးထိုးရန် ကြိုတင်ပြင်ဆင်ပါ။ နေ့စဉ် မိနစ်အနည်းငယ် မှောက်လျက် (Tummy Time) လေ့ကျင့်ပေးပါ။' },
  { maxW: 16, title: 'အသက် ၂–၄ လသား ပြုစုမှု', play: 'ခြူသံမြည်သော အရုပ်လေးများ လက်ထဲထည့်ကိုင်စေခြင်း၊ ရယ်မောအောင် ချော့မြှူကစားခြင်း ပြုလုပ်ပေးပါ။', health: 'သွားရည်ကျများလာတတ်ပါသည်။ သန့်ရှင်းသော အဝတ်နုလေးဖြင့် ညင်သာစွာ သုတ်ပေးပါ။' },
  { maxW: 26, title: 'အသက် ၄–၆ လသား ပြုစုမှု', play: 'မှန်ထဲတွင် ကိုယ့်ပုံရိပ်ကိုယ် ပြန်ကြည့်စေခြင်း၊ ပက်လက်မှ မှောက်လျက်သို့ လှိမ့်နိုင်အောင် အားပေးခြင်း လုပ်ဆောင်ပါ။', health: '၆ လပြည့်လျှင် ဖြည့်စွက်စာ စတင်ကျွေးရန် အာဟာရပြင်ဆင်ပါ။' },
  { maxW: 40, title: 'အသက် ၆–၉ လသား ပြုစုမှု', play: 'မျက်နှာဖုံးကွယ်တမ်း (Peek-a-boo) ကစားခြင်းနှင့် အတုံးလေးများ တစ်ခုနှင့်တစ်ခု တီးခေါက်ကစားခြင်း ပြုလုပ်ပေးပါ။', health: 'ကလေး လေးဖက်ထောက်သွားနိုင်ပြီဖြစ်၍ အိမ်တွင်းရှိ ချွန်ထက်သော အရာများနှင့် ပလပ်ပေါက်များကို လုံခြုံအောင် ဖုံးအုပ်ထားပါ။' },
  { maxW: 60, title: 'အသက် ၉–၁၄ လသား ပြုစုမှု', play: 'ပုံပြင်စာအုပ် အထူလေးများ အတူတူဖတ်ပြခြင်း၊ ဘောလုံးအပျော့လေး လှိမ့်ပေးပြီး ပြန်ယူခိုင်းခြင်း ကစားပေးပါ။', health: 'သွားစပေါက်လာပြီဖြစ်၍ နူးညံ့သော ကလေးသွားပွတ်တံဖြင့် သွားသန့်ရှင်းရေး စတင်ပေးပါ။' },
  { maxW: 999, title: 'အသက် ၁ နှစ်ခွဲနှင့် အထက် ပြုစုမှု', play: 'အရောင်နှင့် ပုံသဏ္ဌာန် ခွဲခြားသည့် ဘလောက်တုံးလေးများ ဆက်ကစားခြင်း၊ သီချင်းဆိုပြခြင်း ပြုလုပ်ပါ။', health: 'နေ့စဉ် အာဟာရမျှတသော ထမင်းဟင်းနှင့် အသီးအနှံများ ကျွေးမွေးပါ။' }
];

// Wonder Weeks (Developmental Leap Weeks)
const WONDER_WEEKS = [
  { week: 5, title: 'အာရုံခံစားမှုများ ပြောင်းလဲချိန် (Leap 1)', desc: 'ပတ်ဝန်းကျင် အလင်း/အသံများကို ပိုသိလာ၍ ဂျီကျတတ်ပါသည်။ ပွေ့ဖက်နှစ်သိမ့်ပေးပါ။' },
  { week: 8, title: 'ပုံစံများကို မှတ်မိစပြုချိန် (Leap 2)', desc: 'လက်ချောင်းလေးများကို စူးစမ်းလာပြီး မိခင်အနား ပိုကပ်တတ်ပါသည်။' },
  { week: 12, title: 'ချောမွေ့သော လှုပ်ရှားမှုများ (Leap 3)', desc: 'ခေါင်းနှင့် ခြေလက် လှုပ်ရှားမှု ပိုသွက်လာပြီး အိပ်ချိန် အနည်းငယ် ပြောင်းလဲနိုင်ပါသည်။' },
  { week: 19, title: 'အဖြစ်အပျက်များကို ဆက်စပ်သိမြင်ချိန် (Leap 4)', desc: 'အရုပ်လှမ်းယူခြင်း၊ အသံတုပြုခြင်းများ စတင်လာပြီး ညဘက် နိုးတတ်ပါသည်။' },
  { week: 26, title: 'အကွာအဝေးနှင့် ဆက်နွှယ်မှု သိမြင်ချိန် (Leap 5)', desc: 'မေမေ/ဖေဖေ ခွဲခွာသွားမည်ကို စိုးရိမ်စိတ် (Separation Anxiety) စတင်တတ်ပါသည်။' },
  { week: 37, title: 'အမျိုးအစားခွဲခြား သိမြင်ချိန် (Leap 6)', desc: 'အစားအစာနှင့် အရုပ်များကို ခွဲခြားစူးစမ်းလာပြီး စိတ်ဆတ်တတ်ပါသည်။' },
  { week: 46, title: 'အစီအစဉ်တကျ လုပ်ဆောင်တတ်ချိန် (Leap 7)', desc: 'အရာဝတ္ထုများကို နေရာချခြင်း၊ စကားလုံးများ နားလည်စပြုခြင်း ဖြစ်ပေါ်ပါသည်။' }
];

// Comprehensive Age-Based Care Guide (8 Stages: Newborn to 5 Years, Detailed & Bilingual)
const AGE_CARE_GUIDES = [
  {
    minM: 0, maxM: 1,
    title: 'မွေးကင်းစ – ၁ လအထိ (Newborn 0–1 Month)',
    titleEn: 'Newborn (0–1 Month)',
    sleep: 'တစ်နေ့ ၁၅–၁၈ နာရီ (၂–၃ နာရီခြား တစ်ကြိမ် နို့စို့ရန် နိုးတတ်သည်)။ ညဘက်တွင် ပက်လက်အနေအထား (Back to Sleep) ဖြင့်သာ အိပ်စက်စေပါ။',
    sleepEn: '15–18 hrs/day (wakes every 2–3 hrs to feed). Always place baby on their back to sleep on a firm, flat surface.',
    feed: 'မွေးပြီး ၁ နာရီအတွင်း နို့ဦးရည် (Colostrum) စတိုက်ပါ။ မိခင်နို့ တစ်မျိုးတည်းသာ (Exclusive Breastfeeding) တစ်နေ့ ၈–၁၂ ကြိမ် တိုက်ပါ။ ရေ၊ ပျားရည်နှင့် အခြားအရည် လုံးဝမတိုက်ရပါ။',
    feedEn: 'Initiate breastfeeding within 1 hr (Colostrum). Exclusive breastfeeding 8–12 times/day. Do NOT give water, honey, or other fluids.',
    play: 'ကလေးမျက်နှာနှင့် ၈–၁၂ လက်မအကွာမှ မျက်လုံးချင်းဆုံ၍ ညင်သာစွာ စကားပြောပေးပါ။ အသားချင်းထိတွေ့မှု (Skin-to-Skin) များများပေးပြီး နိုးနေချိန် တစ်နေ့ ၂–၃ ကြိမ် (တစ်ကြိမ် ၃–၅ မိနစ်) မှောက်လျက်လေ့ကျင့်ခန်း (Tummy Time) စတင်ပါ။',
    playEn: 'Make eye contact 8–12 inches away, speak softly, practice daily Skin-to-Skin contact, and begin supervised Tummy Time 2–3 times/day (3–5 mins each).',
    safety: 'ချက်ကြိုးခြောက်သည်အထိ သန့်ရှင်းခြောက်သွေ့အောင် ထားပါ (မည်သည့်အမှုန့်မျှ မသိပ်ပါနှင့်)။ အိပ်ရာထဲတွင် ခေါင်းအုံးအမြင့်၊ စောင်အထူနှင့် အရုပ်များ မထားပါနှင့်။ မွေးစ BCG နှင့် HepB ကာကွယ်ဆေး ထိုးနှံပါ။',
    safetyEn: 'Keep umbilical cord stump clean and dry (apply no powders). Keep crib free of pillows, loose blankets, and toys. Complete birth BCG & HepB vaccines.',
    redFlag: 'ကိုယ်အပူချိန် 100.4°F (38°C) အထက်တက်ခြင်း၊ ကိုယ်အေးစက်ခြင်း၊ နို့မစို့နိုင်ခြင်း၊ မွေးပြီး ၂၄ နာရီအတွင်း အသားဝါခြင်း သို့မဟုတ် တစ်နေ့ ဆီး ၆ ကြိမ်အောက် နည်းခြင်း ဖြစ်ပါက ဆေးရုံအမြန်ပြပါ။',
    redFlagEn: 'Seek urgent care if temp ≥ 38°C (100.4°F) or < 36.5°C, poor feeding, jaundice within 24 hrs of birth, or fewer than 6 wet diapers/day.'
  },
  {
    minM: 1, maxM: 3,
    title: 'အသက် ၁ လ – ၃ လ (1–3 Months)',
    titleEn: 'Infant (1–3 Months)',
    sleep: 'တစ်နေ့ ၁၄–၁၆ နာရီ (ညဘက် ဆက်တိုက်အိပ်ချိန် ၄–၅ နာရီခန့် စတင်ရရှိလာပါမည်)။ နိုးနေနိုင်ချိန် (Wake Window) ၆၀–၉၀ မိနစ်ခန့်သာ ရှိသဖြင့် မျက်လုံးပွတ်/သမ်းလျှင် ချက်ချင်းသိပ်ပါ။',
    sleepEn: '14–16 hrs/day (longer 4–5 hr night stretches begin). Wake window is 60–90 mins; put down at early sleepy cues.',
    feed: 'မိခင်နို့ သို့မဟုတ် ဖော်မြူလာနို့ တစ်ကြိမ်လျှင် 90–120 ml ခန့် (တစ်နေ့ ၇–၉ ကြိမ်) တိုက်ကျွေးပါ။ နို့တိုက်ပြီးတိုင်း ကျောလေးပုတ်၍ လေထုတ်ပေးပါ (Burping)။',
    feedEn: 'Breastmilk or formula 90–120 ml per feed (7–9 times/day). Always burp baby upright after feeds.',
    play: 'နေ့စဉ် Tummy Time ကို တစ်နေ့ ၁၀–၁၅ မိနစ်ခန့် တိုးပေးပါ။ အဖြူအမည်း/အရောင်တောက်သော အရုပ်လေးများ ဘယ်/ညာ ရွှေ့ပြကစားခြင်းနှင့် ပြုံးပြစကားပြောခြင်း (Social Smile) ပြုလုပ်ပါ။',
    playEn: 'Increase supervised Tummy Time to 10–15 mins/day; track high-contrast toys side-to-side and encourage social smiling and cooing.',
    safety: 'ကလေးကို ကုတင်/ဆိုဖာပေါ်တွင် တစ်ယောက်တည်း လုံးဝမထားခဲ့ပါနှင့်။ အသက် ၂ လပြည့် ကာကွယ်ဆေး (Penta-1, OPV-1, PCV-1, Rota-1) မပျက်မကွက် ထိုးနှံပါ။',
    safetyEn: 'Never leave baby unattended on beds/sofas. Complete 2-month immunizations (Penta-1, OPV-1, PCV-1, Rota-1) on schedule.',
    redFlag: 'အသံကျယ်လောင်သော်လည်း တုံ့ပြန်မှုမရှိခြင်း၊ ၂ လကျော်သည်အထိ မျက်လုံးချင်း မဆုံ/မပြုံးပြခြင်း၊ ကိုယ်လက်ပျော့ခွေလွန်းခြင်း ရှိပါက ဆရာဝန်ပြပါ။',
    redFlagEn: 'Consult a doctor if baby does not respond to loud sounds, avoids eye contact/smiling by 2 months, or feels unusually floppy.'
  },
  {
    minM: 3, maxM: 6,
    title: 'အသက် ၃ လ – ၆ လ (3–6 Months)',
    titleEn: 'Infant (3–6 Months)',
    sleep: 'တစ်နေ့ ၁၂–၁၅ နာရီ (နေ့ခင်း ၃ ကြိမ်ခန့် တစ်ရေးအိပ် + ညအိပ်ချိန် ပိုမှန်လာပါမည်)။ ၄ လဝန်းကျင်တွင် အိပ်စက်မှုပုံစံ ပြောင်းလဲခြင်း (4-Month Sleep Regression) ခေတ္တဖြစ်တတ်ပါသည်။',
    sleepEn: '12–15 hrs/day (3 daytime naps + steadier nighttime sleep). Temporary 4-month sleep regression is normal.',
    feed: 'မိခင်နို့ တစ်မျိုးတည်းသာ ဆက်တိုက်ပါ (တစ်ကြိမ် 120–180 ml ခန့်)။ ၆ လမပြည့်မီ ဖြည့်စွက်စာ စောမကျွေးသင့်သေးပါ (ခေါင်းခိုင်ခြင်း၊ မှီမပါဘဲ ထိုင်နိုင်ခြင်း၊ လျှာဖြင့် ပြန်မတွန်းထုတ်ခြင်း စသည့် အဆင်သင့်လက္ခဏာများ စောင့်ကြည့်ပါ)။',
    feedEn: 'Continue exclusive milk feeds (120–180 ml/feed). Wait until 6 months before solids (watch for head control, sitting with support, and loss of tongue-thrust reflex).',
    play: 'Tummy Time ကို တစ်နေ့ စုစုပေါင်း မိနစ် ၂၀–၃၀ အထိ တိုးပေးပါ။ ခြူသံမြည်သော အရုပ်များ လှမ်းကိုင်စေခြင်း၊ ပက်လက်မှ မှောက်လျက် လှိမ့်စေခြင်းနှင့် မှန်ထဲကြည့်စေခြင်း လေ့ကျင့်ပါ။',
    playEn: 'Increase Tummy Time to 20–30 mins/day; offer rattles to grasp, encourage rolling both ways, and let baby look in a baby-safe mirror.',
    safety: 'ကလေး စတင်လှိမ့်တတ်ပြီဖြစ်၍ အိပ်ရာဘေး အကာအရံများ စစ်ဆေးပါ (Swaddle အနှီးထုပ်ခြင်းကို ရပ်တန့်ပါ)။ ပါးစပ်ထဲ ဝင်နိုင်သော အရုပ်အသေးလေးများ ဖယ်ရှားထားပါ။ ၄ လ ကာကွယ်ဆေး ထိုးပါ။',
    safetyEn: 'Stop swaddling once baby shows signs of rolling; use crib rails and remove small choking hazards. Complete 4-month vaccines.',
    redFlag: '၄ လကျော်သည်အထိ ခေါင်းမထောင်နိုင်ခြင်း သို့မဟုတ် အရာဝတ္ထုများကို လက်ဖြင့် လှမ်းမကိုင်ခြင်း ရှိပါက စစ်ဆေးပါ။',
    redFlagEn: 'Have baby evaluated if unable to hold head steady by 4 months or not reaching for objects.'
  },
  {
    minM: 6, maxM: 9,
    title: 'အသက် ၆ လ – ၉ လ (6–9 Months)',
    titleEn: 'Crawler Stage (6–9 Months)',
    sleep: 'တစ်နေ့ ၁၂–၁၄ နာရီ (နေ့ခင်း ၂ ကြိမ် တစ်ရေးအိပ် - မနက်ပိုင်း နှင့် နေ့လယ်ပိုင်း)။ ခွဲခွာရမှာ ကြောက်စိတ် (Separation Anxiety) စတင်တတ်၍ အိပ်ရာဝင်ချိန် ပုံမှန်ထားပေးပါ။',
    sleepEn: '12–14 hrs/day (2 consistent naps: morning and afternoon). Separation anxiety may start—keep bedtime routines predictable.',
    feed: 'မိခင်နို့အပြင် ဖြည့်စွက်စာ တစ်နေ့ ၂–၃ ကြိမ် စတင်ကျွေးပါ။ သံဓာတ်ကြွယ်ဝသော အစားအစာများ (အသား/ငါး ကြိတ်ချေ၊ ကြက်ဥအနှစ်၊ ပဲအမျိုးမျိုး၊ ဆန်ပြုတ်ပျော့ပျော့၊ ရွှေဖရုံသီး) ဦးစားပေးကျွေးပါ။ အစားအစာအသစ် တစ်မျိုးစီကို ၃ ရက်ခြား စမ်းကျွေးပါ။ ပျားရည်၊ ဆား၊ သကြား လုံးဝမထည့်ပါနှင့်။',
    feedEn: 'Start solids 2–3x/day alongside milk, prioritizing iron-rich foods (pureed meat/fish, egg yolk, lentils, fortified porridge). Introduce new foods one at a time over 3 days. No honey, salt, or sugar.',
    play: 'မှီစရာမလိုဘဲ ထိုင်နိုင်အောင် လေ့ကျင့်ပေးပါ။ မျက်နှာဖုံးကွယ်တမ်း (Peek-a-boo) ကစားခြင်း၊ အတုံးလေးများ လက်တစ်ဖက်မှ တစ်ဖက်သို့ ပြောင်းကိုင်စေခြင်းနှင့် စကားသံတုပခြင်း (Babbling) ပြုလုပ်ပါ။',
    playEn: 'Practice unsupported sitting, play Peek-a-boo, transfer blocks hand-to-hand, and respond to baby’s babbling ("ba-ba", "ma-ma").',
    safety: 'လေးဖက်ထောက်သွားနိုင်ပြီဖြစ်၍ ပလပ်ပေါက်အဖုံးများ တပ်ဆင်ပါ၊ ကြမ်းပြင်ပေါ်ရှိ အမှိုက်၊ ဓာတ်ခဲအသေးနှင့် အစေ့အဆန်များ ရှင်းလင်းထားပါ။ သွားစပေါက်လာပါက ရေစိုဝတ်သန့်သန့်ဖြင့် သွားဖုံး/သွားလေးများကို တိုက်ပေးပါ။',
    safetyEn: 'Cover electrical outlets and keep floors clear of coins, button batteries, and small items. Wipe emerging teeth gently with a clean damp cloth.',
    redFlag: 'အစားအစာအသစ် ကျွေးပြီး အနီစက်ထွက်ခြင်း၊ နှုတ်ခမ်းရောင်ခြင်း သို့မဟုတ် အဆက်မပြတ် အန်ခြင်း ဖြစ်ပါက ဆေးခန်းပြပါ။ ၉ လအထိ မှီမပါဘဲ မထိုင်နိုင်ပါက စစ်ဆေးပါ။',
    redFlagEn: 'Watch for food allergy signs (hives, lip swelling, repeated vomiting). Consult a doctor if unable to sit without support by 9 months.'
  },
  {
    minM: 9, maxM: 12,
    title: 'အသက် ၉ လ – ၁၂ လ (9–12 Months)',
    titleEn: 'Cruiser Stage (9–12 Months)',
    sleep: 'တစ်နေ့ ၁၂–၁၄ နာရီ (ညအိပ်ချိန် ၁၀–၁၁ နာရီ + နေ့ခင်း ၂ ကြိမ် တစ်ရေးအိပ်)။',
    sleepEn: '12–14 hrs/day (10–11 hrs at night + 2 daytime naps).',
    feed: 'ဖြည့်စွက်စာ တစ်နေ့ ၃ ကြိမ် + သရေစာ ၁–၂ ကြိမ် ကျွေးပါ။ လက်မနှင့် လက်ညှိုးသုံး၍ ကိုယ်တိုင်ကောက်စားနိုင်သော (Finger Foods / Pincer Grasp) အသီးပျော့ပျော့၊ ထမင်းပျော့ပျော့လေးများ ပေးပါ။ အစာစားချိန် ရေကျက်အေးကို ခွက်အဖွင့် (Open Cup) ဖြင့် စတင်သောက်ကျင့်ပေးပါ။',
    feedEn: '3 solid meals + 1–2 healthy snacks/day. Offer soft finger foods to develop pincer grasp and practice drinking water from an open cup.',
    play: 'ပရိဘောဂများကို ကိုင်၍ မတ်တပ်ရပ်ခြင်း (Cruising)၊ လက်ခုပ်တီးခြင်း၊ တာ့တာပြခြင်း၊ ခွက်ထဲသို့ အတုံးလေးများ ထည့်ခြင်း/ထုတ်ခြင်းနှင့် စာအုပ်အထူလေးများ လှန်ကြည့်ခြင်း ကစားပေးပါ။',
    playEn: 'Encourage cruising along furniture, clapping, waving bye-bye, putting blocks in/out of containers, and turning board book pages.',
    safety: 'စားပွဲထောင့်ချွန်များတွင် အကာတပ်ပါ၊ မီးဖိုချောင်နှင့် လှေကားထိပ်များတွင် အကာအရံတံခါး (Safety Gate) တပ်ဆင်ပါ။ ဘီးတပ်လမ်းလျှောက်လှည်း (Baby Walker) အသုံးမပြုပါနှင့်။ ၉ လ ကာကွယ်ဆေး (MR-1, JE) ထိုးနှံပါ။',
    safetyEn: 'Pad sharp table corners, install safety gates at stairs/kitchen, and avoid wheeled baby walkers. Complete 9-month vaccines (MR-1, JE).',
    redFlag: 'နာမည်ခေါ်သော်လည်း လှည့်မကြည့်ခြင်း၊ လက်ညှိုးထိုးမပြတတ်ခြင်း၊ ကိုယ်အလေးချိန် မတိုးဘဲ လျော့ကျလာခြင်း ရှိပါက ဆရာဝန်နှင့် တိုင်ပင်ပါ။',
    redFlagEn: 'Consult a pediatrician if baby does not respond to their name, does not point/gesture, or shows poor weight gain.'
  },
  {
    minM: 12, maxM: 18,
    title: 'အသက် ၁ နှစ် – ၁ နှစ်ခွဲ (12–18 Months)',
    titleEn: 'Early Toddler (12–18 Months)',
    sleep: 'တစ်နေ့ ၁၁–၁၄ နာရီ (နေ့ခင်း တစ်ရေးအိပ်ချိန်ကို နေ့လယ်ပိုင်း ၁ ကြိမ်တည်း ၁.၅–၂.၅ နာရီခန့်သို့ ပြောင်းလဲလာပါမည်)။',
    sleepEn: '11–14 hrs/day (transitions to 1 afternoon nap of 1.5–2.5 hrs).',
    feed: 'မိသားစု ထမင်းဟင်း (အစပ်နှင့် ဆီလျှော့၍) တစ်နေ့ ၃ ကြိမ် + သရေစာ ၂ ကြိမ် စားသုံးနိုင်ပါပြီ။ နွားနို့စစ်စစ် (Whole Milk) နှင့် ရေကို ခွက်ဖြင့် တိုက်ကျွေးပါ (နို့ဘူးကို ဖြည်းဖြည်းချင်း ဖြတ်ပါ)။',
    feedEn: 'Family meals (low spice/salt) 3x/day + 2 snacks. Serve whole cow’s milk and water in a cup and begin weaning off bottles.',
    play: 'လမ်းစလျှောက်ခြင်း၊ ဘောလုံးလှိမ့်ကစားခြင်း၊ အတုံး ၂–၃ တုံး ထပ်ဆင့်ခြင်း၊ ဇွန်းဖြင့် ကိုယ်တိုင်ခပ်စားကျင့်ခြင်းနှင့် ခန္ဓာကိုယ်အစိတ်အပိုင်းများ လက်ညှိုးထိုးပြခြင်း လေ့ကျင့်ပါ။',
    playEn: 'Practice walking, rolling a ball, stacking 2–3 blocks, self-feeding with a spoon, and pointing to body parts.',
    safety: 'ရေပုံး၊ ရေကန်များအနီး ကလေးတစ်ယောက်တည်း မထားပါနှင့်။ ဆေးဝါးနှင့် အိမ်သုံးဓာတုပစ္စည်းများကို သော့ခတ်သိမ်းဆည်းပါ။ သွားစပေါက်ပြီဖြစ်၍ ဆန်စေ့ခန့် ဖလိုရိုက်သွားတိုက်ဆေးဖြင့် မနက်/ည သွားတိုက်ပေးပါ။',
    safetyEn: 'Never leave toddlers near water buckets/tubs unattended; lock away medicines/cleaners. Brush teeth twice daily with a rice-grain smear of fluoride toothpaste.',
    redFlag: '၁၈ လပြည့်သည်အထိ လမ်းမလျှောက်နိုင်သေးခြင်း၊ အဓိပ္ပာယ်ရှိသော စကားလုံး ၃–၅ လုံးမျှ မပြောနိုင်သေးခြင်း သို့မဟုတ် တတ်ပြီးသား စွမ်းရည်များ ပြန်ပျောက်သွားခြင်း ရှိပါက စစ်ဆေးပါ။',
    redFlagEn: 'Evaluate if not walking independently by 18 months, using fewer than 3–5 words, or losing previously acquired skills.'
  },
  {
    minM: 18, maxM: 24,
    title: 'အသက် ၁ နှစ်ခွဲ – ၂ နှစ် (18–24 Months)',
    titleEn: 'Active Toddler (18–24 Months)',
    sleep: 'တစ်နေ့ ၁၁–၁၄ နာရီ (ညအိပ်ရာဝင်ချိန် ပုံမှန်သတ်မှတ်ပြီး သွားတိုက်ခြင်း၊ ပုံပြင်ဖတ်ပြခြင်းဖြင့် သိပ်ပါ)။',
    sleepEn: '11–14 hrs/day (consistent bedtime routine with toothbrushing and storybooks).',
    feed: 'အသား၊ ငါး၊ ဥ၊ ပဲ၊ အသီးအရွက် မျှတအောင် ကျွေးပါ။ အစာစားနည်းလာတတ်သော်လည်း အတင်းအကျပ် မကျွေးဘဲ အာဟာရရှိသော အစာပမာဏ နည်းနည်းစီ မကြာခဏ ကျွေးပါ။ အချိုရည်နှင့် အသင့်စား မုန့်ထုပ်များ ရှောင်ပါ။',
    feedEn: 'Balanced diet of protein, veggies, fruits, and grains. Appetite may fluctuate—offer small healthy portions without force-feeding; avoid sugary drinks.',
    play: 'ပြေးလွှားခြင်း၊ ဘောလုံးကန်ခြင်း၊ စာရွက်ပေါ်တွင် ခဲတံဖြင့် ခြစ်ဆွဲခြင်း၊ ဟန်ဆောင်ကစားခြင်း (Pretend Play) နှင့် စကားလုံး ၂ လုံးတွဲ (ဥပမာ - "မေမေ ရေ") ပြောတတ်အောင် သင်ပေးပါ။',
    playEn: 'Encourage running, kicking a ball, scribbling with crayons, pretend play, and combining 2-word phrases.',
    safety: 'ဖုန်း/တီဗီ (Screen Time) ကို တတ်နိုင်သမျှ ရှောင်ကြဉ်ပါ (၂ နှစ်အောက် ကလေးများအတွက် Screen Time မသင့်တော်ပါ)။ စိတ်ဆိုးဂျီကျချိန် (Tantrums) စိတ်ရှည်စွာ နှစ်သိမ့်ပေးပါ။',
    safetyEn: 'Avoid screen time under age 2; prioritize interactive play and outdoor movement. Stay calm and supportive during toddler tantrums.',
    redFlag: 'မျက်လုံးချင်း မဆုံခြင်း၊ အခြားသူများနှင့် မဆက်ဆံဘဲ တစ်ယောက်တည်း နေလွန်းခြင်း၊ စကားလုံး ၂ လုံးတွဲ မပြောနိုင်သေးခြင်း ရှိပါက ဆရာဝန်ပြပါ (၁၈–၂၄ လ Autism Screening စစ်ဆေးသင့်သည်)။',
    redFlagEn: 'Seek developmental check (18–24 mo autism screening) if avoiding eye contact, not using 2-word phrases by age 2, or showing minimal social interaction.'
  },
  {
    minM: 24, maxM: 60,
    title: 'အသက် ၂ နှစ် – ၅ နှစ် (2–5 Years Preschool)',
    titleEn: 'Preschooler (2–5 Years)',
    sleep: 'တစ်နေ့ ၁၀–၁၃ နာရီ (ညဘက် ၁၀–၁၁ နာရီခန့် ကောင်းစွာ အိပ်စက်ရန် လိုအပ်ပါသည်)။',
    sleepEn: '10–13 hrs/day (including 10–11 hrs of uninterrupted night sleep).',
    feed: 'မိသားစုနှင့်အတူ ထမင်းဝိုင်းတွင် ကိုယ်တိုင်ဇွန်းဖြင့် စားသုံးစေပါ။ နေ့စဉ် အသီးအရွက်၊ ပရိုတင်းနှင့် ရေလုံလောက်စွာ တိုက်ကျွေးပါ။',
    feedEn: 'Encourage independent eating with a spoon at family mealtimes with plenty of water, protein, and colorful veggies.',
    play: 'အရောင်နှင့် ပုံသဏ္ဌာန် ခွဲခြားခြင်း၊ ပုံပြင်ပြန်ပြောခိုင်းခြင်း၊ အိမ်သာတက်ကျင့်ပေးခြင်း (Potty Training) နှင့် အခြားကလေးများနှင့် အတူတကွ မျှဝေကစားခြင်း (Cooperative Play) လေ့ကျင့်ပါ။',
    playEn: 'Practice sorting colors/shapes, storytelling, potty training readiness, tricycles, and cooperative play with peers.',
    safety: 'မနက်/ည ဖလိုရိုက်ပါသော ကလေးသွားတိုက်ဆေး (ပဲစေ့ခန့်) ဖြင့် သွားတိုက်ပေးပါ။ လမ်းဖြတ်ကူးရာတွင် လက်ကိုမြဲမြဲဆွဲထားပါ။ ဖုန်း/တီဗီ ကြည့်ချိန်ကို တစ်နေ့ ၁ နာရီထက် မပိုစေရပါ။',
    safetyEn: 'Brush teeth twice daily with a pea-sized amount of fluoride toothpaste; hold hands near traffic; limit quality screen time to ≤ 1 hr/day.',
    redFlag: 'စကားပြောရာတွင် မိသားစုပင် နားမလည်နိုင်လောက်အောင် မပီသလွန်းခြင်း၊ အမြင်အာရုံ သို့မဟုတ် အကြားအာရုံ အားနည်းသည့် လက္ခဏာများ ရှိပါက စစ်ဆေးပါ။',
    redFlagEn: 'Have speech, vision, or hearing evaluated if speech is unclear to family or child squints/struggles to hear.'
  }
];

// Primary Baby Teeth (20 deciduous teeth)
const UPPER_TEETH = [
  { id: 'ut_r5', label: 'အံ၂' }, { id: 'ut_r4', label: 'အံ၁' }, { id: 'ut_r3', label: 'စွယ်' }, { id: 'ut_r2', label: 'ဘေး' }, { id: 'ut_r1', label: 'ရှေ့' },
  { id: 'ut_l1', label: 'ရှေ့' }, { id: 'ut_l2', label: 'ဘေး' }, { id: 'ut_l3', label: 'စွယ်' }, { id: 'ut_l4', label: 'အံ၁' }, { id: 'ut_l5', label: 'အံ၂' }
];
const LOWER_TEETH = [
  { id: 'lt_r5', label: 'အံ၂' }, { id: 'lt_r4', label: 'အံ၁' }, { id: 'lt_r3', label: 'စွယ်' }, { id: 'lt_r2', label: 'ဘေး' }, { id: 'lt_r1', label: 'ရှေ့' },
  { id: 'lt_l1', label: 'ရှေ့' }, { id: 'lt_l2', label: 'ဘေး' }, { id: 'lt_l3', label: 'စွယ်' }, { id: 'lt_l4', label: 'အံ၁' }, { id: 'lt_l5', label: 'အံ၂' }
];

// WHO 2006 Child Growth Standards (median)
const WHO_WEIGHT_BOY = { 0:3.3,1:4.5,2:5.6,3:6.4,4:7.0,5:7.5,6:7.9,7:8.3,8:8.6,9:8.9,10:9.2,11:9.4,12:9.6,15:10.3,18:10.9,21:11.5,24:12.2 };
const WHO_WEIGHT_GIRL = { 0:3.2,1:4.2,2:5.1,3:5.8,4:6.4,5:6.9,6:7.3,7:7.6,8:7.9,9:8.2,10:8.5,11:8.7,12:8.9,15:9.6,18:10.2,21:10.9,24:11.5 };
const WHO_LENGTH_BOY = { 0:49.9,2:58.4,4:63.9,6:67.6,9:72.0,12:75.7,18:82.3,24:87.8 };
const WHO_LENGTH_GIRL = { 0:49.1,2:57.1,4:62.1,6:65.7,9:70.1,12:74.0,18:80.7,24:86.4 };
const WHO_HEAD_BOY = { 0:34.5,2:39.1,4:41.6,6:43.3,9:45.0,12:46.1,18:47.4,24:48.3 };
const WHO_HEAD_GIRL = { 0:33.9,2:38.3,4:40.7,6:42.2,9:43.8,12:44.9,18:46.2,24:47.2 };

// ===== Permanent Store & Settings (v19.2: IndexedDB is the primary storage) =====
function defaultStore() {
  return {
    activeChildId: null,
    children: [],
    emergencyContacts: [],
    momCareLogs: [],
    momWaterByDate: {},
    lastBackupAt: null,
    settings: { dark: false, weightUnit: 'kg', lengthUnit: 'cm', pinCode: null }
  };
}
let store = defaultStore();

function normalizeStore() {
  if (!store || typeof store !== 'object') store = defaultStore();
  if (!Array.isArray(store.children)) store.children = [];
  if (!store.settings) store.settings = { dark: false, weightUnit: 'kg', lengthUnit: 'cm', pinCode: null };
  if (!store.emergencyContacts) store.emergencyContacts = [];
  if (!store.momCareLogs) store.momCareLogs = [];
  if (!store.momWaterByDate) store.momWaterByDate = {};
  if (!store.familyHealth || typeof store.familyHealth !== 'object') {
    store.familyHealth = { fatherBlood: 'မသိရသေး', motherBlood: 'မသိရသေး', drugAllergy: '' };
  }
}

// ---- IndexedDB key/value layer (no 5 MB limit, so photos are safe) ----
const IDB_NAME = 'babycare_db';
const IDB_STORE = 'kv';
const LEGACY_LS_KEY = 'babycare_mm_store';
let idbOk = true;
let _idbPromise = null;

function idbOpen() {
  if (_idbPromise) return _idbPromise;
  _idbPromise = new Promise((resolve, reject) => {
    if (!window.indexedDB) { reject(new Error('no indexedDB')); return; }
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => { req.result.createObjectStore(IDB_STORE); };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
    req.onblocked = () => reject(new Error('idb blocked'));
  });
  return _idbPromise;
}
async function idbGet(key) {
  const db = await idbOpen();
  return new Promise((resolve, reject) => {
    const r = db.transaction(IDB_STORE, 'readonly').objectStore(IDB_STORE).get(key);
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}
async function idbSet(key, val) {
  const db = await idbOpen();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).put(val, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error || new Error('tx aborted'));
  });
}
async function idbDel(key) {
  const db = await idbOpen();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
async function idbKeys() {
  const db = await idbOpen();
  return new Promise((resolve, reject) => {
    const r = db.transaction(IDB_STORE, 'readonly').objectStore(IDB_STORE).getAllKeys();
    r.onsuccess = () => resolve(r.result || []);
    r.onerror = () => reject(r.error);
  });
}

// v19.0/19.1 used a second, separate IndexedDB as a "mirror". It is only READ here (once) for migration.
function readLegacyMirror() {
  return new Promise((resolve) => {
    if (!window.indexedDB) return resolve(null);
    let req;
    try { req = indexedDB.open('YinthwayDB_v18', 1); } catch (e) { return resolve(null); }
    req.onupgradeneeded = () => { try { req.transaction.abort(); } catch (e) {} };
    req.onerror = () => resolve(null);
    req.onsuccess = () => {
      try {
        const db = req.result;
        if (!db.objectStoreNames.contains('kv_store')) { db.close(); return resolve(null); }
        const g = db.transaction('kv_store', 'readonly').objectStore('kv_store').get('main_store');
        g.onsuccess = () => { db.close(); resolve(g.result || null); };
        g.onerror = () => { db.close(); resolve(null); };
      } catch (e) { resolve(null); }
    };
  });
}

// Loads the store from IndexedDB. First run on the new storage: migrate from the old
// localStorage copy and/or the old mirror DB (whichever holds more data), verify, then clean up.
async function loadStore() {
  try {
    const raw = await idbGet('store');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.children)) { store = parsed; normalizeStore(); return; }
    }
  } catch (e) { idbOk = false; }

  let ls = null;
  try { const raw = localStorage.getItem(LEGACY_LS_KEY); if (raw) ls = JSON.parse(raw); } catch (e) {}
  let mirror = null;
  try { mirror = await readLegacyMirror(); } catch (e) {}
  const cands = [ls, mirror].filter(c => c && typeof c === 'object' && Array.isArray(c.children));
  if (cands.length) {
    cands.sort((a, b) => JSON.stringify(b).length - JSON.stringify(a).length);
    store = cands[0];
    normalizeStore();
    if (idbOk) {
      try {
        await idbSet('store', JSON.stringify(store));
        const chk = JSON.parse(await idbGet('store'));
        if (chk && Array.isArray(chk.children) && chk.children.length === store.children.length) {
          try { localStorage.removeItem(LEGACY_LS_KEY); } catch (e) {} // only after the copy is verified
        }
      } catch (e) { idbOk = false; }
    }
    return;
  }
  normalizeStore();
}


// ===== Data Quality: Undo Stack for Accidental Log / Edit Mistakes =====
const _undoStack = [];
let _isRestoringUndo = false;

function pushUndoSnapshot(label = '') {
  if (_isRestoringUndo || !store) return;
  try {
    _undoStack.push({
      label,
      snapshot: JSON.stringify(store),
      at: Date.now()
    });
    if (_undoStack.length > 15) _undoStack.shift();
    updateUndoButtonsUI();
  } catch (e) {}
}

function updateUndoButtonsUI() {
  const hasUndo = _undoStack.length > 0;
  ['undoLastActionBtn', 'undoDailyHeaderBtn'].forEach(id => {
    const btn = document.getElementById(id);
    if (btn) btn.style.display = hasUndo ? 'inline-block' : 'none';
  });
}

function undoLastStoreAction() {
  if (_undoStack.length === 0) {
    if (typeof showToast === 'function') showToast('ℹ️ နောက်ပြန်ဆုတ်စရာ မှတ်တမ်းမရှိပါ');
    return;
  }
  const last = _undoStack.pop();
  try {
    _isRestoringUndo = true;
    store = JSON.parse(last.snapshot);
    normalizeStore();
    saveStore();
    if (typeof renderAll === 'function') renderAll();
    if (typeof showToast === 'function') {
      showToast(`↩️ နောက်ဆုံးလုပ်ဆောင်ချက်${last.label ? ' (' + last.label + ')' : ''} ကို နောက်ပြန်ဆုတ်ပြီးပါပြီ`);
    }
  } catch (e) {
    console.error('Undo failed:', e);
  } finally {
    _isRestoringUndo = false;
    updateUndoButtonsUI();
  }
}

let _saveTimer = null;
function saveStore() {
  if (!idbOk) { saveStoreToLocalStorage(); return; }
  clearTimeout(_saveTimer);
  _saveTimer = setTimeout(flushStore, 120);
}
async function flushStore() {
  clearTimeout(_saveTimer);
  _saveTimer = null;
  if (!idbOk) { saveStoreToLocalStorage(); return; }
  try {
    await idbSet('store', JSON.stringify(store));
  } catch (e) {
    idbOk = false;
    saveStoreToLocalStorage();
  }
}
function saveStoreToLocalStorage() {
  try {
    localStorage.setItem(LEGACY_LS_KEY, JSON.stringify(store));
  } catch (e) {
    alert('ဖုန်း Storage ပြည့်နေပါသည်။ Backup ထုတ်ပြီး ပုံအရွယ်အစား လျှော့ပါ။');
  }
}
// Make sure a pending write is not lost when the app goes to background / closes.
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && _saveTimer) flushStore(); });
window.addEventListener('pagehide', () => { if (_saveTimer) flushStore(); });

// v19.1 fix: these state variables were referenced but their declarations were missing
let activeLibraryTab = 'recipes';
let calendarCursorDate = new Date();
let selectedCalendarDayStr = getLocalDateStr();
let tempPhotoBase64 = null;
let milestoneCardImg = null;
let activeGrowthMetric = 'weight';
let activeDailyChartMetric = 'sleep';
let toastTimeoutId = null;

// PIN Lock State
let pinEntryBuffer = '';
let pinSetupMode = false;
function showToast(msg) {
  if (navigator.vibrate) {
    try { navigator.vibrate(35); } catch (e) {}
  }
  const el = document.getElementById('toastBanner');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimeoutId);
  toastTimeoutId = setTimeout(() => {
    el.classList.remove('show');
  }, 2400);
}

function getLocalDateStr(dateObj = new Date()) {
  const offset = dateObj.getTimezoneOffset() * 60000;
  return new Date(dateObj.getTime() - offset).toISOString().split('T')[0];
}

function getLocalDateTimeStr(dateObj = new Date()) {
  const offset = dateObj.getTimezoneOffset() * 60000;
  return new Date(dateObj.getTime() - offset).toISOString().slice(0, 16);
}

// ===== 4-Digit PIN Lock Logic (SHA-256 Cryptographic Hash) =====
function checkPinOnStartup() {
  if (store.settings.pinHash || (store.settings.pinCode && store.settings.pinCode.length === 4)) {
    pinSetupMode = false;
    pinEntryBuffer = '';
    document.getElementById('pinPromptText').textContent = 'ဂဏန်း ၄ လုံး PIN နံပါတ် ရိုက်ထည့်ပါ';
    document.getElementById('pinErrorMsg').textContent = '';
    updatePinDotsUI();
    document.getElementById('pinLockOverlay').style.display = 'flex';
  }
}

function configurePinLock() {
  closeSettings();
  if (store.settings.pinHash || store.settings.pinCode) {
    if (confirm('PIN Lock ကို ပိတ်ရန် သေချာပါသလား?')) {
      store.settings.pinCode = null;
      store.settings.pinHash = null;
      store.settings.pinSalt = null;
      saveStore();
      applySettingsUI();
      applyV10DisplaySettings();
      showToast('🔓 PIN Lock ပိတ်လိုက်ပါပြီ');
    }
    return;
  }
  pinSetupMode = true;
  pinEntryBuffer = '';
  document.getElementById('pinPromptText').textContent = 'PIN Lock အသစ် (ဂဏန်း ၄ လုံး) သတ်မှတ်ပါ';
  document.getElementById('pinErrorMsg').textContent = '';
  updatePinDotsUI();
  document.getElementById('pinLockOverlay').style.display = 'flex';
}

function pressPinKey(digit) {
  if (pinEntryBuffer.length >= 4) return;
  if (!pinSetupMode) {
    const waitMs = (store.settings.pinLockUntil || 0) - Date.now();
    if (waitMs > 0) {
      document.getElementById('pinErrorMsg').textContent = '⏳ PIN အကြိမ်များစွာ မှားထားပါသည် — ' + Math.ceil(waitMs / 1000) + ' စက္ကန့်စောင့်ပါ';
      return;
    }
  }
  pinEntryBuffer += digit;
  updatePinDotsUI();

  if (pinEntryBuffer.length === 4) {
    setTimeout(async () => {
      const enteredHash = await hashPinSHA256(pinEntryBuffer);
      if (pinSetupMode) {
        if (window.crypto && crypto.getRandomValues) {
          store.settings.pinSalt = Array.from(crypto.getRandomValues(new Uint8Array(16))).map(b => b.toString(16).padStart(2, '0')).join('');
        }
        const saltedHash = await hashPinSHA256(pinEntryBuffer);
        store.settings.pinHash = saltedHash;
        store.settings.pinCode = null;
        saveStore();
        applySettingsUI();
        applyV10DisplaySettings();
        document.getElementById('pinLockOverlay').style.display = 'none';
        showToast('🔒 SHA-256 Encrypted PIN Lock ဖွင့်ပြီးပါပြီ');
      } else {
        const legacyMatch = store.settings.pinCode && pinEntryBuffer === store.settings.pinCode;
        const hashMatch = store.settings.pinHash && enteredHash === store.settings.pinHash;
        if (hashMatch || legacyMatch) {
          store.settings.pinFails = 0;
          store.settings.pinLockUntil = 0;
          if (legacyMatch || !store.settings.pinSalt) {
            // upgrade old plain / unsalted PIN to a per-install salted hash
            if (window.crypto && crypto.getRandomValues) {
              store.settings.pinSalt = Array.from(crypto.getRandomValues(new Uint8Array(16))).map(b => b.toString(16).padStart(2, '0')).join('');
            }
            store.settings.pinHash = await hashPinSHA256(pinEntryBuffer);
            store.settings.pinCode = null;
          }
          saveStore();
          document.getElementById('pinLockOverlay').style.display = 'none';
        } else {
          store.settings.pinFails = (store.settings.pinFails || 0) + 1;
          if (store.settings.pinFails >= 5) {
            const secs = Math.min(300, 30 * Math.pow(2, Math.floor(store.settings.pinFails / 5) - 1));
            store.settings.pinLockUntil = Date.now() + secs * 1000;
          }
          saveStore();
          document.getElementById('pinErrorMsg').textContent = '❌ PIN နံပါတ် မှားယွင်းနေပါသည်';
          pinEntryBuffer = '';
          updatePinDotsUI();
        }
      }
    }, 120);
  }
}

function clearPinInput() {
  pinEntryBuffer = '';
  document.getElementById('pinErrorMsg').textContent = '';
  updatePinDotsUI();
}

function backspacePinInput() {
  pinEntryBuffer = pinEntryBuffer.slice(0, -1);
  updatePinDotsUI();
}

function updatePinDotsUI() {
  const spans = document.querySelectorAll('#pinDotsDisplay span');
  spans.forEach((sp, idx) => {
    sp.classList.toggle('filled', idx < pinEntryBuffer.length);
  });
}

function applySettingsUI() {
  const s = store.settings;
  document.body.classList.toggle('dark', !!s.dark);
  const darkToggle = document.getElementById('darkToggle');
  if (darkToggle) darkToggle.checked = !!s.dark;

  const pinBtn = document.getElementById('pinSettingBtn');
  if (pinBtn) {
    pinBtn.textContent = s.pinCode ? 'ဖွင့်ထားသည် (ပိတ်ရန်)' : 'ဖွင့်မည်';
    pinBtn.style.background = s.pinCode ? 'var(--success)' : 'var(--primary)';
  }

  document.getElementById('unitKg')?.classList.toggle('active', s.weightUnit === 'kg');
  document.getElementById('unitLb')?.classList.toggle('active', s.weightUnit === 'lb');
  document.getElementById('unitCm')?.classList.toggle('active', s.lengthUnit === 'cm');
  document.getElementById('unitIn')?.classList.toggle('active', s.lengthUnit === 'in');

  const elW = document.getElementById('lblWeight');
  const elH = document.getElementById('lblHeight');
  const elHd = document.getElementById('lblHead');
  if (elW) elW.textContent = s.weightUnit === 'lb' ? 'ကိုယ်အလေးချိန် (lb)' : 'ကိုယ်အလေးချိန် (kg)';
  if (elH) elH.textContent = s.lengthUnit === 'in' ? 'အရပ်အမြင့် (in)' : 'အရပ်အမြင့် (cm)';
  if (elHd) elHd.textContent = s.lengthUnit === 'in' ? 'ဦးခေါင်းလုံးပတ် (in)' : 'ဦးခေါင်းလုံးပတ် (cm)';

  const backupTxt = document.getElementById('lastBackupStatusText');
  if (backupTxt) {
    backupTxt.textContent = store.lastBackupAt
      ? `နောက်ဆုံး Backup သိမ်းခဲ့သည့်ရက်: ${store.lastBackupAt}`
      : 'Backup မသိမ်းရသေးပါ (မှတ်တမ်းများ အမြဲတမ်း သိမ်းဆည်းထားပါသည်)';
  }
}

function toDisplayWeight(kg) {
  if (kg == null) return '';
  return store.settings.weightUnit === 'lb' ? +(kg * 2.20462).toFixed(2) : +kg.toFixed(2);
}
function fromInputWeight(val) {
  if (!val && val !== 0) return null;
  const n = parseFloat(val);
  if (isNaN(n)) return null;
  return store.settings.weightUnit === 'lb' ? +(n / 2.20462).toFixed(3) : n;
}
function toDisplayLength(cm) {
  if (cm == null) return '';
  return store.settings.lengthUnit === 'in' ? +(cm / 2.54).toFixed(1) : +cm.toFixed(1);
}
function fromInputLength(val) {
  if (!val && val !== 0) return null;
  const n = parseFloat(val);
  if (isNaN(n)) return null;
  return store.settings.lengthUnit === 'in' ? +(n * 2.54).toFixed(2) : n;
}
function formatWeight(kg) {
  if (kg == null) return '-';
  return store.settings.weightUnit === 'lb' ? `${toDisplayWeight(kg)} lb` : `${(+kg).toFixed(2)} kg`;
}
function formatLength(cm) {
  if (cm == null) return '-';
  return store.settings.lengthUnit === 'in' ? `${toDisplayLength(cm)} in` : `${(+cm).toFixed(1)} cm`;
}


