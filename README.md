# Dhikr counter

Listens while you recite and counts each phrase on your list. Every phrase has its own count and goal, and all of them are counted at the same time.

## Run it

```
npm start
```

Open http://localhost:8080 in Google Chrome and allow the microphone. `npm test` runs the tests. There is nothing to install.

A phone will only give a page the microphone over HTTPS, so to try it on a phone the folder must be put on an HTTPS address. It is all static files.

## How it works

- `listener.js` keeps the browser's speech recognition running and passes on the text it writes.
- `matcher.js` finds the phrases in that text. Tashkeel, hamza and spacing are ignored, and up to a quarter of the letters may differ, because engines write "صلي" for "صل" or "وعلى آل" for "وآل". Phrases of four letters or fewer must match exactly. In phrases of five words or more the first word may be missing, because engines drop it right after other talk. When one phrase on the list contains another, the longer one wins if all of it was said.
- `suggestions.js` holds the recommended dhikr from Mafatih al-Jinan and Iqbal al-A‘mal, grouped by the reason: a particular night or day, the month, the weekday, or any day. A deed found in both books is credited to Mafatih al-Jinan.
- `app.js` is the page. Phrases and counts are kept in the browser's local storage. The words heard are never saved: only the latest 30 are shown, and they clear after 20 seconds of silence.

## Known limits

- Chrome sends the sound to Google to be recognised. Other browsers use their own service; Firefox has none.
- Several people reciting together are heard as one voice.
- The Hijri date is one day behind the calculated Umm al-Qura calendar unless another is chosen on the page. It changes at midnight, not at sunset, so the dhikr of a night shows on the day before it, marked "Tonight".
- Counts stay until they are reset; daily ones do not start over by themselves.
- Chrome on Android gets one result per session, to avoid counting twice. This has not been tried on a real phone, and neither has Safari.
