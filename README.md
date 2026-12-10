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
- `matcher.js` finds the phrases in that text. Tashkeel, hamza and spacing are ignored, and up to a quarter of the letters may differ, because engines write "صلي" for "صل" or "وعلى آل" for "وآل". Phrases of four letters or fewer must match exactly. When one phrase on the list contains another, the longer one wins if all of it was said.
- `suggestions.js` holds the recommended dhikr by weekday and Hijri month, with where each was read.
- `app.js` is the page. Phrases and counts are kept in the browser's local storage.

## Known limits

- Chrome sends the sound to Google to be recognised. Other browsers use their own service; Firefox has none.
- Several people reciting together are heard as one voice.
- The Hijri date is the Umm al-Qura calendar and can be moved by up to two days. It changes at midnight, not at sunset.
- Counts stay until they are reset; daily ones do not start over by themselves.
- Chrome on Android gets one result per session, to avoid counting twice. This has not been tried on a real phone, and neither has Safari.
