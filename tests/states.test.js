// node tests/states.test.js   (25 Dec 2026): missing HRV/RHR, sheet bold tags, plurals and two layout breaks
const fs = require('fs'), path = require('path'), assert = require('assert');
let n = 0; const ok = (name, cond) => { assert(cond, name); n++; console.log('PASS ' + name); };
for (const f of ['multi.html', 'index.html', 'demo.html']) {
  const html = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  const pick = name => new RegExp('^function ' + name + '\\(.*?^\\}|^function ' + name + '\\(.*\\}$', 'ms').exec(html)[0];
  const one = name => new RegExp('^function ' + name + '\\(.*$', 'm').exec(html)[0];
  const h = new Function(pick('esc') + one('boldOnly') + one('nums') + one('plural') + 'return { boldOnly, nums, plural };')();
  ok(f + ': bold and line breaks survive, everything else is text', h.boldOnly('<b>Order:</b><br><strong>x</strong> <img src=a onerror=1> <b onclick=1>') === '<b>Order:</b><br><strong>x</strong> &lt;img src=a onerror=1&gt; &lt;b onclick=1&gt;');
  ok(f + ': empty HRV values are dropped', JSON.stringify(h.nums([{ a: '' }, { a: '48' }, {}], 'a')) === '[48]');
  ok(f + ': 1 item, 2 items', h.plural(1, 'item') === '1 item' && h.plural(2, 'item') === '2 items');
  ok(f + ': both bloodwork prep boxes use boldOnly', html.includes("setHTML('curBwOrderPrep', boldOnly(") && html.includes('curBwOrderPrep2">\' + boldOnly('));
  ok(f + ': missing HRV or RHR says so instead of holding at your normal', /\} else if \(missing\.length\) \{[\s\S]{0,300}\} else \{[\s\S]{0,200}holding at your normal/.test(html) && html.includes("'no HRV data today'") && html.includes("'no RHR data yet'"));
  ok(f + ': no HRV is not read as low HRV, and empty sleep consistency or strain say no data', html.includes('const hrvDelta = hrvWeek.length ? avg(hrvWeek) - CONFIG.baseline.hrv : NaN;') && html.includes("setText('perf-consistency', '-')") && html.includes("setText('perf-strain', '-')"));
  ok(f + ': a steps tile with no data says so, never loading', (html.match(/setText\('sub-steps', 'no steps data yet'\); return;/g) || []).length === 2);
  ok(f + ': no Edit per client tag on the built Next Blood Draw card', !/Next Blood Draw <span[^>]*>edit per client<\/span><\/h2><div class="note note-gold"><span id="curBwOrderPrep2"/.test(html));
  ok(f + ': the protocol clock never wraps and Week of sits left on a phone', /\.pr-clock \{[^}]*white-space: nowrap/.test(html) && /\.top-meta \{ text-align: left; \}/.test(html));
}
console.log('\nALL PASSED (' + n + ')');
