import { $, $$, el, clamp, get, set, calm, buzz, fx, play, sheet, toast, start } from './kit.js';
import { options, since, stages, days, memories, maybe } from './words.js';
start(options);

const stage = $('.stage'), line = $('.line'), DAY = 864e5, when = () => { const d = new Date(`${get('since', since)}T00:00:00`); return isNaN(d) ? null : d; }, nice = d => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
let from = when(), total = -1, stars = [], picked = null, W, H, hush = 0;
const two = n => String(n).padStart(2, '0');
function tick() {
  const t = from ? Math.max(0, Date.now() - from) : 0, d = Math.floor(t / DAY), s = Math.floor(t / 1000); $('#d').textContent = d; $('#h').textContent = two(Math.floor(s / 3600) % 24); $('#m').textContent = two(Math.floor(s / 60) % 60); $('#s').textContent = two(s % 60);
  if (d !== total) { total = d; $('.since').textContent = from ? `since ${nice(from)}` : 'Choose the day'; speak(); size(); }
}
function speak() { if (!from) return (line.textContent = 'Which day should it count from?'); const y = Math.floor(total / 365.25), n = ['', 'One year', 'Two years', 'Three years', 'Four years', 'Five years'][y] || `${y} years`; line.textContent = stages.find(([max]) => total < max)[1].replace('{years}', n); }

// One star for every day. The newest is the brightest.
const cv = $('.sky'), g = cv.getContext('2d');
function size() {
  const q = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * q; cv.height = H * q; g.setTransform(q, 0, 0, q, 0, 0); let seed = 7; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  stars = Array.from({ length: Math.min(total + 1, 6000) }, () => ({ x: r() * W, y: r() ** 1.25 * H * .74, r: .5 + r() ** 3 * 1.7, t: r() * 6.3 })); picked = null;
}
function draw(t) {
  g.clearRect(0, 0, W, H); const c = calm(); stars.forEach((s, i) => { const near = i === stars.length - 1; g.globalAlpha = near ? 1 : (.35 + .5 * Math.abs(Math.sin((c ? 0 : t / 2100) + s.t))) * clamp(1.25 - s.y / (H * .8)); g.fillStyle = '#fff1e2'; g.beginPath(); g.arc(s.x, s.y, near ? 3.4 : s.r, 0, 7); g.fill(); });
  if (picked) { g.globalAlpha = 1; g.fillStyle = '#ffc86b'; g.beginPath(); g.arc(picked.x, picked.y, 4.5, 0, 7); g.fill(); g.strokeStyle = '#ffc86b'; g.lineWidth = 1.6; g.beginPath(); g.arc(picked.x, picked.y, 13 + (c ? 0 : Math.sin(t / 400) * 2.5), 0, 7); g.stroke(); } g.globalAlpha = 1; requestAnimationFrame(draw);
}
stage.addEventListener('click', e => {
  if (e.target.closest('button') || !stars.length) return; let best = 0, far = 1e9; stars.forEach((s, i) => { const d = Math.hypot(s.x - e.clientX, s.y - e.clientY); if (d < far) { far = d; best = i; } }); if (far > 60) return;
  picked = stars[best]; play(best % 11, .16); buzz(6); if (!from) return; const d = new Date(from); d.setDate(d.getDate() + best); line.textContent = `Day ${best}, ${nice(d)}. ${best === stars.length - 1 ? 'That one is today.' : days[best % days.length]}`; clearTimeout(hush); hush = setTimeout(() => { picked = null; speak(); }, 9000);
});

$('.mem').onclick = () => { const s = sheet('Memories', memories.map(([a, b], i) => `<button type="button" class="fold" aria-expanded="false" style="--c:${['#ffe0e6', '#fff0c4', '#dfe8ff'][i % 3]}"><span class="lid">${a}</span><span class="under">${b}</span></button>`).join('') + (options.photo ? `<img class="snap" src="${options.photo}" alt="Pooju" width="720" height="720"><p>The one I open most.</p>` : '')); $$('.fold', s.b).forEach(f => (f.onclick = () => { f.setAttribute('aria-expanded', f.getAttribute('aria-expanded') !== 'true'); fx('paper'); buzz(8); })); };
$('.ask').onclick = () => {
  const s = sheet('What if I did?', `<p class="quote">${maybe}</p><label class="sr" for="draft">What you would say</label><textarea class="draft" id="draft" maxlength="2000" placeholder="Write it here. Nobody gets it. Not even me."></textarea><div class="two"><button type="button" class="pill soft keep">Keep it</button><button type="button" class="pill go">Let it go</button></div>`), t = $('.draft', s.b);
  t.value = get('draft', ''); t.oninput = () => set('draft', t.value); $('.keep', s.b).onclick = () => { s.close(); toast('Kept on this device.'); }; $('.go', s.b).onclick = () => { if (!t.value.trim()) { t.focus(); return toast('Say one thing first.'); } set('draft', ''); s.close(); setTimeout(fly, calm() ? 0 : 380); };
};
async function fly() {
  const a = $('.mine').getBoundingClientRect(), z = $('.hers').getBoundingClientRect(), p = $('.plane'); fx('paper'); buzz(10); stage.classList.remove('heard'); line.textContent = 'It is on its way.';
  if (!calm()) await p.animate([{ transform: `translate(${a.x + 30}px,${a.y + 40}px) rotate(-12deg)`, opacity: 1 }, { transform: `translate(${innerWidth * .4}px,${a.y - innerHeight * .22}px) rotate(-20deg)`, opacity: 1, offset: .45 }, { transform: `translate(${innerWidth * .62}px,${a.y - innerHeight * .12}px) rotate(18deg)`, opacity: 1, offset: .7 }, { transform: `translate(${z.x + z.width / 2 - 27}px,${z.y + z.height * .6}px) rotate(34deg) scale(.4)`, opacity: 0 }], { duration: 3600, easing: 'ease-in-out' }).finished;
  stage.classList.add('heard'); fx('bell'); buzz([10, 60, 14]); line.textContent = 'A window lit up. Maybe it was only the evening. Maybe not.'; clearTimeout(hush); hush = setTimeout(speak, 12000);
}
$('.since').onclick = () => { const s = sheet('Since when?', `<p>The day you last spoke. It is only changed on this device.</p><label class="sr" for="day">Date</label><input type="date" id="day" max="${new Date().toLocaleDateString('en-CA')}" value="${get('since', since)}"><div class="two"><button type="button" class="pill soft back">Put it back</button><button type="button" class="pill ok">Count from here</button></div>`), save = v => { set('since', v); from = when(); total = -1; tick(); s.close(); }; $('.ok', s.b).onclick = () => { const v = $('#day', s.b).value; if (!v || new Date(v) > new Date()) return toast('Pick a day that has already happened.'); save(v); }; $('.back', s.b).onclick = () => save(since); };
addEventListener('resize', size); tick(); setInterval(tick, 1000); requestAnimationFrame(draw);
