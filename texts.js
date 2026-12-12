// Everything the page says, in both languages. A value that is a function gets what it
// needs to say, with numbers already written in the language's own digits.

const times = { ar: new Intl.PluralRules('ar'), en: new Intl.PluralRules('en') };

export const LANGUAGES = { ar: 'rtl', en: 'ltr' };

/** 1234 as ١٬٢٣٤ or 1,234. */
export const number = (value, language) => value.toLocaleString(language === 'ar' ? 'ar-u-nu-arab' : 'en');

/** The number someone typed, in Arabic, Persian or Latin digits. 0 if there is none. */
export function readNumber(text) {
  const plain = text.replace(/[\u0660-\u0669\u06f0-\u06f9]/g, (digit) => digit.charCodeAt(0) & 15);
  return Number(plain.replace(/\D/g, ''));
}

export const TEXTS = {
  ar: {
    title: 'عدّاد الذكر',
    otherLanguage: 'English',
    navCounter: 'العدّاد',
    navMine: 'أذكاري',
    navToday: 'أذكار اليوم',

    start: 'ابدأ الاستماع',
    stop: 'أوقف الاستماع',
    plus: 'زد واحدة',
    minus: 'أنقص واحدة',
    tap: 'اضغط الدائرة لتعدّ بيدك',
    reset: 'ابدأ من الصفر',
    ofGoal: (goal) => `من ${goal}`,
    goalReached: (goal) => `بلغتَ ${goal}`,
    monthGoal: (count, goal) => `${count} من ${goal} هذا الشهر`,
    monthGoalReached: (goal) => `بلغتَ ${goal} هذا الشهر`,
    today: (count) => `اليوم ${count}`,
    inMonth: (month, count) => `في ${month}: ${count}`,

    starting: 'يجري تشغيل الميكروفون…',
    listening: 'أستمع إليك. قل الذكر.',
    finishing: 'أُكمل عدّ ما قلتَه…',
    stopped: 'اضغط الدائرة لتعدّ بيدك، أو ابدأ الاستماع.',
    offline: 'تعذّر الوصول إلى خدمة الكلام. تجري المحاولة من جديد.',
    stillOffline: 'ما زال الوصول إلى خدمة الكلام متعذّرا. تحقق من الإنترنت، أو جرّب نافذة تصفح خفي، فقد يحجبها VPN أو إضافة في المتصفح.',
    blocked: 'الميكروفون محجوب. اسمح به لهذه الصفحة من شريط العنوان ثم حاول من جديد.',
    notHere: 'هذا المتصفح لا يسمح بالتعرف على الكلام هنا. جرّب Google Chrome.',
    noMicrophone: 'لم يُعثر على ميكروفون.',
    muted: 'لا يصل أي صوت من الميكروفون. تأكد أنه غير مكتوم، وأن المتصفح يستعمل الميكروفون الصحيح.',
    noSound: 'تعذّر تشغيل الصوت. أعد تحميل الصفحة ثم حاول من جديد.',
    noLanguage: 'خدمة الكلام في هذا المتصفح لا تعرف العربية. جرّب Google Chrome.',
    noService: 'لا توجد خدمة كلام في هذا المتصفح. انسخ العنوان وافتحه في Google Chrome نفسه.',
    unsupported: 'هذا المتصفح لا يستطيع الاستماع. افتح الصفحة في Google Chrome. وما زال بإمكانك العدّ بيدك.',

    heard: 'ما سُمع',
    heardEmpty: 'تظهر الكلمات هنا، وكل ذكر حُسب يكون ملوّنا.',

    phrases: 'أذكارك',
    phrasesNote: 'كلها تُحسب في وقت واحد، وكل عدّاد يبدأ من الصفر كل يوم عند السادسة صباحا. اضغط ذكرا لترى أيامه.',
    countIt: 'عُدّ هذا الذكر',
    edit: 'عدّل الذكر',
    save: 'احفظ',
    cancel: 'إلغاء',
    remove: 'احذف الذكر',
    removed: 'حُذف الذكر.',
    wasAdded: 'أُضيف إلى أذكارك.',
    wasReset: 'عاد العدّ إلى الصفر.',
    undo: 'تراجع',
    add: 'أضف ذكرا',
    newText: 'الذكر',
    newGoal: 'العدد المطلوب (اختياري)',
    perDay: 'في اليوم',
    perMonth: 'في الشهر',
    goalPer: 'العدد المطلوب في اليوم أم في الشهر',
    addButton: 'أضف',
    needsLetters: 'اكتب الذكر بالحروف.',
    needsNumber: 'اكتب العدد بالأرقام، أو اتركه فارغا.',
    already: 'هذا الذكر موجود في قائمتك.',
    alreadySelected: 'هذا الذكر في قائمتك، وقد اختير الآن.',
    wrongLetters: 'كتبتَ الذكر بحروف لاتينية، فلن يُحسب حين تقوله. اكتبه بالحروف العربية.',

    week: 'آخر سبعة أيام',

    recommended: 'أذكار اليوم',
    times: (count, value) => `${count} ${times.ar.select(value) === 'few' ? 'مرات' : 'مرة'}`,
    noNumber: 'ما استطعت',
    source: (name) => `المصدر: ${name}`,
    wholeQuote: 'اعرض النص كاملا',
    lessQuote: 'اعرض أقل',
    addIt: 'أضف',
    showIt: 'اعرض',
    setGoal: 'اضبط العدد',

    settings: 'الإعدادات',
    hijri: 'التاريخ الهجري اليوم، بحسب رؤية الهلال',
    isToday: (date) => `اليوم ${date}`,
    chime: 'نغمة قصيرة عند بلوغ العدد',
    done: 'تمّ',
  },

  en: {
    title: 'Dhikr counter',
    otherLanguage: 'العربية',
    navCounter: 'Counter',
    navMine: 'My dhikr',
    navToday: 'Today',

    start: 'Start listening',
    stop: 'Stop listening',
    plus: 'Add one',
    minus: 'Take one off',
    tap: 'Tap the circle to count by hand',
    reset: 'Start from 0',
    ofGoal: (goal) => `of ${goal}`,
    goalReached: (goal) => `Goal of ${goal} reached`,
    monthGoal: (count, goal) => `${count} of ${goal} this month`,
    monthGoalReached: (goal) => `Goal of ${goal} reached this month`,
    today: (count) => `Today ${count}`,
    inMonth: (month, count) => `${month}: ${count}`,

    starting: 'Starting the microphone…',
    listening: 'Listening. Say the dhikr.',
    finishing: 'Finishing what you said…',
    stopped: 'Tap the circle to count by hand, or start listening.',
    offline: 'Cannot reach the speech service. Trying again.',
    stillOffline: 'Still cannot reach the speech service. Check the internet connection, or try an Incognito window: a VPN or an extension may be blocking it.',
    blocked: 'The microphone is blocked. Allow it for this page in the address bar, then try again.',
    notHere: 'This browser does not allow speech recognition here. Try Google Chrome.',
    noMicrophone: 'No microphone was found.',
    muted: 'No sound is coming from the microphone. Check that it is not muted and that the browser uses the right one.',
    noSound: 'The sound could not be started. Reload the page and try again.',
    noLanguage: 'The speech service of this browser does not know Arabic. Try Google Chrome.',
    noService: 'This browser has no speech service. Copy the address and open it in Google Chrome itself.',
    unsupported: 'This browser cannot listen. Open this page in Google Chrome. You can still count by hand.',

    heard: 'What it heard',
    heardEmpty: 'The words appear here, with each counted dhikr marked.',

    phrases: 'Your dhikr',
    phrasesNote: 'All of them are counted at once, and every count starts from 0 at 6 in the morning each day. Tap one to see its days.',
    countIt: 'Count this one',
    edit: 'Edit the dhikr',
    save: 'Save',
    cancel: 'Cancel',
    remove: 'Remove the dhikr',
    removed: 'Dhikr removed.',
    wasAdded: 'Added to your dhikr.',
    wasReset: 'The count is back to 0.',
    undo: 'Undo',
    add: 'Add a dhikr',
    newText: 'Dhikr',
    newGoal: 'Goal (optional)',
    perDay: 'a day',
    perMonth: 'a month',
    goalPer: 'The goal is for each day or for the month',
    addButton: 'Add',
    needsLetters: 'Write the dhikr in letters.',
    needsNumber: 'Write the goal in digits, or leave it empty.',
    already: 'That dhikr is already in your list.',
    alreadySelected: 'That dhikr is already in your list. It is selected now.',
    wrongLetters: 'This is in Latin letters, so it will not count when you say it. Write it in Arabic letters.',

    week: 'Last seven days',

    recommended: 'Recommended today',
    times: (count, value) => `${count} ${times.en.select(value) === 'one' ? 'time' : 'times'}`,
    noNumber: 'As many as you can',
    source: (name) => `Source: ${name}`,
    wholeQuote: 'Show the whole text',
    lessQuote: 'Show less',
    addIt: 'Add',
    showIt: 'Show',
    setGoal: 'Set goal',

    settings: 'Settings',
    hijri: 'Today’s Hijri date, by the sighting of the moon',
    isToday: (date) => `Today is ${date}`,
    chime: 'A short chime when a goal is reached',
    done: 'Done',
  },
};
