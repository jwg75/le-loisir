# Pavillon D

A private, single-player French immersion game. You work the front desk and room service in a small Montmartre hotel for one Thursday in October. Everything is in French; English appears only when you ask for it, and the game pauses while you read.

## Play

    node outils/serveur.mjs        # Node 18 or later; then open http://localhost:4173

No install, account or key is needed. Without the options below the game runs in its written mode: characters understand ordinary French about the service and their own subjects, and ask you to rephrase the rest.

## Options

| What | How | Cost and size | Where your data goes |
|---|---|---|---|
| English for anything you select | `node outils/installer.mjs traducteur` | free, about 135 MB once | stays on this computer |
| Speak your replies | `node outils/installer.mjs oreille` | free, about 105 MB once | stays on this computer |
| Open conversation, local | Run [Ollama](https://ollama.com) with any model that is good in French; optionally `MODELE=name node outils/serveur.mjs` | free, several GB | stays on this computer |
| Open conversation and voices, Claude | Open the game as a claude.ai artifact | uses your Claude plan | what you say goes to Claude |
| Voices, local | The best French voice your system has. If it sounds robotic, choose subtitles only, or install a better system voice | free | depends on your browser |

Game texts (every authored line, email, label) already have hand-written English, so the translator is needed only for your own words and for open conversation.
The browser's built-in speech recognition is off by default because it can send audio to the browser maker; you can allow it in Réglages.

## Controls

WASD or ZQSD to walk, mouse to look, E or click to act, Enter to write, hold V to speak, hold H for hints, T or Alt+click any word for English, Tab for phone and notebook. Touch works too. Full list under `?` in the game.

## Tests

    npm test                                    # rules, no browser
    cd outils && node essai-boucle.cjs          # needs Playwright and the game served on port 4176

Browser checks: `essai-plan`, `essai-marche`, `essai-boucle`, `essai-jeudi <debut|arrivee|soir|cinq|fin>`, `essai-langue`, `essai-ia`, `essai-suites <refaire|pause|frais|journal>`, `essai-divers <sauvegarde|pannes|comptoir|bar|telephone>`. `outils/catalogue.mjs` lists any French text without English.

The address is real; the game is an independent fiction with no link to the hotel. People, conversations and floor plans are invented. See `plan.html` for what is documented and what is guessed, and `CREDITS.md` for assets.
