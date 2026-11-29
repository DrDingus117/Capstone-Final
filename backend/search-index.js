// Glossary search built on the hash table in structures/hash-table.js.
//
// The index maps each WORD to the list of topic ids that contain it (an "inverted index"):
//     "noise"  ->  [3, 7]        "routine" -> [8]
// Looking up a word is a hash table search, so it does not scan every topic.
//
// Big O (W = total words in all topics, k = words in the query, m = topics per word):
//   build the index        O(W)   (one hash table insert per distinct word per topic)
//   search for one word    O(1) average
//   search for k words     O(k * m) to intersect the lists
//   memory                 O(W): one entry per distinct word, plus the id lists
const { HashTable } = require('./structures/hash-table');
const store = require('./store');

let index = null; // built the first time someone searches, rebuilt after topics change

const words = (text) => String(text).toLowerCase().match(/[a-z0-9']+/g) || [];

function build() {
  const table = new HashTable();
  for (const topic of store.listTopics()) {
    const seen = new Set();
    for (const w of words([topic.title, topic.category, topic.summary, ...topic.body].join(' '))) {
      if (w.length < 2 || seen.has(w)) continue;
      seen.add(w);
      const ids = table.get(w);
      if (ids) ids.push(topic.id);
      else table.set(w, [topic.id]);
    }
  }
  return table;
}

function invalidate() {
  index = null;
}

// Whole-word search. Several words must ALL appear in the topic.
function search(query) {
  const terms = [...new Set(words(query))].filter((w) => w.length >= 2);
  if (terms.length === 0) return [];
  if (index === null) index = build();
  let ids = null;
  for (const term of terms) {
    const found = index.get(term) || [];
    ids = ids === null ? [...found] : ids.filter((id) => found.includes(id));
    if (ids.length === 0) break;
  }
  return ids.map((id) => store.getTopic(id));
}

function stats() {
  if (index === null) index = build();
  return index.stats();
}

module.exports = { search, invalidate, stats };
