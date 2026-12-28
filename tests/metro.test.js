// Run with: node --test
const test = require("node:test");
const assert = require("node:assert/strict");
const { LINE1, LINE2, STATION_NAMES, arabicOf, linesOf, shortestPath, fareFor, buildSegments } = require("../metro.js");

const trip = (from, to) => {
  const { path, lines } = shortestPath(from, to);
  return { stops: path.length - 1, segments: buildSegments(path, lines) };
};

test("the network has 84 stations, each with an Arabic name", () => {
  assert.equal(STATION_NAMES.length, 84);
  for (const name of STATION_NAMES) assert.ok(arabicOf[name], name);
});

test("only five stations are interchanges", () => {
  const interchanges = STATION_NAMES.filter(name => linesOf[name].size > 1);
  assert.deepEqual(interchanges.sort(), ["Al-Shohadaa", "Attaba", "Cairo University", "Nasser", "Sadat"]);
});

test("Ain Helwan to Kit Kat changes once, at Nasser", () => {
  const { stops, segments } = trip("Ain Helwan", "Kit Kat");
  assert.equal(stops, 21);
  assert.equal(fareFor(stops), 15);
  assert.deepEqual(segments, [
    { line: "L1", from: "Ain Helwan", to: "Nasser", stops: 18 },
    { line: "L3", from: "Nasser", to: "Kit Kat", stops: 3 },
  ]);
});

test("a Line 2 trip through the centre stays on Line 2", () => {
  // Lines 1 and 2 are equally long between Sadat and Al-Shohadaa.
  assert.deepEqual(trip("El Giza", "Masarra").segments.map(s => s.line), ["L2"]);
});

test("Lines 1 and 2 never ask for a change when both stations are on the same line", () => {
  for (const line of [LINE1, LINE2]) {
    for (const [from] of line) for (const [to] of line) {
      if (from !== to) assert.ok(trip(from, to).segments.length === 1, `${from} to ${to}`);
    }
  }
});

test("every trip exists, and is as long in both directions", () => {
  for (const from of STATION_NAMES) for (const to of STATION_NAMES) {
    if (from === to) continue;
    const there = trip(from, to), back = trip(to, from);
    assert.equal(there.stops, back.stops, `${from} to ${to}`);
    assert.equal(there.segments.length, back.segments.length, `${from} to ${to}`);
  }
});

test("the same station is a trip of zero stops", () => {
  assert.deepEqual(shortestPath("Sadat", "Sadat"), { path: ["Sadat"], lines: [] });
});

test("fares change after 9, 16 and 23 stops", () => {
  assert.deepEqual([1, 9, 10, 16, 17, 23, 24].map(fareFor), [10, 10, 12, 12, 15, 15, 20]);
});
