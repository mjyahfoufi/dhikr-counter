# Dhikr counter

Listens while you recite and counts each phrase on your list. Every phrase has its own count and goal, and all of them are counted at the same time. Every count is today's and starts over when a new day begins; what was said each day is kept, so each phrase also shows its total for the Hijri month and its last seven days. A goal is for each day, or for the whole month, as for a thousand times in Rajab. The page is in Arabic, with a button for English.

## Run it

```
npm start
```

Open http://localhost:8080 in Google Chrome and allow the microphone. `npm test` runs the tests. There is nothing to install.

A phone will only give a page the microphone over HTTPS, so to try it on a phone the folder must be put on an HTTPS address. It is all static files.

## How it works

Listening:

- `segmenter.js` cuts the sound into sentences, wherever the voice pauses.
- `ear.js` runs it on the microphone's sound, keeps the last minute in memory, and plays each sentence to the speech service.
- `listener.js` gives every sentence a recognition session of its own. One long session does not work: after the first sentence Chrome often returns nothing for the next ones, so a salawat said right after other talk was lost about half the time. Browsers that only listen to the microphone themselves, as Chrome on Android does, get one sentence per session instead.
- `matcher.js` finds the phrases in the text. Vowel signs, hamza and spacing are ignored, and up to a quarter of the letters may differ, because engines write "صلي" for "صل" or "وعلى آل" for "وآل". Phrases of four letters or fewer must match exactly. In phrases of five words or more the first word may be missing, and a word or verse said again is not held against it, so surat al-Ikhlas counts once, when all of it was said. When one phrase on the list contains another, the longer one wins if all of it was said.

The page:

- `app.js` is the page, and `texts.js` is everything it says, in both languages. It has three views: the counter, with a chip for each dhikr to change between them; your dhikr, each with today's count and the month's, and its last seven days when tapped; and what is recommended today, folded until a group is opened. Each recommended dhikr shows how many times to say it, when, and the book it is from; its button shows the whole passage, who it is narrated from and where the book took it from. A phone shows one at a time, with a bar at the bottom to change, and Back returns to the counter. A wide screen keeps the counter beside the other two. Adding and changing a dhikr, and the settings, open in a panel.
- `sw.js` keeps a copy of every file, so after one visit with the internet the page opens and works without it: counting by hand, your dhikr, and what is recommended today. Only listening needs the internet, because the speech service is Google's; offline, the page says so. With the internet the newest files are always fetched first, so a change reaches the next visit.
- `counts.js` keeps the counts, what was said each day and over the Hijri month, and starts every count over at the start of a new day. A dhikr's count for the month can be set by hand in its edit panel, to put a slip right or to start it again from 0; the days keep what was heard on them, and what is said after still adds to the month.
- `suggestions.js` holds the recommended dhikr, each with the whole passage it comes from and who it is narrated from, grouped by the reason: a particular night or day, the weekday, the month, or any day. Everything in it was read in Mafatih al-Jinan or Iqbal al-A‘mal, and a deed found in both is credited to Mafatih. Dhikr that belongs to a prayer is left out. A narrator is named only where the passage, or the note the edition puts under it, names one; a scholar's own words and a practice the book lists without a narration are marked as such. The English under the quotes is our own wording, not a published translation.

Phrases and counts are kept in the browser's local storage. Neither the sound nor the words heard are ever saved: only the latest 30 words are shown, and they clear after 20 seconds of silence.

## Known limits

- Chrome sends the sound to Google to be recognised. Other browsers use their own service; Firefox has none.
- In long talk without any pause, about one salawat in thirty was still missed in testing with recordings.
- Several people reciting together are heard as one voice.
- The Hijri date is one day behind the calculated Umm al-Qura calendar unless another is chosen in the settings. It changes at midnight, not at sunset, so the dhikr of a night shows on the day before it, marked "Tonight", and stays until 6 in the morning. Every count also starts over at 6.
- It has not been tried on a real phone or in Safari.
