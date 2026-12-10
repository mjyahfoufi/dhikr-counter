// Recommended dhikr by weekday and Hijri month.
//
// Every entry was read in the place named here, not written from memory. Add an
// entry only with a source checked the same way. `source` is shown in the app.
//
// [scan N]  Mafatih al-Jinan, page scan N, transcribed on fa.wikisource.org:
//           "برگه:کتاب مفاتیح الجنان.pdf/N"
// [post N]  the book's text quoted at forums.alkafeel.net/node/N
const BOOK = 'Mafatih al-Jinan';
const CUSTOM = 'Commonly recited. No book reference found, and the number varies.';

const SALAWAT = 'اللهم صل على محمد وآل محمد';
const SALAWAT_FARAJ = 'اللهم صل على محمد وآل محمد وعجل فرجهم';
const ISTIGHFAR = 'أستغفر الله وأتوب إليه';

const EVERY_DAY = [
  { text: ISTIGHFAR, goal: 70, when: 'After the afternoon prayer', source: BOOK }, // [scan 17]
];

// Sunday first, like Date.getDay(). The CUSTOM ones: forums.alkafeel.net/node/138042
// and fa.wikipedia.org give the same seven; sarpoosh.com says 1,000 instead of 100.
const WEEKDAYS = [
  [{ text: 'يا ذا الجلال والإكرام', goal: 100, source: CUSTOM }],
  [{ text: 'يا قاضي الحاجات', goal: 100, source: CUSTOM }],
  [{ text: 'يا أرحم الراحمين', goal: 100, source: CUSTOM }],
  [{ text: 'يا حي يا قيوم', goal: 100, source: CUSTOM }],
  [
    { text: 'لا إله إلا الله الملك الحق المبين', goal: 100, source: CUSTOM },
    { text: SALAWAT, goal: 1000, when: 'During the day', source: BOOK }, // [scan 30]
  ],
  [
    { text: SALAWAT_FARAJ, goal: 100, when: 'Best after the afternoon prayer', source: BOOK }, // [scan 49]
    { text: SALAWAT, goal: 1000, when: 'During the day, or at least 100', source: BOOK }, // [scan 37]
    { text: 'أستغفر الله ربي وأتوب إليه', goal: 100, when: 'During the day', source: BOOK }, // [scan 37]
  ],
  [{ text: 'يا رب العالمين', goal: 100, source: CUSTOM }],
];

const MONTHS = {
  7: [ // Rajab: [scan 137] and [post 935622]
    { text: ISTIGHFAR, goal: 70, when: 'In the morning, and again in the evening', source: BOOK },
    { text: 'أستغفر الله الذي لا إله إلا هو وحده لا شريك له وأتوب إليه', goal: 100, when: 'During the month, then give charity', source: BOOK },
    { text: 'لا إله إلا الله', goal: 1000, when: 'During the month', source: BOOK },
    { text: 'أستغفر الله ذا الجلال والإكرام من جميع الذنوب والآثام', goal: 1000, when: 'During the month', source: BOOK },
  ],
  8: [ // Sha'ban: [post 938062]. ar.wikishia.net says 70 a day for the last one.
    { text: 'أستغفر الله وأسأله التوبة', goal: 70, when: 'Every day', source: BOOK },
    { text: 'أستغفر الله الذي لا إله إلا هو الرحمن الرحيم الحي القيوم وأتوب إليه', goal: 70, when: 'Every day', source: BOOK },
    { text: 'لا إله إلا الله ولا نعبد إلا إياه مخلصين له الدين ولو كره المشركون', goal: 1000, when: 'During the month', source: BOOK },
  ],
  9: [ // Ramadan, the nights of Qadr: [post 1006611] and [post 44399].
    // A night belongs to the day after it, so the night of the 19th is the evening of the 18th.
    { text: ISTIGHFAR, goal: 100, days: [18, 18], when: 'Tonight, the night of the 19th', source: BOOK },
    { text: ISTIGHFAR, goal: 70, days: [20, 20], when: 'Tonight, the night of the 21st, after its two rak‘ahs', source: BOOK },
    { text: ISTIGHFAR, goal: 70, days: [22, 22], when: 'Tonight, the night of the 23rd, after its two rak‘ahs', source: BOOK },
  ],
  12: [ // Dhu al-Hijja, the first ten days: [post 891536] and [post 1067026]. 10 is enough, 100 is better.
    'أشهد أن لا إله إلا الله وحده لا شريك له، له الملك وله الحمد، بيده الخير وهو على كل شيء قدير',
    'أشهد أن لا إله إلا الله وحده لا شريك له، أحدا صمدا لم يتخذ صاحبة ولا ولدا',
    'أشهد أن لا إله إلا الله وحده لا شريك له، أحدا صمدا لم يلد ولم يولد ولم يكن له كفوا أحد',
    'أشهد أن لا إله إلا الله وحده لا شريك له، له الملك وله الحمد، يحيي ويميت وهو حي لا يموت، بيده الخير وهو على كل شيء قدير',
    'حسبي الله وكفى، سمع الله لمن دعا، ليس وراء الله منتهى، أشهد لله بما دعا، وأنه بريء ممن تبرأ، وأن لله الآخرة والأولى',
  ].map((text) => ({ text, goal: 10, days: [1, 10], when: 'Every day of the first ten. 100 is better', source: BOOK })),
};

const MONTH_NAMES = [
  'Muharram', 'Safar', 'Rabi‘ al-Awwal', 'Rabi‘ al-Thani', 'Jumada al-Ula', 'Jumada al-Akhira',
  'Rajab', 'Sha‘ban', 'Ramadan', 'Shawwal', 'Dhu al-Qa‘da', 'Dhu al-Hijja',
];

/** The Hijri date. `shift` moves it a day or two, because sightings of the moon differ. */
export function hijri(date, shift = 0) {
  const shifted = new Date(date.getFullYear(), date.getMonth(), date.getDate() + shift, 12);
  const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {
    day: 'numeric', month: 'numeric', year: 'numeric',
  }).formatToParts(shifted);
  const number = (type) => parseInt(parts.find((part) => part.type === type).value, 10);
  return { day: number('day'), month: number('month'), year: number('year') };
}

export function suggestionsFor(date, shift = 0) {
  const { day, month, year } = hijri(date, shift);
  const weekday = date.toLocaleDateString('en', { weekday: 'long' });
  return {
    title: `${weekday}, ${day} ${MONTH_NAMES[month - 1]} ${year}`,
    groups: [
      { name: MONTH_NAMES[month - 1], items: (MONTHS[month] ?? []).filter(({ days }) => !days || (day >= days[0] && day <= days[1])) },
      { name: weekday, items: WEEKDAYS[date.getDay()] },
      { name: 'Every day', items: EVERY_DAY },
    ].filter((group) => group.items.length),
  };
}
