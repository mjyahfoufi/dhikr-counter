// Recommended dhikr, and why it is recommended now: a particular night or day, the
// month, the weekday, or any day at all.
//
// Each entry is a passage of the book, quoted whole, with the dhikr it gives, who it is
// narrated from and where the book took it from. Every one was read in the book named, not
// written from memory. Add one only after checking it the same way. A deed found in both
// books is credited to Mafatih al-Jinan; Iqbal al-A'mal is named only for what Mafatih does
// not have. Dhikr said after or inside a particular prayer is left out, and so is anything
// found in neither book.
//
// The texts used:
//   Mafatih al-Jinan: typed, erfan.ir/arabic/85300 to 85305, checked against two scans,
//     archive.org/details/20240707_20240707_1035 and BBib-Alex-17295. The dhikr of every
//     day are in its appendix, al-Baqiyat al-Salihat, which only the scans have.
//   Iqbal al-A'mal: archive.org/details/20240626_20240626_2012 and
//     umairastro90_yahoo_20180409
// Quotes leave out the vowel signs and the numbers of the book's lists, and "…" marks words
// left out. Where the scanned text was unclear the page itself was looked at.
//
// Who it is narrated from is what the passage says, or else the note the typed edition puts
// under it. Where neither names anyone, nobody is named here either.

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

// ---- who it is narrated from, and the books the passage was taken from

const PROPHET = { ar: 'رسول الله صلى الله عليه وآله', en: 'the Prophet Muhammad' };
const ALI = { ar: 'أمير المؤمنين علي عليه السلام', en: 'Imam Ali, the Commander of the Faithful' };
const BAQIR = { ar: 'الإمام محمد الباقر عليه السلام', en: 'Imam Muhammad al-Baqir' };
const SADIQ = { ar: 'الإمام جعفر الصادق عليه السلام', en: 'Imam Ja‘far al-Sadiq' };
const TUSI = { ar: 'الشيخ الطوسي', en: 'Shaykh al-Tusi' };
const MUFID = { ar: 'الشيخ المفيد', en: 'Shaykh al-Mufid' };
const FAYD = { ar: 'المحدث الفيض الكاشاني', en: 'al-Fayd al-Kashani' };

const IN_IQBAL = { ar: 'إقبال الأعمال، لابن طاووس', en: 'Iqbal al-A‘mal, by Ibn Tawus' };
const IN_ZAD = { ar: 'زاد المعاد، للمجلسي', en: 'Zad al-Ma‘ad, by al-Majlisi' };
const IN_MISBAH = { ar: 'مصباح المتهجد، للشيخ الطوسي', en: 'Misbah al-Mutahajjid, by Shaykh al-Tusi' };
const BY_SADUQ = { ar: 'ابن بابويه (الشيخ الصدوق)', en: 'Ibn Babawayh (Shaykh al-Saduq)' };

/** A narration: from whom, the nearest first, and the book it was taken from. */
const narrated = (from, ...by) => ({ kind: 'hadith', by, from });
/** A scholar's own words. */
const saidBy = (who, from) => ({ kind: 'words', by: [who], from });
/** A practice the book lists without telling it as a narration. */
const listed = (from) => ({ kind: 'deed', by: [], from });

/**
 * A passage, whole, its meaning in English (our own wording, not a published translation),
 * who it is narrated from, when to do it, and the dhikr in it: [text, how many, a note].
 * No number: as many as one can.
 */
const passage = (source, told, ar, en, when, ...say) => ({
  source,
  told,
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
    mafatih(narrated(IN_IQBAL, SADIQ),
      'ولقراءة التوحيد ألف مرة في هذا اليوم فضل، وروي أن الله تعالى ينظر إلى من قرأها نظر الرحمة',
      'Reciting al-Tawhid a thousand times on this day has merit. It is narrated that God, the Exalted, looks with mercy upon whoever recites it.',
      DURING_DAY, [IKHLAS, 1000, WHOLE_SURAH])),

  {
    title: () => ({ ar: 'يوم الجمعة في رجب', en: 'Fridays in Rajab' }),
    reason: { ar: 'لأنه يوم جمعة من شهر رجب، لا لكل جمعة.', en: 'Because it is a Friday and it is Rajab. Not for other Fridays.' },
    when: ({ day, weekday }) => day.month === RAJAB && weekday === FRIDAY,
    passages: [mafatih(narrated(IN_IQBAL),
      'وروي أيضا: أن من قرأ قل هو الله أحد مائة مرة في يوم الجمعة من شهر رجب كان له يوم القيامة نور يجذبه إلى الجنة',
      'It is also narrated that whoever recites “Say: He is God, the One” a hundred times on a Friday in the month of Rajab will have, on the Day of Resurrection, a light that draws them to Paradise.',
      DURING_DAY, [IKHLAS, 100, WHOLE_SURAH])],
  },

  onNight(SHABAN, 15, null,
    mafatih(narrated(IN_IQBAL, SADIQ, BAQIR),
      'أن يذكر الله بكل من هذه الأذكار مائة مرة: سبحان الله والحمد لله ولا إله إلا الله والله أكبر، ليغفر الله له ما سلف من معاصيه ويقضي له حوائج الدنيا والآخرة',
      'To remember God with each of these a hundred times: Glory be to God, praise be to God, there is no god but God, God is the greatest. So that God forgives one’s past sins and grants one’s needs in this world and the next.',
      DURING_NIGHT,
      ['سُبْحَانَ اللَّهِ', 100], ['الْحَمْدُ لِلَّهِ', 100], [TAHLIL, 100], ['اللَّهُ أَكْبَرُ', 100])),

  onNight(RAMADAN, 19, { ar: 'من ليالي القدر', en: 'a night of Qadr' },
    mafatih(listed(IN_IQBAL),
      'أن يقول مائة مرة: أستغفر الله ربي وأتوب إليه',
      'To say a hundred times: I ask God my Lord for forgiveness and I turn to Him in repentance.',
      DURING_NIGHT, [ISTIGHFAR_RABBI, 100])),
  {
    title: () => ({ ar: 'هذه الليلة: آخر ليلة من رمضان', en: 'Tonight: the last night of Ramadan' }),
    reason: {
      ar: 'لهذا التاريخ وحده. وإن لم يُرَ الهلال مساء الغد فهي ليلة الغد.',
      en: 'Only for this date. If the moon is not seen tomorrow evening, it is tomorrow night instead.',
    },
    when: ({ night, nextNight }) => night.month === RAMADAN && nextNight.month === SHAWWAL,
    passages: [mafatih(listed(IN_IQBAL),
      'قراءة سورة الأنعام والكهف ويس، ومائة مرة: أستغفر الله وأتوب إليه',
      'To recite the surahs al-An‘am, al-Kahf and Ya-Sin, and a hundred times: I ask God for forgiveness and I turn to Him in repentance.',
      DURING_NIGHT, [ISTIGHFAR, 100])],
  },

  onNight(DHU_AL_HIJJA, 9, ARAFAH,
    mafatih(narrated(IN_IQBAL),
      'أن يسبح ألف مرة بالتسبيحات العشر التي رواها السيد، وستأتي في أعمال يوم عرفة',
      'To glorify God a thousand times with the ten glorifications that al-Sayyid Ibn Tawus narrated, which come again among the deeds of the day of Arafah.',
      DURING_NIGHT, [TEN_TASBIHAT, 1000])),
  onDay(DHU_AL_HIJJA, 9, ARAFAH,
    iqbal(narrated({ ar: 'الشيخ الطوسي، ومحمد بن علي الطرازي في كتابه', en: 'Shaykh al-Tusi, and Muhammad ibn Ali al-Tarazi in his book' }, SADIQ),
      'فإذا وقفت للدعاء فعليك بالسكينة والوقار، واحمد الله تعالى وهلله ومجده وأثن عليه، وكبره مائة تكبيرة، واحمده مائة مرة، وسبحه مائة، واقرأ قل هو الله أحد مائة مرة. وقال محمد بن علي الطرازي في كتابه بإسناده عن الصادق عليه السلام مثل هذا العدد في التكبير والتحميد والتسبيح، وزاد عليه: وهلله مائة مرة',
      'When you stand to supplicate, be calm and dignified. Praise God, the Exalted, declare that there is no god but Him, glorify and extol Him. Say “God is the greatest” a hundred times, praise Him a hundred times, glorify Him a hundred times, and recite “Say: He is God, the One” a hundred times. Muhammad ibn Ali al-Tarazi narrates in his book, with his chain, from Imam al-Sadiq, peace be upon him, the same numbers for “God is the greatest”, praise and glorification, and adds: and say “there is no god but God” a hundred times.',
      { ar: 'قبل دعاء عرفة', en: 'Before the supplication of Arafah' },
      ['اللَّهُ أَكْبَرُ', 100], ['الْحَمْدُ لِلَّهِ', 100], ['سُبْحَانَ اللَّهِ', 100], [TAHLIL, 100]),
    mafatih(narrated(IN_IQBAL, PROPHET),
      'ثم قل ما ذكره ابن طاووس في كتاب الإقبال مرويا عن النبي صلى الله عليه وآله، وهو: سبحان الذي في السماء عرشه، سبحان الذي في الأرض حكمه، سبحان الذي في القبور قضاؤه، سبحان الذي في البحر سبيله، سبحان الذي في النار سلطانه، سبحان الذي في الجنة رحمته، سبحان الذي في القيامة عدله، سبحان الذي رفع السماء، سبحان الذي بسط الأرض، سبحان الذي لا ملجأ ولا منجى منه إلا إليه. ثم قل: سبحان الله والحمد لله ولا إله إلا الله والله أكبر مائة مرة، واقرأ التوحيد مائة مرة، وآية الكرسي مائة مرة، وصل على محمد وآله مائة مرة …',
      'Then say what Ibn Tawus gives in the book al-Iqbal, narrated from the Prophet, God’s blessings be upon him and his family: Glory be to Him whose throne is in the heaven, glory be to Him whose rule is on the earth, glory be to Him whose decree is in the graves, glory be to Him whose path is in the sea, glory be to Him whose authority is in the Fire, glory be to Him whose mercy is in Paradise, glory be to Him whose justice is on the Day of Resurrection, glory be to Him who raised the heaven, glory be to Him who spread out the earth, glory be to Him from whom there is no refuge and no escape except to Him. Then say a hundred times: Glory be to God, praise be to God, there is no god but God, and God is the greatest. Recite al-Tawhid a hundred times and the Verse of the Throne a hundred times, and send blessings upon Muhammad and his family a hundred times …',
      { ar: 'قبل دعاء عرفة', en: 'Before the supplication of Arafah' },
      [IKHLAS, 100, WHOLE_SURAH], [SALAWAT, 100])),
  {
    title: () => ({ ar: 'العشر الأوائل من ذي الحجة', en: 'The first ten days of Dhu al-Hijja' }),
    reason: { ar: 'لهذه الأيام العشرة وحدها، لا لبقية الشهر.', en: 'Only for these ten days, not the rest of the month.' },
    when: ({ day }) => day.month === DHU_AL_HIJJA && day.day <= 10,
    passages: [
      mafatih(narrated(IN_IQBAL),
        'أن يدعو في كل يوم من أيام العشر بهذه الدعوات الخمس، وقد جاء بها جبرائيل إلى عيسى بن مريم هدية من الله تعالى ليدعو بهذا الدعاء في أيام العشر … ثم ذكر عيسى عليه السلام أجرا جزيلا للدعاء بكل من هذه الدعوات الخمس مائة مرة، ولا يبعد أن يكون الداعي بكل من هذه الدعوات في كل يوم عشر مرات ممتثلا لما ورد في الحديث كما احتمله العلامة المجلسي، والأفضل أن يدعى بكل منها في كل يوم مائة مرة',
        'To pray on each of the ten days with these five supplications. Gabriel brought them to Jesus, son of Mary, as a gift from God, the Exalted, to pray with during the ten days … Then Jesus, peace be upon him, told of a great reward for saying each of the five a hundred times. Saying each of them ten times a day may well be doing what the narration asks, as al-‘Allama al-Majlisi thought possible, and it is best to say each of them a hundred times every day.',
        { ar: 'كل يوم من العشر، والأفضل مائة مرة', en: 'Each of these days. 100 is better' },
        ['أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، بِيَدِهِ الْخَيْرُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ', 10],
        ['أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، أَحَدًا صَمَدًا لَمْ يَتَّخِذْ صَاحِبَةً وَلَا وَلَدًا', 10],
        ['أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، أَحَدًا صَمَدًا لَمْ يَلِدْ وَلَمْ يُولَدْ وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ', 10],
        ['أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، يُحْيِي وَيُمِيتُ وَهُوَ حَيٌّ لَا يَمُوتُ، بِيَدِهِ الْخَيْرُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ', 10],
        ['حَسْبِيَ اللَّهُ وَكَفَى، سَمِعَ اللَّهُ لِمَنْ دَعَا، لَيْسَ وَرَاءَ اللَّهِ مُنْتَهَى، أَشْهَدُ لِلَّهِ بِمَا دَعَا، وَأَنَّهُ بَرِيءٌ مِمَّنْ تَبَرَّأَ، وَأَنَّ لِلَّهِ الْآخِرَةَ وَالْأُولَى', 10]),
      mafatih(narrated(IN_IQBAL, ALI),
        'أن يهلل في كل يوم من العشر بهذا التهليل المروي عن أمير المؤمنين عليه السلام بأجره الجزيل، والأفضل التهليل به في كل يوم عشر مرات',
        'To say, on each of the ten days, this tahlil narrated from the Commander of the Faithful, peace be upon him, with its great reward. It is best to say it ten times each day.',
        { ar: 'كل يوم من العشر', en: 'Each of these days' },
        ['لَا إِلَهَ إِلَّا اللَّهُ عَدَدَ اللَّيَالِي وَالدُّهُورِ، لَا إِلَهَ إِلَّا اللَّهُ عَدَدَ أَمْوَاجِ الْبُحُورِ، لَا إِلَهَ إِلَّا اللَّهُ وَرَحْمَتُهُ خَيْرٌ مِمَّا يَجْمَعُونَ، لَا إِلَهَ إِلَّا اللَّهُ عَدَدَ الشَّوْكِ وَالشَّجَرِ، لَا إِلَهَ إِلَّا اللَّهُ عَدَدَ الشَّعْرِ وَالْوَبَرِ، لَا إِلَهَ إِلَّا اللَّهُ عَدَدَ الْحَجَرِ وَالْمَدَرِ، لَا إِلَهَ إِلَّا اللَّهُ عَدَدَ لَمْحِ الْعُيُونِ، لَا إِلَهَ إِلَّا اللَّهُ فِي اللَّيْلِ إِذَا عَسْعَسَ وَالصُّبْحِ إِذَا تَنَفَّسَ، لَا إِلَهَ إِلَّا اللَّهُ عَدَدَ الرِّيَاحِ فِي الْبَرَارِي وَالصُّخُورِ، لَا إِلَهَ إِلَّا اللَّهُ مِنَ الْيَوْمِ إِلَى يَوْمِ يُنْفَخُ فِي الصُّورِ', 10]),
    ],
  },
];

// ---- for a whole month

const OF_MONTH = {
  [RAJAB]: [
    mafatih(narrated(IN_ZAD, SADIQ, PROPHET),
      'وعن الصادق صلوات الله وسلامه عليه قال: قال رسول الله صلى الله عليه وآله: رجب شهر الاستغفار لأمتي، فأكثروا فيه الاستغفار فإنه غفور رحيم. ويسمى رجب الأصب لأن الرحمة على أمتي تصب فيه صبا، فاستكثروا من قول: أستغفر الله وأسأله التوبة',
      'Imam al-Sadiq, God’s blessings and peace be upon him, said: The Messenger of God, God’s blessings be upon him and his family, said: Rajab is the month of seeking forgiveness for my nation, so seek forgiveness often in it, for He is forgiving and merciful. Rajab is called al-Asabb, the pouring, because mercy is poured upon my nation in it. So say often: I ask God for forgiveness and I ask Him to accept my repentance.',
      EACH_DAY_OF_MONTH, [ISTIGHFAR_TAWBA]),
    mafatih(narrated(IN_IQBAL),
      'في الحديث: من استغفر الله في رجب سبعين مرة بالغداة وسبعين مرة بالعشي يقول: أستغفر الله وأتوب إليه، فإذا بلغ تمام سبعين مرة رفع يديه وقال: اللهم اغفر لي وتب علي، فإن مات في رجب مات مرضيا عنه، ولا تمسه النار ببركة رجب',
      'In the narration: Whoever seeks God’s forgiveness in Rajab seventy times in the morning and seventy times in the evening, saying: I ask God for forgiveness and I turn to Him in repentance; and after the seventy raises their hands and says: O God, forgive me and accept my repentance; then if they die in Rajab, they die with God pleased with them, and the Fire does not touch them, by the blessing of Rajab.',
      { ar: 'صباحا، ومثلها مساء', en: 'In the morning, and again in the evening' }, [ISTIGHFAR, 70]),
    mafatih(narrated(IN_ZAD),
      'واعلم أنه قد ورد لصوم شهر رجب فضل كثير، وروي أن من لم يقدر على ذلك يسبح الله في كل يوم مائة مرة بهذا التسبيح لينال أجر الصيام فيه',
      'Know that great merit has come for fasting in the month of Rajab, and it is narrated that whoever is not able to fast glorifies God a hundred times each day with this glorification, to gain the reward of fasting in it.',
      { ar: 'كل يوم، لمن لا يقدر على الصيام', en: 'Every day, for those who cannot fast' },
      ['سُبْحَانَ الْإِلَهِ الْجَلِيلِ، سُبْحَانَ مَنْ لَا يَنْبَغِي التَّسْبِيحُ إِلَّا لَهُ، سُبْحَانَ الْأَعَزِّ الْأَكْرَمِ، سُبْحَانَ مَنْ لَبِسَ الْعِزَّ وَهُوَ لَهُ أَهْلٌ', 100]),
    mafatih(narrated(IN_IQBAL, PROPHET),
      'وعنه صلى الله عليه وآله قال: من قال في رجب: لا إله إلا الله ألف مرة كتب الله له مائة ألف حسنة، وبنى الله له مائة مدينة في الجنة',
      'And the Prophet, God’s blessings be upon him and his family, said: Whoever says “there is no god but God” a thousand times in Rajab, God writes for them a hundred thousand good deeds and builds for them a hundred cities in Paradise.',
      IN_THE_MONTH, [TAHLIL, 1000]),
    mafatih(narrated(IN_IQBAL, PROPHET),
      'عن النبي صلى الله عليه وآله أنه قال: من قال في رجب: أستغفر الله الذي لا إله إلا هو وحده لا شريك له وأتوب إليه مائة مرة وختمها بالصدقة، ختم الله له بالرحمة والمغفرة، ومن قال أربعمائة مرة كتب الله له أجر مائة شهيد',
      'The Prophet, God’s blessings be upon him and his family, said: Whoever says a hundred times in Rajab: I ask forgiveness of God, there is no god but Him, alone, without partner, and I turn to Him in repentance; and ends it with charity, God seals their life with mercy and forgiveness. And whoever says it four hundred times, God writes for them the reward of a hundred martyrs.',
      MONTH_THEN_CHARITY,
      ['أَسْتَغْفِرُ اللَّهَ الَّذِي لَا إِلَهَ إِلَّا هُوَ وَحْدَهُ لَا شَرِيكَ لَهُ وَأَتُوبُ إِلَيْهِ', 100]),
    mafatih(listed({ ar: 'المراقبات، للميرزا جواد الملكي التبريزي', en: 'al-Muraqabat, by Mirza Jawad Maliki Tabrizi' }),
      'أن يستغفر في هذا الشهر ألف مرة قائلا: أستغفر الله ذا الجلال والإكرام من جميع الذنوب والآثام، ليغفر له الله الرحيم',
      'To seek forgiveness a thousand times in this month, saying: I ask forgiveness of God, Lord of majesty and honour, for all sins and wrongs; so that God, the Merciful, forgives them.',
      IN_THE_MONTH,
      ['أَسْتَغْفِرُ اللَّهَ ذَا الْجَلَالِ وَالْإِكْرَامِ مِنْ جَمِيعِ الذُّنُوبِ وَالْآثَامِ', 1000]),
    mafatih(narrated(IN_IQBAL),
      'روى السيد في الإقبال فضلا كثيرا لقراءة قل هو الله أحد عشرة آلاف مرة أو ألف مرة أو مائة مرة في شهر رجب',
      'Al-Sayyid Ibn Tawus narrates in al-Iqbal great merit for reciting “Say: He is God, the One” ten thousand times, or a thousand times, or a hundred times in the month of Rajab.',
      IN_THE_MONTH, [IKHLAS, 100, WHOLE_SURAH]),
  ],
  [SHABAN]: [
    mafatih(narrated(IN_ZAD, SADIQ),
      'أن يقول في كل يوم سبعين مرة: أستغفر الله وأسأله التوبة',
      'To say seventy times each day: I ask God for forgiveness and I ask Him to accept my repentance.',
      EACH_DAY_OF_MONTH, [ISTIGHFAR_TAWBA, 70]),
    mafatih(narrated({ ar: 'مصباح المتهجد للشيخ الطوسي، وزاد المعاد للمجلسي', en: 'Misbah al-Mutahajjid by Shaykh al-Tusi, and Zad al-Ma‘ad by al-Majlisi' }, SADIQ),
      'أن يستغفر كل يوم سبعين مرة قائلا: أستغفر الله الذي لا إله إلا هو الرحمن الرحيم الحي القيوم وأتوب إليه. ووردت كلمة الحي القيوم في بعض الروايات قبل كلمة الرحمن الرحيم، وبأي الروايتين عمل فقد أحسن. والاستغفار كما يستفاد من الروايات أفضل الأدعية والأذكار في هذا الشهر، ومن استغفر في كل يوم من هذا الشهر سبعين مرة كان كمن استغفر الله سبعين ألف مرة في سائر الشهور',
      'To seek forgiveness seventy times each day, saying: I ask forgiveness of God, there is no god but Him, the Compassionate, the Merciful, the Living, the Sustainer, and I turn to Him in repentance. In some narrations “the Living, the Sustainer” comes before “the Compassionate, the Merciful”, and whoever follows either one does well. Seeking forgiveness, as the narrations show, is the best of supplications and dhikr in this month, and whoever seeks forgiveness seventy times on each day of this month is like one who sought it seventy thousand times in the other months.',
      EACH_DAY_OF_MONTH,
      ['أَسْتَغْفِرُ اللَّهَ الَّذِي لَا إِلَهَ إِلَّا هُوَ الرَّحْمَنُ الرَّحِيمُ الْحَيُّ الْقَيُّومُ وَأَتُوبُ إِلَيْهِ', 70]),
    mafatih(narrated(IN_IQBAL, PROPHET),
      'أن يقول في شعبان ألف مرة: لا إله إلا الله ولا نعبد إلا إياه مخلصين له الدين ولو كره المشركون. ولهذا العمل الشريف أجر عظيم، ويكتب لمن أتى به عبادة ألف سنة',
      'To say a thousand times in Sha‘ban: There is no god but God, and we worship none but Him, devoting our faith to Him alone, even if the idolaters dislike it. This noble deed has a great reward: the worship of a thousand years is written for whoever does it.',
      IN_THE_MONTH,
      ['لَا إِلَهَ إِلَّا اللَّهُ وَلَا نَعْبُدُ إِلَّا إِيَّاهُ مُخْلِصِينَ لَهُ الدِّينَ وَلَوْ كَرِهَ الْمُشْرِكُونَ', 1000]),
  ],
  [RAMADAN]: [
    mafatih(saidBy(FAYD, { ar: 'خلاصة الأذكار، للفيض الكاشاني', en: 'Khulasat al-Adhkar, by al-Fayd al-Kashani' }),
      'أن يذكر الله تعالى في كل يوم مائة مرة بهذه الأذكار التي أوردها المحدث الفيض في كتاب خلاصة الأذكار',
      'To remember God, the Exalted, a hundred times each day with these words, which the scholar of hadith al-Fayd gives in his book Khulasat al-Adhkar.',
      EACH_DAY_OF_MONTH,
      ['سُبْحَانَ الضَّارِّ النَّافِعِ، سُبْحَانَ الْقَاضِي بِالْحَقِّ، سُبْحَانَ الْعَلِيِّ الْأَعْلَى، سُبْحَانَهُ وَبِحَمْدِهِ سُبْحَانَهُ وَتَعَالَى', 100]),
    mafatih(saidBy(MUFID, { ar: 'المقنعة، للشيخ المفيد', en: 'al-Muqni‘a, by Shaykh al-Mufid' }),
      'قال المفيد في المقنعة: إن من سنن شهر رمضان الصلاة على النبي صلى الله عليه وآله في كل يوم مائة مرة، والأفضل أن يزيد عليها',
      'Al-Mufid says in al-Muqni‘a: Among the practices of the month of Ramadan is to send blessings upon the Prophet, God’s blessings be upon him and his family, a hundred times each day. More than that is better.',
      EACH_DAY_OF_MONTH, [SALAWAT, 100]),
  ],
};

// ---- for a weekday. The books give numbers for these two only.

const OF_WEEKDAY = {
  [THURSDAY]: [
    mafatih(saidBy(TUSI, IN_MISBAH),
      'وقال الشيخ الطوسي: ويستحب في يوم الخميس الصلاة على النبي صلى الله عليه وآله ألف مرة، ويستحب أن يقول فيه: اللهم صل على محمد وآل محمد وعجل فرجهم وأهلك عدوهم من الجن والإنس من الأولين والآخرين. وإن قال ذلك من بعد العصر يوم الخميس إلى آخر نهار يوم الجمعة كان له فضل كثير',
      'Shaykh al-Tusi says: It is recommended on Thursday to send blessings upon the Prophet, God’s blessings be upon him and his family, a thousand times, and to say on it: O God, bless Muhammad and the family of Muhammad, hasten their relief, and destroy their enemies among the jinn and mankind, of the first and the last. Whoever says this from mid-afternoon on Thursday until the end of Friday has great merit.',
      DURING_DAY, [SALAWAT, 1000]),
  ],
  [FRIDAY]: [
    mafatih(narrated({ ar: 'مصباح المتهجد للشيخ الطوسي، والخصال للشيخ الصدوق', en: 'Misbah al-Mutahajjid by Shaykh al-Tusi, and al-Khisal by Shaykh al-Saduq' }, BAQIR),
      'أن يصلي على النبي وآله ألف مرة. وعن الباقر عليه السلام قال: ما من شيء من العبادة يوم الجمعة أحب إلي من الصلاة على محمد وآله الأطهار، وصلى الله عليهم أجمعين. أقول: فإن لم تسنح له الفرصة بالصلاة ألف مرة فلا أقل من المائة مرة ليكون وجهه يوم الحساب مشرقا',
      'To send blessings upon the Prophet and his family a thousand times. Imam al-Baqir, peace be upon him, said: No worship on Friday is dearer to me than sending blessings upon Muhammad and his pure family, God’s blessings be upon them all. The author adds: If one has no chance to send blessings a thousand times, then no less than a hundred times, so that one’s face is radiant on the Day of Reckoning.',
      DURING_DAY, [SALAWAT, 1000]),
    mafatih(narrated({ ar: 'كتاب العروس، لجعفر بن أحمد القمي', en: 'Kitab al-‘Arus, by Ja‘far ibn Ahmad al-Qummi' }, SADIQ),
      'وروي أن من صلى على محمد وآله يوم الجمعة مائة مرة، وقال مائة مرة: أستغفر الله ربي وأتوب إليه، وقرأ التوحيد مائة مرة، غفر له البتة',
      'It is narrated that whoever on Friday sends blessings upon Muhammad and his family a hundred times, says a hundred times: I ask God my Lord for forgiveness and I turn to Him in repentance, and recites al-Tawhid a hundred times, is surely forgiven.',
      DURING_DAY,
      [ISTIGHFAR_RABBI, 100], [IKHLAS, 100, WHOLE_SURAH]),
    mafatih(narrated(IN_MISBAH),
      'روي أن أفضل ساعات يوم الجمعة بعد العصر، وتقول مائة مرة: اللهم صل على محمد وآل محمد وعجل فرجهم',
      'It is narrated that the best hours of Friday are after mid-afternoon, and you say a hundred times: O God, bless Muhammad and the family of Muhammad, and hasten their relief.',
      { ar: 'والأفضل آخر النهار', en: 'Best late in the afternoon' }, [`${SALAWAT} وَعَجِّلْ فَرَجَهُمْ`, 100]),
  ],
};
const OF_FRIDAY_NIGHT = [
  mafatih(narrated(null),
    'روي أن ليلة الجمعة ليلتها غراء ويومها يوم زاهر، فأكثروا من قول: سبحان الله، والله أكبر، ولا إله إلا الله، وأكثروا من الصلاة على محمد وآل محمد عليهم السلام. وفي رواية أخرى: أن أقل الصلاة على محمد وآله في هذه الليلة مائة مرة، وما زدت فهو أفضل',
    'It is narrated that the night of Friday is a radiant night and its day a shining day, so say often: Glory be to God, God is the greatest, and there is no god but God; and send blessings often upon Muhammad and the family of Muhammad, peace be upon them. In another narration: the least is to send blessings upon Muhammad and his family a hundred times on this night, and more is better.',
    DURING_NIGHT, [SALAWAT, 100]),
];

// ---- for any day. All from the appendix, al-Baqiyat al-Salihat, under "the supplications of
// every day".

const POVERTY_AND_FIRE = [
  'وعن الصادق عليه السلام أنه قال: من قال كل يوم مائة مرة: لا حول ولا قوة إلا بالله، لم يصبه الفقر. ومن قال كل يوم مائة مرة: سبحان الله والحمد لله ولا إله إلا الله والله أكبر، حرم الله جسده على النار',
  'Imam al-Sadiq, peace be upon him, said: Whoever says a hundred times each day: There is no power and no strength except through God, is not struck by poverty. And whoever says a hundred times each day: Glory be to God, praise be to God, there is no god but God, and God is the greatest, God makes their body forbidden to the Fire.',
];

const OF_ANY_DAY = [
  mafatih(narrated(null, SADIQ), ...POVERTY_AND_FIRE, EVERY_DAY, [FOUR_TASBIHAT, 100]),
  mafatih(narrated(null, SADIQ), ...POVERTY_AND_FIRE, EVERY_DAY, ['لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', 100]),
  mafatih(narrated({ ar: 'الكليني والطبرسي وغيرهما', en: 'al-Kulayni, al-Tabrisi and others' }, SADIQ),
    'وروى الكليني والطبرسي وغيرهما بأسناد بعضها حسن وبعضها معتبر عن الصادق عليه السلام: أن النبي صلى الله عليه وآله كان يقول كل يوم سبعين مرة: أستغفر الله، وسبعين مرة: أتوب إلى الله',
    'Al-Kulayni, al-Tabrisi and others narrate, with chains some good and some reliable, from Imam al-Sadiq, peace be upon him, that the Prophet, God’s blessings be upon him and his family, used to say seventy times each day: I ask God for forgiveness, and seventy times: I turn to God in repentance.',
    EVERY_DAY, ['أَسْتَغْفِرُ اللَّهَ', 70], ['أَتُوبُ إِلَى اللَّهِ', 70]),
  mafatih(narrated({ ar: 'كشف الغمة، وأمالي الشيخ الطوسي', en: 'Kashf al-Ghumma, and the Amali of Shaykh al-Tusi' }, PROPHET),
    'وفي كشف الغمة وأمالي الشيخ الطوسي بسند معتبر عن رسول الله صلى الله عليه وآله أنه قال: من قال في كل يوم مائة مرة: لا إله إلا الله الملك الحق المبين، كان له أمان من الفقر وأمن من وحشة القبر، واستجلب الغنى، وفتحت له أبواب الجنة. والذكر في الأمالي: لا إله إلا الله الحق المبين. وعدده على رواية ثواب الأعمال والمحاسن للبرقي ثلاثون مرة',
    'In Kashf al-Ghumma and the Amali of Shaykh al-Tusi, with a reliable chain, the Messenger of God, God’s blessings be upon him and his family, said: Whoever says a hundred times each day: There is no god but God, the King, the Truth, the Manifest, is safe from poverty and from the loneliness of the grave, draws wealth to themselves, and has the gates of Paradise opened for them. In the Amali the words are: There is no god but God, the Truth, the Manifest. In the narration of Thawab al-A‘mal and of al-Barqi’s al-Mahasin, the number is thirty.',
    EVERY_DAY, ['لَا إِلَهَ إِلَّا اللَّهُ الْمَلِكُ الْحَقُّ الْمُبِينُ', 100]),
  mafatih(narrated({ ar: 'المحاسن، للبرقي', en: 'al-Mahasin, by al-Barqi' }, PROPHET),
    'وفي المحاسن عن النبي صلى الله عليه وآله أنه قال: من سبح الله مائة مرة كل يوم كان أفضل ممن ساق مائة بدنة إلى بيت الله الحرام، ومن حمد الله مائة تحميدة كان أفضل ممن أعتق مائة عبد، ومن كبر الله مائة تكبيرة كان أفضل ممن حمل مائة فرس في سبيل الله بسروجها ولجمها، ومن هلل مائة تهليلة كان أفضل الناس عملا إلا من قال أكثر من هذا',
    'In al-Mahasin, the Prophet, God’s blessings be upon him and his family, said: Whoever glorifies God a hundred times each day does better than one who drives a hundred camels for sacrifice to the Sacred House of God. Whoever praises God a hundred times does better than one who frees a hundred slaves. Whoever says “God is the greatest” a hundred times does better than one who gives a hundred horses, saddled and bridled, in the way of God. And whoever says “there is no god but God” a hundred times does the best deed of all people, except one who says more than this.',
    EVERY_DAY, [TAHLIL, 100]),
  mafatih(narrated(BY_SADUQ, SADIQ),
    'من قال كل يوم خمسا وعشرين مرة: اللهم اغفر للمؤمنين والمؤمنات والمسلمين والمسلمات، كتب الله له بعدد كل مؤمن مضى وكل مؤمن بقي إلى يوم القيامة حسنة، ومحا عنه سيئة، ورفع له درجة',
    'Whoever says twenty-five times each day: O God, forgive the believing men and women and the Muslim men and women, God writes for them a good deed, erases a bad one and raises them a rank for every believer who has passed and every believer to come until the Day of Resurrection.',
    EVERY_DAY,
    ['اللَّهُمَّ اغْفِرْ لِلْمُؤْمِنِينَ وَالْمُؤْمِنَاتِ وَالْمُسْلِمِينَ وَالْمُسْلِمَاتِ', 25]),
  mafatih(narrated(BY_SADUQ, SADIQ),
    'من قال في كل يوم سبع مرات: الحمد لله على كل نعمة كانت أو هي كائنة، فقد أدى شكر ما مضى وشكر ما بقي',
    'Whoever says seven times each day: Praise be to God for every blessing that has been or is to be, has given thanks for what has passed and what is to come.',
    EVERY_DAY, ['الْحَمْدُ لِلَّهِ عَلَى كُلِّ نِعْمَةٍ كَانَتْ أَوْ هِيَ كَائِنَةٌ', 7]),
  mafatih(narrated(BY_SADUQ, SADIQ),
    'روى ابن بابويه عن الصادق عليه السلام أنه قال: ما من عبد يقول كل يوم سبع مرات: أسأل الله الجنة وأعوذ بالله من النار، إلا قالت النار: يا رب أعذه',
    'Ibn Babawayh narrates that Imam al-Sadiq, peace be upon him, said: No servant says seven times each day: I ask God for Paradise and I seek refuge with God from the Fire, without the Fire saying: O Lord, protect them.',
    EVERY_DAY, ['أَسْأَلُ اللَّهَ الْجَنَّةَ وَأَعُوذُ بِاللَّهِ مِنَ النَّارِ', 7]),
  mafatih(narrated({ ar: 'البلد الأمين، للكفعمي', en: 'al-Balad al-Amin, by al-Kaf‘ami' }, PROPHET),
    'وفي البلد الأمين عن رسول الله صلى الله عليه وآله أنه قال: من قال كل يوم عشر مرات: بسم الله الرحمن الرحيم لا حول ولا قوة إلا بالله العلي العظيم، خرج من ذنوبه كيوم ولدته أمه، ودفع الله عنه سبعين بابا من البلاء، منها الجنون والجذام والبرص والفالج، ووكل الله تعالى به سبعين ألف ملك يستغفرون له',
    'In al-Balad al-Amin, the Messenger of God, God’s blessings be upon him and his family, said: Whoever says ten times each day: In the name of God, the Compassionate, the Merciful, there is no power and no strength except through God, the High, the Great, is freed of their sins as on the day their mother gave birth to them. God keeps from them seventy kinds of affliction, among them madness, leprosy, vitiligo and paralysis, and God, the Exalted, sets seventy thousand angels over them who ask forgiveness for them.',
    EVERY_DAY, ['بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ الْعَلِيِّ الْعَظِيمِ', 10]),
  mafatih(narrated({ ar: 'ثواب الأعمال، والمحاسن، والكافي', en: 'Thawab al-A‘mal, al-Mahasin and al-Kafi' }, SADIQ, PROPHET),
    'وفي ثواب الأعمال والمحاسن والكافي عن الصادق عليه السلام أنه قال: قال رسول الله صلى الله عليه وآله: من قال في كل يوم خمس عشرة مرة: لا إله إلا الله حقا حقا، لا إله إلا الله إيمانا وتصديقا، لا إله إلا الله عبودية ورقا، أقبل الله عليه بوجهه ولم يصرف عنه حتى يدخل الجنة',
    'In Thawab al-A‘mal, al-Mahasin and al-Kafi, Imam al-Sadiq, peace be upon him, said: The Messenger of God, God’s blessings be upon him and his family, said: Whoever says fifteen times each day: There is no god but God, truly, truly; there is no god but God, in faith and belief; there is no god but God, in servitude and submission, God turns His face to them and does not turn it away until they enter Paradise.',
    EVERY_DAY,
    ['لَا إِلَهَ إِلَّا اللَّهُ حَقًّا حَقًّا، لَا إِلَهَ إِلَّا اللَّهُ إِيمَانًا وَتَصْدِيقًا، لَا إِلَهَ إِلَّا اللَّهُ عُبُودِيَّةً وَرِقًّا', 15]),
  mafatih(narrated({ ar: 'الكافي، للكليني', en: 'al-Kafi, by al-Kulayni' }, SADIQ),
    'وروى الكليني بسند معتبر عن الصادق عليه السلام أنه قال: كان رسول الله صلى الله عليه وآله يقول في كل يوم ثلاثمائة وستين مرة عدد عروق الجسد: الحمد لله رب العالمين كثيرا على كل حال',
    'Al-Kulayni narrates with a reliable chain that Imam al-Sadiq, peace be upon him, said: The Messenger of God, God’s blessings be upon him and his family, used to say three hundred and sixty times each day, the number of the body’s veins: Praise be to God, Lord of the worlds, abundantly, in every state.',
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
