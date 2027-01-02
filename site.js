// Сайт українізаторів: зразок перекладу на першому екрані, пошук у каталозі, відбір новин, лічильник завантажень.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  for (const box of $$('.screen')) {
    const data = JSON.parse($('script', box).textContent), say = $('.say', box), out = $('output', box),
      pic = $('.pic', box), name = $('.name', box), next = $('.next', box);
    let i = 0, j = 0, ua = true;
    const draw = () => {
      const d = data[i];
      say.textContent = d.q[j][ua ? 1 : 0]; say.lang = ua ? 'uk' : 'en';
      $('b', out).textContent = ua ? 'Українська' : 'English'; $('small', out).textContent = ua ? 'показати оригінал' : 'показати переклад';
      if (pic && d.pic) { pic.src = d.pic; pic.alt = d.game; }
      if (name) { name.textContent = d.game; if (d.url) name.href = d.url; }
    };
    for (const b of $$('.pick button, .pick output', box)) b.onclick = () => { ua = !ua; draw(); };
    const bags = {}, seen = { 0: 0 };   // випадкове без повторів, доки не покаже все: і ігри, і цитати кожної гри
    const pick = (key, n, now) => {
      if (!bags[key]?.length) bags[key] = [...Array(n).keys()].filter(k => k !== now);
      return bags[key].splice(Math.floor(Math.random() * bags[key].length), 1)[0] ?? 0;
    };
    if (next) next.onclick = () => {
      if (data.length > 1) i = pick('game', data.length, i);
      j = seen[i] = pick(i, data[i].q.length, seen[i]); ua = true; draw();
    };
  }

  const grid = $('#games');
  if (grid) {
    const q = $('#q'), g = $('#genre'), s = $('#sort'), none = $('#none'), reset = $('#reset'), fill = $('.fill', grid),
      all = $$('li', grid).filter(li => li !== fill), more = $('#more');
    let open = false, few = 0, cols = 0;   // решта ігор — за кнопкою, щоб новини й оновлення не тікали вниз
    const width = () => getComputedStyle(grid).gridTemplateColumns.split(' ').length;
    // «диско» = «діско», «хеллоуер» = «хелоуер»: схожі літери й подвоєння не розрізняємо
    const norm = t => t.toLowerCase().replace(/[’'ʼ`:.,\-–—&]/g, ' ').replace(/[іїйы]/g, 'и').replace(/[єэё]/g, 'е').replace(/ґ/g, 'г')
      .replace(/([a-zа-я])\1+/g, '$1').replace(/\s+/g, ' ').trim();
    const uk = 'йцукенгшщзхїфівапролджєячсмитьбю', en = "qwertyuiop[]asdfghjkl;'zxcvbnm,.";
    const swap = (t, from, to) => norm([...t.toLowerCase().trim()].map(c => { const k = from.indexOf(c); return k < 0 ? c : to[k]; }).join(''));   // забута розкладка
    const hays = new Map(all.map(li => [li, norm(li.dataset.find)]));
    const go = () => {
      const t = norm(q.value), ways = [t, swap(q.value, uk, en), swap(q.value, en, uk)].filter(w => w.length >= Math.min(3, q.value.trim().length));   // «zzzz» не має стати «z»
      let n = 0;
      for (const li of all) {
        const hay = hays.get(li), ok = (!t || ways.some(w => w.split(' ').every(x => hay.includes(x)))) &&
          (!g.value || li.dataset.genre === g.value);
        li.hidden = !ok; n += ok;
      }
      none.hidden = n > 0; $('p', none).textContent = g.value ? `У жанрі «${g.value}» такої гри немає.` : 'Такої гри тут немає. Спробуйте іншу назву.';
      const whole = !t && !g.value;
      cols = width(); few = cols * (cols < 3 ? 5 : Math.max(3, Math.round(18 / cols)));   // завжди цілі ряди
      const cut = !open && n > few && whole;
      const { name, upd } = { name: (a, b) => a.dataset.name.localeCompare(b.dataset.name, 'uk'), upd: (a, b) => b.dataset.upd.localeCompare(a.dataset.upd) };
      const date = (a, b) => b.dataset.date.localeCompare(a.dataset.date) || upd(a, b);   // нові — за датою виходу перекладу, а не останньої правки
      const by = { new: date, upd, name, rate: (a, b) => b.dataset.rate - a.dataset.rate || name(a, b), dl: (a, b) => b.dataset.dl - a.dataset.dl || name(a, b) }[s.value] || date;
      grid.append(...[...all].sort(by));
      if (fill) grid.append(fill);
      if (cut) $$('li', grid).slice(few).forEach(li => li.hidden = true);
      if (fill) {   // повний список рідко ділиться на ряди без остачі: кінець останнього займає плитка
        const left = (cols - n % cols) % cols;
        fill.hidden = cut || !whole || !left;
        if (!fill.hidden) { fill.style.gridColumn = `span ${left}`; fill.classList.toggle('slim', left < 2); fill.style.height = $('li:not([hidden]) .cover', grid).offsetHeight + 'px'; }
      }
      more.hidden = !cut; more.textContent = `Показати всі ігри: ${all.length}`;
    };
    more.onclick = () => { const next = $$('li', grid)[few]; open = true; go(); $('a', next).focus({ preventScroll: true }); };
    go();
    reset.onclick = () => { q.value = g.value = ''; go(); q.focus(); };
    q.oninput = g.onchange = s.onchange = go;
    addEventListener('resize', () => { if (width() !== cols || fill && !fill.hidden) go(); });
  }

  const byGame = $('#bygame');
  if (byGame) byGame.onchange = () => { for (const li of $$('[data-game]')) li.hidden = !!byGame.value && li.dataset.game !== byGame.value; };

  const bug = $('#bug');   // копіюємо готовий текст: у канал чи групу Telegram його сам не підставить
  if (bug) bug.onclick = () => {
    const say = ok => { $('#bugsaid').textContent = ok ? 'Заготовку тексту скопійовано: вставте її в повідомлення.' : 'Назвіть гру, версію перекладу й місце в грі.'; };
    if (navigator.clipboard) navigator.clipboard.writeText(bug.dataset.text).then(() => say(true), () => say(false)); else say(false);
  };

  const strip = $('.shots.strip'), at = $('.at');   // на телефоні знімки гортаються вбік: показуємо, котрий з них видно
  if (strip && at && strip.children.length > 1) {
    const n = strip.children.length, tell = () => {
      const end = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 4, step = strip.children[1].offsetLeft - strip.children[0].offsetLeft;
      at.textContent = `${end && step ? n : Math.min(n, Math.round(strip.scrollLeft / (step || 1)) + 1)} з ${n}`;
    };
    strip.addEventListener('scroll', tell, { passive: true }); addEventListener('resize', tell); tell();
  }

  const shots = $$('.shots a');   // скріншот на весь екран: стрілки, свайп, Esc
  if (shots.length && window.HTMLDialogElement) {
    const box = document.createElement('dialog'); box.className = 'box'; box.setAttribute('aria-label', 'Скріншот');
    box.innerHTML = '<img alt=""><div class="foot"><button type="button" aria-label="Попередній">‹</button><p></p><button type="button" aria-label="Наступний">›</button><button type="button">Закрити</button></div>';
    $('main').append(box);
    const [prev, next, shut] = $$('button', box), pic = $('img', box); let k = 0, x0 = null;
    const show = i => {
      k = (i + shots.length) % shots.length;
      const a = shots[k], cap = $('figcaption', a.parentNode);
      pic.src = $('img', a).src; pic.alt = $('img', a).alt;
      $('p', box).textContent = (shots.length > 1 ? `${k + 1} з ${shots.length}` : '') + (cap ? (shots.length > 1 ? '. ' : '') + cap.textContent : '');
    };
    prev.hidden = next.hidden = shots.length < 2;
    shots.forEach((a, i) => a.onclick = e => { e.preventDefault(); show(i); box.showModal(); });
    prev.onclick = () => show(k - 1); next.onclick = () => show(k + 1); shut.onclick = () => box.close();
    box.onclick = e => { if (e.target === box) box.close(); };
    box.onkeydown = e => { if (e.key === 'ArrowLeft') show(k - 1); if (e.key === 'ArrowRight') show(k + 1); };
    pic.onpointerdown = e => { x0 = e.isPrimary ? e.clientX : null; };
    pic.onpointerup = e => { const d = x0 === null ? 0 : e.clientX - x0; x0 = null; if (Math.abs(d) > 50 && shots.length > 1 && (window.visualViewport?.scale ?? 1) < 1.05) show(k + (d < 0 ? 1 : -1)); };
    pic.draggable = false;
  }

  const dl = $('[data-release]');   // скільки разів завантажили архів (відкриті дані GitHub)
  const own = dl && 'old' in dl.dataset;   // гра має своє сховище: рахуємо всі версії, разом із файлами, яких уже немає
  const times = n => n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? 'рази' : n % 10 === 1 && n % 100 !== 11 ? 'раз' : 'разів';
  if (dl) fetch(`https://api.github.com/repos/${dl.dataset.repo}/releases` + (own ? '?per_page=100' : `/tags/${dl.dataset.release}`))
    .then(r => r.ok ? r.json() : null)
    .then(r => {
      const n = r && [].concat(r).flatMap(x => x.assets).reduce((a, x) => a + x.download_count, own ? +dl.dataset.old : 0);
      if (n > 9) $('#count').textContent = `Переклад завантажили ${n.toLocaleString('uk')} ${times(n)}.`;
    })
    .catch(() => {});
})();
