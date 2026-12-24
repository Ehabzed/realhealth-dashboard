// node tests/dates.test.js   (25 Dec 2026): times read 12-hour and dates read Thu 24 Dec on all three dashboard pages
const fs = require('fs'), path = require('path'), assert = require('assert');
let n = 0; const ok = (name, cond) => { assert(cond, name); n++; console.log('PASS ' + name); };
for (const f of ['multi.html', 'index.html', 'demo.html']) {
  const html = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  const scripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  ok(f + ': every inline script parses', scripts.length > 0 && scripts.every(s => { new Function(s); return true; }));
  const pick = name => new RegExp('^function ' + name + '\\(v\\) \\{.*$', 'm').exec(html)[0];
  const h = new Function(pick('t12') + pick('dayMon') + pick('niceDate') + 'return { t12, dayMon, niceDate };')();
  ok(f + ': 14:10 reads 2:10pm, midnight and noon right', h.t12('14:10') === '2:10pm' && h.t12('00:05') === '12:05am' && h.t12('12:00') === '12:00pm' && h.t12('9:21:00') === '9:21am' && h.t12('') === '' && h.t12('5:30pm') === '5:30pm');
  ok(f + ': 2026-12-24 reads Thu 24 Dec, tooltips 24 Dec, anything else passes through', h.niceDate('2026-12-24') === 'Thu 24 Dec' && h.niceDate('2027-01-01') === 'Fri 1 Jan' && h.dayMon('2026-12-24') === '24 Dec' && h.niceDate('') === '' && h.niceDate(undefined) === '' && h.niceDate('today') === 'today');
  ok(f + ': the crash-risk chip says 10:30pm', html.includes("'Sleep by 10:30pm'") && !html.includes("'Sleep by 10:30'"));
  ok(f + ': the checked stamp is 12-hour', /const timeStr = t12\(now\.getHours\(\)/.test(html) && !/toLocaleTimeString/.test(html));
  const raw = [/textContent = latest\['Date'\]/, /'last: ' \+ \(latest\['Date'\]/, /setText\('dr-(worst|best)', rec\[\w+\]\['Date'\]/, /s-date">' \+ r\['Date'\]/, /r\['Meal'\] \+ ' ' \+ r\['Time'\]/, /withWeight\[0\]\['Date'\] \+ '\)'/, /title="' \+ r\['Date'\]/, /esc\(String\(a\['Date'\]\)\)/, /<span>' \+ c\['Date'\]/, /data ' \+ latestDate/, /' ' \+ t : ''/, /title="' \+ d \+ \(lv/];
  ok(f + ': no raw date or 24-hour time is printed', raw.every(r => !r.test(html)));
}
console.log('\nALL PASSED (' + n + ')');
