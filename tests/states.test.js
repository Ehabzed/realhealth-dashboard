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
  ok(f + ': missing HRV or RHR says so instead of holding at your normal', /\} else if \(missing\.length\) \{[\s\S]{0,700}\} else \{[\s\S]{0,200}holding at your normal/.test(html) && html.includes("'no HRV data today'") && html.includes("'no RHR data yet'"));
  ok(f + ': no HRV is not read as low HRV, and empty sleep consistency or strain say no data', /const hrvDelta = (HAVE_NORMAL\.hrv && )?hrvWeek\.length \? avg\(hrvWeek\) - CONFIG\.baseline\.hrv : NaN;/.test(html) && html.includes("setText('perf-consistency', '-')") && html.includes("setText('perf-strain', '-')"));
  ok(f + ': a steps tile with no data says so, never loading', (html.match(/setText\('sub-steps', 'no steps data yet'\); return;/g) || []).length === 2);
  ok(f + ': no Edit per client tag on the built Next Blood Draw card', !/Next Blood Draw <span[^>]*>edit per client<\/span><\/h2><div class="note note-gold"><span id="curBwOrderPrep2"/.test(html));
  ok(f + ': the protocol clock never wraps and Week of sits left on a phone', /\.pr-clock \{[^}]*white-space: nowrap/.test(html) && /\.top-meta \{ text-align: left; \}/.test(html));
  const g = new Function([one('t12'), one('clock24'), one('numOrNull'), one('fmtHM'), one('plural'), pick('sleepLine')].join('\n') + '\nreturn { clock24, sleepLine };')();
  ok(f + ': standing rule times show as 12 hour, a 3:00 rest stays', g.clock24('cut-off 12:00, up 07:30, rest 3:00, 14:00') === 'cut-off 12:00pm, up 7:30am, rest 3:00, 2:00pm' && html.includes("Detail: clock24(r['Detail'])"));
  const line = w => g.sleepLine({ 'Duration (min)': '480', 'Efficiency %': '90', 'Disturbances': w });
  ok(f + ': wake-ups read 0, 1 or are left out', line(0).endsWith('0 wake-ups') && line('1').endsWith('1 wake-up') && line('').endsWith('90% efficient') && g.sleepLine({}) === 'asleep');
  ok(f + ': no comparison with your normal from under 5 nights', html.includes('return v.length >= 5 ? avg(v) : null;') && html.includes("diff === null ? '' :") && html.includes("else if (biggest) read += 'Both"));
  ok(f + ': no empty blood draw or summary card', html.includes("const drawCard = !hasPrep ? ''") && html.includes("const summaryCard = !hasSummary ? ''"));
  const markup = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/g, '');
  ok(f + ': no [placeholder] or per client text on the page', !/\[[A-Za-z][^\]]*\]|per client/i.test(markup));
  ok(f + ': the tapped sub tab scrolls into view and a lone meal name takes the row', html.includes('st.scrollIntoView(') && html.includes('.stack-item .si-name:only-child { grid-column: 1 / -1; }'));
  ok(f + ': priority, to-do, meal and stack text shows 12 hour, saved keys keep the sheet title', (html.match(/class="(?:t-main|t-sub|si-name|si-desc)">' \+ esc\(clock24\(r\['/g) || []).length >= 6 && !/class="(?:t-main|t-sub|si-name|si-desc)">' \+ esc\(r\[/.test(html) && !/rhKey\([^)]*clock24/.test(html));
  const dash = new Function(one('plainDash') + 'return plainDash;')();
  const L = String.fromCharCode(8212), N = String.fromCharCode(8211);
  ok(f + ': sheet dashes show as to between numbers, else a hyphen', dash('6' + N + '8 reps, Upper ' + L + ' Push') === '6 to 8 reps, Upper - Push' && dash('Push-up 3 - 4') === 'Push-up 3 - 4');
  ok(f + ': dashes are tidied on screen after the lift keys are read, never in client text', html.indexOf('initLiftLogger();') < html.indexOf('  tidyDashes();\n}') && html.includes("closest('.q-answered, .t-reply, .ex-log')") && !/notesList[^;]*plainDash/.test(html));
  const els = [['readinessHeadline', "Loading today's readiness\u2026"], ['nsState', 'Loading, protect tonight'], ['x', 'loading'], ['perfInsight', 'Loading insight\u2026']].map(a => ({ id: a[0], textContent: a[1] }));
  new Function('document', pick('settleLoading') + 'settleLoading();')({ querySelectorAll: () => els });
  ok(f + ': nothing stays on loading, the protect tonight verdict is kept', els.map(e => e.textContent).join('|') === 'No recovery data yet|Loading, protect tonight|no data yet|Nothing here yet.' && /renderSyncStamp\(\);\n\s*settleLoading\(\);/.test(html));
  if (f === 'multi.html') ok(f + ': no normal is claimed before there are days behind it', html.includes('if (pool.length < 6) return;') && html.includes('HAVE_NORMAL.hrv && hrvWeek.length') && (html.match(/still learning your normal/g) || []).length >= 6 && html.includes('} else if (!HAVE_NORMAL.recovery || !HAVE_NORMAL.hrv) {'));
}
const demo = fs.readFileSync(path.join(__dirname, '..', 'demo.html'), 'utf8');
ok('demo: protein, fat and calories agree, and it speaks to you', !demo.includes('145g') && demo.includes('kcal: 2550, protein: 180, fat: 75') && !/\bhis day\b/.test(demo));
console.log('\nALL PASSED (' + n + ')');
