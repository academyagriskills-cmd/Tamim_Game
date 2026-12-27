/* «المواسم والمناسبات» — Seasons & Occasions for لعبة الكشافة الجزائرية.
   8 annual seasons; each has 5 self-confirmed missions + a seasonal quiz.
   start/end are [month, day]; winter camp wraps the year end. */
window.SEASONS = [
  { id: "yennayer", icon: "❄️", color: "#0ea5e9", start: [1, 5], end: [1, 12],
    name: { ar: "يناير الأمازيغي", en: "Amazigh Yennayer" },
    desc: { ar: "رأس السنة الأمازيغية: احتفل بالتراث والطبيعة وبداية عام جديد مليء بالخير.",
            en: "Amazigh New Year: celebrate heritage, nature and a fresh year full of good." },
    badge: { ar: "شارة يناير", en: "Yennayer Badge" },
    missions: [
      { ar: "أنهِ تحدي اليوم", en: "Finish today's daily challenge" },
      { ar: "اجمع ختم ولاية جديدة من الخريطة", en: "Collect a new wilaya stamp from the map" },
      { ar: "أكمل نشاطاً عن الطبيعة أو الطقس", en: "Complete a nature or weather activity" },
      { ar: "ازرع نبتة أو اسقِ شجرة قرب بيتك", en: "Plant something or water a tree near home" },
      { ar: "تعلّم كلمة أمازيغية وعلّمها لصديق", en: "Learn an Amazigh word and teach it to a friend" }
    ] },
  { id: "ramadan", icon: "🌙", color: "#7c3aed", start: [2, 7], end: [3, 8], approx: true,
    name: { ar: "رمضان الخير", en: "Ramadan of Good" },
    desc: { ar: "شهر الصيام والخير والعطاء: ساعد غيرك واجعل كل يوم عملاً صالحاً. (التواريخ تقريبية)",
            en: "A month of fasting, kindness and giving: help others and make every day a good deed. (Dates are approximate)" },
    badge: { ar: "شارة رمضان الخير", en: "Ramadan Badge" },
    missions: [
      { ar: "أنهِ تحدي اليوم", en: "Finish today's daily challenge" },
      { ar: "ساعد في تحضير مائدة الإفطار", en: "Help prepare the iftar table" },
      { ar: "تصدّق أو شارك طعاماً مع محتاج", en: "Give charity or share food with someone in need" },
      { ar: "احفظ نشيداً كشفياً جديداً", en: "Memorize a new scout anthem" },
      { ar: "أكمل درساً في مسارك", en: "Complete a lesson on your path" }
    ] },
  { id: "scout-week", icon: "⚜️", color: "#16a34a", start: [5, 20], end: [5, 27],
    name: { ar: "أسبوع الكشاف", en: "Scout Week" },
    desc: { ar: "أسبوع الاحتفال بالكشافة: أظهر مهاراتك، البس منديلك بفخر، وادعُ صديقاً لينضم!",
            en: "A week celebrating scouting: show your skills, wear your neckerchief with pride, and invite a friend to join!" },
    badge: { ar: "شارة أسبوع الكشاف", en: "Scout Week Badge" },
    missions: [
      { ar: "أنهِ تحدي اليوم", en: "Finish today's daily challenge" },
      { ar: "أكمل نشاطاً كشفياً واربح شارته", en: "Complete a scout activity and earn its badge" },
      { ar: "غنِّ نشيد «كشاف هيّا طلق المحيّا»", en: "Sing the anthem “Kachaf Hayya”" },
      { ar: "علّم صديقاً عقدة كشفية", en: "Teach a friend a scout knot" },
      { ar: "أكمل درسين في مسارك", en: "Complete two lessons on your path" }
    ] },
  { id: "independence", icon: "🇩🇿", color: "#059669", start: [7, 1], end: [7, 5],
    name: { ar: "عيد الاستقلال", en: "Independence Day" },
    desc: { ar: "5 جويلية 1962: نحتفل باستقلال الجزائر ونفتخر بوطننا وشهدائنا الأبرار.",
            en: "5 July 1962: we celebrate Algeria's independence and honour our homeland and martyrs." },
    badge: { ar: "شارة عيد الاستقلال", en: "Independence Badge" },
    missions: [
      { ar: "غنِّ النشيد الوطني «قسماً»", en: "Sing the national anthem “Qassaman”" },
      { ar: "اجمع ختم ولاية جديدة من الخريطة", en: "Collect a new wilaya stamp from the map" },
      { ar: "أنهِ تحدي اليوم", en: "Finish today's daily challenge" },
      { ar: "ارفع علم الجزائر أو ارسمه وعلّقه", en: "Raise the Algerian flag or draw and hang it" },
      { ar: "اقرأ موضوعاً عن تاريخ الجزائر في الموسوعة", en: "Read an Algerian history topic in the encyclopedia" }
    ] },
  { id: "summer-camp", icon: "🏕️", color: "#f59e0b", start: [7, 15], end: [8, 31],
    name: { ar: "المخيم الصيفي", en: "Summer Camp" },
    desc: { ar: "موسم المخيمات والرحلات: خيمة، نار مخيم، نجوم، ومغامرات لا تُنسى مع الطليعة.",
            en: "Camp and trip season: tents, campfires, stars and unforgettable adventures with your patrol." },
    badge: { ar: "شارة المخيم الصيفي", en: "Summer Camp Badge" },
    missions: [
      { ar: "أكمل نشاط نصب الخيمة أو إشعال النار", en: "Complete the tent-pitching or fire-lighting activity" },
      { ar: "جهّز قائمة حقيبة المخيم في أدوات المخيم", en: "Prepare your camp packing list in Camp Tools" },
      { ar: "أنهِ تحدي اليوم", en: "Finish today's daily challenge" },
      { ar: "رصد النجوم ليلاً وتعرّف على كوكبة", en: "Watch the stars at night and spot a constellation" },
      { ar: "أكمل نشاطاً في الهواء الطلق", en: "Complete an outdoor activity" }
    ] },
  { id: "scout-year", icon: "🎒", color: "#2563eb", start: [9, 15], end: [10, 15],
    name: { ar: "الدخول الكشفي", en: "Scout Year Start" },
    desc: { ar: "بداية سنة كشفية جديدة: أهداف جديدة، رفاق جدد، وحماس كبير للتقدم والترقية!",
            en: "A new scout year begins: new goals, new friends and big energy to progress and get promoted!" },
    badge: { ar: "شارة الدخول الكشفي", en: "Scout Year Badge" },
    missions: [
      { ar: "أكمل درساً في مسارك", en: "Complete a lesson on your path" },
      { ar: "أنهِ تحدي اليوم", en: "Finish today's daily challenge" },
      { ar: "ضع هدفاً كشفياً لهذا العام واكتبه", en: "Set a scout goal for this year and write it down" },
      { ar: "أكمل نشاطاً جديداً لم تجربه من قبل", en: "Complete a new activity you have never tried" },
      { ar: "راجع متطلبات طريق الترقية", en: "Check your Promotion Path requirements" }
    ] },
  { id: "november", icon: "🔥", color: "#dc2626", start: [10, 29], end: [11, 1],
    name: { ar: "ذكرى نوفمبر", en: "November Anniversary" },
    desc: { ar: "1 نوفمبر 1954: ذكرى اندلاع ثورة التحرير المجيدة. نتذكر أبطالنا ونحفظ أمانتهم.",
            en: "1 November 1954: anniversary of the glorious liberation revolution. We remember our heroes." },
    badge: { ar: "شارة ذكرى نوفمبر", en: "November Badge" },
    missions: [
      { ar: "غنِّ نشيد «من جبالنا»", en: "Sing the anthem “Min Jibalina”" },
      { ar: "أنهِ تحدي اليوم", en: "Finish today's daily challenge" },
      { ar: "اقرأ موضوعاً تاريخياً في الموسوعة", en: "Read a history topic in the encyclopedia" },
      { ar: "اجمع ختم ولاية جديدة من الخريطة", en: "Collect a new wilaya stamp from the map" },
      { ar: "احكِ لعائلتك قصة بطل من أبطال الثورة", en: "Tell your family the story of a revolution hero" }
    ] },
  { id: "winter-camp", icon: "⛄", color: "#0284c7", start: [12, 15], end: [1, 15],
    name: { ar: "المخيم الشتوي", en: "Winter Camp" },
    desc: { ar: "مخيم الشتاء: دفء نار المخيم، مشروبات ساخنة، وأنشطة داخلية ممتعة مع الرفاق.",
            en: "Winter camp: warm campfire, hot drinks and fun indoor activities with friends." },
    badge: { ar: "شارة المخيم الشتوي", en: "Winter Camp Badge" },
    missions: [
      { ar: "أنهِ تحدي اليوم", en: "Finish today's daily challenge" },
      { ar: "أكمل نشاطاً حرفياً أو فنياً", en: "Complete a craft or art activity" },
      { ar: "احفظ نشيد «نار المخيم»", en: "Memorize the “Campfire” song" },
      { ar: "ساعد جاراً أو قريباً في يوم بارد", en: "Help a neighbour or relative on a cold day" },
      { ar: "أكمل درساً في مسارك", en: "Complete a lesson on your path" }
    ] }
];
