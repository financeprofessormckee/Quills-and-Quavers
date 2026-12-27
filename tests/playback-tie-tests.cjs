/* Run: node tests/playback-tie-tests.cjs
 * Musical locations are [written ABC measure, onset in whole notes]. Pickups
 * and repeat fragments count as written measures; audio repeats are all checked.
 * The fixture preserves the October 9 set of 302 tie assertions, without byte
 * offsets. Only Rameau's relocated C changes voice (4 -> 5).
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ABCJS = require('../vendor/abcjs-basic-min.js');
const ROOT = path.resolve(__dirname, '..');
const EPSILON = 1e-8;
const near = (a, b) => Math.abs(a - b) < EPSILON;

function indexScore(abc) {
  const tunes = ABCJS.parseOnly(abc);
  assert.equal(tunes.length, 1, 'exactly one complete tune');
  const tune = tunes[0];
  assert.ok(tune, 'score parses');
  const voices = [];
  for (const line of tune.lines) {
    let track = 0;
    for (const staff of line.staff || []) {
      for (const voice of staff.voices) {
        const state = voices[track] ||= { bar: 1, offset: 0, notes: [] };
        for (const element of voice) {
          if (element.el_type === 'bar') {
            if (state.offset > EPSILON) { state.bar++; state.offset = 0; }
          } else if (element.el_type === 'note') {
            state.notes.push({ bar: state.bar, offset: state.offset, element });
            state.offset += element.duration;
          }
        }
        track++;
      }
    }
  }
  return { tune, voices };
}

function elementAt(score, voice, location) {
  const matches = score.voices[voice - 1].notes.filter(
    n => n.bar === location[0] && near(n.offset, location[1]));
  assert.equal(matches.length, 1, `V${voice} measure/onset ${location}`);
  return matches[0].element;
}

function loadPieces() {
  const context = { window: {} };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'data/pieces.js'), 'utf8'), context);
  return context.window.HARPSICHORD_PIECES;
}

function main() {
  const pieces = loadPieces(), cache = new Map();
  function scoreFor(id) {
    if (!cache.has(id)) {
      const piece = pieces.find(p => p.id === id);
      assert.ok(piece, id);
      const score = indexScore(piece.abcFull);
      score.audio = score.tune.setUpAudio({ qpm: piece.qpm || 100 });
      cache.set(id, score);
    }
    return cache.get(id);
  }
  function attacks(id, voice, location, pitch) {
    const score = scoreFor(id), element = elementAt(score, voice, location);
    return score.audio.tracks[voice - 1].filter(e => e.cmd === 'note' &&
      (pitch === undefined || e.pitch === pitch) &&
      e.startChar >= element.startChar && e.startChar < element.endChar);
  }
  function exact(id, voice, location, pitch, duration) {
    const found = attacks(id, voice, location, pitch);
    assert.ok(found.length, `${id} V${voice} ${location} MIDI ${pitch} attacks`);
    for (const note of found) assert.ok(near(note.duration, duration),
      `${id} MIDI ${pitch}: ${note.duration} != ${duration}`);
    return found;
  }
  const fixture = JSON.parse(fs.readFileSync(path.join(__dirname, 'playback_tie_cases.json'), 'utf8'));
  assert.equal(fixture.length, 302, 'retain all October 9 assertions');
  for (const test of fixture) {
    const anchors = attacks(test.id, test.voice, test.anchor, test.pitch);
    assert.ok(anchors.length, JSON.stringify(test));
    assert.ok(anchors.every(e => e.duration + EPSILON >= test.minimumDuration), JSON.stringify(test));
    assert.equal(attacks(test.id, test.voice, test.destination, test.pitch).length, 0, JSON.stringify(test));
  }

  const sinfonia = 'bach-sinfonia-11-bwv-797';
  const laterD = exact(sinfonia, 4, [63, 1 / 16], 50, 1 / 2);
  for (const note of laterD) {
    const restStart = note.start - 1 / 16;
    const track = scoreFor(sinfonia).audio.tracks[3].filter(e => e.cmd === 'note');
    assert.ok(track.some(e => near(e.start + e.duration, restStart)), 'earlier D releases before rest');
    assert.ok(!track.some(e => e.start < note.start - EPSILON &&
      e.start + e.duration > restStart + EPSILON), 'rest is silent');
  }
  assert.equal(attacks(sinfonia, 4, [63, 1 / 8], 50).length, 0, 'D quarter is tied');
  assert.equal(attacks(sinfonia, 4, [64, 0], 50).length, 0, 'D dotted eighth is tied');

  const rondo = 'cpe-bach-rondo-e-flat-h288';
  exact(rondo, 3, [179, 3 / 8], 54, 1 / 4);
  assert.equal(attacks(rondo, 3, [179, 3 / 8], 55).length, 0, 'no G natural reattack');
  assert.equal(attacks(rondo, 3, [180, 0], 54).length, 0, 'G flat sustains across bar');

  const haydn = 'haydn-sonata-hob-xvi-27-iii';
  // Printed 114 = source-aligned ABC 115 = written fragment 121.
  exact(haydn, 2, [121, 0], 62, 3 / 8);
  exact(haydn, 2, [121, 0], 71, 1 / 4);
  exact(haydn, 2, [121, 1 / 4], 78, 1 / 8);
  exact(haydn, 2, [121, 1 / 4], 69, 1 / 8);
  assert.equal(attacks(haydn, 2, [121, 1 / 4], 62).length, 0, 'only D sustains');

  const rameau = 'rameau-tendres-plaintes';
  const tiedC = exact(rameau, 5, [61, 1 / 2], 60, 1 / 2);
  const freshC = exact(rameau, 4, [62, 1 / 4], 60, 1 / 4);
  exact(rameau, 4, [61, 1 / 4], 55, 1 / 2);
  assert.equal(attacks(rameau, 5, [62, 0], 60).length, 0, 'C sustains at barline');
  assert.equal(attacks(rameau, 4, [61, 1 / 2], 55).length, 0, 'G sustains into former chord');
  assert.equal(tiedC.length, freshC.length, 'same repeat occurrences');
  for (let i = 0; i < tiedC.length; i++)
    assert.ok(near(tiedC[i].start + tiedC[i].duration, freshC[i].start), 'C releases at written reattack');

  // Location lookup must survive formatting changes; stored byte offsets would not.
  const original = pieces.find(p => p.id === haydn).abcFull;
  const padded = indexScore(original.replace('\nV:1\n', '\n% harmless formatting change\nV:1\n'));
  assert.equal(elementAt(padded, 2, [121, 0]).pitches.find(p => p.startTie).name, 'D');
  // Each continuation used to reattack in another voice. Check the entire
  // audio mix for that pitch, including the second pass through each repeat.
  function sustain(score, voice, bar, sixteenth, pitch, length, joins, passes = 1) {
    const element = elementAt(score, voice, [bar, sixteenth / 16]);
    const notes = score.audio.tracks.flat().filter(e => e.cmd === 'note' && e.pitch === pitch);
    const anchors = notes.filter(e => e.startChar >= element.startChar && e.startChar < element.endChar);
    const label = `V${voice} bar ${bar} +${sixteenth}/16 MIDI ${pitch}`;
    assert.equal(anchors.length, passes, label);
    for (const anchor of anchors) {
      assert.ok(near(anchor.duration, length / 16), label + ' release');
      for (const join of joins)
        assert.ok(!notes.some(e => near(e.start, anchor.start + join / 16)), label + ' reattack');
    }
  }
  const fourth = 'bach-sinfonia-4-bwv-790';
  const opening = indexScore(pieces.find(p => p.id === fourth).abc);
  opening.audio = opening.tune.setUpAudio({ qpm: 100 });
  for (const score of [opening, scoreFor(fourth)])
    sustain(score, 2, 2, 6, 72, 3, [2]);
  sustain(scoreFor(fourth), 2, 14, 14, 67, 3, [2]);
  sustain(scoreFor('bach-sinfonia-6-bwv-792'), 2, 12, 14, 70, 10, [4]);
  const dance = scoreFor('bach-french-suite-5-allemande-bwv-816');
  // Count the pickup and the second section's pickup as written fragments.
  for (const [bar, upper, lower] of [[13, 69, 66], [26, 62, 59]]) {
    sustain(dance, 3, bar, 2, upper, 13, [2, 6], 2);
    sustain(dance, 3, bar, 4, lower, 11, [4], 2);
  }
  sustain(dance, 3, 20, 9, 71, 7, [3], 2);
  sustain(dance, 3, 21, 11, 69, 5, [1], 2);
  const fugue = scoreFor('bach-wtc2-fuga-2-bwv-871');
  sustain(fugue, 2, 27, 6, 66, 6, [2]);
  sustain(fugue, 3, 27, 5, 69, 7, [3]);
  exact('bach-wtc2-fuga-2-bwv-871', 1, [27, 1 / 2], 63, 1 / 4);
  console.log('302/302 original tie assertions, four original passages and nine additional tie locations plus the opening pass.');
}

module.exports = { indexScore, elementAt, loadPieces };
if (require.main === module) main();
