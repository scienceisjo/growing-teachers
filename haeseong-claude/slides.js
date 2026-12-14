/* 슬라이드 모드 — 모듈 페이지(m1~m8)가 같이 씁니다. 페이지 맨 끝에서 <script src="slides.js"></script> 로 부릅니다.
   - 상단 「🖥 슬라이드」 단추, s 키, 주소 ?slide=1 로 엽니다. Esc 로 닫습니다.
   - 장 순서: 표지 → 블록(.blk)마다 한 장 → 다음 모듈. 블록은 복사하지 않고 원래 요소를 잠깐 옮겨 와서
     체크칸 저장·복사 단추·실시간 벽이 슬라이드 안에서도 그대로 움직입니다. 장을 넘기면 제자리로 돌려 놓습니다.
   - 키워드 줄의 <span class="hot"> 단어는 Lucian #307 처럼 타자기로 쳐집니다(한글은 자모가 조합되듯).
   - 페이지 스크립트의 go()/goPage()/navUrl()/PAGES/NEXT 를 그대로 씁니다(따라오기 신호도 같이 나감). */
/* Lucian UX/UI Prompt #307 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#307 */
(function () {
  var steps = Array.prototype.slice.call(document.querySelectorAll('.step'));
  if (!steps.length) return;

  /* ── 스타일 ── */
  var css = [
    /* Lucian 토큰: 이 페이지 색에 맞춤(라이트만. 페이지에 다크 테마가 없음) */
    '.ux{--ux-surface:#fff;--ux-surface-2:var(--bg2);--ux-ink:var(--ink);--ux-ink-2:var(--ink2);--ux-ink-3:var(--ink3);--ux-line:rgba(29,29,31,.09);--ux-accent:var(--blue);--ux-accent-2:#2F8FE0;--ux-mint:var(--ok);--ux-warn:#D6731E;--ux-ease:cubic-bezier(.2,.8,.2,1);--ux-spring:cubic-bezier(.34,1.45,.64,1)}',
    '.ux,.ux *,.ux *::before,.ux *::after{box-sizing:border-box}',
    '.ux{font-family:var(--sans);color:var(--ux-ink);-webkit-font-smoothing:antialiased;letter-spacing:-.01em;-webkit-tap-highlight-color:transparent;word-break:keep-all;overflow-wrap:break-word}',
    ':where(.ux) :is(button,input,textarea,select){font:inherit;color:inherit}',
    ':where(.ux) button{cursor:pointer}',
    '.ux :focus-visible{outline:2px solid var(--ux-accent);outline-offset:3px}',
    '@media (prefers-reduced-motion:reduce){.ux,.ux *,.ux *::before,.ux *::after{animation-duration:.001ms!important;animation-iteration-count:1!important;transition-duration:.001ms!important}}',

    /* 슬라이드 틀 */
    'html.sld-on,html.sld-on body{overflow:hidden}',
    '.sld{position:fixed;inset:0;z-index:60;background:var(--bg);display:flex;flex-direction:column;--fs:22px;font-size:22px;line-height:1.5}',
    '.sld[hidden]{display:none!important}',
    '.sld-top{flex:none;display:flex;align-items:center;gap:14px;padding:12px 24px;border-bottom:1px solid var(--line);font-size:15px;color:var(--ink2)}',
    '.sld-top .where{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.sld-top .where b{color:var(--ink);font-weight:600}',
    '.sld-top .cnt{font-family:var(--mono);font-size:14px}',
    '.sld-stage{flex:1;overflow:auto;display:flex}',
    '.sld-in{margin:auto;width:100%;max-width:1180px;padding:36px 48px 40px}',
    '.sld-step{font-size:16px;color:var(--ink2);margin-bottom:14px}',
    '.sld-step b{color:var(--blue);font-weight:600}',
    '.sld-bot{flex:none;display:flex;align-items:center;gap:10px;padding:10px 24px 14px}',
    '.sld-bar{flex:1;height:4px;border-radius:4px;background:var(--line2);overflow:hidden}',
    '.sld-bar i{display:block;height:100%;background:var(--blue);transition:width .3s cubic-bezier(.2,.8,.2,1)}',
    /* 옮겨 온 블록: 발표 모드처럼 상세는 숨기고 키워드 줄은 위에서 따로 그림 */
    '.sld .blk{border:0;padding:0}',
    '.sld .blk > .kw,.sld .blk .detail,.sld .blk details.stuck,.sld .steps .how,.sld .only-detail{display:none}',
    '.sld .cue{display:none}',
    'html.cue-on .sld .cue{display:block}',
    '.sld .brief{color:var(--ink);font-size:1.05em;max-width:none}',
    '.sld .live form,.sld .live .st{display:none}',
    '.sld .qr svg{width:220px;height:220px}',
    '.sld .wall{grid-template-columns:repeat(auto-fill,minmax(300px,1fr))}',
    '.sld-cover h1{font-size:clamp(2.2rem,5vw,3.6rem);margin:6px 0 26px}',
    '.sld-cover .eb{color:var(--blue);font-weight:600;font-size:18px}',
    '.sld-end{text-align:center}',
    '.sld-end p{color:var(--ink2)}',
    '@media (max-width:720px){#slideBtn .t{display:none}.sld{font-size:17px}.sld-in{padding:22px 18px 26px}.sld-top,.sld-bot{padding-left:14px;padding-right:14px}}',

    /* Lucian #307 의 줄·단어·커서·칩 (크기만 슬라이드에 맞춰 키움, 모션 값은 그대로) */
    '.u307{position:relative;--c:var(--ux-accent);margin:0 0 22px}',
    '.u307-line{position:relative;margin:0;font-size:clamp(30px,4.2vw,54px);line-height:1.24;font-weight:820;letter-spacing:-.045em}',
    '.u307-a{display:block;color:var(--ux-ink-2)}',
    '.u307-b{display:inline;white-space:nowrap}',
    '.u307-w{position:relative;color:var(--ux-ink);background:linear-gradient(var(--c),var(--c)) 0 100%/100% .14em no-repeat;padding-bottom:.04em;transition:background-size .3s var(--ux-ease)}',
    '.u307-w:empty{padding:0}',
    '.u307-caret{display:inline-block;width:3px;height:.95em;margin:0 2px 0 3px;vertical-align:-.1em;border-radius:2px;background:var(--c);animation:u307-blink 1s steps(1) infinite;transition:background-color .4s}',
    '.u307.is-typing .u307-caret{animation:none}',
    '@keyframes u307-blink{50%{opacity:0}}',
    '.u307-tail{color:var(--ux-ink)}',
    '.u307-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}',
    '.u307-chips{position:relative;margin-top:22px;display:flex;flex-wrap:wrap;gap:6px}',
    '.u307-chip{height:34px;padding:0 13px;border:0;border-radius:999px;background:var(--ux-surface-2);font-size:13px;font-weight:700;color:var(--ux-ink-2);box-shadow:inset 0 0 0 1px var(--ux-line);transition:background-color .3s,color .3s,box-shadow .3s,transform .35s var(--ux-spring)}',
    '.u307-chip:hover{color:var(--ux-ink)}',
    '.u307-chip:active{transform:scale(.93)}',
    '.u307-chip[aria-pressed="true"]{background:var(--k);color:#fff;box-shadow:none}'
  ].join('\n');
  var styleEl = document.createElement('style'); styleEl.textContent = css; document.head.appendChild(styleEl);

  /* ── #307 타자기: 한글 음절은 초성 → 초성+중성 → 받침까지 세 단계로 나눠 칩니다 ── */
  var rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var COLORS = ['var(--ux-accent)', 'var(--ux-mint)', 'var(--ux-warn)', 'var(--ux-accent-2)'];
  var CHO = [0x3131, 0x3132, 0x3134, 0x3137, 0x3138, 0x3139, 0x3141, 0x3142, 0x3143, 0x3145, 0x3146, 0x3147, 0x3148, 0x3149, 0x314A, 0x314B, 0x314C, 0x314D, 0x314E];
  function frames(word) {
    var out = [], pre = '';
    Array.from(word).forEach(function (ch) {
      var c = ch.charCodeAt(0) - 0xAC00;
      if (c >= 0 && c < 11172) {
        var jong = c % 28, base = ch.charCodeAt(0) - jong;
        out.push(pre + String.fromCharCode(CHO[Math.floor(c / 588)]));
        out.push(pre + String.fromCharCode(base));
        if (jong) out.push(pre + ch);
      } else out.push(pre + ch);
      pre += ch;
    });
    return out;
  }
  // 한 줄을 맡는 타자기. words 가 여럿이면 #307 처럼 2.3초마다 다음 단어로 고쳐 씁니다(칩·포인터 멈춤 포함)
  function Typer(root, words, colors, chips) {
    var line = root.querySelector('.u307-line'), wEl = root.querySelector('.u307-w'), sr = root.querySelector('.u307-sr');
    var cur = 0, timer = 0, hold = false, busy = false, alive = true;
    function wait(ms, fn) { clearTimeout(timer); timer = setTimeout(function () { if (alive && root.isConnected) fn(); }, ms); }
    function go(i, manual) {
      if (busy && !manual) return;
      busy = true; cur = i;
      chips.forEach(function (c, k) { c.setAttribute('aria-pressed', String(k === i)); });
      var target = words[i], seq = frames(target);
      root.classList.add('is-typing');
      if (rm) { wEl.textContent = target; done(); return; }
      (function del() {   // 지우기: 뒤에서 한 글자씩
        var s = wEl.textContent;
        if (s.length) { wEl.textContent = s.slice(0, -1); wait(55, del); return; }
        root.style.setProperty('--c', colors[i]);
        var k = 0;
        wait(220, function type() {
          wEl.textContent = seq[k++];
          if (k < seq.length) wait(70 + Math.random() * 70, type); else done();
        });
      })();
    }
    function done() {
      root.classList.remove('is-typing');
      root.style.setProperty('--c', colors[cur]);
      sr.textContent = words[cur];
      busy = false;
      if (words.length > 1) next();
    }
    function next() { wait(2300, function () { if (hold) { next(); return; } go((cur + 1) % words.length); }); }
    chips.forEach(function (c, i) { c.addEventListener('click', function () { if (i !== cur || busy) go(i, true); }); });
    line.addEventListener('pointerenter', function () { hold = true; });
    line.addEventListener('pointerleave', function () { hold = false; });
    wEl.textContent = '';
    go(0, true);
    return { stop: function () { alive = false; clearTimeout(timer); } };
  }
  function esc(t) { var d = document.createElement('div'); d.textContent = t; return d.innerHTML; }
  // 키워드 줄 → #307 줄. <span class="hot"> 앞은 윗줄(흐린 글씨), hot 단어는 타자기, 뒤는 꼬리
  function kwLine(kw, color) {
    var hot = kw.querySelector('.hot'), tag = kw.querySelector('.tag');
    var full = kw.textContent.replace(tag ? tag.textContent : '', '').trim();
    var word = hot ? hot.textContent.trim() : '', a = full, tail = '';
    if (word) { var at = full.indexOf(word); a = full.slice(0, at).trim(); tail = full.slice(at + word.length); }
    var box = document.createElement('div'); box.className = 'ux u307';
    if (!word) { box.innerHTML = '<p class="u307-line"><span class="u307-tail">' + esc(full) + '</span></p>'; return { el: box }; }
    box.innerHTML = '<p class="u307-line">' + (a ? '<span class="u307-a">' + esc(a) + '</span> ' : '') +
      '<span class="u307-sr"></span><span class="u307-b"><span class="u307-w" aria-hidden="true"></span><span class="u307-caret" aria-hidden="true"></span></span>' +
      '<span class="u307-tail">' + esc(tail) + '</span></p>';
    return { el: box, words: [word], colors: [color] };
  }

  /* ── 장 목록 만들기 ── */
  var hero = document.querySelector('.hero');
  var eyebrow = hero ? hero.querySelector('.eyebrow').textContent.trim() : '';
  var h1 = hero ? hero.querySelector('h1').textContent.trim() : document.title;
  var slides = [{ kind: 'cover' }], bi = 0;
  steps.forEach(function (st, si) {
    var blks = st.querySelectorAll('.blk');
    Array.prototype.forEach.call(blks, function (b, k) { slides.push({ kind: 'blk', blk: b, step: si, k: k, n: blks.length, color: COLORS[bi++ % COLORS.length] }); });
  });
  slides.push({ kind: 'end' });

  /* ── 틀 ── */
  var box = document.createElement('div'); box.className = 'sld'; box.hidden = true;
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', '슬라이드 · ' + h1);
  box.innerHTML = '<div class="sld-top"><span class="where"></span><span class="cnt" aria-live="polite"></span><button type="button" class="btn sld-x" title="Esc">닫기</button></div>' +
    '<div class="sld-stage"><div class="sld-in"></div></div>' +
    '<div class="sld-bot"><button type="button" class="btn sld-p" aria-label="이전 장">←</button><div class="sld-bar"><i></i></div><button type="button" class="btn primary sld-n" aria-label="다음 장">→</button></div>';
  document.body.appendChild(box);
  var inner = box.querySelector('.sld-in'), where = box.querySelector('.where'), cnt = box.querySelector('.cnt'), bar = box.querySelector('.sld-bar i');
  var cur = -1, typer = null, moved = null, ph = document.createComment('slide');

  function giveBack() { if (moved) { ph.replaceWith(moved); moved = null; } }
  function render(i) {
    i = Math.max(0, Math.min(i, slides.length - 1));
    if (typer) { typer.stop(); typer = null; }
    giveBack(); inner.innerHTML = ''; cur = i;
    var s = slides[i];
    cnt.textContent = (i + 1) + ' / ' + slides.length;
    bar.style.width = ((i + 1) / slides.length * 100) + '%';
    if (s.kind === 'cover') {
      where.innerHTML = '<b></b>'; where.firstChild.textContent = eyebrow;
      var titles = steps.map(function (st, k) { return st.dataset.title || ('단계 ' + (k + 1)); });
      var cols = titles.map(function (_, k) { return COLORS[k % COLORS.length]; });
      var c = document.createElement('div'); c.className = 'sld-cover';
      c.innerHTML = '<div class="eb"></div><h1></h1>';
      c.querySelector('.eb').textContent = eyebrow; c.querySelector('h1').textContent = h1;
      var t = document.createElement('div'); t.className = 'ux u307';
      t.innerHTML = '<p class="u307-line"><span class="u307-a">이 모듈에서 할 일은</span> <span class="u307-sr"></span><span class="u307-b"><span class="u307-w" aria-hidden="true"></span><span class="u307-caret" aria-hidden="true"></span><span class="u307-tail">입니다</span></span></p>' +
        '<div class="u307-chips" role="group" aria-label="단계 이름 바꾸기">' + titles.map(function (tt, k) { return '<button class="u307-chip" type="button" aria-pressed="' + (k === 0) + '" style="--k:' + cols[k] + '">' + (k + 1) + ' · ' + esc(tt) + '</button>'; }).join('') + '</div>';
      c.appendChild(t); inner.appendChild(c);
      typer = Typer(t, titles, cols, Array.prototype.slice.call(t.querySelectorAll('.u307-chip')));
      return;
    }
    if (s.kind === 'end') {
      where.innerHTML = '<b></b>'; where.firstChild.textContent = eyebrow;
      var e = document.createElement('div'); e.className = 'sld-end';
      var nx = (typeof NEXT !== 'undefined' && NEXT && typeof PAGES !== 'undefined') ? PAGES[NEXT] : null;
      var t2 = document.createElement('div'); t2.className = 'ux u307';
      var nxName = nx ? nx.t.replace(/^모듈 \d+\s*/, '') : '';
      t2.innerHTML = '<p class="u307-line"><span class="u307-a">' + (nx ? '다음은' : esc(h1)) + '</span> <span class="u307-sr"></span><span class="u307-b"><span class="u307-w" aria-hidden="true"></span><span class="u307-caret" aria-hidden="true"></span><span class="u307-tail">' + (nx ? '입니다' : '') + '</span></span></p>';
      e.appendChild(t2);
      var p = document.createElement('p'); p.textContent = nx ? '→ 를 한 번 더 누르면 다음 모듈로 넘어갑니다.' : '마지막 모듈입니다. Esc 로 페이지로 돌아갑니다.'; e.appendChild(p);
      if (nx) { var a = document.createElement('button'); a.type = 'button'; a.className = 'btn big primary'; a.textContent = nx.t + ' →'; a.addEventListener('click', nextModule); e.appendChild(a); }
      inner.appendChild(e);
      typer = Typer(t2, [nx ? nxName : '연수를 마칩니다'], [COLORS[0]], []);
      return;
    }
    var st = steps[s.step];
    where.innerHTML = '<b></b> · <span></span>';
    where.firstChild.textContent = eyebrow.split('·').slice(1, 2).join('').trim() || eyebrow;
    where.lastChild.textContent = st.querySelector('h2') ? st.querySelector('h2').textContent : '';
    var hd = document.createElement('div'); hd.className = 'sld-step';
    hd.innerHTML = '<b>단계 ' + (s.step + 1) + '</b> · ' + esc(st.dataset.title || '') + (st.dataset.min ? ' · ' + st.dataset.min + '분' : '') + (s.n > 1 ? ' · ' + (s.k + 1) + '/' + s.n : '');
    inner.appendChild(hd);
    var kw = s.blk.querySelector('.kw');
    if (kw) { var L = kwLine(kw, s.color); inner.appendChild(L.el); if (L.words) typer = Typer(L.el, L.words, L.colors, []); }
    s.blk.before(ph); inner.appendChild(s.blk); moved = s.blk;
    box.querySelector('.sld-stage').scrollTop = 0;
    // 아래 페이지도 그 단계로 옮겨 둡니다: 칩·타이머가 따라가고, 진행 화면이면 따라오기 신호가 나갑니다
    if (typeof go === 'function') go(s.step);
  }
  function nextModule() {
    if (typeof NEXT === 'undefined' || !NEXT || typeof navUrl !== 'function') return;
    var u = new URL(navUrl(PAGES[NEXT].f)); u.searchParams.set('slide', '1'); location.href = u.href;
  }
  function prevModule() {
    if (typeof PREV === 'undefined' || !PREV || PREV === 'hub' || typeof navUrl !== 'function') { render(0); return; }
    var u = new URL(navUrl(PAGES[PREV].f)); u.searchParams.set('slide', 'end'); location.href = u.href;
  }
  function open(i) {
    box.hidden = false; document.documentElement.classList.add('sld-on');
    render(i || 0); box.querySelector('.sld-n').focus({ preventScroll: true });
    syncUrl(true);
  }
  function close() {
    if (box.hidden) return;
    if (typer) { typer.stop(); typer = null; }
    giveBack(); inner.innerHTML = '';
    box.hidden = true; document.documentElement.classList.remove('sld-on');
    syncUrl(false); btn.focus({ preventScroll: true });
  }
  function syncUrl(on) {
    try { var u = new URL(location.href); if (on) u.searchParams.set('slide', '1'); else u.searchParams.delete('slide'); history.replaceState(null, '', u.href); } catch (e) {}
  }
  function step(d) {
    if (d > 0) { if (cur >= slides.length - 1) nextModule(); else render(cur + 1); }
    else { if (cur <= 0) prevModule(); else render(cur - 1); }
  }
  box.querySelector('.sld-x').addEventListener('click', close);
  box.querySelector('.sld-n').addEventListener('click', function () { step(1); });
  box.querySelector('.sld-p').addEventListener('click', function () { step(-1); });

  // 슬라이드가 열려 있으면 페이지의 발표 모드 키보다 먼저 받습니다(window 캡처 단계)
  window.addEventListener('keydown', function (e) {
    var tg = e.target; if ((tg && tg.matches && tg.matches('input,textarea,select')) || e.metaKey || e.ctrlKey || e.altKey) return;
    if (box.hidden) { if (e.key === 's') { e.preventDefault(); e.stopImmediatePropagation(); open(0); } return; }
    var k = e.key, hit = true;
    if (k === 'ArrowRight' || k === 'PageDown' || (k === ' ' && !(tg && tg.matches && tg.matches('button,a,summary')))) step(1);
    else if (k === 'ArrowLeft' || k === 'PageUp') step(-1);
    else if (k === 'Home') render(0);
    else if (k === 'End') render(slides.length - 1);
    else if (k === 'Escape' || k === 's') close();
    else if (k === 'p') hit = true;   // 슬라이드 안에서는 📖/🎤 바꾸기를 막습니다
    else hit = false;
    if (hit) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);

  /* ── 상단 단추 ── */
  var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'btn'; btn.id = 'slideBtn'; btn.title = 's 키로도 열립니다';
  btn.innerHTML = '🖥<span class="t"> 슬라이드</span>'; btn.setAttribute('aria-label', '슬라이드');
  btn.addEventListener('click', function () { open(0); });
  var mb = document.getElementById('modeBtn'); if (mb) mb.before(btn);
  var keys = document.querySelector('.keys'); if (keys) keys.insertAdjacentHTML('beforeend', ' · <kbd>s</kbd> 슬라이드');

  var q = new URLSearchParams(location.search).get('slide');
  if (q) open(q === 'end' ? slides.length - 1 : 0);
})();
