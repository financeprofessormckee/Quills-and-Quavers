"use strict";

// Run: node tests/page-tests.cjs
// Checks the N key and the language marked in titles, with a stand-in for the page.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const read = (file) => fs.readFileSync(path.join(__dirname, "..", file), "utf8");

const data = vm.createContext({ window: {} });
vm.runInContext(read("data/pieces.js"), data);
const PIECES = data.window.HARPSICHORD_PIECES;

// An element that remembers its listeners and its children, and ignores the rest.
function element(tagName = "DIV") {
  const own = {
    tagName, listeners: {}, children: [],
    addEventListener(type, run) { (own.listeners[type] = own.listeners[type] || []).push(run); },
    replaceChildren(...nodes) { own.children = nodes; },
    closest: () => null,
  };
  return new Proxy(own, { get: (t, key) => (key in t ? t[key] : () => element()) });
}

// app.js with an empty repertoire, counting the times it picks another piece.
function loadApp() {
  const byId = {};
  const document = element("DOCUMENT");
  document.getElementById = (id) => (byId[id] = byId[id] || element());
  document.createElement = (tag) => element(tag.toUpperCase());
  document.activeElement = element("BODY");
  const app = vm.createContext({ window: element(), document, console });
  vm.runInContext(read("app.js"), app);
  app.picked = 0;
  vm.runInContext("pickRandom = () => { picked += 1; };", app);

  // Press a key as a browser would: on the focused element, then up to the document.
  function press(target, key, modifiers = {}) {
    document.activeElement = target;
    const event = { key, preventDefault() {}, ...modifiers };
    [target, document].forEach((el) => (el.listeners.keydown || []).forEach((run) => run(event)));
  }
  return { app, press, byId: document.getElementById, body: element("BODY") };
}

test("N picks another piece only while that button has focus", () => {
  const { app, press, byId, body } = loadApp();
  for (const target of [body, byId("play-btn"), byId("browse-btn"), byId("piece-title")]) {
    press(target, "n");
    press(target, "N");
  }
  assert.equal(app.picked, 0, "N did something without the button focused");
  press(byId("next-btn"), "n");
  press(byId("next-btn"), "N");
  assert.equal(app.picked, 2);
});

test("browser shortcuts such as Ctrl+N are left alone", () => {
  const { app, press, byId } = loadApp();
  for (const modifier of ["ctrlKey", "altKey", "metaKey"]) press(byId("next-btn"), "n", { [modifier]: true });
  assert.equal(app.picked, 0);
});

test("a title marks its foreign phrase and nothing else", () => {
  const { app } = loadApp();
  const el = element();
  app.setTitle(el, { title: "Suite, Le Chat (Minuet)", lang: { code: "fr", text: "Le Chat" } });
  const [before, phrase, after] = el.children;
  assert.deepEqual([before, phrase.textContent, after], ["Suite, ", "Le Chat", " (Minuet)"]);
  assert.equal(phrase.lang, "fr");

  const plain = element();
  app.setTitle(plain, { title: "Minuet in G" });
  assert.equal(plain.textContent, "Minuet in G");
  assert.equal(plain.children.length, 0);
});

test("every lang field names a language and a phrase from its title", () => {
  const marked = PIECES.filter((piece) => piece.lang);
  assert.ok(marked.length > 0);
  for (const { id, title, lang } of marked) {
    assert.match(lang.code, /^[a-z]{2}$/, id);
    assert.equal(title.split(lang.text).length, 2, `${id}: "${lang.text}" should be in the title once`);
  }
});
