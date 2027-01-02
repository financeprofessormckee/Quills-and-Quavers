# Quills & Quavers

A harpsichord explorer. The page picks one of 97 harpsichord pieces at random and shows its opening
bars in engraved notation. You can hear the passage, with each note highlighted as it
sounds, then open the whole score, read about the piece, or follow its composer to another.

[Open Quills & Quavers](https://financeprofessormckee.github.io/Quills-and-Quavers/)

## Use it

- **▶ Hear it** (or <kbd>Space</kbd>) plays the opening bars.
- **🎹 Whole piece** shows the full score with play, seek and speed controls. The score
  scrolls to follow the music.
- **🎲 Another piece** (or <kbd>N</kbd> while it is focused) picks another at random.
- **📚 Browse** searches by title or composer and filters by form. <kbd>Esc</kbd> closes it.
- **More by this composer** opens a related piece, and **← Back** returns to the last one.
- Each piece has its own `?piece=` link, which you can copy from the address bar.

To run it from a copy of this repository, open `index.html` in a browser. Playback
downloads its instrument sounds, so it needs an internet connection. The app has no
accounts or tracking.

## Scores and rights

The scores come from the [Mutopia Project](https://www.mutopiaproject.org/), converted
from LilyPond to ABC notation. Each was compared bar by bar with the Mutopia source and
read against its published PDF. The page names the source file under every piece, and the
`source` and `sourceFull` fields in [`data/pieces.js`](data/pieces.js) record what was
checked and any marks left out.

91 of the 97 scores are in the public domain. The other 6 are adapted from
typesettings under Creative Commons licenses, and those adaptations keep the same license:

| Piece | Typesetter | License |
| --- | --- | --- |
| [Johann Sebastian Bach, Invention 1 (BWV 772)](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=40) | Jeff Covey, © 2008 | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [Johann Sebastian Bach, Well-Tempered Clavier I, Fugue 2 in C minor (BWV 847)](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1941) | Urs Metzger, © 2014 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Johann Sebastian Bach, Invention No. 6 in E major (BWV 777)](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=159) | Jeff Covey, © 2008 | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [Johann Sebastian Bach, Invention No. 12 in A major (BWV 783)](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=174) | Jeff Covey, © 2008 | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [Johann Sebastian Bach, Well-Tempered Clavier I, Prelude 24 in B minor (BWV 869)](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=2049) | Heikki Junes, © 2015 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Johann Sebastian Bach, Prelude in C (BWV 924a)](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1028) | Jeff Covey | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |

Code written for the app is released under the [MIT License](LICENSE).

## Edit the repertoire

- [`data/composers.js`](data/composers.js) has one record per composer: name, dates,
  nationality, Wikipedia link and a short note.
- [`data/pieces.js`](data/pieces.js) has one record per piece, with its opening bars and
  whole score in ABC. The comment at the top of the file explains every field.

After changing either file, raise its `?v=` number in `index.html` so that browsers fetch
the new copy. The conversion tools that some records mention aren't part of this repository.

## Tests

Run these from the repository root. They use only Node.js built-ins.

- `node tests/score-tests.cjs` checks that every score loads and plays, that its voices line
  up, and that licensed scores carry their credit.
- `node tests/playback-tie-tests.cjs` checks that tied notes are held and not struck again.
- `node tests/page-tests.cjs` checks the <kbd>N</kbd> key and the language marked in titles.

## Bundled software

[abcjs](https://www.abcjs.net/) 6.4.4 draws the notation and plays it. It is MIT-licensed;
see [`vendor/abcjs.LICENSE`](vendor/abcjs.LICENSE). The sounds come from the
[FluidR3_GM soundfont](https://github.com/paulrosen/midi-js-soundfonts).

## Related apps

- [Pipe & Pedal](https://financeprofessormckee.github.io/Pipe-and-Pedal/): organ music
- [Hammers & Harmony](https://financeprofessormckee.github.io/Hammers-and-Harmony/): piano music
- [Cantus & Chronicle](https://financeprofessormckee.github.io/Cantus-and-Chronicle/):
  Gregorian chant

## Found a wrong note?

[Open an issue](https://github.com/financeprofessormckee/Quills-and-Quavers/issues) with the piece's
link, the bar, and what the score should say.
