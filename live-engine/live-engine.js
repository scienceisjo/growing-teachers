/* 라이브 슬라이드 공통 엔진 — 시안 0.4 (2026-12-24, 해누리중 조승재)
 *   0.4 함께 보기(학생 기기에 같은 슬라이드, 따라오기, 화면에 표시하기)를 더함
 *   0.3 판서 도구(레이저 · 빨간 펜 · 칠판 · 전체 화면) / 0.2(2026-11-27) 넘기기 · 단계 · 편집 · 저장
 *
 * 화면 파일은 내용만 적고, 넘기기·단계·편집·저장·판서 도구는 이 파일이 맡는다.
 *
 * 약속(화면 파일이 지킬 것)
 *   <div class="ls-deck">                      무대(1920×1080). 엔진이 창 크기에 맞춘다
 *     <section class="ls-slide"> … </section>  슬라이드 한 장
 *   </div>
 *   <script src="live-engine.js" data-ls-engine></script>
 *   · 단계: 요소에 data-step="2" 를 적으면 2단계부터 그 요소에 class="ls-on" 이 붙는다.
 *           보이고 숨는 모양은 화면의 CSS 가 정한다. 엔진의 기본 모양(서서히 나타남)을 쓰려면 class 에 ls-fade 를 더한다.
 *   · 그림 자리: <div class="ls-slot" data-name="주사기 사진"></div>  크기와 위치는 화면의 CSS 가 정한다
 *   · 움직이는 그림·시뮬레이터: 엔진 뒤에 오는 스크립트에서 LiveSlide.onStep(function(i, s, el){ … }) 로 단계를 받는다.
 *           스크립트는 다시 실행해도 같은 모습이 되게 쓴다(저장한 파일을 다시 열면 한 번 더 실행된다).
 *   · 저장하면 이 엔진이 파일 안에 들어가서, 인터넷이 없어도 열린다.
 *   · 판서 도구: 오른쪽 아래 둥근 단추(레이저 L · 빨간 펜 P · 칠판 D · 전체 화면 F). 화면 파일은 아무것도 하지 않아도 된다.
 *           화면 속 요소를 끌어서 움직이는 시뮬레이터는 그 요소에 data-ls-nonav 를 적으면 펜을 켠 채로도 끌린다.
 *   · 함께 보기: 판서 도구 목록의 「함께 보기」(H)를 누르면 학생 답 모듈(answers.js)을 불러와 방을 연다.
 *           학생 기기에는 같은 슬라이드가 뜨고 선생님 단계를 따라온다. 화면 파일은 아무것도 하지 않아도 된다.
 *           학생에게 묻는 자리는 <div data-ask="choice" data-qid="q1" data-q="질문" …></div> 로 적는다(answers.js 머리말).
 */
function __liveEngine() {
  'use strict';
  /* 작은 엔진(화면 파일 안의 몇 줄짜리 넘기기 코드)이 먼저 돌고 있으면 그 자리와 단계 받는 코드를 이어받는다 */
  var before = window.LiveSlide; if (before && before.full) return;
  var deck = document.querySelector('.ls-deck'); if (!deck) return;
  var W = 1920, H = 1080, k = 1;

  var CSS = [
    'html,body{margin:0;height:100%;overflow:hidden;background:#000}',
    '.ls-deck{position:absolute;left:50%;top:50%;width:1920px;height:1080px;overflow:hidden;transform-origin:center center}',
    '.ls-slide{position:absolute;inset:0;display:none}',
    '.ls-slide.ls-cur{display:block}',
    '.ls-fade{opacity:0;transition:opacity .45s}',
    '.ls-fade.ls-on{opacity:1}',
    /* 그림 블록(자유롭게 놓은 것) */
    '.ls-block{position:absolute;z-index:3}',
    '.ls-block img,.ls-slot img{display:block;width:100%;height:100%;object-fit:contain;pointer-events:none;-webkit-user-drag:none}',
    '.ls-block[data-step],.ls-slot[data-step]{opacity:0;visibility:hidden;transition:opacity .45s}',
    '.ls-block[data-step].ls-on,.ls-slot[data-step].ls-on{opacity:1;visibility:visible}',
    /* 그림 자리 */
    '.ls-slot{position:relative;min-height:120px}',
    '.ls-slot:not(.ls-filled){visibility:hidden}',
    '.ls-edit .ls-slot:not(.ls-filled){visibility:visible;opacity:1;border:4px dashed #8e8e93;border-radius:14px;display:flex;align-items:center;justify-content:center;color:#8e8e93;font-size:28px;text-align:center;background:rgba(142,142,147,.12)}',
    '.ls-edit .ls-slot:not(.ls-filled)::before{content:"그림 자리 · " attr(data-name)}',
    '.ls-edit .ls-block,.ls-edit .ls-slot{cursor:pointer}',
    '.ls-edit .ls-block{cursor:move}',
    '.ls-sel{outline:5px solid #0a84ff;outline-offset:3px}',
    '.ls-edit [data-ls-badge]::after{content:attr(data-ls-badge);position:absolute;left:0;top:-40px;background:#0a84ff;color:#fff;font:600 22px/1 system-ui,sans-serif;padding:7px 12px;border-radius:9px;white-space:nowrap;z-index:5}',
    '.ls-handle{position:absolute;right:-16px;bottom:-16px;width:32px;height:32px;border-radius:50%;background:#0a84ff;border:4px solid #fff;cursor:nwse-resize;z-index:6}',
    /* 엔진 단추와 편집 줄(무대 밖, 크기 고정) */
    '#ls-ui{position:fixed;inset:0;pointer-events:none;z-index:99;font:15px/1.4 "Pretendard Variable",Pretendard,system-ui,"Malgun Gothic",sans-serif}',
    '#ls-ui button{font:inherit;cursor:pointer;border:1px solid rgba(255,255,255,.28);background:rgba(44,44,46,.94);color:#fff;border-radius:9999px;padding:7px 14px;white-space:nowrap}',
    '#ls-ui button:hover{background:#48484a}',
    '#ls-ui button.pri{background:#0a84ff;border-color:#0a84ff}',
    '#ls-ui button:disabled{opacity:.4;cursor:default}',
    '#ls-go{position:absolute;right:12px;top:12px;pointer-events:auto;opacity:.45}',
    '#ls-go:hover{opacity:1}',
    '#ls-bar{position:absolute;left:0;right:0;top:0;display:none;gap:8px;align-items:center;flex-wrap:wrap;padding:8px 12px;background:rgba(28,28,30,.96);color:#fff;pointer-events:auto}',
    '#ls-bar .sp{flex:1}',
    '#ls-bar .who{color:#d1d1d6;margin:0 4px}',
    '#ls-tip{position:absolute;left:12px;bottom:12px;display:none;background:rgba(28,28,30,.92);color:#fff;border-radius:10px;padding:8px 12px;max-width:min(560px,70vw);pointer-events:none}',
    '#ls-pick{position:absolute;right:0;top:52px;bottom:0;width:240px;display:none;flex-direction:column;background:rgba(28,28,30,.97);color:#fff;pointer-events:auto;padding:10px;gap:8px}',
    '#ls-pick .list{overflow:auto;display:grid;grid-template-columns:1fr 1fr;gap:6px;align-content:start}',
    '#ls-pick img{width:100%;aspect-ratio:1/1;object-fit:contain;background:#fff;border-radius:6px;cursor:pointer}',
    '.ls-editing #ls-bar{display:flex}.ls-editing #ls-tip{display:block}.ls-editing #ls-go{display:none}',
    /* 판서 도구 */
    '#ls-ink{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}',
    '.ls-ink-on,.ls-ink-on body,.ls-ink-on .ls-deck{touch-action:none}',
    '.ls-ink-on .ls-deck{cursor:crosshair;user-select:none;-webkit-user-select:none}',
    '.ls-ink-laser .ls-deck{cursor:none}',
    '#ls-ui kbd{font:inherit;font-weight:700;opacity:.6;margin-left:8px}',
    '#ls-ui button.sel,#ls-ui button.sel:hover{background:#d6332a;border-color:#d6332a}',
    '#ls-tb{position:absolute;right:12px;bottom:12px;display:flex;flex-direction:column;align-items:flex-end;gap:8px;pointer-events:auto}',
    '#ls-tbm{display:none;flex-direction:column;align-items:stretch;gap:6px}',
    '#ls-tb.open #ls-tbm{display:flex}',
    '#ls-tbm button{display:flex;justify-content:space-between;align-items:center;padding:9px 16px}',
    '#ls-ui #ls-tbo{width:46px;height:46px;padding:0;display:flex;align-items:center;justify-content:center;opacity:.45}',
    '#ls-ui #ls-tbo:hover,#ls-tb.open #ls-tbo,#ls-ui #ls-tbo.sel{opacity:1}',
    '#ls-tbo svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',
    '#ls-bd{position:absolute;display:none;pointer-events:auto;touch-action:none;overflow:hidden;cursor:crosshair;user-select:none;-webkit-user-select:none}',
    '#ls-bd.open{display:block}',
    '#ls-bd.rub{cursor:cell}',
    '#ls-bd canvas{position:absolute;left:0;top:0;width:100%;height:100%}',
    '#ls-bd.bg-chalk{background:#25392f;box-shadow:inset 0 0 0 5px #5d4a35,inset 0 0 60px rgba(0,0,0,.35)}',
    '#ls-bd.bg-paper{background:#fdfdfb;box-shadow:inset 0 0 0 1px #c7c7cc}',
    '#ls-bd.bg-grid{background-color:#fdfdfb;background-image:linear-gradient(rgba(30,60,120,.16) 1px,transparent 1px),linear-gradient(90deg,rgba(30,60,120,.16) 1px,transparent 1px);box-shadow:inset 0 0 0 1px #c7c7cc}',
    '#ls-bd.bg-black{background:#000;box-shadow:inset 0 0 0 1px #3a3a3c}',
    '#ls-bdbar{position:absolute;left:10px;right:68px;bottom:10px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;cursor:default}',
    '#ls-bdbar .pg{color:#fff;background:rgba(44,44,46,.94);border-radius:9999px;padding:7px 12px;white-space:nowrap}',
    '#ls-ui #ls-bdbar .c{width:34px;height:34px;padding:0;border:3px solid rgba(142,142,147,.9)}',
    '#ls-ui #ls-bdbar .c.on{border-color:#0a84ff;outline:3px solid #fff;outline-offset:-1px}',
    '#ls-ui.ls-bd-on #ls-go{display:none}',
    '.ls-editing #ls-tb,.ls-editing #ls-bd,.ls-editing #ls-ink{display:none}',
    /* 학생 기기에서 따라오는 화면: 편집과 판서 도구 단추는 숨긴다 */
    '.ls-follow #ls-go,.ls-follow #ls-tb,.ls-follow #ls-bd{display:none}',
    '@media print{#ls-ui{display:none}}'
  ].join('\n');
  var st = document.getElementById('ls-style');
  if (!st) { st = document.createElement('style'); st.id = 'ls-style'; document.head.appendChild(st); }
  st.textContent = CSS;

  var slides = function () { return [].slice.call(deck.querySelectorAll(':scope > .ls-slide')); };
  var stepsOf = function (el) { var m = 0; [].forEach.call(el.querySelectorAll('[data-step]'), function (e) { var n = +e.getAttribute('data-step') || 0; if (n > m) m = n; }); return m; };
  var i = (before && before.index) || 0, s = (before && before.step) || 0, editing = false, sel = null, hooks = window.__lsHooks || (window.__lsHooks = []);
  /* 함께 보기: 학생 페이지가 틀 안에 띄운 화면이면 따라오는 화면이 된다(넘기기는 잠그고, 자리는 바깥에서 받는다) */
  var follow = null;
  try { if (window.parent !== window && (window.__lsFollow || /[?&]ansview=/.test(location.search))) follow = { lock: true, mark: false }; } catch (e) {}
  function tell(m) { try { window.parent.postMessage(m, '*'); } catch (e) {} }
  var PUBLIC = 'https://scienceisjo.github.io/growing-teachers/', me = document.querySelector('script[data-ls-engine]');
  var mm = me && me.src ? /^(https?:\/\/[^?#]+\/)live-engine\/live-engine\.js/.exec(me.src) : null;
  var BASE = mm ? mm[1] : PUBLIC, ENGINE_SRC = mm ? me.src : PUBLIC + 'live-engine/live-engine.js';

  function fit() { var top = editing ? 52 : 0;   /* 편집 줄이 무대를 가리지 않게 */
    k = Math.min(innerWidth / W, (innerHeight - top) / H); deck.style.top = 'calc(50% + ' + (top / 2) + 'px)'; deck.style.transform = 'translate(-50%,-50%) scale(' + k + ')'; if (ink) ink.fit(); }
  function render() {
    var S = slides(); if (!S.length) return;
    i = Math.max(0, Math.min(S.length - 1, i));
    var mx = stepsOf(S[i]); s = editing ? mx : Math.max(0, Math.min(mx, s));
    S.forEach(function (c, n) { c.classList.toggle('ls-cur', n === i); });
    [].forEach.call(S[i].querySelectorAll('[data-step]'), function (e) { e.classList.toggle('ls-on', (+e.getAttribute('data-step') || 0) <= s); });
    hooks.forEach(function (f) { try { f(i, s, S[i]); } catch (e) { console.error(e); } });
    if (!editing) { try { history.replaceState(null, '', '#' + (i + 1) + '.' + s); } catch (e) {} }
    if (ink) ink.slide(i);
    paintBar();
    if (follow) tell({ ls: 'pos', i: i, s: s, n: S.length, max: mx });
  }
  function next() { var S = slides(); if (editing) { if (i < S.length - 1) { i++; select(null); } } else if (s < stepsOf(S[i])) s++; else if (i < S.length - 1) { i++; s = 0; } render(); }
  function prev() { var S = slides(); if (editing) { if (i > 0) { i--; select(null); } } else if (s > 0) s--; else if (i > 0) { i--; s = stepsOf(S[i]); } render(); }

  /* ── 단추와 편집 줄 ── */
  var ui = document.createElement('div'); ui.id = 'ls-ui';
  ui.innerHTML = '<button id="ls-go" type="button">편집</button>' +
    '<div id="ls-bar"><button type="button" data-a="pick" class="pri">그림 넣기</button><input type="file" accept="image/*,.pptx" multiple hidden>' +
    '<span class="who" id="ls-who"></span><button type="button" data-a="minus">−</button><button type="button" data-a="plus">+</button><button type="button" data-a="del">지우기</button>' +
    '<span class="sp"></span><span class="who" id="ls-page"></span><button type="button" data-a="save" class="pri">저장</button><button type="button" data-a="save0">그림 빼고 저장</button><button type="button" data-a="done">편집 끝</button></div>' +
    '<div id="ls-tip">그림 파일이나 PPT 파일을 끌어다 놓거나, 복사한 그림을 Ctrl+V 로 붙여 넣습니다. ← → 로 슬라이드를 옮깁니다.</div>' +
    '<div id="ls-pick"><b>꺼낸 그림</b><span id="ls-pickmsg"></span><div class="list"></div><button type="button" data-a="pickclose">닫기</button></div>';
  document.body.appendChild(ui);
  var q = function (x) { return ui.querySelector(x); };
  var fileIn = q('input[type=file]'), pick = q('#ls-pick'), pickList = q('#ls-pick .list');

  function stepText(el) { var n = +el.getAttribute('data-step') || 0; return n ? n + '단계부터 보임' : '처음부터 보임'; }
  function paintBar() {
    var S = slides(); q('#ls-page').textContent = (i + 1) + ' / ' + S.length;
    var has = !!sel;
    q('#ls-who').textContent = has ? ((sel.getAttribute('data-name') || '그림') + ' · ' + stepText(sel)) : '그림을 누르면 고를 수 있습니다';
    ['minus', 'plus', 'del'].forEach(function (a) { q('[data-a=' + a + ']').disabled = !has; });
    [].forEach.call(deck.querySelectorAll('[data-ls-badge]'), function (e) { e.removeAttribute('data-ls-badge'); });
    if (editing) [].forEach.call(S[i].querySelectorAll('.ls-block,.ls-slot.ls-filled'), function (e) { e.setAttribute('data-ls-badge', stepText(e)); });
  }
  function select(el) {
    if (sel) { sel.classList.remove('ls-sel'); var h = sel.querySelector(':scope > .ls-handle'); if (h) h.remove(); }
    sel = el;
    if (sel) { sel.classList.add('ls-sel'); if (sel.classList.contains('ls-block')) { var hd = document.createElement('i'); hd.className = 'ls-handle'; sel.appendChild(hd); } }
    paintBar();
  }
  function setEdit(on) {
    editing = on; select(null); if (on && ink) ink.off();
    document.documentElement.classList.toggle('ls-editing', on); deck.classList.toggle('ls-edit', on);
    if (!on) pick.style.display = 'none';
    fit(); render();
  }

  /* ── 그림 넣기 ── */
  function toDataURL(blob) {
    return new Promise(function (res, rej) {
      var plain = function () { var fr = new FileReader(); fr.onload = function () { res({ url: fr.result, w: 0, h: 0 }); }; fr.onerror = rej; fr.readAsDataURL(blob); };
      if (/svg|gif/.test(blob.type) || !window.createImageBitmap) return plain();
      createImageBitmap(blob).then(function (bm) {
        var m = Math.min(1, 1600 / Math.max(bm.width, bm.height)), c = document.createElement('canvas');
        c.width = Math.round(bm.width * m); c.height = Math.round(bm.height * m);
        c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height);
        var u = c.toDataURL('image/webp', 0.85); if (u.indexOf('data:image/webp') !== 0) u = c.toDataURL('image/jpeg', 0.88);
        res({ url: u, w: c.width, h: c.height });
      }).catch(plain);
    });
  }
  function natural(url) { return new Promise(function (res) { var im = new Image(); im.onload = function () { res({ w: im.naturalWidth || 800, h: im.naturalHeight || 600 }); }; im.onerror = function () { res({ w: 800, h: 600 }); }; im.src = url; }); }
  function addImage(blob, at, slot) {
    var S = slides(), cur = S[i];
    return toDataURL(blob).then(function (d) {
      return (d.w ? Promise.resolve(d) : natural(d.url).then(function (n) { d.w = n.w; d.h = n.h; return d; }));
    }).then(function (d) {
      var img = document.createElement('img'); img.src = d.url; img.alt = '';
      /* 자리를 따로 짚지 않았으면: 골라 둔 빈 자리 → 이 슬라이드의 첫 빈 자리 → 없으면 자유롭게 */
      if (!slot) slot = (sel && sel.classList.contains('ls-slot') && !sel.classList.contains('ls-filled') && sel) || cur.querySelector('.ls-slot:not(.ls-filled)');
      if (slot) { slot.innerHTML = ''; slot.appendChild(img); slot.classList.add('ls-filled'); render(); select(slot); return slot; }
      var w = Math.min(820, d.w), h = Math.round(w * d.h / d.w); if (h > 700) { h = 700; w = Math.round(h * d.w / d.h); }
      var x = at ? at.x - w / 2 : (W - w) / 2, y = at ? at.y - h / 2 : (H - h) / 2;
      var b = document.createElement('div'); b.className = 'ls-block ls-img';
      b.style.cssText = 'left:' + Math.round(Math.max(0, Math.min(W - w, x))) + 'px;top:' + Math.round(Math.max(0, Math.min(H - h, y))) + 'px;width:' + w + 'px;height:' + h + 'px';
      b.appendChild(img); cur.appendChild(b); render(); select(b); return b;
    });
  }
  /* PPT 파일(.pptx)은 압축 꾸러미다. 그 안 ppt/media/ 의 그림을 꺼내 목록으로 보여 준다 */
  function unzipMedia(file) {
    return file.arrayBuffer().then(function (buf) {
      var dv = new DataView(buf), n = buf.byteLength, e = n - 22;
      while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
      if (e < 0) throw new Error('zip');
      var cnt = dv.getUint16(e + 10, true), p = dv.getUint32(e + 16, true), out = [], td = new TextDecoder();
      for (var c = 0; c < cnt && dv.getUint32(p, true) === 0x02014b50; c++) {
        var method = dv.getUint16(p + 10, true), csz = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lo = dv.getUint32(p + 42, true);
        var name = td.decode(new Uint8Array(buf, p + 46, nl));
        var m = /^ppt\/media\/[^/]+\.(png|jpe?g|gif|webp|bmp|svg)$/i.exec(name);
        if (m) { var ds = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true); out.push({ name: name, ext: m[1].toLowerCase(), method: method, data: new Uint8Array(buf, ds, csz) }); }
        p += 46 + nl + xl + cl;
      }
      return Promise.all(out.map(function (o) {
        var type = 'image/' + (o.ext === 'jpg' ? 'jpeg' : o.ext === 'svg' ? 'svg+xml' : o.ext);
        if (o.method === 0) return new Blob([o.data], { type: type });
        return new Response(new Blob([o.data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob().then(function (b) { return new Blob([b], { type: type }); });
      }));
    });
  }
  function showPicked(blobs, label) {
    pickList.innerHTML = ''; q('#ls-pickmsg').textContent = label + ' · ' + blobs.length + '장. 누르면 지금 슬라이드에 들어갑니다.';
    blobs.forEach(function (b) { var im = document.createElement('img'); im.src = URL.createObjectURL(b); im.alt = ''; im.addEventListener('click', function () { addImage(b); }); pickList.appendChild(im); });
    pick.style.display = 'flex';
  }
  function takeFiles(files, at, slot) {
    var list = [].slice.call(files || []), chain = Promise.resolve();
    list.forEach(function (f) {
      if (/\.pptx$/i.test(f.name)) chain = chain.then(function () { return unzipMedia(f).then(function (bl) { showPicked(bl, f.name); }).catch(function () { q('#ls-pickmsg').textContent = '이 파일에서는 그림을 꺼내지 못했습니다.'; pick.style.display = 'flex'; }); });
      else if (/^image\//.test(f.type)) chain = chain.then(function () { return addImage(f, at, slot); });
    });
    return chain;
  }

  /* ── 저장: 그림과 엔진이 든 HTML 하나로 내려받는다 ── */
  /* 지금 화면을 HTML 글자로. share 면 학생 기기에 보낼 판(엔진은 주소로 부르고 학생 답 모듈은 뺀다), 아니면 저장할 판(엔진을 파일 안에 넣는다) */
  function snapshot(opt) {
    opt = opt || {}; var strip = !!opt.strip;
    select(null);
    var doc = document.documentElement.cloneNode(true);
    [].forEach.call(doc.querySelectorAll('#ls-ui,.ans-root,.ans-panel,.ans-ov,[data-ans-ui],script[data-ls-answers]'), function (e) { e.remove(); });
    doc.classList.remove('ls-editing', 'ls-ink-on', 'ls-ink-laser', 'ls-follow', 'ans-live', 'ans-view');
    [].forEach.call(doc.querySelectorAll('[data-ask]'), function (e) { e.innerHTML = ''; e.removeAttribute('data-ans-html'); e.removeAttribute('data-ans-bound'); });
    [].forEach.call(doc.querySelectorAll('.ls-cur,.ls-on,.ls-edit,.ls-sel'), function (e) { e.classList.remove('ls-cur', 'ls-on', 'ls-edit', 'ls-sel'); });
    [].forEach.call(doc.querySelectorAll('[data-ls-badge]'), function (e) { e.removeAttribute('data-ls-badge'); });
    [].forEach.call(doc.querySelectorAll('.ls-handle'), function (e) { e.remove(); });
    [].forEach.call(doc.querySelectorAll('[data-ls-runtime]'), function (e) { e.innerHTML = ''; });
    var d = doc.querySelector('.ls-deck'); if (d) { d.style.transform = ''; d.style.top = ''; }
    if (strip) {
      [].forEach.call(doc.querySelectorAll('.ls-slot.ls-filled'), function (e) { e.innerHTML = ''; e.classList.remove('ls-filled'); });
      [].forEach.call(doc.querySelectorAll('.ls-block.ls-img'), function (e) { e.innerHTML = ''; e.className = 'ls-slot'; e.style.position = 'absolute'; if (!e.getAttribute('data-name')) e.setAttribute('data-name', '그림'); });
    }
    var sc = doc.querySelector('script[data-ls-engine]');
    if (sc && opt.share) { sc.textContent = ''; sc.setAttribute('src', ENGINE_SRC); }
    else if (sc) { sc.removeAttribute('src'); sc.textContent = __liveEngine.toString() + '\n__liveEngine();'; }
    if (opt.share) [].forEach.call(doc.querySelectorAll('script[src]'), function (e) { if (/answers\/answers\.js/.test(e.getAttribute('src') || '')) e.remove(); });
    return '<!DOCTYPE html>\n' + doc.outerHTML;
  }
  function save(strip) {
    var html = snapshot({ strip: strip });
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
    a.download = (document.title || '라이브 슬라이드').replace(/[\\/:*?"<>|]/g, ' ').trim() + (strip ? '_그림뺀판' : '') + '.html';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 3000);
    return html.length;
  }

  /* ── 함께 보기: 학생 답 모듈(answers.js)을 불러와 방을 연다 ── */
  var joining = false;
  function answers(then, quiet) {
    if (window.Answers && window.Answers.open) { then(); return; }
    if (joining) return; joining = true;
    var sc = document.createElement('script'); sc.setAttribute('data-ls-answers', ''); sc.src = BASE + 'answers/answers.js';
    sc.onload = function () { joining = false; if (window.Answers && window.Answers.open) then(); };
    sc.onerror = function () {
      joining = false; sc.remove();
      if (BASE !== PUBLIC) { BASE = PUBLIC; answers(then, quiet); }
      else if (!quiet) alert('학생 답 모듈을 불러오지 못했습니다. 인터넷 연결을 확인해 주세요.');
    };
    document.head.appendChild(sc);
  }
  function join() { if (follow || editing) return; answers(function () { window.Answers.open(); }); }
  /* 방을 열어 둔 채 새로 고쳤으면 모듈을 바로 불러 방을 잇는다(학생 화면이 끊기지 않게) */
  if (!follow) { try { if (localStorage.getItem('answers:room:' + location.pathname)) answers(function () {}, true); } catch (e) {} }

  /* ── 눌림과 키 ── */
  var pt = function (e) { var r = deck.getBoundingClientRect(); return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k }; };
  q('#ls-go').addEventListener('click', function () { setEdit(true); });
  q('#ls-bar').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; var a = b.getAttribute('data-a'); b.blur();
    if (a === 'pick') fileIn.click();
    else if (a === 'done') setEdit(false);
    else if (a === 'save') save(false);
    else if (a === 'save0') save(true);
    else if (sel && (a === 'minus' || a === 'plus')) { var n = Math.max(0, (+sel.getAttribute('data-step') || 0) + (a === 'plus' ? 1 : -1)); if (n) sel.setAttribute('data-step', n); else sel.removeAttribute('data-step'); render(); }
    else if (sel && a === 'del') { var t = sel; select(null); if (t.classList.contains('ls-slot')) { t.innerHTML = ''; t.classList.remove('ls-filled'); } else t.remove(); render(); }
  });
  q('[data-a=pickclose]').addEventListener('click', function () { pick.style.display = 'none'; });
  fileIn.addEventListener('change', function () { takeFiles(fileIn.files).then(function () { fileIn.value = ''; }); });

  var drag = null;
  deck.addEventListener('pointerdown', function (e) {
    if (!editing) return;
    var t = e.target.closest('.ls-block,.ls-slot'); select(t || null);
    if (t && t.classList.contains('ls-block')) {
      var p = pt(e); drag = { el: t, x: p.x, y: p.y, l: parseFloat(t.style.left) || 0, t: parseFloat(t.style.top) || 0, w: parseFloat(t.style.width) || 100, h: parseFloat(t.style.height) || 100, size: !!e.target.closest('.ls-handle') };
      try { deck.setPointerCapture(e.pointerId); } catch (err) {} e.preventDefault();
    }
  });
  deck.addEventListener('pointermove', function (e) {
    if (!drag) return; var p = pt(e), dx = p.x - drag.x, dy = p.y - drag.y;
    if (drag.size) { var w = Math.max(60, drag.w + dx), h = Math.round(w * drag.h / drag.w); drag.el.style.width = Math.round(w) + 'px'; drag.el.style.height = h + 'px'; }
    else { drag.el.style.left = Math.round(drag.l + dx) + 'px'; drag.el.style.top = Math.round(drag.t + dy) + 'px'; }
  });
  var endDrag = function () { drag = null; };
  deck.addEventListener('pointerup', endDrag); deck.addEventListener('pointercancel', endDrag);
  /* 편집 중에는 화면 속 단추가 눌리지 않게, 보는 중에는 눌러서 다음 단계로 */
  document.addEventListener('click', function (e) {
    if (e.target.closest('#ls-ui')) return;
    var inDeck = e.target.closest('.ls-deck');
    if (editing) { if (inDeck) { e.stopPropagation(); e.preventDefault(); } return; }
    if (ink && ink.recent()) { e.stopPropagation(); e.preventDefault(); return; }   /* 방금 그은 선의 끝 눌림 */
    if (ink && ink.hold()) return;                                                  /* 레이저 · 펜을 켠 동안에는 눌러도 넘어가지 않는다 */
    if (!inDeck && e.target !== document.body && e.target !== document.documentElement) return;
    if (e.target.closest('button,a,input,select,textarea,label,summary,video,audio,[data-ls-nonav],[data-ask]')) return;
    if (follow && follow.lock) return;                                              /* 따라오는 화면은 선생님이 넘길 때만 넘어간다 */
    next();
  }, true);
  addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target; if (t && t.matches && t.matches('input,textarea,select,[contenteditable]')) return;
    if (follow && follow.lock) return;
    if (e.code === 'KeyH' && !editing && !follow && !e.repeat) { e.preventDefault(); join(); return; }
    if (ink && !editing && !follow) {
      if (ink.key(e)) { e.preventDefault(); return; }
      if (ink.covers() && /^(ArrowRight|ArrowLeft| |PageDown|PageUp|Home|End)$/.test(e.key)) { e.preventDefault(); return; }
    }
    if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') { e.preventDefault(); next(); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); prev(); }
    else if (e.key === 'Home') { i = 0; s = 0; render(); }
    else if (e.key === 'End') { var S = slides(); i = S.length - 1; s = stepsOf(S[i]); render(); }
    else if (e.key === 'Escape' && editing) setEdit(false);
    else if ((e.key === 'Delete' || e.key === 'Backspace') && editing && sel) { e.preventDefault(); q('[data-a=del]').click(); }
  });
  addEventListener('paste', function (e) {
    if (!editing || !e.clipboardData) return;
    var fs = [].filter.call(e.clipboardData.items || [], function (it) { return it.kind === 'file' && /^image\//.test(it.type); }).map(function (it) { return it.getAsFile(); });
    if (fs.length) { e.preventDefault(); takeFiles(fs); }
  });
  addEventListener('dragover', function (e) { if (editing) e.preventDefault(); });
  addEventListener('drop', function (e) {
    if (!editing) return; e.preventDefault();
    var slot = e.target.closest && e.target.closest('.ls-slot'); takeFiles(e.dataTransfer.files, pt(e), slot || null);
  });
  addEventListener('resize', fit);

  /* ── 판서 도구: 레이저(L) · 빨간 펜(P) · 칠판(D) · 전체 화면(F) ──
   * 오른쪽 아래 둥근 단추를 누르면 도구가 펼쳐진다. 편집 중에는 쓰지 않는다.
   * 레이저: 끄는 동안 자취가 보이고 떼면 사라진다. 켜 둔 동안 화면을 눌러도 넘어가지 않는다(넘기기는 → 키).
   * 빨간 펜: 같은 슬라이드에서는 단계를 넘겨도 남고, 다른 슬라이드로 가면 지워진다. Z 한 획 지우기 · C 모두 지우기.
   * 칠판: 슬라이드 위에 띄우는 판서 화면. 자리(전체 · 오른쪽 반 · 왼쪽 반), 바탕(칠판 · 흰 종이 · 모눈 · 검정), 여러 장.
   *       쓴 것은 이 기기의 브라우저에 화면 파일마다 기억한다(다른 기기로는 옮겨 가지 않는다). 저장한 HTML 에는 들어가지 않는다.
   * 누가 그리나: 펜슬과 마우스는 늘 그린다. 손가락은 펜슬을 한 번도 쓰지 않은 동안만 그린다(펜슬을 쓰면 손가락은 넘기기).
   * 화면 속 단추 · 슬라이더는 도구를 켠 채로도 눌린다. 선은 무대(1920×1080) 좌표로 기억해서 창 크기가 바뀌어도 제자리에 다시 그린다. */
  function setupInk() {
    var root = document.documentElement, dpr = 1;
    var SKIP = 'button,a,input,select,textarea,label,summary,video,audio,[contenteditable],[data-ls-nonav],[data-ask]';
    var CHALK = ['#f4f4ee', '#ffd84d', '#86d4ff', '#ff9db2'], INK = ['#1d1d1f', '#1f5fd1', '#d6332a', '#16824a'];
    var WIDTHS = [5, 9, 15], WIDTHN = ['가늘게', '보통', '굵게'];
    var BGS = ['chalk', 'paper', 'grid', 'black'], BGN = { chalk: '칠판', paper: '흰 종이', grid: '모눈', black: '검정' };
    var BGC = { chalk: '#25392f', paper: '#fdfdfb', grid: '#fdfdfb', black: '#000000' };
    var SIDES = ['full', 'right', 'left'], SIDEN = { full: '전체', right: '오른쪽 반', left: '왼쪽 반' };

    var cv = document.createElement('canvas'); cv.id = 'ls-ink'; cv.setAttribute('aria-hidden', 'true');
    var cx = cv.getContext('2d'); if (!cx) return null;
    var bd = document.createElement('div'); bd.id = 'ls-bd';
    bd.innerHTML = '<canvas aria-hidden="true"></canvas><div id="ls-bdbar">' +
      '<button type="button" data-b="prev" aria-label="앞 장">◀</button><span class="pg" id="ls-bdpg"></span><button type="button" data-b="next" aria-label="다음 장">▶</button>' +
      '<button type="button" data-b="add">새 장</button>' +
      '<button type="button" class="c" data-c="0" aria-label="색 1"></button><button type="button" class="c" data-c="1" aria-label="색 2"></button>' +
      '<button type="button" class="c" data-c="2" aria-label="색 3"></button><button type="button" class="c" data-c="3" aria-label="색 4"></button>' +
      '<button type="button" data-b="width"></button><button type="button" data-b="erase">지우개<kbd>E</kbd></button>' +
      '<button type="button" data-b="undo">되돌리기<kbd>Z</kbd></button><button type="button" data-b="clear">모두 지우기<kbd>C</kbd></button>' +
      '<button type="button" data-b="bg"></button><button type="button" data-b="side"></button>' +
      '<button type="button" data-b="png">PNG 저장</button><button type="button" data-b="close">닫기<kbd>D</kbd></button></div>';
    var tb = document.createElement('div'); tb.id = 'ls-tb';
    tb.innerHTML = '<div id="ls-tbm"><button type="button" data-t="laser">레이저<kbd>L</kbd></button><button type="button" data-t="pen">빨간 펜<kbd>P</kbd></button>' +
      '<button type="button" data-t="undo">한 획 지우기<kbd>Z</kbd></button><button type="button" data-t="clear">모두 지우기<kbd>C</kbd></button>' +
      '<button type="button" data-t="board">칠판<kbd>D</kbd></button><button type="button" data-t="full">전체 화면<kbd>F</kbd></button>' +
      '<button type="button" data-t="join">함께 보기<kbd>H</kbd></button></div>' +
      '<button type="button" id="ls-tbo" aria-label="판서 도구" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1z"/><path d="M14.5 6.5l3 3"/></svg></button>';
    ui.insertBefore(bd, ui.firstChild); ui.insertBefore(cv, bd); ui.appendChild(tb);
    var bc = bd.querySelector('canvas'), bx = bc.getContext('2d'), bar = bd.querySelector('#ls-bdbar');

    var tool = null, strokes = [], lasers = [], cur = null, hover = null, penSeen = false, lastDraw = 0, raf = 0, rafB = 0, lastSlide = i;
    var layers = {}, penColor = '#e5342b', watchers = [];   /* layers: 남이 그은 선(선생님 펜, 학생들이 표시한 선)을 겹쳐 그린다 */
    function changed() { watchers.forEach(function (f) { try { f(); } catch (e) { console.error(e); } }); }
    var KEY = 'ls-board:' + location.pathname, B = null, bopen = false, bcolor = 0, bwidth = 1, berase = false, keepT = 0;
    try { B = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    if (!B || B.v !== 1 || !B.pages || !B.pages.length) B = { v: 1, side: 'full', cur: 0, pages: [{ bg: 'chalk', s: [] }] };
    B.cur = Math.max(0, Math.min(B.pages.length - 1, B.cur | 0)); if (SIDES.indexOf(B.side) < 0) B.side = 'full';
    function keep() { clearTimeout(keepT); keepT = setTimeout(function () { try { localStorage.setItem(KEY, JSON.stringify(B)); } catch (e) {} }, 400); }
    function page() { var p = B.pages[B.cur]; if (BGS.indexOf(p.bg) < 0) p.bg = 'chalk'; if (!p.s) p.s = []; return p; }

    /* 선 하나: 점 사이를 둥글게 잇는다. p = [x0, y0, x1, y1, …] */
    function path(c, p) {
      c.beginPath(); c.moveTo(p[0], p[1]);
      if (p.length < 4) c.lineTo(p[0] + 0.01, p[1]);
      for (var n = 2; n < p.length - 2; n += 2) c.quadraticCurveTo(p[n], p[n + 1], (p[n] + p[n + 2]) / 2, (p[n + 1] + p[n + 3]) / 2);
      if (p.length >= 4) c.lineTo(p[p.length - 2], p[p.length - 1]);
      c.stroke();
    }
    function draw() {
      raf = 0;
      var r = deck.getBoundingClientRect(), now = performance.now(), again = false;
      cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height);
      cx.setTransform(dpr * k, 0, 0, dpr * k, dpr * r.left, dpr * r.top);
      cx.lineCap = 'round'; cx.lineJoin = 'round'; cx.shadowBlur = 0; cx.globalAlpha = 1;
      Object.keys(layers).forEach(function (n) {
        var L = layers[n]; if (L.i != null && L.i !== lastSlide) return;
        cx.globalAlpha = L.a; cx.strokeStyle = L.c; cx.lineWidth = L.w; L.s.forEach(function (p) { path(cx, p); });
      });
      cx.globalAlpha = 1; cx.strokeStyle = penColor; cx.lineWidth = 7;
      strokes.forEach(function (st) { path(cx, st.p); });
      lasers = lasers.filter(function (L) { return !L.up || now - L.up < 700; });
      lasers.forEach(function (L) {
        if (L.up) again = true;
        cx.globalAlpha = L.up ? Math.max(0, 1 - (now - L.up) / 700) : 1;
        cx.shadowColor = '#ff2d1f'; cx.shadowBlur = 20 * dpr; cx.strokeStyle = '#ff3b30'; cx.lineWidth = 9; path(cx, L.p);
        cx.shadowBlur = 0; cx.strokeStyle = '#ffffff'; cx.lineWidth = 3; path(cx, L.p);
      });
      cx.globalAlpha = 1;
      if (tool === 'laser' && hover) {
        cx.shadowColor = '#ff2d1f'; cx.shadowBlur = 22 * dpr; cx.fillStyle = '#ff3b30'; cx.beginPath(); cx.arc(hover[0], hover[1], 10, 0, 6.2832); cx.fill();
        cx.shadowBlur = 0; cx.fillStyle = '#ffffff'; cx.beginPath(); cx.arc(hover[0], hover[1], 4, 0, 6.2832); cx.fill();
      }
      cx.shadowBlur = 0;
      if (again) ask();
    }
    function ask() { if (!raf) raf = requestAnimationFrame(draw); }

    /* ── 칠판 ── */
    function dark(bg) { return bg === 'chalk' || bg === 'black'; }
    function strokeBoard(c, pg) {
      var pal = dark(pg.bg) ? CHALK : INK; c.lineCap = 'round'; c.lineJoin = 'round';
      pg.s.forEach(function (st) { c.strokeStyle = pal[st.c] || pal[0]; c.lineWidth = WIDTHS[st.w] || WIDTHS[1]; path(c, st.p); });
    }
    function paintBoard() {
      if (rafB) return;
      rafB = requestAnimationFrame(function () {
        rafB = 0; bx.setTransform(1, 0, 0, 1, 0, 0); bx.clearRect(0, 0, bc.width, bc.height);
        if (!bopen) return;
        bx.setTransform(dpr * k, 0, 0, dpr * k, 0, 0); strokeBoard(bx, page());
      });
    }
    function layBoard() {
      var r = deck.getBoundingClientRect(), pg = page(), w = B.side === 'full' ? r.width : r.width / 2, pal = dark(pg.bg) ? CHALK : INK;
      bd.style.left = (r.left + (B.side === 'right' ? r.width / 2 : 0)) + 'px'; bd.style.top = r.top + 'px'; bd.style.width = w + 'px'; bd.style.height = r.height + 'px';
      bd.className = 'bg-' + pg.bg + (bopen ? ' open' : '') + (berase ? ' rub' : '');
      bd.style.backgroundSize = (48 * k) + 'px ' + (48 * k) + 'px';
      bc.width = Math.max(1, Math.round(w * dpr)); bc.height = Math.max(1, Math.round(r.height * dpr));
      bar.querySelector('#ls-bdpg').textContent = (B.cur + 1) + ' / ' + B.pages.length;
      bar.querySelector('[data-b=prev]').disabled = B.cur === 0; bar.querySelector('[data-b=next]').disabled = B.cur >= B.pages.length - 1;
      bar.querySelector('[data-b=width]').textContent = '굵기: ' + WIDTHN[bwidth];
      bar.querySelector('[data-b=bg]').textContent = '바탕: ' + BGN[pg.bg];
      bar.querySelector('[data-b=side]').textContent = '자리: ' + SIDEN[B.side];
      bar.querySelector('[data-b=erase]').classList.toggle('sel', berase);
      [].forEach.call(bar.querySelectorAll('.c'), function (b, n) { b.style.background = pal[n]; b.classList.toggle('on', n === bcolor && !berase); });
      paintBoard();
    }
    function rub(p) { var pg = page(); pg.s = pg.s.filter(function (st) { for (var n = 0; n < st.p.length; n += 2) { var dx = st.p[n] - p[0], dy = st.p[n + 1] - p[1]; if (dx * dx + dy * dy < 576) return false; } return true; }); }
    function png() {
      var pg = page(), w = B.side === 'full' ? W : W / 2, c = document.createElement('canvas'); c.width = w; c.height = H;
      var g = c.getContext('2d'); g.fillStyle = BGC[pg.bg]; g.fillRect(0, 0, w, H);
      if (pg.bg === 'grid') { g.strokeStyle = 'rgba(30,60,120,.16)'; g.lineWidth = 1; g.beginPath(); for (var x = 48; x < w; x += 48) { g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, H); } for (var y = 48; y < H; y += 48) { g.moveTo(0, y + 0.5); g.lineTo(w, y + 0.5); } g.stroke(); }
      strokeBoard(g, pg);
      c.toBlob(function (bl) {
        if (!bl) return; var a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = '칠판_' + (B.cur + 1) + '.png';
        document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 3000);
      }, 'image/png');
    }

    /* ── 켜고 끄기 ── */
    function paint() {
      root.classList.toggle('ls-ink-on', !!tool); root.classList.toggle('ls-ink-laser', tool === 'laser'); ui.classList.toggle('ls-bd-on', bopen);
      [].forEach.call(tb.querySelectorAll('[data-t]'), function (b) { var t = b.getAttribute('data-t'); b.classList.toggle('sel', t === tool || (t === 'board' && bopen)); });
      tb.querySelector('#ls-tbo').classList.toggle('sel', !!tool);
    }
    function setTool(t) { tool = (!t || tool === t) ? null : t; if (tool !== 'laser') { lasers = []; hover = null; } paint(); ask(); }
    function shut() { tb.classList.remove('open'); tb.querySelector('#ls-tbo').setAttribute('aria-expanded', 'false'); }
    function setBoard(on) { bopen = !!on; berase = false; if (bopen) shut(); layBoard(); paint(); }   /* 칠판을 열면 도구 목록은 접는다(칠판 아래 줄을 가리지 않게) */
    function full() { try { if (document.fullscreenElement) document.exitFullscreen(); else if (root.requestFullscreen) { var pr = root.requestFullscreen(); if (pr && pr.catch) pr.catch(function () {}); } } catch (e) {} }
    function undo() { if (bopen) { page().s.pop(); keep(); paintBoard(); } else { strokes.pop(); ask(); changed(); } }
    function clear() { if (bopen) { page().s = []; keep(); paintBoard(); } else { strokes = []; ask(); changed(); } }
    /* 지금 슬라이드에 그은 선을 가볍게(정수, 4px 안의 점은 건너뜀) */
    function get() {
      return strokes.map(function (st) {
        var p = st.p, o = [Math.round(p[0]), Math.round(p[1])];
        for (var n = 2; n < p.length; n += 2) {
          var x = Math.round(p[n]), y = Math.round(p[n + 1]), dx = x - o[o.length - 2], dy = y - o[o.length - 1];
          if (dx * dx + dy * dy >= 16 || n >= p.length - 2) o.push(x, y);
        }
        return o;
      });
    }
    /* 남이 그은 선을 겹쳐 그린다. list = [[x0, y0, x1, y1, …], …] (무대 좌표). list 가 없으면 그 겹을 지운다. slide 를 주면 그 슬라이드에서만 보인다 */
    function layer(name, list, color, alpha, width, slide) {
      if (!Array.isArray(list)) { delete layers[name]; ask(); return; }
      var out = [];
      list.slice(0, 600).forEach(function (p) {
        if (!Array.isArray(p) || p.length < 2 || p.length > 6000) return;
        var q2 = []; for (var n = 0; n + 1 < p.length; n += 2) { var x = +p[n], y = +p[n + 1]; if (!isFinite(x) || !isFinite(y)) return; q2.push(x, y); }
        out.push(q2);
      });
      layers[name] = { s: out, c: /^#[0-9a-f]{6}$/i.test(color || '') ? color : '#e5342b', a: alpha > 0 && alpha <= 1 ? alpha : 1, w: width > 0 && width < 40 ? width : 7, i: slide == null ? null : (slide | 0) };
      ask();
    }
    /* 표시하기(학생 화면): 파란 펜을 켜고 끈다 */
    function mark(on) { penColor = on ? '#1f5fd1' : '#e5342b'; tool = on ? 'pen' : null; if (!on) strokes = []; lasers = []; hover = null; paint(); ask(); }

    tb.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; b.blur();
      if (b.id === 'ls-tbo') { var on = tb.classList.toggle('open'); b.setAttribute('aria-expanded', on ? 'true' : 'false'); return; }
      var t = b.getAttribute('data-t');
      if (t === 'laser' || t === 'pen') setTool(t); else if (t === 'board') setBoard(!bopen); else if (t === 'full') full(); else if (t === 'undo') undo(); else if (t === 'clear') clear(); else if (t === 'join') { shut(); join(); }
    });
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; b.blur();
      var a = b.getAttribute('data-b'), c = b.getAttribute('data-c'), pg = page();
      if (c !== null) { bcolor = +c; berase = false; }
      else if (a === 'prev') { if (B.cur > 0) B.cur--; }
      else if (a === 'next') { if (B.cur < B.pages.length - 1) B.cur++; }
      else if (a === 'add') { B.pages.splice(B.cur + 1, 0, { bg: pg.bg, s: [] }); B.cur++; }
      else if (a === 'width') bwidth = (bwidth + 1) % WIDTHS.length;
      else if (a === 'erase') berase = !berase;
      else if (a === 'undo') pg.s.pop();
      else if (a === 'clear') pg.s = [];
      else if (a === 'bg') pg.bg = BGS[(BGS.indexOf(pg.bg) + 1) % BGS.length];
      else if (a === 'side') B.side = SIDES[(SIDES.indexOf(B.side) + 1) % SIDES.length];
      else if (a === 'png') { png(); return; }
      else if (a === 'close') { setBoard(false); return; }
      keep(); layBoard();
    });

    /* ── 그리기: 창 전체에서 먼저 받아(capture) 그릴 포인터만 가져간다 ── */
    function accepts(e) { if (e.pointerType === 'pen') { penSeen = true; return true; } if (e.pointerType === 'touch') return !penSeen; return e.button === 0; }
    function at(e, el) { var r = el.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / k * 10) / 10, Math.round((e.clientY - r.top) / k * 10) / 10]; }
    addEventListener('pointerdown', function (e) {
      lastDraw = 0;   /* 새로 누르면, 앞서 그은 선 때문에 눌림을 막던 것을 푼다 */
      if (editing || cur) return;
      var t = e.target; if (!t || !t.closest) return;
      if (bopen && t.closest('#ls-bd')) {
        if (t.closest('#ls-bdbar') || !accepts(e)) return;
        var p = at(e, bd); cur = { id: e.pointerId, on: 'board', st: null };
        if (berase) rub(p); else { cur.st = { c: bcolor, w: bwidth, p: p }; page().s.push(cur.st); }
        e.preventDefault(); paintBoard(); return;
      }
      if (!tool || t.closest('#ls-ui') || t.closest(SKIP) || !accepts(e)) return;
      cur = { id: e.pointerId, on: tool, st: { p: at(e, deck), up: 0 } };
      (tool === 'laser' ? lasers : strokes).push(cur.st);
      if (tool === 'laser') hover = cur.st.p.slice(0, 2);
      e.preventDefault(); e.stopPropagation(); ask();
    }, true);
    addEventListener('pointermove', function (e) {
      if (cur && e.pointerId === cur.id) {
        var evs = e.getCoalescedEvents ? e.getCoalescedEvents() : null; if (!evs || !evs.length) evs = [e];
        evs.forEach(function (v) {
          var p = at(v, cur.on === 'board' ? bd : deck);
          if (cur.on === 'board' && berase) rub(p); else if (cur.st) cur.st.p.push(p[0], p[1]);
        });
        if (cur.on === 'board') paintBoard(); else { if (cur.on === 'laser') hover = at(e, deck); ask(); }
        return;
      }
      if (tool === 'laser' && e.pointerType === 'mouse') { hover = at(e, deck); ask(); }
    }, true);
    function end(e) {
      if (!cur || e.pointerId !== cur.id) return;
      if (cur.on === 'laser') { cur.st.up = performance.now(); if (e.pointerType !== 'mouse') hover = null; }
      if (cur.on === 'board') { keep(); paintBoard(); }
      var was = cur.on; cur = null; lastDraw = performance.now(); ask();
      if (was === 'pen') changed();
    }
    addEventListener('pointerup', end, true); addEventListener('pointercancel', end, true);
    document.addEventListener('mouseleave', function () { if (hover) { hover = null; ask(); } });

    return {
      get tool() { return tool; }, get board() { return bopen; },
      setTool: setTool, setBoard: setBoard,
      /* 도구가 눌림을 가져가는 동안에는 화면을 눌러도 넘어가지 않는다 */
      hold: function () { return !!tool; },
      /* 방금 선을 그었으면, 뒤따라오는 눌림(click)이 화면 속 단추로 가지 않게 한다 */
      recent: function () { return performance.now() - lastDraw < 350; },
      /* 칠판이 화면을 다 가리는 동안에는 슬라이드를 넘기지 않는다 */
      covers: function () { return bopen && B.side === 'full'; },
      key: function (e) {
        var c = e.code, hit = true;
        if (e.key === 'Escape') { if (bopen) setBoard(false); else if (tool) setTool(null); else hit = false; return hit; }
        if (c !== 'KeyL' && c !== 'KeyP' && c !== 'KeyD' && c !== 'KeyF' && c !== 'KeyZ' && c !== 'KeyC' && !(c === 'KeyE' && bopen)) return false;
        if (e.repeat) return true;
        if (c === 'KeyL') setTool('laser'); else if (c === 'KeyP') setTool('pen'); else if (c === 'KeyD') setBoard(!bopen); else if (c === 'KeyF') full();
        else if (c === 'KeyZ') undo(); else if (c === 'KeyC') clear(); else if (c === 'KeyE') { berase = !berase; layBoard(); }
        return true;
      },
      slide: function (n) { if (n !== lastSlide) { lastSlide = n; var had = strokes.length; strokes = []; lasers = []; ask(); if (had) changed(); } },
      get: get, layer: layer, mark: mark, undo: undo, clear: clear, onChange: function (f) { watchers.push(f); },
      off: function () { tool = null; lasers = []; hover = null; cur = null; bopen = false; berase = false; shut(); layBoard(); paint(); ask(); },
      fit: function () { dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.max(1, Math.round(innerWidth * dpr)); cv.height = Math.max(1, Math.round(innerHeight * dpr)); layBoard(); ask(); }
    };
  }
  var ink = null;
  try { ink = setupInk(); } catch (e) { console.error(e); }

  window.LiveSlide = {
    version: '0.4', full: true, ink: ink, follower: !!follow,
    get index() { return i; }, get step() { return s; }, get count() { return slides().length; }, get editing() { return editing; },
    go: function (a, b) { i = a; s = b || 0; render(); }, next: next, prev: prev,
    onStep: function (f) { hooks.push(f); render(); },
    edit: setEdit, addImage: addImage, takeFiles: takeFiles, save: save, snapshot: snapshot, join: join
  };
  var m = /^#(\d+)\.(\d+)/.exec(location.hash); if (m) { i = +m[1] - 1; s = +m[2]; }
  if (follow) {
    document.documentElement.classList.add('ls-follow');
    addEventListener('message', function (e) {
      if (e.source !== window.parent) return;
      var d = e.data; if (!d || typeof d.ls !== 'string') return;
      if (d.ls === 'go') { var a = d.i | 0, b = d.s | 0; if (a !== i || b !== s) { i = a; s = b; render(); } }
      else if (d.ls === 'lock') follow.lock = !!d.on;
      else if (d.ls === 'next' || d.ls === 'prev') { if (!follow.lock) { if (d.ls === 'next') next(); else prev(); } }
      else if (!ink) return;
      else if (d.ls === 'ink') ink.layer('teacher', d.strokes, '#e5342b', 1, 7, d.i);
      else if (d.ls === 'mark') { follow.mark = !!d.on; ink.mark(follow.mark); }
      else if (d.ls === 'markundo') ink.undo();
      else if (d.ls === 'markclear') ink.clear();
      else if (d.ls === 'getmark') tell({ ls: 'mark', id: d.id, strokes: ink.get() });
    });
  }
  fit(); render();
  if (follow) tell({ ls: 'ready', v: '0.4', n: slides().length });
}
__liveEngine();
