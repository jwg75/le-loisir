# Progress

## Playable
- Thursday 15 October, whole day: street, garden, shift, pause, handover, cinema or home, journal, short Friday morning screen that reflects what happened.
- Four phone orders and requests, one drawing-room order, one bar order, two room deliveries, eight email threads, Sam's messages.
- One hour at the counter: morning coffees or evening drinks.

## Not built
- Friday to Wednesday. The Friday morning screen ends the story.
- Practice sessions made of emails or mixed tasks; a separate practice save.
- Off-shift tour of the empty suites. Suites 1, 2 and 3 exist as rooms but the story never enters them.
- Packaged desktop app.

## Known limits
- Written mode understands service French and each person's own subjects, by rules. It is not open conversation; outside its range people ask you to rephrase.
- Local speech recognition runs, but was only tried on a robotic test voice and made many mistakes on it. Try it with a real voice.
- Local translation is good on ordinary sentences and weaker on idioms; the idioms used in the game are hand-written.
- The local Ollama bridge in `outils/serveur.mjs` is written but has not been run with a real model.
- Open conversation with Claude was tested with a simulated model only; prompt, fallback and recovery work. The live model, voices and dictation on claude.ai need a signed-in person to confirm them.
- People are deliberately simple figures. Comparison against the reference photographs was done by eye.

## Next concrete task
Friday 16 October, 13:00 to 21:00. Add a `jour` field to the state, move Thursday's `LA`, `APPELS`, `EV` and `DEBUT` tables out of `js/recit.js` into `content/jours/jeudi.js`, then write `content/jours/vendredi.js`: Perrin's departure following Thursday's `faits.perrin` and `faits.depart14`, a drink on the wrong account, a split invoice, and Inès's flat viewing.

Implementation choice: plain ES modules with a vendored Three.js and no build step, instead of TypeScript and Vite, so the same folder runs locally and as a claude.ai page.
