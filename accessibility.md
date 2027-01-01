# CONTRACTABLE accessibility

CONTRACTABLE is built first for people who read braille on a refreshable display and use a screen reader. This page describes what works now and what does not.

## What the game supports

**Braille output**

- Guesses and feedback are sent to braille displays as braille dot patterns.
- Each row gives the correct dots, your guess and the wrong dots, in that order.

**Entering a guess**

- **Braille Display:** type letters or braille into a standard edit field.
- **Computer:** use S, D, F, J, K and L as a six-key braille keyboard. Arrow keys or Tab move between cells, Backspace clears a cell and Enter submits.
- **Touch Screen:** each cell is a labeled group, and each dot is a button announced as raised or not raised.

**Screen reader behavior**

- Focus moves to the new row after a guess, and to the result when the game ends.
- Six-key and touch entry announce changes as you make them.
- Decorative items and duplicate visual content are hidden from screen readers.

**Visual display**

- Correct and wrong dots appear in separate, labeled columns, so color is not the only cue.
- Optional print subtitles show the letters or contraction under each braille cell.

## Known limitations

- **Speech without a braille display:** after a guess, the row is announced only by its number. The feedback itself is available in braille, but not yet in speech.
- **Recent iOS versions:** some braille may be missing or wrong on a braille display connected to an iPhone. Results can depend on the braille table selected in VoiceOver. A version of the game for iPhone is being tested.
- **Tutorial:** an interactive tutorial is in progress.
- **Braille codes:** the game uses Grade 2 Unified English Braille only.

## How it is tested

Testing is done mainly on an iPhone with Safari, VoiceOver and a refreshable braille display. Other combinations may behave differently, and reports about them are especially welcome.

## Report a barrier

Please [open an issue](https://github.com/zmason005/contractable/issues) with your device, browser, screen reader, braille display and braille table, and describe what happened.
