// Recommended dhikr, and why it is recommended now: a particular night or day, the
// month, the weekday, or any day at all.
//
// Every entry was read in the book named, in its chapter for that month, not written
// from memory. Add an entry only after checking it the same way. A deed found in both
// books is credited to Mafatih al-Jinan; Iqbal al-A'mal is named only for what
// Mafatih does not have. `source` is shown in the app.
//
// The texts used, two scans of each book, at archive.org/details/...
//   Mafatih al-Jinan: 20240707_20240707_1035 and BBib-Alex-17295
//   Iqbal al-A'mal:   20240626_20240626_2012 and umairastro90_yahoo_20180409
const MAFATIH = 'Mafatih al-Jinan';
const IQBAL = 'Iqbal al-A‘mal';
const CUSTOM = 'Commonly recited. Not found in Mafatih al-Jinan or Iqbal al-A‘mal, and the number varies.';

/** Days from the calculated (Umm al-Qura) calendar to the date people go by here. */
export const USUAL_SHIFT = -1;

const SALAWAT = 'اللهم صل على محمد وآل محمد';
const SALAWAT_FARAJ = 'اللهم صل على محمد وآل محمد وعجل فرجهم';
const ISTIGHFAR = 'أستغفر الله وأتوب إليه';
const ISTIGHFAR_RABBI = 'أستغفر الله ربي وأتوب إليه';
const ISTIGHFAR_SHORT = 'أستغفر الله'; // where the book says only to ask forgiveness
const TAHLIL = 'لا إله إلا الله';
const FOUR_TASBIHAT = 'سبحان الله والحمد لله ولا إله إلا الله والله أكبر';
const HAWQALA = 'لا حول ولا قوة إلا بالله';
const IKHLAS = 'قل هو الله أحد';
const WHOLE_SURAH = 'The whole surah each time';

const [SUNDAY, THURSDAY, FRIDAY] = [0, 4, 5];
const [MUHARRAM, SAFAR, , , , JUMADA_AL_AKHIRA, RAJAB, SHABAN, RAMADAN, SHAWWAL, DHU_AL_QADA, DHU_AL_HIJJA] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

const MONTH_NAMES = [
  'Muharram', 'Safar', 'Rabi‘ al-Awwal', 'Rabi‘ al-Thani', 'Jumada al-Ula', 'Jumada al-Akhira',
  'Rajab', 'Sha‘ban', 'Ramadan', 'Shawwal', 'Dhu al-Qa‘da', 'Dhu al-Hijja',
];

const mafatih = (text, goal, when) => ({ text, goal, when, source: MAFATIH });
const iqbal = (text, goal, when) => ({ text, goal, when, source: IQBAL });
const custom = (text) => ({ text, goal: 100, source: CUSTOM });

const day = (month, number, items, note = '') => ({
  title: `Today, ${number} ${MONTH_NAMES[month - 1]}${note}`,
  when: ({ today }) => today.month === month && today.day === number,
  items,
});
// A night belongs to the day after it, so the night of the 19th is the evening of the 18th.
const night = (month, number, items, note = '') => ({
  title: `Tonight, the night of ${number} ${MONTH_NAMES[month - 1]}${note}`,
  when: ({ tonight }) => tonight.month === month && tonight.day === number,
  items,
});
const weekdayIn = (month, weekday, name, items) => ({
  title: `${name} in ${MONTH_NAMES[month - 1]}`,
  reason: `Because it is a ${name.slice(0, -1)} and it is ${MONTH_NAMES[month - 1]}. Not for other ${name}.`,
  when: (now) => now.today.month === month && now.weekday === weekday,
  items,
});

const RAGHAIB = [
  mafatih('اللهم صل على محمد النبي الأمي وعلى آله', 70, 'After the twelve rak‘ahs of this night'),
  mafatih('سبوح قدوس رب الملائكة والروح', 70, 'In prostration, twice: before and after the next one'),
  mafatih('رب اغفر وارحم وتجاوز عما تعلم إنك أنت العلي الأعظم', 70, 'Sitting between the two prostrations'),
];
const raghaib = (from, to, title, reason) => ({
  title: `Tonight, the night of Ragha’ib${title}`,
  reason,
  when: ({ tonight, weekday }) => weekday === THURSDAY && tonight.month === RAJAB && tonight.day >= from && tonight.day <= to,
  items: RAGHAIB,
});

const PARTICULAR = [
  night(MUHARRAM, 10, [
    mafatih(`${FOUR_TASBIHAT} ولا حول ولا قوة إلا بالله العلي العظيم`, 70, 'After the hundred rak‘ahs of this night'),
    iqbal(SALAWAT, 100, 'After it. 70 is also reported'),
  ]),
  day(MUHARRAM, 10, [mafatih(IKHLAS, 1000, `${WHOLE_SURAH}, during the day`)]),

  // The book also has a curse here, left out of the app.
  day(SAFAR, 3, [
    mafatih(SALAWAT, 100, 'After the two rak‘ahs of this day'),
    mafatih(ISTIGHFAR_SHORT, 100, 'After it'),
  ]),

  night(RAJAB, 1, [
    mafatih(TAHLIL, 30, 'After the two rak‘ahs that follow the night prayer'),
    mafatih(SALAWAT, 30, 'After it'),
  ]),
  raghaib(2, 7, '', 'Only for this date: it is the first Friday night of Rajab.'),
  // When Rajab begins on a Friday, some scholars take the night before it and others the
  // next Thursday, so that the Thursday is in Rajab too: ana.ir/fa/news/1103844
  raghaib(1, 1, ' for some scholars', 'Only for this date. Rajab begins on a Friday this year, so scholars differ: for some it is tonight, for others next Thursday night. Follow your own scholar.'),
  raghaib(8, 8, ' for some scholars', 'Only for this date. Rajab began on a Friday this year, so scholars differ: for some it is tonight, for others it was last Thursday night. Follow your own scholar.'),
  weekdayIn(RAJAB, FRIDAY, 'Fridays', [mafatih(IKHLAS, 100, `${WHOLE_SURAH}, during the day`)]),
  night(RAJAB, 15, [mafatih('الله الله ربي لا أشرك به شيئا ولا أتخذ من دونه وليا', 4, 'After the twelve rak‘ahs of this night')]),
  night(RAJAB, 22, [
    iqbal(SALAWAT, 10, 'After the eight rak‘ahs of this night'),
    iqbal(ISTIGHFAR_SHORT, 10, 'After it'),
  ]),
  day(RAJAB, 27, [
    mafatih('لا إله إلا الله والله أكبر وسبحان الله والحمد لله ولا حول ولا قوة إلا بالله العلي العظيم', 4, 'After the twelve rak‘ahs of this day'),
    mafatih('الله الله ربي لا أشرك به شيئا', 4, 'After it'),
    mafatih('لا أشرك بربي أحدا', 4, 'After it'),
  ], ' (al-Mab‘ath)'),
  ...[27, 28, 29].map((number) => night(RAJAB, number, [
    iqbal(SALAWAT, 100, 'After the twelve rak‘ahs of this night'),
    iqbal(ISTIGHFAR_SHORT, 100, 'After it'),
  ])),

  weekdayIn(SHABAN, THURSDAY, 'Thursdays', [mafatih(SALAWAT, 100, 'After the two rak‘ahs of this day')]),
  night(SHABAN, 5, [iqbal(SALAWAT, 70, 'After the two rak‘ahs of this night')]),
  night(SHABAN, 15, ['سبحان الله', 'الحمد لله', TAHLIL, 'الله أكبر'].map((text) => mafatih(text, 100, 'During the night'))),
  night(SHABAN, 17, [iqbal(ISTIGHFAR_SHORT, 70, 'After the two rak‘ahs of this night')]),
  night(SHABAN, 30, [iqbal(SALAWAT, 100, 'After the two rak‘ahs of this night')]),

  night(RAMADAN, 5, [mafatih(SALAWAT, 100, 'After the two rak‘ahs of this night')]),
  night(RAMADAN, 8, [mafatih('سبحان الله', 1000, 'After the two rak‘ahs of this night')]),
  night(RAMADAN, 9, [mafatih(SALAWAT, 50, 'After the six rak‘ahs of this night, between the two evening prayers')]),
  night(RAMADAN, 17, [mafatih(TAHLIL, 100, 'After the two rak‘ahs of this night')]),
  night(RAMADAN, 28, [mafatih(SALAWAT, 100, 'After the six rak‘ahs of this night')]),
  // The book also has a curse on the 19th, left out of the app.
  ...[19, 21, 23].map((number) => night(RAMADAN, number, [
    mafatih(ISTIGHFAR, 70, 'After the two rak‘ahs of this night'),
    ...(number === 19 ? [mafatih(ISTIGHFAR_RABBI, 100, 'During the night')] : []),
  ], ' (a night of Qadr)')),
  {
    title: 'Tonight, the last night of Ramadan',
    reason: 'Only for this date. If the moon is not seen tomorrow evening, it is tomorrow night instead.',
    when: ({ tonight, tomorrowNight }) => tonight.month === RAMADAN && tomorrowNight.month === SHAWWAL,
    items: [
      mafatih(ISTIGHFAR, 100, 'During the night'),
      mafatih(ISTIGHFAR_SHORT, 1000, 'After the ten rak‘ahs of this night'),
    ],
  },
  night(SHAWWAL, 1, [mafatih('أتوب إلى الله', 100, 'In prostration, after the sunset prayer and its nafila')], ' (the night of Eid)'),
  day(SHAWWAL, 1, [mafatih('العفو', 100, 'In prostration, after the supplication of Nudbah')], ' (Eid al-Fitr)'),

  weekdayIn(DHU_AL_QADA, SUNDAY, 'Sundays', [mafatih(ISTIGHFAR_SHORT, 70, 'After the four rak‘ahs of this day')]),

  night(DHU_AL_HIJJA, 9, [
    mafatih('سبحان الذي في السماء عرشه، سبحان الذي في الأرض حكمه، سبحان الذي في القبور قضاؤه، سبحان الذي في البحر سبيله، سبحان الذي في النار سلطانه، سبحان الذي في الجنة رحمته، سبحان الذي في القيامة عدله، سبحان الذي رفع السماء، سبحان الذي بسط الأرض، سبحان الذي لا ملجأ ولا منجى منه إلا إليه', 1000, 'During the night'),
  ], ' (Arafah)'),
  day(DHU_AL_HIJJA, 9, [
    mafatih(FOUR_TASBIHAT, 100, 'After the midday prayers and the rak‘ahs of this day'),
    mafatih(IKHLAS, 100, `${WHOLE_SURAH}, after it`),
    mafatih(SALAWAT, 100, 'After it'),
    iqbal('الله أكبر', 100, 'Before the supplication of Arafah'),
    iqbal(TAHLIL, 100, 'Before the supplication of Arafah'),
    iqbal('سبحان الله', 100, 'Before the supplication of Arafah'),
  ], ' (Arafah)'),
  day(DHU_AL_HIJJA, 24, [mafatih(ISTIGHFAR_SHORT, 70, 'After the two rak‘ahs of this day')]),
  {
    title: 'The first ten days of Dhu al-Hijja',
    reason: 'Only for these ten days, not the rest of the month.',
    when: ({ today }) => today.month === DHU_AL_HIJJA && today.day <= 10,
    items: [
      'أشهد أن لا إله إلا الله وحده لا شريك له، له الملك وله الحمد، بيده الخير وهو على كل شيء قدير',
      'أشهد أن لا إله إلا الله وحده لا شريك له، أحدا صمدا لم يتخذ صاحبة ولا ولدا',
      'أشهد أن لا إله إلا الله وحده لا شريك له، أحدا صمدا لم يلد ولم يولد ولم يكن له كفوا أحد',
      'أشهد أن لا إله إلا الله وحده لا شريك له، له الملك وله الحمد، يحيي ويميت وهو حي لا يموت، بيده الخير وهو على كل شيء قدير',
      'حسبي الله وكفى، سمع الله لمن دعا، ليس وراء الله منتهى، أشهد لله بما دعا، وأنه بريء ممن تبرأ، وأن لله الآخرة والأولى',
    ].map((text) => mafatih(text, 10, 'Each of these days. 100 is better')),
  },
];

const MONTHS = {
  [JUMADA_AL_AKHIRA]: [
    mafatih(FOUR_TASBIHAT, 70, 'Once in the month, after its four rak‘ahs'),
    mafatih(SALAWAT, 70, 'After it'),
  ],
  [RAJAB]: [
    mafatih('سبحان الإله الجليل سبحان من لا ينبغي التسبيح إلا له سبحان الأعز الأكرم سبحان من لبس العز وهو له أهل', 100, 'Every day, for those who cannot fast'),
    mafatih(ISTIGHFAR, 70, 'In the morning, and again in the evening'),
    mafatih('أستغفر الله الذي لا إله إلا هو وحده لا شريك له وأتوب إليه', 100, 'In all, over the month, then give charity'),
    mafatih(TAHLIL, 1000, 'In all, over the month'),
    mafatih('أستغفر الله ذا الجلال والإكرام من جميع الذنوب والآثام', 1000, 'In all, over the month'),
  ],
  [SHABAN]: [
    mafatih('أستغفر الله وأسأله التوبة', 70, 'Every day of the month'),
    mafatih('أستغفر الله الذي لا إله إلا هو الرحمن الرحيم الحي القيوم وأتوب إليه', 70, 'Every day of the month'),
    mafatih('لا إله إلا الله ولا نعبد إلا إياه مخلصين له الدين ولو كره المشركون', 1000, 'In all, over the month'),
  ],
  [RAMADAN]: [
    mafatih('سبحان الضار النافع سبحان القاضي بالحق سبحان العلي الأعلى سبحانه وبحمده سبحانه وتعالى', 100, 'Every day of the month'),
    mafatih(SALAWAT, 100, 'Every day of the month. More is better'),
  ],
};

// Sunday first, like Date.getDay(). The custom ones: forums.alkafeel.net/node/138042
// and fa.wikipedia.org give the same seven; sarpoosh.com says 1,000 instead of 100.
const WEEKDAYS = [
  [custom('يا ذا الجلال والإكرام')],
  [custom('يا قاضي الحاجات')],
  [custom('يا أرحم الراحمين')],
  [custom('يا حي يا قيوم')],
  [
    mafatih(SALAWAT, 1000, 'During the day'),
    custom('لا إله إلا الله الملك الحق المبين'),
  ],
  [
    mafatih(SALAWAT_FARAJ, 100, 'Best after the afternoon prayer'),
    mafatih(SALAWAT, 1000, 'During the day, or at least 100'),
    mafatih(ISTIGHFAR_RABBI, 100, 'During the day'),
  ],
  [custom('يا رب العالمين')],
];

const ANY_DAY = [
  mafatih('لا إله إلا الله الملك الحق المبين', 100, 'Every day'),
  mafatih(HAWQALA, 100, 'Every day'),
  mafatih(ISTIGHFAR, 70, 'After the afternoon prayer'),
];

/** The Hijri date, `shift` days from the calculated one, because sightings of the moon differ. */
export function hijri(date, shift) {
  const shifted = new Date(date.getFullYear(), date.getMonth(), date.getDate() + shift, 12);
  const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {
    day: 'numeric', month: 'numeric', year: 'numeric',
  }).formatToParts(shifted);
  const number = (type) => parseInt(parts.find((part) => part.type === type).value, 10);
  const month = number('month');
  return { day: number('day'), month, year: number('year'), monthName: MONTH_NAMES[month - 1] };
}

/** What is recommended on `date`, grouped by the reason, the most particular first. */
export function suggestionsFor(date, shift) {
  const now = {
    today: hijri(date, shift),
    tonight: hijri(date, shift + 1),
    tomorrowNight: hijri(date, shift + 2),
    weekday: date.getDay(),
  };
  const { today, weekday } = now;
  const weekdayName = date.toLocaleDateString('en', { weekday: 'long' });
  return {
    title: `${weekdayName}, ${today.day} ${today.monthName} ${today.year}`,
    groups: [
      ...PARTICULAR.filter(({ when }) => when(now)).map(({ title, reason, items }) => ({
        kind: 'date', title, reason: reason ?? 'Only for this date, not the rest of the month.', items,
      })),
      { kind: 'month', title: `The month of ${today.monthName}`, reason: `Because it is ${today.monthName}, whatever the day.`, items: MONTHS[today.month] ?? [] },
      { kind: 'weekday', title: weekdayName, reason: `Because it is ${weekdayName}. Every week, in any month.`, items: WEEKDAYS[weekday] },
      { kind: 'general', title: 'General dhikr', reason: 'For any day of the year.', items: ANY_DAY },
    ].filter((group) => group.items.length),
  };
}
