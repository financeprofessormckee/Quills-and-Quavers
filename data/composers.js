/* ==========================================================================
 * Quills & Quavers — the composers.
 *
 * window.HARPSICHORD_COMPOSERS, keyed by the `composerId` each piece in
 * data/pieces.js references. Fields:
 *
 *   name        display name
 *   born, died  years as strings
 *   nationality one word, shown in the metadata list
 *   wikipedia   curated URL (app.js falls back to a search link if null)
 *   blurb       one or two sentences, shown under "More by this composer"
 * ========================================================================== */

window.HARPSICHORD_COMPOSERS = {
  bach: {
    name: "Johann Sebastian Bach",
    born: "1685",
    died: "1750",
    nationality: "German",
    wikipedia: "https://en.wikipedia.org/wiki/Johann_Sebastian_Bach",
    blurb: "Cantor of St. Thomas's in Leipzig and the central figure of Baroque keyboard music. Most of what he wrote for a keyboard without pedals — the Inventions, the Well-Tempered Clavier, the Goldberg Variations — was for harpsichord or clavichord, and he was known in his own lifetime as much for testing instruments as for playing them.",
  },
  handel: {
    name: "George Frideric Handel",
    born: "1685",
    died: "1759",
    nationality: "German-English",
    wikipedia: "https://en.wikipedia.org/wiki/George_Frideric_Handel",
    blurb: "Born the same year as Bach and in the same country, but with the opposite career: an international opera impresario who settled in London. His harpsichord suites were published partly in self-defence, after pirated editions of them began circulating in Amsterdam.",
  },
  cpebach: {
    name: "Carl Philipp Emanuel Bach",
    born: "1714",
    died: "1788",
    nationality: "German",
    wikipedia: "https://en.wikipedia.org/wiki/Carl_Philipp_Emanuel_Bach",
    blurb: "J. S. Bach's second surviving son and the leading keyboard composer of the generation after him, long employed at the court of Frederick the Great in Berlin. His Essay on the True Art of Playing Keyboard Instruments shaped how Haydn and Mozart learned to play.",
  },
  haydn: {
    name: "Joseph Haydn",
    born: "1732",
    died: "1809",
    nationality: "Austrian",
    wikipedia: "https://en.wikipedia.org/wiki/Joseph_Haydn",
    blurb: "Spent most of his working life as court composer to the Esterházy princes. His earlier keyboard sonatas were written for harpsichord, the later ones for the fortepiano, and the ones in between were published as playable on either — the exact moment one instrument handed the repertoire to the other.",
  },
  rameau: {
    name: "Jean-Philippe Rameau",
    born: "1683",
    died: "1764",
    nationality: "French",
    wikipedia: "https://en.wikipedia.org/wiki/Jean-Philippe_Rameau",
    blurb: "The leading French opera composer of the mid-eighteenth century and the author of the Treatise on Harmony (1722). His books of harpsichord pieces, mostly written before the operas, give nearly every movement a title and a character.",
  },
  scarlatti: {
    name: "Domenico Scarlatti",
    born: "1685",
    died: "1757",
    nationality: "Italian",
    wikipedia: "https://en.wikipedia.org/wiki/Domenico_Scarlatti",
    blurb: "Born in Naples in the same year as Bach and Handel, he spent most of his career in the Portuguese and then Spanish courts. He wrote 555 keyboard sonatas, most of them for Maria Barbara, and published thirty of them as the Essercizi in 1738."
  },
  bartok: {
    name: "Béla Bartók",
    born: "1881",
    died: "1945",
    nationality: "Hungarian",
    wikipedia: "https://en.wikipedia.org/wiki/B%C3%A9la_Bart%C3%B3k",
    blurb: "A Hungarian composer and folk-music collector whose field recordings of Hungarian and Romanian peasant melodies shaped his own style. The Romanian Folk Dances of 1915 are six short piano settings of tunes he gathered in Transylvania."
  },
  fischer: {
    name: "Johann Caspar Ferdinand Fischer",
    born: "c. 1656",
    died: "1746",
    nationality: "German",
    wikipedia: "https://en.wikipedia.org/wiki/Johann_Caspar_Ferdinand_Fischer",
    blurb: "Kapellmeister to the Margrave of Baden. His Ariadne musica, a cycle of preludes and fugues in many keys, is a forerunner of Bach's Well-Tempered Clavier, and his Musicalischer Parnassus names each of nine harpsichord suites for a Muse.",
  },
};
