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

    start: 'ابدأ الاستماع',
    stop: 'أوقف الاستماع',
    plus: 'زد واحدة',
    minus: 'أنقص واحدة',
    tap: 'اضغط الحلقة لتعدّ بيدك',
    reset: 'ابدأ من الصفر',
    ofGoal: (goal) => `من ${goal}`,
    goalReached: (goal) => `بلغتَ ${goal}`,
    today: (count) => `اليوم ${count}`,

    starting: 'يجري تشغيل الميكروفون…',
    listening: 'أستمع إليك. قل الذكر.',
    finishing: 'أُكمل عدّ ما قلتَه…',
    stopped: '',
    offline: 'تعذّر الوصول إلى خدمة الكلام. تجري المحاولة من جديد.',
    stillOffline: 'ما زال الوصول إلى خدمة الكلام متعذّرا. تحقق من الإنترنت، أو جرّب نافذة تصفح خفي، فقد يحجبها VPN أو إضافة في المتصفح.',
    blocked: 'الميكروفون محجوب. اسمح به لهذه الصفحة من شريط العنوان ثم حاول من جديد.',
    notHere: 'هذا المتصفح لا يسمح بالتعرف على الكلام هنا. جرّب Google Chrome.',
    noMicrophone: 'لم يُعثر على ميكروفون.',
    muted: 'لا يصل أي صوت من الميكروفون. تأكد أنه غير مكتوم، وأن المتصفح يستعمل الميكروفون الصحيح.',
    noSound: 'تعذّر تشغيل الصوت. أعد تحميل الصفحة ثم حاول من جديد.',
    noLanguage: 'خدمة الكلام لا تعرف هذه اللغة. اختر غيرها من الإعدادات.',
    noService: 'لا توجد خدمة كلام في هذا المتصفح. انسخ العنوان وافتحه في Google Chrome نفسه.',
    unsupported: 'هذا المتصفح لا يستطيع الاستماع. افتح الصفحة في Google Chrome. وما زال بإمكانك العدّ بيدك.',

    heard: 'ما سُمع',
    heardEmpty: 'تظهر الكلمات هنا، وكل ذكر حُسب يكون ملوّنا.',

    phrases: 'أذكارك',
    phrasesNote: 'كلها تُحسب في وقت واحد. قل أيا منها فيزيد عدّه وحده.',
    renews: 'يبدأ من الصفر كل يوم',
    edit: 'عدّل الذكر',
    save: 'احفظ',
    remove: 'احذف الذكر',
    removed: 'حُذف الذكر.',
    wasAdded: 'أُضيف إلى أذكارك.',
    wasReset: 'عاد العدّ إلى الصفر.',
    undo: 'تراجع',
    add: 'أضف ذكرا',
    newText: 'الذكر',
    newGoal: 'العدد المطلوب (اختياري)',
    newDaily: 'ابدأ من الصفر كل يوم',
    addButton: 'أضف',
    needsLetters: 'اكتب الذكر بالحروف.',
    needsNumber: 'اكتب العدد بالأرقام، أو اتركه فارغا.',
    already: 'هذا الذكر موجود في قائمتك.',
    alreadySelected: 'هذا الذكر في قائمتك، وقد اختير الآن.',
    wrongLetters: 'كتبتَ الذكر بحروف لاتينية، واللغة التي اخترتها تُكتب بالحروف العربية، فلن يُحسب. اكتبه بالعربية أو غيّر اللغة من الإعدادات.',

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
    hijri: 'التاريخ الهجري اليوم، بحسب رؤية الهلال عندك',
    isToday: (date) => `اليوم ${date}`,
    speak: 'اللغة التي تنطق بها',
    chime: 'نغمة قصيرة عند بلوغ العدد',
    privacy: 'أثناء الاستماع يرسل المتصفح صوت كلامك إلى خدمة الكلام التابعة لصانعه (Google في Chrome). أما هذه الصفحة فلا تحفظ إلا أذكارك وأعدادها، على هذا الجهاز وحده.',
  },

  en: {
    title: 'Dhikr counter',
    otherLanguage: 'العربية',

    start: 'Start listening',
    stop: 'Stop listening',
    plus: 'Add one',
    minus: 'Take one off',
    tap: 'Tap the ring to count by hand',
    reset: 'Start from 0',
    ofGoal: (goal) => `of ${goal}`,
    goalReached: (goal) => `Goal of ${goal} reached`,
    today: (count) => `Today ${count}`,

    starting: 'Starting the microphone…',
    listening: 'Listening. Say the dhikr.',
    finishing: 'Finishing what you said…',
    stopped: '',
    offline: 'Cannot reach the speech service. Trying again.',
    stillOffline: 'Still cannot reach the speech service. Check the internet connection, or try an Incognito window: a VPN or an extension may be blocking it.',
    blocked: 'The microphone is blocked. Allow it for this page in the address bar, then try again.',
    notHere: 'This browser does not allow speech recognition here. Try Google Chrome.',
    noMicrophone: 'No microphone was found.',
    muted: 'No sound is coming from the microphone. Check that it is not muted and that the browser uses the right one.',
    noSound: 'The sound could not be started. Reload the page and try again.',
    noLanguage: 'The speech service does not know this language. Choose another one in the settings.',
    noService: 'This browser has no speech service. Copy the address and open it in Google Chrome itself.',
    unsupported: 'This browser cannot listen. Open this page in Google Chrome. You can still count by hand.',

    heard: 'What it heard',
    heardEmpty: 'The words appear here, with each counted dhikr marked.',

    phrases: 'Your dhikr',
    phrasesNote: 'All of them are counted at once. Say any one and its own count goes up.',
    renews: 'Starts from 0 each day',
    edit: 'Edit the dhikr',
    save: 'Save',
    remove: 'Remove the dhikr',
    removed: 'Dhikr removed.',
    wasAdded: 'Added to your dhikr.',
    wasReset: 'The count is back to 0.',
    undo: 'Undo',
    add: 'Add a dhikr',
    newText: 'Dhikr',
    newGoal: 'Goal (optional)',
    newDaily: 'Start from 0 each day',
    addButton: 'Add',
    needsLetters: 'Write the dhikr in letters.',
    needsNumber: 'Write the goal in digits, or leave it empty.',
    already: 'That dhikr is already in your list.',
    alreadySelected: 'That dhikr is already in your list. It is selected now.',
    wrongLetters: 'This is in Latin letters, but the language you chose is written in Arabic letters, so it will never count. Write it in Arabic letters or change the language in the settings.',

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
    hijri: 'Today’s Hijri date, by the moon where you live',
    isToday: (date) => `Today is ${date}`,
    speak: 'Language you speak',
    chime: 'A short chime when a goal is reached',
    privacy: 'While listening, the browser sends the sound of your speech to its maker’s speech service (Google, for Chrome). This page saves only your dhikr and counts, on this device.',
  },
};

// The languages someone may recite in, as the speech service names them.
export const SPOKEN = {
  'ar-LB': { ar: 'العربية (لبنان)', en: 'Arabic (Lebanon)' },
  'ar-SA': { ar: 'العربية (السعودية)', en: 'Arabic (Saudi Arabia)' },
  'ar-IQ': { ar: 'العربية (العراق)', en: 'Arabic (Iraq)' },
  'ar-EG': { ar: 'العربية (مصر)', en: 'Arabic (Egypt)' },
  'ar-MA': { ar: 'العربية (المغرب)', en: 'Arabic (Morocco)' },
  'en-US': { ar: 'الإنجليزية', en: 'English' },
  'fr-FR': { ar: 'الفرنسية', en: 'French' },
  'fa-IR': { ar: 'الفارسية', en: 'Persian' },
  'tr-TR': { ar: 'التركية', en: 'Turkish' },
  'ur-PK': { ar: 'الأردية', en: 'Urdu' },
};
