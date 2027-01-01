# CONTRACTABLE™

A free daily word game for contracted braille.

**Play it at [contractable.braillefirst.com](https://contractable.braillefirst.com).**

CONTRACTABLE gives you six tries to find a hidden five-cell word in Grade 2 Unified English Braille (UEB). You compare braille dots, not print letters. It is built first for people who use refreshable braille displays and screen readers.

CONTRACTABLE is a BrailleFirst project by Zachary Mason.

## How to play

1. Enter a word that is exactly five braille cells long. You can type letters or braille.
2. Submit your guess.
3. Use the feedback to plan your next guess.

Each row on the gameboard has three groups:

- **correct:** dots that are in the answer
- **guess:** the word you entered
- **wrong:** dots that are not in the answer

The correct and wrong groups build up as you guess. A new word appears each day at midnight in your own time zone.

The game's instructions list which kinds of words can be answers. For example, plurals and proper nouns are not used.

## Ways to enter a word

- **Braille Display:** type with a braille display or any keyboard.
- **Computer:** use the S, D, F, J, K and L keys as a six-key braille keyboard.
- **Touch Screen:** tap dots to raise or lower them.

You can also turn on print subtitles, which show the print letters or contraction under each braille cell.

## Accessibility

Braille and screen reader use shape every design decision:

- Guess feedback is sent to braille displays as braille dots, and never relies on color alone.
- Focus moves in a predictable order.
- Changes are tested on an iPhone with Safari and VoiceOver.

See [accessibility.md](accessibility.md) for details and known limitations. If something does not work with your setup, please [open an issue](https://github.com/zmason005/contractable/issues). Include your device, browser, screen reader and braille display.

## Suggest a word

Use the "Suggest words for the game" form on the game page. It checks that each word is exactly five cells in Grade 2 UEB before sending it.

Please open an issue before writing any code, so we can agree on the change first. See [contribute.md](contribute.md) for the terms.

## How it is built

CONTRACTABLE is a static website made with HTML, CSS and JavaScript, hosted on GitHub Pages. Braille translation uses [liblouis](https://github.com/liblouis/liblouis), which runs in the player's browser.

| File or folder | What it does |
|---|---|
| `index.html`, `styles.css` | Game page and its appearance |
| `main.js` | Game logic |
| `subtitles.js` | Print subtitles |
| `daily-word4.json` | Word bank |
| `brlunicode-mapping.json` | Matches braille characters to their dots |
| `louis-worker.js`, `easy-api-patched.js` | Connect the game to liblouis |
| `scripts/`, `tools/`, `.github/workflows/` | Add new words and post yesterday's word to Facebook |
| `tutorial/` | Interactive tutorial (in progress) |
| `demo/` | Recorder for making demonstration videos |

To add words to the word bank, see [README-WORDS.md](README-WORDS.md).

### Run it on your own computer

From the project folder, run:

```
python3 -m http.server 8000
```

Then open `http://127.0.0.1:8000` in a browser. You need an internet connection for braille translation.

## License

Copyright © 2026-2027 Zachary Mason. All rights reserved, except for third-party and open-source parts. You may play the game for free. See [LICENSE.md](LICENSE.md) for the full terms.

CONTRACTABLE is an independent project. It is not affiliated with the developers of liblouis or any other third party named here.
