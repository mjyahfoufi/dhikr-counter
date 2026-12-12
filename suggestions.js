// Recommended dhikr, and why it is recommended now: a particular night or day, the
// month, the weekday, or any day at all.
//
// Each entry is a passage of the book, quoted, with the dhikr it gives. Every one was
// read in the book named, not written from memory. Add one only after checking it the
// same way. A deed found in both books is credited to Mafatih al-Jinan; Iqbal al-A'mal
// is named only for what Mafatih does not have. Dhikr said after or inside a particular
// prayer is left out, and so is anything found in neither book.
//
// The texts used:
//   Mafatih al-Jinan: typed, erfan.ir/arabic/85300 to 85305, checked against two scans,
//     archive.org/details/20240707_20240707_1035 and BBib-Alex-17295. The dhikr of every
//     day are in its appendix, al-Baqiyat al-Salihat, which only the scans have.
//   Iqbal al-A'mal: archive.org/details/20240626_20240626_2012 and
//     umairastro90_yahoo_20180409
// Quotes leave out the vowel signs, and "…" marks words left out. Where the scanned text
// was unclear the page itself was looked at.

export const MAFATIH = { ar: 'مفاتيح الجنان', en: 'Mafatih al-Jinan' };
export const IQBAL = { ar: 'إقبال الأعمال', en: 'Iqbal al-A‘mal' };

/** Days from the calculated (Umm al-Qura) calendar to the date people go by here. */
export const USUAL_SHIFT = -1;

// A night lasts until morning, and a new day, with every count from 0, starts at this hour.
// Until then it is still the night before. The app
// does not know where it is, so this is near enough and not the real time of prayer.
export const DAWN = 6;

const SALAWAT = 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَآلِ مُحَمَّدٍ';
const ISTIGHFAR = 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ';
const ISTIGHFAR_RABBI = 'أَسْتَغْفِرُ اللَّهَ رَبِّي وَأَتُوبُ إِلَيْهِ';
const ISTIGHFAR_TAWBA = 'أَسْتَغْفِرُ اللَّهَ وَأَسْأَلُهُ التَّوْبَةَ';
const TAHLIL = 'لَا إِلَهَ إِلَّا اللَّهُ';
const FOUR_TASBIHAT = 'سُبْحَانَ اللَّهِ وَالْحَمْدُ لِلَّهِ وَلَا إِلَهَ إِلَّا اللَّهُ وَاللَّهُ أَكْبَرُ';
export const IKHLAS = 'قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ';

const [THURSDAY, FRIDAY] = [4, 5];
const [MUHARRAM, RAJAB, SHABAN, RAMADAN, SHAWWAL, DHU_AL_HIJJA] = [1, 7, 8, 9, 10, 12];

export const MONTHS = [
  { ar: 'محرم', en: 'Muharram' },
  { ar: 'صفر', en: 'Safar' },
  { ar: 'ربيع الأول', en: 'Rabi‘ al-Awwal' },
  { ar: 'ربيع الآخر', en: 'Rabi‘ al-Thani' },
  { ar: 'جمادى الأولى', en: 'Jumada al-Ula' },
  { ar: 'جمادى الآخرة', en: 'Jumada al-Akhira' },
  { ar: 'رجب', en: 'Rajab' },
  { ar: 'شعبان', en: 'Sha‘ban' },
  { ar: 'رمضان', en: 'Ramadan' },
  { ar: 'شوال', en: 'Shawwal' },
  { ar: 'ذي القعدة', en: 'Dhu al-Qa‘da' },
  { ar: 'ذي الحجة', en: 'Dhu al-Hijja' },
];
const WEEKDAYS = [
  { ar: 'الأحد', en: 'Sunday' },
  { ar: 'الاثنين', en: 'Monday' },
  { ar: 'الثلاثاء', en: 'Tuesday' },
  { ar: 'الأربعاء', en: 'Wednesday' },
  { ar: 'الخميس', en: 'Thursday' },
  { ar: 'الجمعة', en: 'Friday' },
  { ar: 'السبت', en: 'Saturday' },
];

const EVERY_DAY = { ar: 'كل يوم', en: 'Every day' };
const EACH_DAY_OF_MONTH = { ar: 'كل يوم من الشهر', en: 'Every day of the month' };
const IN_THE_MONTH = { ar: 'في مجموع الشهر', en: 'In all, over the month' };
const MONTH_THEN_CHARITY = { ar: 'في مجموع الشهر، ثم التصدق', en: 'In all, over the month, then give charity' };
const DURING_DAY = { ar: 'خلال النهار', en: 'During the day' };
const DURING_NIGHT = { ar: 'خلال الليل', en: 'During the night' };
const WHOLE_SURAH = { ar: 'تُحسب عند إتمام السورة', en: 'Counts when the surah is complete' };

// Said that many times over the whole month, so the goal is for the month, not for each day.
const OVER_THE_MONTH = [IN_THE_MONTH, MONTH_THEN_CHARITY];

/**
 * A passage, its meaning in English (our own wording, not a published translation), when
 * to do it, and the dhikr in it: [text, how many, a note]. No number: as many as one can.
 */
const passage = (source, ar, en, when, ...say) => ({
  source,
  quote: { ar, en },
  when,
  per: OVER_THE_MONTH.includes(when) ? 'month' : 'day',
  say: say.map(([text, goal = null, note = null]) => ({ text, goal, note })),
});
const mafatih = (...rest) => passage(MAFATIH, ...rest);
const iqbal = (...rest) => passage(IQBAL, ...rest);

// ---- for one date. `day` is the daytime, `night` the night someone is in or about to enter.

const ONLY_THIS_DATE = { ar: 'لهذا التاريخ وحده، لا لبقية الشهر.', en: 'Only for this date, not the rest of the month.' };
const called = (name, side) => (name ? ` (${name[side]})` : '');

const onDay = (month, number, name, ...passages) => ({
  title: (f) => ({
    ar: `اليوم: ${f(number, 'ar')} ${MONTHS[month - 1].ar}${called(name, 'ar')}`,
    en: `Today: ${number} ${MONTHS[month - 1].en}${called(name, 'en')}`,
  }),
  reason: ONLY_THIS_DATE,
  when: ({ day }) => day.month === month && day.day === number,
  passages,
});
// A night belongs to the day after it, so the night of the 19th is the evening of the 18th.
const onNight = (month, number, name, ...passages) => ({
  title: (f) => ({
    ar: `هذه الليلة: ليلة ${f(number, 'ar')} ${MONTHS[month - 1].ar}${called(name, 'ar')}`,
    en: `Tonight: the night of ${number} ${MONTHS[month - 1].en}${called(name, 'en')}`,
  }),
  reason: ONLY_THIS_DATE,
  when: ({ night }) => night.month === month && night.day === number,
  passages,
});

const ARAFAH = { ar: 'عرفة', en: 'Arafah' };
const TEN_TASBIHAT = 'سُبْحَانَ الَّذِي فِي السَّمَاءِ عَرْشُهُ، سُبْحَانَ الَّذِي فِي الْأَرْضِ حُكْمُهُ، سُبْحَانَ الَّذِي فِي الْقُبُورِ قَضَاؤُهُ، سُبْحَانَ الَّذِي فِي الْبَحْرِ سَبِيلُهُ، سُبْحَانَ الَّذِي فِي النَّارِ سُلْطَانُهُ، سُبْحَانَ الَّذِي فِي الْجَنَّةِ رَحْمَتُهُ، سُبْحَانَ الَّذِي فِي الْقِيَامَةِ عَدْلُهُ، سُبْحَانَ الَّذِي رَفَعَ السَّمَاءَ، سُبْحَانَ الَّذِي بَسَطَ الْأَرْضَ، سُبْحَانَ الَّذِي لَا مَلْجَأَ وَلَا مَنْجَى مِنْهُ إِلَّا إِلَيْهِ';

const DATES = [
  onDay(MUHARRAM, 10, { ar: 'عاشوراء', en: 'Ashura' },
    mafatih('ولقراءة التوحيد ألف مرة في هذا اليوم فضل، وروي أن الله تعالى ينظر إلى من قرأها نظر الرحمة',
      'Reciting al-Tawhid a thousand times on this day has merit. It is narrated that God, the Exalted, looks with mercy upon whoever recites it.',
      DURING_DAY, [IKHLAS, 1000, WHOLE_SURAH])),

  {
    title: () => ({ ar: 'يوم الجمعة في رجب', en: 'Fridays in Rajab' }),
    reason: { ar: 'لأنه يوم جمعة من شهر رجب، لا لكل جمعة.', en: 'Because it is a Friday and it is Rajab. Not for other Fridays.' },
    when: ({ day, weekday }) => day.month === RAJAB && weekday === FRIDAY,
    passages: [mafatih('من قرأ: قل هو الله أحد مائة مرة في يوم الجمعة من شهر رجب كان له يوم القيامة نور يجذبه إلى الجنة',
      'Whoever recites “Say: He is God, the One” a hundred times on a Friday in the month of Rajab will have, on the Day of Resurrection, a light that draws them to Paradise.',
      DURING_DAY, [IKHLAS, 100, WHOLE_SURAH])],
  },

  onNight(SHABAN, 15, null,
    mafatih('أن يذكر الله بكل من هذه الأذكار مائة مرة: سبحان الله والحمد لله ولا إله إلا الله والله أكبر، ليغفر الله له ما سلف من معاصيه ويقضي له حوائج الدنيا والآخرة',
      'To remember God with each of these a hundred times: Glory be to God, praise be to God, there is no god but God, God is the greatest. So that God forgives one’s past sins and grants one’s needs in this world and the next.',
      DURING_NIGHT,
      ['سُبْحَانَ اللَّهِ', 100], ['الْحَمْدُ لِلَّهِ', 100], [TAHLIL, 100], ['اللَّهُ أَكْبَرُ', 100])),

  onNight(RAMADAN, 19, { ar: 'من ليالي القدر', en: 'a night of Qadr' },
    mafatih('أن يقول مائة مرة: أستغفر الله ربي وأتوب إليه',
      'To say a hundred times: I ask God my Lord for forgiveness and I turn to Him in repentance.',
      DURING_NIGHT, [ISTIGHFAR_RABBI, 100])),
  {
    title: () => ({ ar: 'هذه الليلة: آخر ليلة من رمضان', en: 'Tonight: the last night of Ramadan' }),
    reason: {
      ar: 'لهذا التاريخ وحده. وإن لم يُرَ الهلال مساء الغد فهي ليلة الغد.',
      en: 'Only for this date. If the moon is not seen tomorrow evening, it is tomorrow night instead.',
    },
    when: ({ night, nextNight }) => night.month === RAMADAN && nextNight.month === SHAWWAL,
    passages: [mafatih('قراءة سورة الأنعام والكهف ويس ومائة مرة: أستغفر الله وأتوب إليه',
      'To recite the surahs al-An‘am, al-Kahf and Ya-Sin, and a hundred times: I ask God for forgiveness and I turn to Him in repentance.',
      DURING_NIGHT, [ISTIGHFAR, 100])],
  },

  onNight(DHU_AL_HIJJA, 9, ARAFAH,
    mafatih('أن يسبح ألف مرة بالتسبيحات العشر',
      'To glorify God a thousand times with the ten glorifications.',
      DURING_NIGHT, [TEN_TASBIHAT, 1000])),
  onDay(DHU_AL_HIJJA, 9, ARAFAH,
    iqbal('فعليك بالسكينة والوقار، واحمد الله تعالى وهلله ومجده وأثن عليه، وكبره مائة تكبيرة، واحمده مائة مرة، وسبحه مائة … وهلله مائة مرة',
      'Be calm and dignified. Praise God, the Exalted, declare that there is no god but Him, glorify and extol Him. Say “God is the greatest” a hundred times, praise Him a hundred times, glorify Him a hundred times … and say “there is no god but God” a hundred times.',
      { ar: 'قبل دعاء عرفة', en: 'Before the supplication of Arafah' },
      ['اللَّهُ أَكْبَرُ', 100], ['الْحَمْدُ لِلَّهِ', 100], ['سُبْحَانَ اللَّهِ', 100], [TAHLIL, 100]),
    mafatih('واقرأ التوحيد مائة مرة، وآية الكرسي مائة مرة، وصل على محمد وآله مائة مرة',
      'Recite al-Tawhid a hundred times and the Verse of the Throne a hundred times, and send blessings upon Muhammad and his family a hundred times.',
      { ar: 'قبل دعاء عرفة', en: 'Before the supplication of Arafah' },
      [IKHLAS, 100, WHOLE_SURAH], [SALAWAT, 100])),
  {
    title: () => ({ ar: 'العشر الأوائل من ذي الحجة', en: 'The first ten days of Dhu al-Hijja' }),
    reason: { ar: 'لهذه الأيام العشرة وحدها، لا لبقية الشهر.', en: 'Only for these ten days, not the rest of the month.' },
    when: ({ day }) => day.month === DHU_AL_HIJJA && day.day <= 10,
    passages: [
      mafatih('أن يدعو في كل يوم من أيام العشر بهذه الدعوات الخمس، وقد جاء بها جبرائيل إلى عيسى بن مريم هدية من الله تعالى ليدعو بهذا الدعاء في أيام العشر',
      'To pray on each of the ten days with these five supplications. Gabriel brought them to Jesus, son of Mary, as a gift from God, the Exalted, to pray with during the ten days.',
        { ar: 'كل يوم من العشر، والأفضل مائة مرة', en: 'Each of these days. 100 is better' },
        ['أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، بِيَدِهِ الْخَيْرُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ', 10],
        ['أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، أَحَدًا صَمَدًا لَمْ يَتَّخِذْ صَاحِبَةً وَلَا وَلَدًا', 10],
        ['أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، أَحَدًا صَمَدًا لَمْ يَلِدْ وَلَمْ يُولَدْ وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ', 10],
        ['أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، يُحْيِي وَيُمِيتُ وَهُوَ حَيٌّ لَا يَمُوتُ، بِيَدِهِ الْخَيْرُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ', 10],
        ['حَسْبِيَ اللَّهُ وَكَفَى، سَمِعَ اللَّهُ لِمَنْ دَعَا، لَيْسَ وَرَاءَ اللَّهِ مُنْتَهَى، أَشْهَدُ لِلَّهِ بِمَا دَعَا، وَأَنَّهُ بَرِيءٌ مِمَّنْ تَبَرَّأَ، وَأَنَّ لِلَّهِ الْآخِرَةَ وَالْأُولَى', 10]),
      mafatih('والأفضل التهليل به في كل يوم عشر مرات',
      'It is best to say this tahlil ten times each day.',
      { ar: 'كل يوم من العشر', en: 'Each of these days' },
        ['لَا إِلَهَ إِلَّا اللَّهُ عَدَدَ اللَّيَالِي وَالدُّهُورِ، لَا إِلَهَ إِلَّا اللَّهُ عَدَدَ أَمْوَاجِ الْبُحُورِ، لَا إِلَهَ إِلَّا اللَّهُ وَرَحْمَتُهُ خَيْرٌ مِمَّا يَجْمَعُونَ، لَا إِلَهَ إِلَّا اللَّهُ عَدَدَ الشَّوْكِ وَالشَّجَرِ، لَا إِلَهَ إِلَّا اللَّهُ عَدَدَ الشَّعْرِ وَالْوَبَرِ، لَا إِلَهَ إِلَّا اللَّهُ عَدَدَ الْحَجَرِ وَالْمَدَرِ، لَا إِلَهَ إِلَّا اللَّهُ عَدَدَ لَمْحِ الْعُيُونِ، لَا إِلَهَ إِلَّا اللَّهُ فِي اللَّيْلِ إِذَا عَسْعَسَ وَالصُّبْحِ إِذَا تَنَفَّسَ، لَا إِلَهَ إِلَّا اللَّهُ عَدَدَ الرِّيَاحِ فِي الْبَرَارِي وَالصُّخُورِ، لَا إِلَهَ إِلَّا اللَّهُ مِنَ الْيَوْمِ إِلَى يَوْمِ يُنْفَخُ فِي الصُّورِ', 10]),
    ],
  },
];

// ---- for a whole month

const OF_MONTH = {
  [RAJAB]: [
    mafatih('رجب شهر الاستغفار لأمتي، فأكثروا فيه الاستغفار فإنه غفور رحيم … فاستكثروا من قول: أستغفر الله وأسأله التوبة',
      'Rajab is the month of seeking forgiveness for my nation, so seek forgiveness often in it, for He is forgiving and merciful … so say often: I ask God for forgiveness and I ask Him to accept my repentance.',
      EACH_DAY_OF_MONTH, [ISTIGHFAR_TAWBA]),
    mafatih('من استغفر الله في رجب سبعين مرة بالغداة وسبعين مرة بالعشي يقول: أستغفر الله وأتوب إليه، فإذا بلغ تمام سبعين مرة رفع يديه وقال: اللهم اغفر لي وتب علي، فإن مات في رجب مات مرضيا عنه، ولا تمسه النار ببركة رجب',
      'Whoever seeks God’s forgiveness in Rajab seventy times in the morning and seventy times in the evening, saying: I ask God for forgiveness and I turn to Him in repentance; and after the seventy raises their hands and says: O God, forgive me and accept my repentance; then if they die in Rajab, they die with God pleased with them, and the Fire does not touch them, by the blessing of Rajab.',
      { ar: 'صباحا، ومثلها مساء', en: 'In the morning, and again in the evening' }, [ISTIGHFAR, 70]),
    mafatih('من لم يقدر على ذلك يسبح الله في كل يوم مائة مرة بهذا التسبيح لينال أجر الصيام فيه',
      'Whoever is not able to do that glorifies God a hundred times each day with this glorification, to gain the reward of fasting in it.',
      { ar: 'كل يوم، لمن لا يقدر على الصيام', en: 'Every day, for those who cannot fast' },
      ['سُبْحَانَ الْإِلَهِ الْجَلِيلِ، سُبْحَانَ مَنْ لَا يَنْبَغِي التَّسْبِيحُ إِلَّا لَهُ، سُبْحَانَ الْأَعَزِّ الْأَكْرَمِ، سُبْحَانَ مَنْ لَبِسَ الْعِزَّ وَهُوَ لَهُ أَهْلٌ', 100]),
    mafatih('من قال في رجب: لا إله إلا الله ألف مرة كتب الله له مائة ألف حسنة، وبنى الله له مائة مدينة في الجنة',
      'Whoever says “there is no god but God” a thousand times in Rajab, God writes for them a hundred thousand good deeds and builds for them a hundred cities in Paradise.',
      IN_THE_MONTH, [TAHLIL, 1000]),
    mafatih('من قال في رجب: أستغفر الله الذي لا إله إلا هو وحده لا شريك له وأتوب إليه مائة مرة وختمها بالصدقة، ختم الله له بالرحمة والمغفرة',
      'Whoever says a hundred times in Rajab: I ask forgiveness of God, there is no god but Him, alone, without partner, and I turn to Him in repentance; and ends it with charity, God seals their life with mercy and forgiveness.',
      MONTH_THEN_CHARITY,
      ['أَسْتَغْفِرُ اللَّهَ الَّذِي لَا إِلَهَ إِلَّا هُوَ وَحْدَهُ لَا شَرِيكَ لَهُ وَأَتُوبُ إِلَيْهِ', 100]),
    mafatih('أن يستغفر في هذا الشهر ألف مرة قائلا: أستغفر الله ذا الجلال والإكرام من جميع الذنوب والآثام، ليغفر له الله الرحيم',
      'To seek forgiveness a thousand times in this month, saying: I ask forgiveness of God, Lord of majesty and honour, for all sins and wrongs; so that God, the Merciful, forgives them.',
      IN_THE_MONTH,
      ['أَسْتَغْفِرُ اللَّهَ ذَا الْجَلَالِ وَالْإِكْرَامِ مِنْ جَمِيعِ الذُّنُوبِ وَالْآثَامِ', 1000]),
    mafatih('فضلا كثيرا لقراءة قل هو الله أحد عشرة آلاف مرة أو ألف مرة أو مائة مرة في شهر رجب',
      'Great merit for reciting “Say: He is God, the One” ten thousand times, or a thousand times, or a hundred times in the month of Rajab.',
      IN_THE_MONTH, [IKHLAS, 100, WHOLE_SURAH]),
  ],
  [SHABAN]: [
    mafatih('أن يقول في كل يوم سبعين مرة: أستغفر الله وأسأله التوبة',
      'To say seventy times each day: I ask God for forgiveness and I ask Him to accept my repentance.',
      EACH_DAY_OF_MONTH, [ISTIGHFAR_TAWBA, 70]),
    mafatih('أن يستغفر كل يوم سبعين مرة قائلا: أستغفر الله الذي لا إله إلا هو الرحمن الرحيم الحي القيوم وأتوب إليه … ومن استغفر في كل يوم من هذا الشهر سبعين مرة كان كمن استغفر الله سبعين ألف مرة في سائر الشهور',
      'To seek forgiveness seventy times each day, saying: I ask forgiveness of God, there is no god but Him, the Compassionate, the Merciful, the Living, the Sustainer, and I turn to Him in repentance … Whoever seeks forgiveness seventy times on each day of this month is like one who sought it seventy thousand times in the other months.',
      EACH_DAY_OF_MONTH,
      ['أَسْتَغْفِرُ اللَّهَ الَّذِي لَا إِلَهَ إِلَّا هُوَ الرَّحْمَنُ الرَّحِيمُ الْحَيُّ الْقَيُّومُ وَأَتُوبُ إِلَيْهِ', 70]),
    mafatih('أن يقول في شعبان ألف مرة: لا إله إلا الله ولا نعبد إلا إياه مخلصين له الدين ولو كره المشركون. ولهذا العمل الشريف أجر عظيم ويكتب لمن أتى به عبادة ألف سنة',
      'To say a thousand times in Sha‘ban: There is no god but God, and we worship none but Him, devoting our faith to Him alone, even if the idolaters dislike it. This noble deed has a great reward: the worship of a thousand years is written for whoever does it.',
      IN_THE_MONTH,
      ['لَا إِلَهَ إِلَّا اللَّهُ وَلَا نَعْبُدُ إِلَّا إِيَّاهُ مُخْلِصِينَ لَهُ الدِّينَ وَلَوْ كَرِهَ الْمُشْرِكُونَ', 1000]),
  ],
  [RAMADAN]: [
    mafatih('أن يذكر الله تعالى في كل يوم مائة مرة بهذه الأذكار',
      'To remember God, the Exalted, a hundred times each day with these words.',
      EACH_DAY_OF_MONTH,
      ['سُبْحَانَ الضَّارِّ النَّافِعِ، سُبْحَانَ الْقَاضِي بِالْحَقِّ، سُبْحَانَ الْعَلِيِّ الْأَعْلَى، سُبْحَانَهُ وَبِحَمْدِهِ سُبْحَانَهُ وَتَعَالَى', 100]),
    mafatih('من سنن شهر رمضان الصلاة على النبي صلى الله عليه وآله في كل يوم مائة مرة، والأفضل أن يزيد عليها',
      'Among the practices of the month of Ramadan is to send blessings upon the Prophet, God’s blessings be upon him and his family, a hundred times each day. More than that is better.',
      EACH_DAY_OF_MONTH, [SALAWAT, 100]),
  ],
};

// ---- for a weekday. The books give numbers for these two only.

const OF_WEEKDAY = {
  [THURSDAY]: [
    mafatih('ويستحب في يوم الخميس الصلاة على النبي صلى الله عليه وآله ألف مرة',
      'It is recommended on Thursday to send blessings upon the Prophet, God’s blessings be upon him and his family, a thousand times.',
      DURING_DAY, [SALAWAT, 1000]),
  ],
  [FRIDAY]: [
    mafatih('أن يصلي على النبي وآله ألف مرة … فلا أقل من المائة مرة ليكون وجهه يوم الحساب مشرقا',
      'To send blessings upon the Prophet and his family a thousand times … and no less than a hundred times, so that one’s face is radiant on the Day of Reckoning.',
      DURING_DAY, [SALAWAT, 1000]),
    mafatih('من صلى على محمد وآله يوم الجمعة مائة مرة، وقال مائة مرة: أستغفر الله ربي وأتوب إليه، وقرأ التوحيد مائة مرة غفر له البتة',
      'Whoever on Friday sends blessings upon Muhammad and his family a hundred times, says a hundred times: I ask God my Lord for forgiveness and I turn to Him in repentance, and recites al-Tawhid a hundred times, is surely forgiven.',
      DURING_DAY,
      [ISTIGHFAR_RABBI, 100], [IKHLAS, 100, WHOLE_SURAH]),
    mafatih('أفضل ساعات يوم الجمعة بعد العصر، وتقول مائة مرة: اللهم صل على محمد وآل محمد وعجل فرجهم',
      'The best hours of Friday are after mid-afternoon, and you say a hundred times: O God, bless Muhammad and the family of Muhammad, and hasten their relief.',
      { ar: 'والأفضل آخر النهار', en: 'Best late in the afternoon' }, [`${SALAWAT} وَعَجِّلْ فَرَجَهُمْ`, 100]),
  ],
};
const OF_FRIDAY_NIGHT = [
  mafatih('أقل الصلاة على محمد وآله في هذه الليلة مائة مرة وما زدت فهو أفضل',
      'The least is to send blessings upon Muhammad and his family a hundred times on this night, and more is better.',
      DURING_NIGHT, [SALAWAT, 100]),
];

// ---- for any day

const OF_ANY_DAY = [
  mafatih('من قال كل يوم مائة مرة: سبحان الله والحمد لله ولا إله إلا الله والله أكبر حرم الله جسده على النار',
      'Whoever says a hundred times each day: Glory be to God, praise be to God, there is no god but God, and God is the greatest, God makes their body forbidden to the Fire.',
      EVERY_DAY, [FOUR_TASBIHAT, 100]),
  mafatih('من قال كل يوم مائة مرة: لا حول ولا قوة إلا بالله لم يصبه الفقر',
      'Whoever says a hundred times each day: There is no power and no strength except through God, is not struck by poverty.',
      EVERY_DAY, ['لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', 100]),
  mafatih('النبي صلى الله عليه وآله كان يقول كل يوم سبعين مرة: أستغفر الله، وسبعين مرة: أتوب إلى الله',
      'The Prophet, God’s blessings be upon him and his family, used to say seventy times each day: I ask God for forgiveness, and seventy times: I turn to God in repentance.',
      EVERY_DAY, ['أَسْتَغْفِرُ اللَّهَ', 70], ['أَتُوبُ إِلَى اللَّهِ', 70]),
  mafatih('من قال في كل يوم مائة مرة: لا إله إلا الله الملك الحق المبين، كان له أمان من الفقر وأمن من وحشة القبر، واستجلب الغنى وفتحت له أبواب الجنة',
      'Whoever says a hundred times each day: There is no god but God, the King, the Truth, the Manifest, is safe from poverty and from the loneliness of the grave, draws wealth to themselves, and has the gates of Paradise opened for them.',
      EVERY_DAY, ['لَا إِلَهَ إِلَّا اللَّهُ الْمَلِكُ الْحَقُّ الْمُبِينُ', 100]),
  mafatih('ومن هلل مائة تهليلة كان أفضل الناس عملا إلا من قال أكثر من هذا',
      'Whoever says “there is no god but God” a hundred times does the best deed of all people, except one who says more than this.',
      EVERY_DAY, [TAHLIL, 100]),
  mafatih('من قال كل يوم خمسا وعشرين مرة: اللهم اغفر للمؤمنين والمؤمنات والمسلمين والمسلمات، كتب الله له بعدد كل مؤمن مضى وكل مؤمن بقي إلى يوم القيامة حسنة ومحا عنه سيئة ورفع له درجة',
      'Whoever says twenty-five times each day: O God, forgive the believing men and women and the Muslim men and women, God writes for them a good deed, erases a bad one and raises them a rank for every believer who has passed and every believer to come until the Day of Resurrection.',
      EVERY_DAY,
    ['اللَّهُمَّ اغْفِرْ لِلْمُؤْمِنِينَ وَالْمُؤْمِنَاتِ وَالْمُسْلِمِينَ وَالْمُسْلِمَاتِ', 25]),
  mafatih('من قال في كل يوم سبع مرات: الحمد لله على كل نعمة كانت أو هي كائنة، فقد أدى شكر ما مضى وشكر ما بقي',
      'Whoever says seven times each day: Praise be to God for every blessing that has been or is to be, has given thanks for what has passed and what is to come.',
      EVERY_DAY, ['الْحَمْدُ لِلَّهِ عَلَى كُلِّ نِعْمَةٍ كَانَتْ أَوْ هِيَ كَائِنَةٌ', 7]),
  mafatih('ما من عبد يقول كل يوم سبع مرات: أسأل الله الجنة وأعوذ بالله من النار، إلا قالت النار: يا رب أعذه',
      'No servant says seven times each day: I ask God for Paradise and I seek refuge with God from the Fire, without the Fire saying: O Lord, protect them.',
      EVERY_DAY, ['أَسْأَلُ اللَّهَ الْجَنَّةَ وَأَعُوذُ بِاللَّهِ مِنَ النَّارِ', 7]),
  mafatih('من قال كل يوم عشر مرات: بسم الله الرحمن الرحيم لا حول ولا قوة إلا بالله العلي العظيم، خرج من ذنوبه كيوم ولدته أمه',
      'Whoever says ten times each day: In the name of God, the Compassionate, the Merciful, there is no power and no strength except through God, the High, the Great, is freed of their sins as on the day their mother gave birth to them.',
      EVERY_DAY, ['بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ الْعَلِيِّ الْعَظِيمِ', 10]),
  mafatih('من قال في كل يوم خمس عشرة مرة: لا إله إلا الله حقا حقا، لا إله إلا الله إيمانا وتصديقا، لا إله إلا الله عبودية ورقا، أقبل الله عليه بوجهه ولم يصرف عنه حتى يدخل الجنة',
      'Whoever says fifteen times each day: There is no god but God, truly, truly; there is no god but God, in faith and belief; there is no god but God, in servitude and submission, God turns His face to them and does not turn it away until they enter Paradise.',
      EVERY_DAY,
    ['لَا إِلَهَ إِلَّا اللَّهُ حَقًّا حَقًّا، لَا إِلَهَ إِلَّا اللَّهُ إِيمَانًا وَتَصْدِيقًا، لَا إِلَهَ إِلَّا اللَّهُ عُبُودِيَّةً وَرِقًّا', 15]),
  mafatih('كان رسول الله صلى الله عليه وآله يقول في كل يوم ثلاثمائة وستين مرة عدد عروق الجسد: الحمد لله رب العالمين كثيرا على كل حال',
      'The Messenger of God, God’s blessings be upon him and his family, used to say three hundred and sixty times each day, the number of the body’s veins: Praise be to God, Lord of the worlds, abundantly, in every state.',
      EVERY_DAY, ['الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ كَثِيرًا عَلَى كُلِّ حَالٍ', 360]),
];

/** The dhikr whose number is for the whole month. A goal saved for one of them is a month's. */
export const MONTH_GOALS = Object.values(OF_MONTH).flat().filter(({ per }) => per === 'month').flatMap(({ say }) => say.map(({ text }) => text));

/** The Hijri date, `shift` days from the calculated one, because sightings of the moon differ. */
export function hijri(date, shift) {
  const shifted = new Date(date.getFullYear(), date.getMonth(), date.getDate() + shift, 12);
  const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {
    day: 'numeric', month: 'numeric', year: 'numeric',
  }).formatToParts(shifted);
  const number = (type) => parseInt(parts.find((part) => part.type === type).value, 10);
  return { day: number('day'), month: number('month'), year: number('year') };
}

const digits = (number, language) => number.toLocaleString(language === 'ar' ? 'ar-u-nu-arab' : 'en', { useGrouping: false });

/** Puts a Hijri date in words. */
export function hijriText({ day, month, year }, withYear = true) {
  const write = (language) => `${digits(day, language)} ${MONTHS[month - 1][language]}${withYear ? ` ${digits(year, language)}` : ''}`;
  return { ar: write('ar'), en: write('en') };
}

/**
 * What is recommended at `date`, grouped by the reason, the most particular first. All
 * wording is { ar, en }; the dhikr themselves are Arabic.
 */
export function suggestionsFor(date, shift) {
  // From dawn on, the night spoken of is the coming one; until then, it is this one.
  const nightShift = date.getHours() < DAWN ? shift : shift + 1;
  const weekday = date.getDay();
  const now = {
    day: hijri(date, shift),
    weekday,
    night: hijri(date, nightShift),
    nextNight: hijri(date, nightShift + 1),
    nightWeekday: (weekday + nightShift - shift) % 7,
  };
  const month = MONTHS[now.day.month - 1];
  const name = WEEKDAYS[weekday];
  const text = hijriText(now.day);
  return {
    title: { ar: `${name.ar} ${text.ar}`, en: `${name.en}, ${text.en}` },
    groups: [
      ...DATES.filter(({ when }) => when(now)).map(({ title, reason, passages }) => ({ kind: 'date', title: title(digits), reason, passages })),
      {
        kind: 'weekday',
        title: { ar: 'هذه الليلة: ليلة الجمعة', en: 'Tonight: the night before Friday' },
        reason: { ar: 'لأنها ليلة جمعة، كل أسبوع وفي أي شهر.', en: 'Because Friday begins tonight. Every week, in any month.' },
        passages: now.nightWeekday === FRIDAY ? OF_FRIDAY_NIGHT : [],
      },
      {
        kind: 'weekday',
        title: { ar: `أذكار يوم ${name.ar}`, en: `${name.en} dhikr` },
        reason: { ar: `لأنه يوم ${name.ar}، كل أسبوع وفي أي شهر.`, en: `Because it is ${name.en}. Every week, in any month.` },
        passages: OF_WEEKDAY[weekday] ?? [],
      },
      {
        kind: 'month',
        title: { ar: `أذكار شهر ${month.ar}`, en: `${month.en} dhikr` },
        reason: { ar: `لكل يوم من شهر ${month.ar}.`, en: `For any day of ${month.en}.` },
        passages: OF_MONTH[now.day.month] ?? [],
      },
      {
        kind: 'general',
        title: { ar: 'أذكار عامة', en: 'General dhikr' },
        reason: { ar: 'لكل يوم من أيام السنة.', en: 'For any day of the year.' },
        passages: OF_ANY_DAY,
      },
    ].filter(({ passages }) => passages.length),
  };
}
