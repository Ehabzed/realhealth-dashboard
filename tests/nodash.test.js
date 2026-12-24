// node tests/nodash.test.js   (25 Dec 2026, fault demo-dashboard-dashes): his hard line is no long dashes anywhere a client or
// a lead reads. Every page here is one. A dash typed as the character or as a code fails this test. One line is let through:
// the plan reader that SPLITS a date range a person typed in their sheet ("1 Jan -> 8 Jan"), which shows nothing itself.
const fs = require('fs'), path = require('path'), assert = require('assert');
let n = 0; const ok = (name, cond) => { assert(cond, name); n++; console.log('PASS ' + name); };
const DASH = /[\u2013\u2014]|\\u201[34]|&[mn]dash;|&#821[12];|&#x201[34];/gi;
const READS_TYPED_INPUT = /\.split\(\/\\s\*\(\?:->\|\\u2192\|\\u2013\|\\u2014\)\\s\*\/\)/;
const found = html => html.split('\n').map((l, i) => [i + 1, l]).filter(([, l]) => !READS_TYPED_INPUT.test(l) && l.match(DASH)).map(([i, l]) => i + ': ' + l.trim().slice(0, 90));
const root = path.join(__dirname, '..');
const pages = fs.readdirSync(root).filter(f => f.endsWith('.html'));
ok('there are pages to check', pages.length >= 5);
for (const f of pages) {
  const bad = found(fs.readFileSync(path.join(root, f), 'utf8'));
  ok(f + ': no long dash, typed or coded' + (bad.length ? ' (' + bad.slice(0, 3).join(' | ') + ')' : ''), bad.length === 0);
}
ok('a typed dash is caught', found('<b>6\u20138 reps</b>').length === 1 && found('<p>sleep \u2014 then train</p>').length === 1);
ok('a coded dash is caught', found("setText('x', '\\u2014');").length === 1 && found('a &mdash; b').length === 1 && found('a &#8211; b').length === 1);
ok('the sheet reader line is let through, and only that', found("const parts = String(r['Extra'] || '').split(/\\s*(?:->|\\u2192|\\u2013|\\u2014)\\s*/);").length === 0 && found("x.split('\\u2014')").length === 1);
ok('a plain hyphen and the word to are fine', found('<b>6 to 8 reps</b> <i>-</i> wake-ups').length === 0);
console.log('\nALL PASSED (' + n + ')');
