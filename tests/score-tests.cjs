"use strict";

// Run: node tests/score-tests.cjs
// Checks every score in data/pieces.js without a browser: that it loads in abcjs,
// that its voices line up, and that licensed scores carry their credit.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const ABCJS = require("../vendor/abcjs-basic-min.js");

const read = (file) => fs.readFileSync(path.join(__dirname, "..", file), "utf8");

const data = vm.createContext({ window: {} });
vm.runInContext(read("data/composers.js"), data);
vm.runInContext(read("data/pieces.js"), data);
const PIECES = data.window.HARPSICHORD_PIECES;
const COMPOSERS = data.window.HARPSICHORD_COMPOSERS;

// app.js with an empty repertoire and a stand-in page, to reach its functions.
function loadApp() {
  const element = () => new Proxy({}, { get: (t, key) => (key in t ? t[key] : () => element()) });
  const document = { getElementById: element, querySelector: element, createElement: element, addEventListener() {} };
  const warnings = [];
  const app = vm.createContext({
    window: { addEventListener() {} }, document,
    console: { ...console, warn: (...args) => warnings.push(args) },
  });
  vm.runInContext(read("app.js"), app);
  return { app, warnings };
}
const { app, warnings } = loadApp();

const views = PIECES.flatMap((piece) => [
  { piece, name: "opening", abc: piece.abc },
  ...(piece.abcFull ? [{ piece, name: "whole piece", abc: piece.abcFull }] : []),
]);

test("ids are unique and every composer has a record", () => {
  assert.ok(PIECES.length > 0);
  assert.equal(new Set(PIECES.map((p) => p.id)).size, PIECES.length);
  for (const p of PIECES) assert.ok(COMPOSERS[p.composerId], `${p.id}: ${p.composerId}`);
});

test("every score loads and produces sound", () => {
  for (const { piece, name, abc } of views) {
    const tunes = ABCJS.parseOnly(app.alignSystems(abc));
    assert.equal(tunes.length, 1, `${piece.id} (${name})`);
    app.applyDefaultTempo(tunes[0], piece);
    const { tracks } = tunes[0].setUpAudio({});
    assert.ok(tracks.flat().some((e) => e.cmd === "note"), `${piece.id} (${name}) has no notes`);
  }
});

// abcjs draws a voice's name beside the first system but leaves it out of the width
// it reports, and the app sizes the picture by that width.
test("no score is drawn with a voice name, which would push notes off the card", () => {
  const anything = new Proxy(function () {}, { get: (t, key) => (key === Symbol.toPrimitive ? () => "" : anything), apply: () => anything, set: () => true });
  const drawn = [];
  const page = vm.createContext({
    console, document: anything,
    window: { addEventListener() {}, ABCJS: { renderAbc: (el, abc) => { drawn.push(abc); return []; } } },
  });
  vm.runInContext(read("app.js"), page);
  for (const piece of PIECES) {
    vm.runInContext('mode = "incipit"', page);
    page.renderScore(piece);
    vm.runInContext('mode = "full"', page);
    page.renderScore(piece);
  }
  assert.equal(drawn.length, 2 * PIECES.length);
  const named = drawn.filter((abc) => ABCJS.parseOnly(abc)[0].lines.some((line) => (line.staff || []).some((staff) => staff.title)));
  assert.equal(named.length, 0, `${named.length} of ${drawn.length} scores are drawn with a voice name`);
});

test("every voice in a score has the same number of bars", () => {
  warnings.length = 0;
  for (const { abc } of views) app.alignSystems(abc);
  assert.deepEqual(warnings, []);
});

test("realigning a score's lines keeps its music", () => {
  const music = (abc) => {
    const notes = ABCJS.parseOnly(abc)[0].setUpAudio({ qpm: 100 }).tracks.flat()
      .filter((e) => e.cmd === "note")
      .map((e) => `${e.start.toFixed(5)} ${e.pitch}`);
    return [...new Set(notes)].sort();
  };
  for (const { piece, name, abc } of views) {
    // Only scores whose voices already break at the same bars can be compared.
    const lines = {};
    let voice = null;
    for (const line of abc.slice(abc.indexOf("\nK:") + 1).split("\n").slice(1)) {
      const v = /^V:\s*(\S+)/.exec(line);
      if (v) voice = v[1];
      else if (voice && line.trim()) (lines[voice] ||= []).push(app.splitBars(line.replace(/\s*%(?!%).*$/, "")).length);
    }
    const shapes = Object.values(lines).map(String);
    if (shapes.some((shape) => shape !== shapes[0])) continue;
    assert.deepEqual(music(app.alignSystems(abc)), music(abc), `${piece.id} (${name})`);
  }
});

test("scores under a Creative Commons licence show their credit", () => {
  for (const { piece, name, abc } of views) {
    if (!/^Z:.*(Creative Commons|CC[ -]BY)/m.test(abc)) continue;
    const credit = piece.scoreCredit;
    assert.ok(credit, `${piece.id} (${name}) has no scoreCredit`);
    for (const key of ["attribution", "sourceLabel", "sourceUrl", "licenseLabel", "licenseUrl", "conversion"]) {
      assert.ok(credit[key], `${piece.id}: scoreCredit.${key}`);
    }
  }
});
