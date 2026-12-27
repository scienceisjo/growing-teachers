/* 학생 답 모으기 — 칠판 강의 화면에 덧붙이는 모듈 (해누리중 조승재)
 *
 * 붙이는 법: 강의 화면 </body> 앞에 한 줄
 *   <script src="https://scienceisjo.github.io/growing-teachers/answers/answers.js"></script>
 * 질문을 낼 단계에, 그 단계에만 보이는 요소를 둔다(보이고 숨는 방법은 화면이 정한다).
 *   <div class="ask" data-ask="choice"  data-qid="c1" data-q="생수병 속 공기의 부피는?" data-choices="커졌다|작아졌다|그대로다" data-answer="작아졌다"></div>
 *   <div class="ask" data-ask="predict" data-qid="p1" data-q="60 ℃가 되면 부피는 몇 mL일까요?" data-unit="mL" data-actual="56.8"></div>
 *   <div class="ask" data-ask="blank"   data-qid="b2" data-q="빈칸 ②에 들어갈 말은?" data-answer="늘어나고"></div>
 *   <div class="ask" data-ask="text"    data-qid="t1" data-q="입자 수는 그대로인데 왜 부피가 커질까요?"></div>
 *   <div class="ask" data-ask="sketch"  data-qid="g1" data-q="온도를 올리면 부피는 어떻게 변할까요? 그래프로 그려요."
 *        data-x="온도(℃)" data-xmin="0" data-xmax="100" data-y="부피(mL)" data-ymin="40" data-ymax="70" data-actual="0:46.6|100:63.7"></div>
 *     (그래프 예측: 학생이 손가락으로 그린 선을 칠판에 겹쳐 보이고, 「실제 그래프와 견주기」로 data-actual 의 점들을 이은 선을 얹는다)
 *   <div class="ask" data-ask="mark"    data-qid="m1" data-q="힘이 작용하는 곳에 표시해요"></div>
 *     (화면에 표시하기: 학생이 자기 기기의 슬라이드 위에 손가락으로 표시한다. 「슬라이드에 겹쳐 보기」로 반 전체의 표시를 칠판 슬라이드에 얹는다. 함께 보기가 켜진 화면에서만 된다)
 * 「질문 보내기」는 요소 없이 수업 내내 열려 있다.
 * 선생님이 「학생 답」 단추로 방을 열기 전에는 .ask 요소가 비어 있어 화면에 아무것도 보이지 않는다.
 *
 * 학생 휴대폰의 「선생님 화면」: 화면 주소가 https:// 이고 주소 끝에 #장면.단계 를 쓰는 강의 화면이면,
 *   학생 페이지가 같은 화면을 ?s=1&ansview=코드 로 띄우고, 이 모듈이 방향키를 대신 눌러 선생님 단계에 맞춘다.
 *   (손으로 그은 판서·시뮬레이터 값은 따라가지 않는다)
 * 함께 보기(2026-12-24): 공용 엔진(live-engine.js 0.4부터)으로 도는 화면이면, 방을 열 때 슬라이드를 압축해 서버에 올린다.
 *   학생 기기에는 같은 슬라이드가 뜨고 선생님 단계를 따라온다. 파일(file://)로 연 화면도 된다.
 *   따라오기를 끄면 학생이 직접 넘기고, 「학생 화면 멈춤」을 누르면 학생 기기가 잠깐 가려진다. 빨간 펜 선은 학생 화면에도 그려진다(레이저는 아님).
 *   올린 슬라이드는 방 코드를 아는 사람이 볼 수 있고, 방을 닫으면 지워진다. 서버에는 answers_setup.sql 의 4 · 5번이 있어야 한다. 없으면 질문과 답만 된다.
 * 보는 학생 수·나간 학생: 서버에 answers_v2.sql 이 있어야 한다. 없으면 그 칸만 숨는다.
 * 주소 끝에 ?ansfake=1 을 붙이면 서버 대신 이 브라우저 안의 가짜 서버를 쓴다(시험용).
 *
 * 기본 서버는 정해 둔 사이트(answers_setup.sql 의 ans_allow)에 올린 화면에서만 방을 연다(2026-12-24). 그 밖의 화면에서 「시작」을 누르면
 *   「내 Supabase를 연결해 주세요」 안내가 뜬다. 시험: ?ansfake=1&anslock=1
 * 내 Supabase 로 쓰기(2026-11-25): answers_setup.sql 을 내 프로젝트에 돌린 뒤, 강의 화면에서 이 파일보다 먼저
 *   <script>window.ANSWERS_CONFIG={url:'https://(프로젝트).supabase.co',key:'(공개 키)'};</script>
 * 를 넣는다. 그러면 QR·모아보기 주소에 sbu(프로젝트 이름)·sbk(공개 키)가 붙어, 학생 페이지도 그 서버로 간다.
 */
(function () {
  'use strict';
  if (window.Answers) return;
  var SCRIPT = document.currentScript;
  var BASE = SCRIPT && SCRIPT.src ? SCRIPT.src.replace(/[^/]*$/, '') : 'https://scienceisjo.github.io/growing-teachers/answers/';
  var CFG = Object.assign({
    url: 'https://vbvtnmnodeoocbbjauap.supabase.co',
    key: 'sb_publishable_ErWOtUHnPmpi-_895tj7ww_IwEZmAPN',
    student: BASE
  }, window.ANSWERS_CONFIG || {});
  var QS = new URLSearchParams(location.search);
  var DEFAULT_URL = 'https://vbvtnmnodeoocbbjauap.supabase.co';
  // 학생·모아보기 페이지만: 주소의 sbu·sbk 로 선생님 서버를 받는다(*.supabase.co 만). 선생님 화면은 받지 않는다(방 열쇠가 남의 서버로 나가지 않게).
  (function () {
    var u = QS.get('sbu'), k = QS.get('sbk');
    if ((window.ANSWERS_MODE === 'student' || window.ANSWERS_MODE === 'review') && u && k && /^[a-z0-9]{15,40}$/.test(u) && /^[A-Za-z0-9._\-]{20,400}$/.test(k)) { CFG.url = 'https://' + u + '.supabase.co'; CFG.key = k; }
  })();
  CFG.url = String(CFG.url || '').replace(/\/+$/, '');
  // 주소나 키가 비었거나 「(내 Supabase 주소)」처럼 채우지 않은 글자면 기본 서버로 쓴다
  if (!/^https:\/\/[a-z0-9.-]+$/i.test(CFG.url) || !/^[A-Za-z0-9._-]{20,400}$/.test(String(CFG.key || ''))) { CFG.url = DEFAULT_URL; CFG.key = 'sb_publishable_ErWOtUHnPmpi-_895tj7ww_IwEZmAPN'; }
  // 기본 서버가 아니면 학생 주소에 붙일 꼬리
  var OWN = (function () {
    var m = /^https:\/\/([a-z0-9]{15,40})\.supabase\.co$/.exec(CFG.url);
    return m && CFG.url !== DEFAULT_URL ? 'sbu=' + m[1] + '&sbk=' + encodeURIComponent(CFG.key) : '';
  })();
  var FAKE = QS.get('ansfake') === '1' || CFG.fake === true;
  var MODE = window.ANSWERS_MODE || 'teacher';

  /* ── 서버 ─────────────────────────────────────────── */
  function rpc(fn, args, keep) {
    return fetch(CFG.url + '/rest/v1/rpc/' + fn, {
      method: 'POST', keepalive: !!keep,
      headers: /^eyJ/.test(CFG.key) ? { apikey: CFG.key, Authorization: 'Bearer ' + CFG.key, 'Content-Type': 'application/json' } : { apikey: CFG.key, 'Content-Type': 'application/json' },   // sb_publishable_ 키는 apikey 로만
      body: JSON.stringify(args)
    }).then(function (r) {
      if (!r.ok) return r.text().then(function (t) { var e = new Error('서버 ' + r.status); e.status = r.status; try { e.msg = String(JSON.parse(t).message || ''); } catch (x) {} throw e; });
      return r.text().then(function (t) { return t ? JSON.parse(t) : null; });
    });
  }
  var real = {
    open: function (title, useNum) { return rpc('ans_open', { p_title: title, p_use_number: !!useNum }).then(function (r) { return { code: r[0].room_code, key: r[0].room_key }; }); },
    setCur: function (code, key, cur) { return rpc('ans_set_cur', { p_code: code, p_key: key, p_cur: cur }); },
    room: function (code) { return rpc('ans_room', { p_code: code }).then(function (r) { return (r && r[0]) || null; }); },
    // 방 정보를 받으면서 「보는 중/나감」 신호를 남긴다(answers_v2.sql). 서버에 없으면 404.
    ping: function (code, device, num, state, keep) { return rpc('ans_room_ping', { p_code: code, p_device: device, p_num: num || null, p_state: state || 'here' }, keep).then(function (r) { return (r && r[0]) || null; }); },
    people: function (code, key) { return rpc('ans_people_list', { p_code: code, p_key: key }); },
    submit: function (code, a) { return rpc('ans_submit', { p_code: code, p_qid: a.qid, p_kind: a.kind, p_prompt: a.prompt || '', p_body: a.body, p_num: a.num || null, p_device: a.device }); },
    list: function (code, key, since) { return rpc('ans_list', { p_code: code, p_key: key, p_since: since || 0 }); },
    close: function (code, key) { return rpc('ans_close', { p_code: code, p_key: key }); },
    // 함께 보기(answers_setup.sql 4 · 5번). 서버에 없으면 404.
    deckPut: function (code, key, seq, body) { return rpc('ans_deck_put', { p_code: code, p_key: key, p_seq: seq, p_body: body }); },
    deckGet: function (code, seq) { return rpc('ans_deck_get', { p_code: code, p_seq: seq }); },
    setInk: function (code, key, ink) { return rpc('ans_set_ink', { p_code: code, p_key: key, p_ink: ink }); },
    ink: function (code) { return rpc('ans_ink', { p_code: code }); }
  };
  // 가짜 서버: 같은 주소의 탭끼리 localStorage 로 주고받는다(시험용, 실제 서버에 아무것도 남기지 않음)
  // 지금 단계(cur)와 기기 목록은 따로 적는다. 한 덩어리에 같이 적으면 탭끼리 서로 덮어쓴다.
  var fake = (function () {
    var K = 'ansfake:db';
    function load() { try { return JSON.parse(localStorage.getItem(K)) || { rooms: {}, answers: [], seq: 0 }; } catch (e) { return { rooms: {}, answers: [], seq: 0 }; } }
    function save(d) { localStorage.setItem(K, JSON.stringify(d)); }
    function get(k, dflt) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? dflt : v; } catch (e) { return dflt; } }
    function put(k, v) { localStorage.setItem(k, JSON.stringify(v)); }
    function later(v) { return new Promise(function (res) { setTimeout(function () { res(v); }, 30); }); }
    function up(c) { return String(c || '').toUpperCase(); }
    var ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    function roomOf(c) { var r = load().rooms[c]; return r ? { title: r.title, cur: get('ansfake:cur:' + c, null), use_number: r.useNum } : null; }
    return {
      open: function (title, useNum) {
        if (QS.get('anslock') === '1') return Promise.reject({ msg: 'own' });     // 시험용: 정해 둔 사이트가 아니라서 막힌 서버 흉내
        var d = load(), c;
        do { c = ''; for (var i = 0; i < 6; i++) c += ABC[Math.floor(Math.random() * ABC.length)]; } while (d.rooms[c]);
        var key = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
        d.rooms[c] = { key: key, title: title, useNum: !!useNum }; save(d);
        return later({ code: c, key: key });
      },
      setCur: function (code, key, cur) { var c = up(code), r = load().rooms[c]; if (!r || r.key !== key) return later(null); put('ansfake:cur:' + c, cur); return later(true); },
      room: function (code) { return later(roomOf(up(code))); },
      ping: function (code, device, num, state) {
        var c = up(code), info = roomOf(c);
        if (!info) return later(null);
        if (String(device || '').length >= 8) {
          var ps = get('ansfake:people:' + c, {}), s = state === 'away' ? 'away' : 'here';
          var p = ps[device] || { num: null, state: 'here', joined: Date.now(), left: 0 };
          if (s === 'away' && p.state !== 'away') p.left++;
          if (num) p.num = String(num).slice(0, 10);
          p.state = s; p.seen = Date.now(); ps[device] = p; put('ansfake:people:' + c, ps);
        }
        return later(info);
      },
      people: function (code, key) {
        var c = up(code), r = load().rooms[c]; if (!r || r.key !== key) return later([]);
        var ps = get('ansfake:people:' + c, {});
        return later(Object.keys(ps).map(function (k) { var p = ps[k]; return { device: k, num: p.num, state: p.state, ago: Math.floor((Date.now() - p.seen) / 1000), left_count: p.left, _j: p.joined }; })
          .sort(function (a, b) { return a._j - b._j; }));
      },
      submit: function (code, a) {
        var d = load(), c = up(code), body = String(a.body || '').trim();
        if (!d.rooms[c] || !body || body.length > (a.kind === 'mark' ? 6000 : 500)) return later(false);
        if (a.kind !== 'ask') d.answers = d.answers.filter(function (x) { return !(x.code === c && x.qid === a.qid && x.device === a.device); });
        d.answers.push({ id: ++d.seq, code: c, qid: a.qid, kind: a.kind, prompt: a.prompt || '', body: body, num: a.num || null, device: a.device, created_at: new Date().toISOString() });
        save(d); return later(true);
      },
      list: function (code, key, since) { var d = load(), c = up(code), r = d.rooms[c]; if (!r || r.key !== key) return later([]); return later(d.answers.filter(function (x) { return x.code === c && x.id > (since || 0); })); },
      close: function (code, key) {
        var d = load(), c = up(code), r = d.rooms[c]; if (!r || r.key !== key) return later(null);
        delete d.rooms[c]; d.answers = d.answers.filter(function (x) { return x.code !== c; }); save(d);
        localStorage.removeItem('ansfake:cur:' + c); localStorage.removeItem('ansfake:people:' + c); localStorage.removeItem('ansfake:ink:' + c);
        for (var n = 0; n < 12; n++) localStorage.removeItem('ansfake:deck:' + c + ':' + n);
        return later(true);
      },
      deckPut: function (code, key, seq, body) {
        var c = up(code), r = load().rooms[c];
        if (!r || r.key !== key || !(seq >= 0 && seq < 12) || !body || body.length > 200000) return later(false);
        try {
          if (seq === 0) for (var n = 0; n < 12; n++) localStorage.removeItem('ansfake:deck:' + c + ':' + n);
          localStorage.setItem('ansfake:deck:' + c + ':' + seq, body);
        } catch (e) { return later(false); }
        return later(true);
      },
      deckGet: function (code, seq) { return later(localStorage.getItem('ansfake:deck:' + up(code) + ':' + seq)); },
      setInk: function (code, key, ink) { var c = up(code), r = load().rooms[c]; if (!r || r.key !== key || JSON.stringify(ink).length > 60000) return later(null); put('ansfake:ink:' + c, ink); return later(true); },
      ink: function (code) { return later(get('ansfake:ink:' + up(code), null)); }
    };
  })();
  var api = FAKE ? fake : real;
  function studentUrl(code) { return CFG.student + '?c=' + code + (OWN ? '&' + OWN : '') + (FAKE ? '&ansfake=1' : ''); }
  function reviewUrl(code, key) { var q = [OWN, FAKE ? 'ansfake=1' : ''].filter(Boolean).join('&'); return CFG.student + 'review.html' + (q ? '?' + q : '') + '#c=' + code + '&k=' + key; }
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  // 기기 목록 → 보는 중 / 나감. 15초 넘게 신호가 없으면 창을 닫은 것으로 본다(와이파이가 잠깐 끊기는 것은 넘긴다).
  function splitPeople(rows) {
    var here = 0, away = [];
    (rows || []).forEach(function (p) { if (p.state === 'here' && p.ago <= 15) here++; else away.push(p); });
    away.sort(function (a, b) { return a.ago - b.ago; });
    return { here: here, away: away, total: (rows || []).length };
  }
  function agoText(s) { return s < 60 ? '방금' : Math.floor(s / 60) + '분 전'; }

  /* ── 그래프 예측(sketch) ─────────────────────────────
   * 학생이 그린 선을 가로 41칸으로 다시 재서 0~1000 으로 담는다.
   * 답 = 'sk:x최소,x최대,y최소,y최대:v0,v1,…,v40' (빈칸은 그 x 에 선이 없음). 답만 보고도 축을 알 수 있다. */
  var SKN = 41;
  function numOr(v, d) { var n = parseFloat(v); return isFinite(n) ? n : d; }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function skAxes(q) {
    var a = { x: q.x || '', y: q.y || '', xmin: numOr(q.xmin, 0), xmax: numOr(q.xmax, 10), ymin: numOr(q.ymin, 0), ymax: numOr(q.ymax, 10) };
    if (a.xmax <= a.xmin) a.xmax = a.xmin + 1; if (a.ymax <= a.ymin) a.ymax = a.ymin + 1;
    return a;
  }
  // 선 여러 개(손가락을 뗐다 다시 그린 것) → 칸마다 y. 같은 x 를 두 번 지나면 나중에 그은 쪽.
  function skResample(strokes) {
    var out = []; for (var i = 0; i < SKN; i++) out.push(null);
    (strokes || []).forEach(function (s) {
      if (s.length === 1) { out[Math.round(s[0][0] * (SKN - 1))] = s[0][1]; return; }
      for (var k = 1; k < s.length; k++) {
        var a = s[k - 1], b = s[k], x0 = a[0] * (SKN - 1), x1 = b[0] * (SKN - 1);
        for (var j = Math.ceil(Math.min(x0, x1)); j <= Math.floor(Math.max(x0, x1)); j++) {
          out[j] = x1 === x0 ? b[1] : a[1] + (b[1] - a[1]) * (j - x0) / (x1 - x0);
        }
      }
    });
    return out;
  }
  function skEncode(ax, vals) {
    return 'sk:' + [ax.xmin, ax.xmax, ax.ymin, ax.ymax].join(',') + ':' + vals.map(function (v) { return v == null ? '' : Math.round(clamp01(v) * 1000); }).join(',');
  }
  function skParse(body) {
    var m = /^sk:([^:]*):(.*)$/.exec(String(body || '')); if (!m) return null;
    var r = m[1].split(',').map(Number), vals = m[2].split(',').map(function (s) { return s === '' || isNaN(+s) ? null : clamp01(+s / 1000); });
    if (vals.length !== SKN || r.length !== 4 || r.some(function (n) { return !isFinite(n); })) return null;
    return { xmin: r[0], xmax: r[1], ymin: r[2], ymax: r[3], vals: vals };
  }
  // data-actual="0:46.6|100:63.7" → [[x,y],…]
  function skActual(s) {
    return String(s || '').split('|').map(function (p) { return p.split(':').map(Number); })
      .filter(function (p) { return p.length === 2 && isFinite(p[0]) && isFinite(p[1]); }).sort(function (a, b) { return a[0] - b[0]; });
  }
  function skText(p) {   // CSV 용: y 값을 원래 단위로
    return 'x ' + p.xmin + '~' + p.xmax + ' 사이 ' + SKN + '점, y: ' + p.vals.map(function (v) { return v == null ? '-' : +(p.ymin + v * (p.ymax - p.ymin)).toFixed(2); }).join(' ');
  }
  var SKG = {   // 화면 크기별 그림 틀(뷰박스 단위). 휴대폰은 작은 틀이라 글자가 실제 크기에 가깝다.
    phone: { W: 360, H: 270, L: 50, R: 16, T: 30, B: 48, fs: 13, sw: 4 },
    board: { W: 640, H: 420, L: 80, R: 26, T: 42, B: 66, fs: 19, sw: 3.5 },
    mini: { W: 200, H: 120, L: 4, R: 4, T: 4, B: 4, fs: 0, sw: 2.5 }
  };
  function skGeom(size) { var g = Object.assign({}, SKG[size] || SKG.board); g.pw = g.W - g.L - g.R; g.ph = g.H - g.T - g.B; return g; }
  function skX(g, u) { return +(g.L + u * g.pw).toFixed(1); }
  function skY(g, v) { return +(g.T + (1 - v) * g.ph).toFixed(1); }
  function skPath(g, vals) {
    var d = '', pen = false;
    vals.forEach(function (v, i) { if (v == null) { pen = false; return; } d += (pen ? 'L' : 'M') + skX(g, i / (SKN - 1)) + ' ' + skY(g, v); pen = true; });
    return d;
  }
  function skFmt(n) { return String(+(+n).toFixed(2)); }
  var skId = 0;
  // 축 + 학생 선들(curves) + 반의 가운데 선(median) + 실제 그래프(actual, 원래 단위 점들)
  function skSVG(ax, curves, o) {
    o = o || {}; var g = skGeom(o.size), id = 'ansclip' + (++skId);
    var h = '<svg class="ans-sk" viewBox="0 0 ' + g.W + ' ' + g.H + '" role="img" aria-label="' + esc(o.label || '그래프') + '">' +
      '<defs><clipPath id="' + id + '"><rect x="' + g.L + '" y="' + g.T + '" width="' + g.pw + '" height="' + g.ph + '"/></clipPath></defs>' +
      '<rect x="' + g.L + '" y="' + g.T + '" width="' + g.pw + '" height="' + g.ph + '" fill="#fff"/>';
    for (var k = 1; k < 4; k++) h += '<line x1="' + skX(g, k / 4) + '" y1="' + g.T + '" x2="' + skX(g, k / 4) + '" y2="' + (g.T + g.ph) + '" stroke="#e5e5ea"/><line x1="' + g.L + '" y1="' + skY(g, k / 4) + '" x2="' + (g.L + g.pw) + '" y2="' + skY(g, k / 4) + '" stroke="#e5e5ea"/>';
    h += '<path d="M' + g.L + ' ' + g.T + 'V' + (g.T + g.ph) + 'H' + (g.L + g.pw) + '" fill="none" stroke="#1d1d1f" stroke-width="' + (o.size === 'mini' ? 1.2 : 2) + '"/>';
    if (g.fs) {
      var ty = g.T + g.ph + g.fs + 6, t = function (x, y, s, anc) { return '<text x="' + x + '" y="' + y + '" font-size="' + g.fs + '" fill="#6e6e73" text-anchor="' + anc + '">' + esc(s) + '</text>'; };
      h += t(g.L, ty, skFmt(ax.xmin), 'middle') + t(skX(g, .5), ty, skFmt((ax.xmin + ax.xmax) / 2), 'middle') + t(g.L + g.pw, ty, skFmt(ax.xmax), 'end');
      h += t(g.L - 6, skY(g, 0) + g.fs * .35, skFmt(ax.ymin), 'end') + t(g.L - 6, skY(g, .5) + g.fs * .35, skFmt((ax.ymin + ax.ymax) / 2), 'end') + t(g.L - 6, g.T + g.fs * .35, skFmt(ax.ymax), 'end');
      h += '<text x="' + (g.L + g.pw / 2) + '" y="' + (g.H - 6) + '" font-size="' + g.fs + '" fill="#1d1d1f" font-weight="600" text-anchor="middle">' + esc(ax.x) + '</text>';
      h += '<text x="4" y="' + (g.T - 12) + '" font-size="' + g.fs + '" fill="#1d1d1f" font-weight="600" text-anchor="start">' + esc(ax.y) + '</text>';
    }
    h += '<g clip-path="url(#' + id + ')" fill="none" stroke-linecap="round" stroke-linejoin="round">';
    var op = o.size === 'mini' ? 1 : Math.max(.2, Math.min(.75, 3 / Math.max(1, curves.length)));
    curves.forEach(function (c) { var d = skPath(g, c); if (d) h += '<path d="' + d + '" stroke="#0a84ff" stroke-width="' + g.sw + '" stroke-opacity="' + op + '"/>'; });
    if (o.median && curves.length >= 5) {   // 다섯 명은 넘어야 가운데 선이 한 사람 선을 따라 꺾이지 않는다
      var med = [];
      for (var i = 0; i < SKN; i++) {
        var col = curves.map(function (c) { return c[i]; }).filter(function (v) { return v != null; }).sort(function (a, b) { return a - b; });
        med.push(col.length >= Math.max(2, Math.ceil(curves.length / 2)) ? (col.length % 2 ? col[(col.length - 1) / 2] : (col[col.length / 2 - 1] + col[col.length / 2]) / 2) : null);
      }
      var dm = skPath(g, med); if (dm) h += '<path d="' + dm + '" stroke="#1d1d1f" stroke-width="' + (g.sw * 1.8) + '"/>';
    }
    if (o.actual && o.actual.length >= 2) {
      h += '<path d="' + o.actual.map(function (p, j) { return (j ? 'L' : 'M') + skX(g, (p[0] - ax.xmin) / (ax.xmax - ax.xmin)) + ' ' + skY(g, (p[1] - ax.ymin) / (ax.ymax - ax.ymin)); }).join('') +
        '" stroke="#ff3b30" stroke-width="' + (g.sw * 1.5) + '" stroke-dasharray="' + (g.sw * 3.5) + ' ' + (g.sw * 2.2) + '"/>';
    }
    return h + '</g></svg>';
  }
  /* ── 화면에 표시하기(mark) ─────────────────────────────
   * 학생이 자기 기기의 슬라이드 위에 그은 선. 무대 좌표(1920×1080)의 정수로 담는다.
   * 답 = 'mk:슬라이드 번호(0부터):x,y x,y;x,y x,y' (선과 선 사이는 ;) */
  var MKW = 1920, MKH = 1080;
  function mkEncode(slide, strokes, max) {
    max = max || 5800;
    var step = 4, out = '';
    for (var t = 0; t < 6; t++) {      // 길면 점 사이를 더 띄워 다시 담는다
      out = 'mk:' + (slide | 0) + ':' + (strokes || []).map(function (p) {
        var o = [], lx = null, ly = null;
        for (var n = 0; n + 1 < p.length; n += 2) {
          var x = Math.max(0, Math.min(MKW, Math.round(p[n]))), y = Math.max(0, Math.min(MKH, Math.round(p[n + 1])));
          if (x === lx && y === ly) continue;
          if (lx === null || n + 2 >= p.length || (x - lx) * (x - lx) + (y - ly) * (y - ly) >= step * step) { o.push(x + ',' + y); lx = x; ly = y; }
        }
        return o.join(' ');
      }).filter(Boolean).join(';');
      if (out.length <= max) return out;
      step *= 2;
    }
    return out.slice(0, max).replace(/[ ;][^ ;]*$/, '');
  }
  function mkParse(body) {
    var m = /^mk:(\d{1,3}):([0-9, ;]*)$/.exec(String(body || '')); if (!m) return null;
    var strokes = [];
    m[2].split(';').slice(0, 80).forEach(function (st) {
      var p = [];
      st.split(' ').slice(0, 800).forEach(function (xy) {
        var c = xy.split(','); if (c.length !== 2 || c[0] === '' || c[1] === '') return;
        var x = +c[0], y = +c[1]; if (isFinite(x) && isFinite(y)) p.push(Math.max(0, Math.min(MKW, x)), Math.max(0, Math.min(MKH, y)));
      });
      if (p.length >= 2) strokes.push(p);
    });
    return { slide: +m[1], strokes: strokes };
  }
  // 학생들의 선을 한 장에 겹친 그림(슬라이드 바탕은 없다). list = [한 학생의 선들, …]
  function mkSVG(list, o) {
    o = o || {};
    var op = Math.max(.25, Math.min(.85, 4 / Math.max(1, list.length)));
    var h = '<svg class="ans-mk" viewBox="0 0 ' + MKW + ' ' + MKH + '" role="img" aria-label="' + esc(o.label || '학생이 표시한 선') + '"><rect width="' + MKW + '" height="' + MKH + '" fill="#f5f5f7"/>' +
      '<g fill="none" stroke="#1f5fd1" stroke-width="' + (o.w || 9) + '" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="' + op + '">';
    list.forEach(function (strokes) {
      strokes.forEach(function (p) {
        var d = 'M' + p[0] + ' ' + p[1]; for (var n = 2; n + 1 < p.length; n += 2) d += 'L' + p[n] + ' ' + p[n + 1];
        if (p.length === 2) d += 'l1 0';
        h += '<path d="' + d + '"/>';
      });
    });
    return h + '</g></svg>';
  }
  function mkText(p) { return '슬라이드 ' + (p.slide + 1) + '에 선 ' + p.strokes.length + '개'; }
  var mark = { encode: mkEncode, parse: mkParse, svg: mkSVG, text: mkText };

  /* ── 함께 보기: 슬라이드 글자를 압축해 조각으로 ──────────
   * 선생님 화면이 pack 으로 조각을 만들어 올리고, 학생 페이지가 unpack 으로 되돌린다.
   * 조각 하나 190,000자, 12조각까지(서버 한도는 조각 200,000자). */
  var PART = 190000, PARTS = 12;
  function b64(bytes) { var s = '', n = 0x8000; for (var i = 0; i < bytes.length; i += n) s += String.fromCharCode.apply(null, bytes.subarray(i, i + n)); return btoa(s); }
  function unb64(str) { var s = atob(str), b = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; }
  function pipe(bytes, stream) { return new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer().then(function (b) { return new Uint8Array(b); }); }
  function pack(html) {
    var raw = new TextEncoder().encode(html);
    var p = window.CompressionStream ? pipe(raw, new CompressionStream('gzip')).then(function (z) { return { z: 1, s: b64(z) }; }) : Promise.resolve({ z: 0, s: b64(raw) });
    return p.then(function (r) { var parts = []; for (var i = 0; i < r.s.length; i += PART) parts.push(r.s.slice(i, i + PART)); return { parts: parts, z: r.z, len: html.length, size: r.s.length }; });
  }
  function unpack(parts, z) {
    var bytes = unb64(parts.join(''));
    if (!z) return Promise.resolve(new TextDecoder().decode(bytes));
    if (!window.DecompressionStream) return Promise.reject(new Error('nozip'));
    return pipe(bytes, new DecompressionStream('gzip')).then(function (b) { return new TextDecoder().decode(b); });
  }
  var deckLib = { pack: pack, unpack: unpack, PARTS: PARTS };

  var sketch = { N: SKN, axes: skAxes, resample: skResample, encode: skEncode, parse: skParse, actual: skActual, text: skText, geom: skGeom, x: skX, y: skY, path: skPath, svg: skSVG };
  window.Answers = { api: api, CFG: CFG, FAKE: FAKE, OWN: OWN, studentUrl: studentUrl, reviewUrl: reviewUrl, esc: esc, splitPeople: splitPeople, agoText: agoText, sketch: sketch, mark: mark, deck: deckLib };
  if (MODE !== 'teacher') return;
  if (QS.get('ansview')) { viewMode(QS.get('ansview')); return; }

  /* ── 학생 휴대폰 안에서 따라 보는 화면 ─────────────────
   * 누르기는 막고, 선생님 단계(#장면.단계)에 닿을 때까지 방향키를 대신 누른다.
   * 단계는 학생 페이지가 postMessage 로 넘겨준다. 이 주소를 따로 열었을 때만 직접 서버에 묻는다. */
  function viewMode(code) {
    document.documentElement.classList.add('ans-view');
    function shield() {
      var sh = document.createElement('div');
      sh.className = 'ans-shield nonav';
      sh.style.cssText = 'position:fixed;inset:0;z-index:2147483646;background:transparent;touch-action:none';
      ['click', 'dblclick', 'contextmenu', 'pointerdown', 'pointerup', 'pointermove', 'mousedown', 'mouseup', 'mousemove', 'touchstart', 'touchmove', 'touchend', 'wheel'].forEach(function (t) {
        sh.addEventListener(t, function (e) { e.stopPropagation(); if (e.cancelable && !/move$/.test(t)) e.preventDefault(); }, { passive: false });
      });
      document.body.appendChild(sh);
    }
    if (document.body) shield(); else document.addEventListener('DOMContentLoaded', shield);
    var target = '', pendHash = null, pendAt = 0, fails = 0;
    function parse(h) { var m = /^#(\d+)(?:\.(\d+))?/.exec(h || ''); return m ? [+m[1], +(m[2] || 0)] : null; }
    function setTarget(p) { if (typeof p === 'string' && /^#\d+(\.\d+)?$/.test(p) && p !== target) { target = p; fails = 0; pendHash = null; } }
    window.addEventListener('message', function (e) { if (e.source !== window.parent || !e.data || e.data.ans !== 'pos') return; setTarget(e.data.pos); });
    if (window.parent === window) {
      var pull = function () { api.room(code).then(function (r) { var v = r && r.cur && r.cur.view; if (v) setTarget(v.pos); }).catch(function () {}); };
      pull(); setInterval(pull, 2000);
    }
    function press(k) {
      var kc = k === 'ArrowRight' ? 39 : 37, el = document.body || document.documentElement;
      ['keydown', 'keyup'].forEach(function (type) {
        var ev = new KeyboardEvent(type, { key: k, code: k, bubbles: true, cancelable: true });
        try { Object.defineProperty(ev, 'keyCode', { get: function () { return kc; } }); Object.defineProperty(ev, 'which', { get: function () { return kc; } }); } catch (x) {}
        el.dispatchEvent(ev);
      });
    }
    function follow() {
      if (window.LiveSlide && window.LiveSlide.follower) return;   // 공용 엔진 0.4부터는 엔진이 자리를 직접 받는다
      var b = parse(target); if (!b || fails >= 6) return;
      for (var i = 0; i < 12; i++) {
        var h = location.hash, a = parse(h) || [1, 0];
        var c = a[0] - b[0] || a[1] - b[1];
        if (c === 0) { fails = 0; pendHash = null; return; }
        if (pendHash !== null && h === pendHash) {        // 지난번 키에 아직 안 움직였으면(넘어가는 효과 중) 잠깐 기다린다
          if (Date.now() - pendAt < 700) return;
          if (++fails >= 6) return;                        // 끝 단계라 더 갈 수 없으면 다음 단계 신호까지 멈춘다
        }
        press(c < 0 ? 'ArrowRight' : 'ArrowLeft');
        if (location.hash === h) { pendHash = h; pendAt = Date.now(); return; }
        pendHash = null;
      }
    }
    setInterval(follow, 200);
  }

  /* ── 선생님 화면 ──────────────────────────────────── */
  var KINDS = { choice: '고르기', predict: '예측', blank: '빈칸 미리 맞히기', text: '짧은 서술', sketch: '그래프 예측', mark: '화면에 표시하기', ask: '질문함' };
  var css = '' +
    '.ans-root,.ans-panel,.ans-ov{font-family:"Pretendard Variable",Pretendard,system-ui,-apple-system,"Malgun Gothic",sans-serif;letter-spacing:-.01em;word-break:keep-all}' +
    '.ans-root{position:fixed;left:14px;bottom:14px;z-index:2147483000}' +
    '.ans-fab{display:inline-flex;align-items:center;gap:8px;border:1px solid rgba(255,255,255,.28);background:#1d1d1f;color:#fff;border-radius:999px;padding:9px 16px;font:inherit;font-size:15px;font-weight:600;cursor:pointer;opacity:.86}' +
    '.ans-fab:hover{opacity:1}.ans-fab .ans-n{background:#0a84ff;border-radius:999px;padding:0 8px;font-size:13px;line-height:20px}' +
    '.ans-fab .ans-w{color:#d1d1d6;font-weight:500;font-size:14px}.ans-fab .ans-away{background:#ff9f0a;color:#1d1d1f;border-radius:999px;padding:0 8px;font-size:13px;line-height:20px}' +
    '.ans-pill{display:inline-flex;align-items:center;gap:14px;background:#1d1d1f;color:#fff;border:2px solid rgba(255,255,255,.35);border-radius:999px;padding:12px 26px;font-size:28px;font-weight:600;line-height:1.2;cursor:pointer;white-space:nowrap;font-family:"Pretendard Variable",Pretendard,system-ui,sans-serif}' +
    '.ans-pill b{color:#64b5ff;letter-spacing:.06em}.ans-pill .ans-k{font-size:22px;font-weight:500;color:#c7c7cc}.ans-pill .ans-cnt{background:#0a84ff;color:#fff;border-radius:999px;padding:2px 14px;font-size:24px}' +
    '.ans-panel{position:fixed;top:0;right:0;bottom:0;width:min(50vw,980px);min-width:360px;background:#fff;color:#1d1d1f;z-index:2147483001;display:flex;flex-direction:column;border-left:1px solid #d2d2d7;transform:translateX(101%);transition:transform .22s ease;font-size:18px}' +
    '.ans-panel.ans-open{transform:none}' +
    '.ans-hd{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:14px 18px;border-bottom:1px solid #e5e5ea}' +
    '.ans-hd .ans-code{font-size:32px;font-weight:700;letter-spacing:.08em}.ans-hd .ans-code small{display:block;font-size:12px;font-weight:500;letter-spacing:0;color:#6e6e73}' +
    '.ans-hd .ans-sp{flex:1}.ans-b{border:1px solid #d2d2d7;background:#fff;color:#1d1d1f;border-radius:999px;padding:7px 15px;font:inherit;font-size:16px;cursor:pointer}.ans-b:hover{border-color:#1d1d1f}.ans-b.ans-on{background:#1d1d1f;color:#fff;border-color:#1d1d1f}' +
    '.ans-pres{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:9px 18px;border-bottom:1px solid #e5e5ea;font-size:17px;color:#3a3a3c}.ans-pres b{font-size:22px;color:#1d1d1f}.ans-pres .ans-b{font-size:15px;padding:4px 12px}' +
    '.ans-pres .ans-mute{color:#8e8e93;font-size:15px}.ans-away-list{flex-basis:100%;display:flex;flex-wrap:wrap;gap:6px}' +
    '.ans-away-list span{background:#fff4e5;border:1px solid #ffd59e;color:#7a4b00;border-radius:999px;padding:3px 11px;font-size:15px}.ans-note{flex-basis:100%;font-size:13px;color:#8e8e93}' +
    '.ans-tabs{display:flex;gap:6px;flex-wrap:wrap;padding:10px 18px;border-bottom:1px solid #e5e5ea}' +
    '.ans-tabs button{border:1px solid #d2d2d7;background:#fff;border-radius:999px;padding:6px 13px;font:inherit;font-size:16px;color:#3a3a3c;cursor:pointer;max-width:300px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.ans-tabs button.ans-on{border-color:#0066cc;color:#0066cc;background:#eaf2fb;font-weight:600}.ans-tabs button .ans-dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:#34c759;margin-right:6px}' +
    '.ans-bd{flex:1;overflow:auto;padding:18px 20px 30px}.ans-bd.ans-blur .ans-res{filter:blur(14px);pointer-events:none;user-select:none}' +
    '.ans-q{font-size:32px;font-weight:700;line-height:1.35;margin:0 0 4px}.ans-meta{color:#6e6e73;font-size:18px;margin:0 0 16px}' +
    '.ans-row{display:grid;grid-template-columns:minmax(110px,32%) 1fr 64px;align-items:center;gap:14px;margin:14px 0;font-size:26px}' +
    '.ans-row .ans-bar{height:38px;background:#f2f2f7;border-radius:8px;overflow:hidden}.ans-row .ans-bar i{display:block;height:100%;background:#0a84ff;border-radius:8px}' +
    '.ans-row.ans-ok .ans-lb{color:#1d8a4e;font-weight:700}.ans-row.ans-ok .ans-bar i{background:#34c759}.ans-row .ans-c{text-align:right;font-variant-numeric:tabular-nums;color:#3a3a3c}' +
    '.ans-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px}' +
    '.ans-card{position:relative;border:1px solid #e5e5ea;border-radius:12px;padding:16px 18px 32px;font-size:23px;line-height:1.5;background:#fbfbfd;cursor:pointer;white-space:pre-wrap;overflow-wrap:anywhere}' +
    '.ans-card .ans-x{position:absolute;right:8px;bottom:6px;border:0;background:none;color:#8e8e93;font:inherit;font-size:13px;cursor:pointer}.ans-card.ans-hid{opacity:.35}' +
    '.ans-dots{position:relative;height:120px;margin:24px 10px 8px;border-bottom:2px solid #1d1d1f}' +
    '.ans-dots i{position:absolute;width:24px;height:24px;margin-left:-12px;border-radius:50%;background:#0a84ff;opacity:.8}' +
    '.ans-dots .ans-act{position:absolute;bottom:-6px;top:-14px;border-left:3px dashed #ff3b30}.ans-dots .ans-act span{position:absolute;top:-24px;left:6px;color:#ff3b30;font-size:19px;font-weight:700;white-space:nowrap}' +
    '.ans-skbox svg{display:block;width:100%;height:auto;max-height:56vh}.ans-skkey{display:flex;gap:18px;flex-wrap:wrap;align-items:center;font-size:18px;color:#3a3a3c;margin:0 0 10px}.ans-skkey .ans-b{margin-left:auto}' +
    '.ans-skkey i{display:inline-block;width:28px;height:0;border-top:4px solid #0a84ff;vertical-align:middle;margin-right:8px}.ans-skkey i.ans-l1{opacity:.6}.ans-skkey i.ans-l2{border-top:7px solid #1d1d1f}.ans-skkey i.ans-l3{border-top:5px dashed #ff3b30}' +
    '.ans-axis{display:flex;justify-content:space-between;color:#6e6e73;font-size:17px;margin:4px 10px 14px}' +
    '.ans-empty{color:#8e8e93;font-size:20px;padding:30px 0}' +
    '.ans-share{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:9px 18px;border-bottom:1px solid #e5e5ea}.ans-share .ans-b{font-size:15px;padding:4px 12px}' +
    '.ans-share .ans-st{flex-basis:100%;color:#6e6e73;font-size:14px;line-height:1.45}.ans-mkbox svg{display:block;width:100%;height:auto;border:1px solid #e5e5ea;border-radius:10px}' +
    '.ans-ov{position:fixed;inset:0;z-index:2147483002;background:rgba(0,0,0,.86);color:#fff;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:18px;text-align:center;padding:20px}' +
    '.ans-ov .ans-big{font-size:min(9vw,96px);font-weight:800;letter-spacing:.12em}.ans-ov .ans-url{font-size:min(2.6vw,22px);color:#d1d1d6;word-break:break-all}' +
    '.ans-ov .ans-qr{background:#fff;padding:16px;border-radius:16px;line-height:0}.ans-ov .ans-qr img,.ans-ov .ans-qr canvas{width:min(46vh,46vw);height:auto;image-rendering:pixelated}' +
    '.ans-ov .ans-say{font-size:min(5vw,46px);line-height:1.4;max-width:1100px;white-space:pre-wrap;font-weight:600}' +
    '.ans-ov .ans-b{background:transparent;color:#fff;border-color:rgba(255,255,255,.5);font-size:16px}' +
    '.ans-dlg{background:#fff;color:#1d1d1f;border-radius:16px;padding:24px 26px;max-width:460px;text-align:left;font-size:17px;line-height:1.55}' +
    '.ans-dlg h3{margin:0 0 8px;font-size:21px}.ans-dlg label{display:flex;gap:10px;align-items:flex-start;margin:14px 0}.ans-dlg .ans-r{display:flex;gap:8px;justify-content:flex-end;margin-top:16px}' +
    '.ans-dlg .ans-b{color:#1d1d1f;border-color:#d2d2d7}.ans-dlg .ans-b.ans-pri{background:#0066cc;color:#fff;border-color:#0066cc}' +
    '.ans-dlg small{color:#6e6e73}.ans-dlg a.ans-b{text-decoration:none;display:inline-block}';
  var st = document.createElement('style'); st.setAttribute('data-ans-ui', ''); st.textContent = css; document.head.appendChild(st);   // data-ans-ui: 학생에게 보낼 슬라이드에는 넣지 않는다

  var STORE = 'answers:room:' + location.pathname;
  var room = null;            // {code,key,title,at}
  var cache = {};             // id -> answer (같은 기기·같은 질문은 마지막 것만)
  var lastId = 0;
  var cur = null, qJson = 'null';                      // cur = 지금 질문
  var wantJson = 'null', sentJson = 'null', sending = false;   // 서버에 보낼 {q, view, pos, deck, pace, inkv} 와 마지막으로 보낸 것
  var sel = null;             // 패널에서 보고 있는 qid
  var hiddenCards = {};
  var showAnswer = {};
  var blur = false;
  var pres = null, presOff = false, showAway = false;   // 보는 학생 수(answers_v2.sql 이 없으면 presOff)

  function stop(e) { e.stopPropagation(); }
  function guard(el) { ['click', 'pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'contextmenu', 'dblclick', 'wheel'].forEach(function (t) { el.addEventListener(t, stop); }); el.classList.add('nonav'); return el; }

  var root = guard(document.createElement('div')); root.className = 'ans-root nonav';
  root.innerHTML = '<button class="ans-fab" type="button" title="학생 답 모으기">학생 답</button>';
  var fab = root.firstChild;
  var panel = guard(document.createElement('div')); panel.className = 'ans-panel nonav';
  document.body.appendChild(root); document.body.appendChild(panel);
  fab.addEventListener('click', function () { if (!room) openDialog(); else togglePanel(); });

  /* ── 함께 보기: 학생 기기에 같은 슬라이드 ───────────────
   * 공용 엔진(0.4부터)으로 도는 화면이면, 방을 열 때 슬라이드를 압축해 서버에 올린다.
   * 학생 페이지가 그것을 받아 띄우고, cur 의 pos(슬라이드·단계)를 따라온다.
   *   pace.lock  따라오기(끄면 학생이 직접 넘긴다)   pace.pause  화면 멈춤
   *   inkv       빨간 펜 선이 바뀔 때마다 오르는 수. 학생 페이지가 이 수를 보고 선을 새로 받는다. */
  function LS() { var L = window.LiveSlide; return L && L.full ? L : null; }
  var deck = null, deckState = 'none', deckSize = 0;   // none · busy · ok · big(너무 큼) · off(서버에 함수 없음) · fail · old(옛 엔진) · na(공용 엔진 화면이 아님) · mine(올리지 않기로 함)
  var pace = { lock: true, pause: false };
  var inkv = Date.now() % 1000000, inkOff = false, inkT = 0, bound = false, wasEditing = false;
  var quick = null, quickUsed = {};     // 그 자리에서 받는 「화면에 표시하기」
  var showMarks = {}, marksKey = '';
  function keepRoom() { if (room) { try { localStorage.setItem(STORE, JSON.stringify(room)); } catch (e) {} } }
  function sigOf(s) { var h = 2166136261; for (var n = 0; n < s.length; n++) h = Math.imul(h ^ s.charCodeAt(n), 16777619); return s.length + ':' + (h >>> 0); }
  // 큰 그림(data: 주소)을 가로 1280px 까지 줄여 다시 담는다. 올릴 것이 한도를 넘을 때만 쓴다.
  function shrinkImages(html) {
    var seen = {};
    [].forEach.call(document.querySelectorAll('.ls-deck img[src^="data:image/"]'), function (im) {
      var u = im.getAttribute('src'); if (u.length < 120000 || seen[u] || /^data:image\/(svg|gif)/.test(u)) return; seen[u] = 1;
      try {
        var w = im.naturalWidth, hh = im.naturalHeight; if (!w || !hh) return;
        var k = Math.min(1, 1280 / w), cv = document.createElement('canvas'); cv.width = Math.round(w * k); cv.height = Math.round(hh * k);
        cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
        var small = cv.toDataURL('image/webp', 0.8);
        if (small.length < u.length * 0.8) html = html.split(u).join(small);
      } catch (e) {}
    });
    return html;
  }
  function sendDeck(force) {
    var L = LS(); if (!room) return;
    if (!L || !L.snapshot) { deck = null; deckState = L ? 'old' : 'na'; renderShare(); return; }   // old: 파일 안에 든 엔진이 0.4보다 앞선 판
    if (deckState === 'busy' || deckState === 'off') return;
    if (room.nodeck) { if (!force) { deck = null; deckState = 'mine'; renderShare(); return; } room.nodeck = false; keepRoom(); }   // mine: 선생님이 슬라이드는 올리지 않기로 한 방
    var r = room, html, sig;
    try { html = L.snapshot({ share: true }); sig = sigOf(html); } catch (e) { deckState = 'fail'; renderShare(); return; }
    if (!force && r.deck && r.sig === sig) { deck = r.deck; deckSize = r.size || 0; deckState = 'ok'; renderShare(); tick(); pushInk(); return; }   // 새로 고친 뒤: 올려 둔 것과 같으면 다시 올리지 않는다
    deckState = 'busy'; renderShare();
    pack(html).then(function (p) { return p.parts.length <= PARTS ? p : pack(shrinkImages(html)); }).then(function (p) {
      if (p.parts.length > PARTS) { deckState = 'big'; return null; }
      var n = 0;
      return (function one() {
        if (room !== r) return null;
        if (n >= p.parts.length) return p;
        return api.deckPut(r.code, r.key, n, p.parts[n]).then(function (ok) { if (ok !== true) throw new Error('put'); n++; return one(); });
      })();
    }).then(function (p) {
      if (room !== r) return;
      if (p) { deck = { v: Date.now(), n: p.parts.length, z: p.z, len: p.len }; deckSize = p.size; deckState = 'ok'; r.deck = deck; r.sig = sig; r.size = p.size; keepRoom(); }
      renderShare(); tick(); if (p) pushInk();
    }).catch(function (e) { if (room !== r) return; deckState = e && e.status === 404 ? 'off' : 'fail'; renderShare(); });
  }
  // 빨간 펜: 한 획이 끝날 때마다 지금 슬라이드의 선을 올린다(레이저는 보내지 않는다)
  function pushInk() {
    var L = LS(); if (!room || !deck || inkOff || !L || !L.ink || !L.ink.get) return;
    var s = L.ink.get(), body = { i: L.index, s: s }, r = room;
    while (s.length && JSON.stringify(body).length > 55000) s.shift();
    api.setInk(r.code, r.key, body).then(function (ok) { if (room === r && ok) { inkv++; tick(); } }).catch(function (e) { if (e && e.status === 404) inkOff = true; });
  }
  function bind() {
    var L = LS(); if (bound || !L) return; bound = true;
    if (L.onStep) L.onStep(function () { setTimeout(tick, 0); });       // 넘기면 바로 알린다
    if (L.ink && L.ink.onChange) L.ink.onChange(function () { clearTimeout(inkT); inkT = setTimeout(pushInk, 450); });
  }
  // 학생들이 표시한 선을 지금 슬라이드 위에 겹친다(「겹쳐 보기」를 켠 질문만)
  function paintMarks() {
    var L = LS(); if (!L || !L.ink || !L.ink.layer) return;
    var list = [], n = 0;
    if (room) Object.keys(cache).forEach(function (id) {
      var a = cache[id]; if (a.kind !== 'mark' || !showMarks[a.qid]) return;
      var p = a._mk || (a._mk = mkParse(a.body)); if (!p || p.slide !== L.index) return;
      n++; p.strokes.forEach(function (st) { list.push(st); });
    });
    var key = L.index + ':' + n + ':' + list.length + ':' + lastId;
    if (key === marksKey) return; marksKey = key;
    if (!n) L.ink.layer('marks', null); else L.ink.layer('marks', list, '#1f5fd1', Math.max(.3, Math.min(.85, 5 / n)), 6, L.index);
  }
  function shareHTML() {
    if (deckState === 'none' || deckState === 'na') return pace.pause || !LS() ? '<button class="ans-b' + (pace.pause ? ' ans-on' : '') + '" data-a="pause" type="button">' + (pace.pause ? '멈춤 풀기' : '학생 화면 멈춤') + '</button>' : '';
    var st = {
      busy: '학생 기기로 슬라이드를 보내는 중…',
      ok: '학생 기기에 이 슬라이드가 함께 뜹니다' + (deckSize ? ' · ' + Math.max(1, Math.round(deckSize / 1024)) + ' KB' : ''),
      big: '슬라이드가 커서 보내지 못했습니다. 큰 사진을 줄이면 됩니다. 질문과 답은 그대로 받습니다.',
      off: '이 서버에는 슬라이드 보내기가 아직 없습니다. 매뉴얼의 설치 SQL을 한 번 더 돌리면 켜집니다. 질문과 답은 그대로 받습니다.',
      fail: '슬라이드를 보내지 못했습니다. 「다시 보내기」를 눌러 보세요.',
      old: '이 파일에 든 엔진이 옛 판이라 슬라이드를 보내지 못합니다. 질문과 답은 그대로 받습니다.',
      mine: '슬라이드는 올리지 않았습니다. 질문과 답만 주고받습니다.'
    }[deckState] || '';
    var h = '';
    if (deckState === 'ok') {
      h += '<button class="ans-b' + (pace.lock ? ' ans-on' : '') + '" data-a="lock" type="button">' + (pace.lock ? '따라오기 켬' : '따라오기 끔') + '</button>';
      h += '<button class="ans-b' + (quick ? ' ans-on' : '') + '" data-a="quick" type="button">' + (quick ? '표시 받기 끝' : '지금 화면에 표시 받기') + '</button>';
    }
    h += '<button class="ans-b' + (pace.pause ? ' ans-on' : '') + '" data-a="pause" type="button">' + (pace.pause ? '멈춤 풀기' : '학생 화면 멈춤') + '</button>';
    if (deckState !== 'busy' && deckState !== 'off' && deckState !== 'old') h += '<button class="ans-b" data-a="resend" type="button">' + (deckState === 'mine' ? '슬라이드도 보내기' : '다시 보내기') + '</button>';
    return h + '<span class="ans-st">' + esc(st) + (deckState === 'ok' && !pace.lock ? ' · 지금은 학생이 직접 넘깁니다' : '') + '</span>';
  }
  function renderShare() {
    var el = panel.querySelector('.ans-share'); if (!el) return;
    var h = shareHTML(); el.hidden = !h; el.innerHTML = h;
    renderPres();
  }


  /* 질문 표시 요소 */
  function asks() { return Array.prototype.slice.call(document.querySelectorAll('[data-ask]')); }
  function qInfo(el) {
    var d = el.dataset, kind = d.ask in KINDS ? d.ask : 'text';
    return {
      qid: d.qid || ('q' + asks().indexOf(el)), kind: kind, prompt: d.q || '',
      choices: d.choices ? d.choices.split('|').map(function (s) { return s.trim(); }).filter(Boolean) : null,
      unit: d.unit || '', answer: d.answer || '', actual: d.actual || '', actualFrom: d.actualFrom || '',
      x: d.x || '', y: d.y || '', xmin: d.xmin, xmax: d.xmax, ymin: d.ymin, ymax: d.ymax
    };
  }
  function visible(el) {
    if (!el.isConnected) return false;
    if (el.checkVisibility) { if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true })) return false; }
    else { var cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return false; }
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth;
  }
  // 학생 휴대폰에 띄울 이 화면의 주소와 지금 단계. 파일(file://)로 연 화면은 휴대폰이 열 수 없어 null.
  function viewInfo() {
    if (!/^https?:$/.test(location.protocol)) return null;
    var sp = new URLSearchParams(location.search); ['ansfake', 'ansview', 's'].forEach(function (k) { sp.delete(k); });
    var qs = sp.toString(), m = location.hash.match(/^#\d+(\.\d+)?/);
    return { url: location.origin + location.pathname + (qs ? '?' + qs : ''), pos: m ? m[0] : '' };
  }
  function devicesFor(qid) { var s = {}; Object.keys(cache).forEach(function (id) { var a = cache[id]; if (a.qid === qid) s[a.device] = 1; }); return Object.keys(s).length; }
  function paintPills() {
    asks().forEach(function (el) {
      el.classList.add('nonav');
      if (!room) { if (el.firstChild) el.innerHTML = ''; return; }
      var q = qInfo(el), n = devicesFor(q.qid);
      var html = '<span class="ans-pill"><span class="ans-k">' + esc(KINDS[q.kind]) + '</span>휴대폰으로 답하기 · <b>' + esc(room.code) + '</b><span class="ans-cnt">' + n + '명</span></span>';
      if (el.getAttribute('data-ans-html') !== html) { el.innerHTML = html; el.setAttribute('data-ans-html', html); }
      if (!el.dataset.ansBound) {
        el.dataset.ansBound = '1'; guard(el);
        el.addEventListener('click', function () { sel = qInfo(el).qid; openPanel(); });
      }
    });
  }
  function paintFab() {
    if (!room) { fab.textContent = '학생 답'; return; }
    var h = '학생 답 · ' + esc(room.code);
    if (pres) h += ' <span class="ans-w">보는 중 ' + pres.here + '</span>' + (pres.away.length ? '<span class="ans-away">나감 ' + pres.away.length + '</span>' : '');
    fab.innerHTML = h + ' <span class="ans-n">답 ' + Object.keys(cache).length + '</span>';
  }
  function tick() {
    if (!room) return;
    paintPills();
    var vis = asks().filter(visible), el = vis[vis.length - 1], q = null;
    var L = LS(); bind();
    if (el) {
      var i = qInfo(el); q = { qid: i.qid, kind: i.kind, prompt: i.prompt, choices: i.choices, unit: i.unit };
      if (i.kind === 'sketch') { var ax = skAxes(i); q.x = ax.x; q.y = ax.y; q.xmin = ax.xmin; q.xmax = ax.xmax; q.ymin = ax.ymin; q.ymax = ax.ymax; }
      if (i.kind === 'mark') q.slide = L ? L.index : 0;
    }
    if (quick && (!L || L.index !== quick.slide)) { quick = null; renderShare(); }      // 다른 슬라이드로 넘어가면 그 자리 표시 받기는 끝난다
    if (!q && quick) q = { qid: quick.qid, kind: 'mark', prompt: quick.prompt, choices: null, unit: '', slide: quick.slide };
    var c = { q: q, view: room.nodeck ? null : viewInfo(), pace: pace };   // 슬라이드를 올리지 않기로 한 방은 주소로 띄우기도 하지 않는다
    if (L) c.pos = [L.index, L.step];
    if (deck) { c.deck = deck; c.inkv = inkv; }
    wantJson = JSON.stringify(c); pushCur();
    var ed = !!(L && L.editing);
    if (wasEditing && !ed && deck) sendDeck();        // 편집을 마치면, 바뀐 슬라이드를 다시 보낸다
    wasEditing = ed;
    paintMarks();
    var qj = JSON.stringify(q);
    if (qj !== qJson) {
      qJson = qj; cur = q;
      if (q) sel = q.qid;   // 새 질문 단계에 오면 패널도 그 질문으로(다른 질문은 위 단추로 골라 봄)
      renderPanel();
    }
  }
  // 한 번에 하나씩 보낸다(먼저 보낸 것이 늦게 닿아 뒤의 것을 덮지 않게). 못 보냈으면 다음 tick 에 다시 보낸다.
  function pushCur() {
    if (!room || sending || wantJson === sentJson) return;
    var j = wantJson, r = room; sending = true;
    api.setCur(r.code, r.key, JSON.parse(j)).then(function () { if (room === r) sentJson = j; }, function () {})
      .then(function () { sending = false; if (room === r && wantJson !== sentJson) setTimeout(pushCur, 120); });
  }
  function poll() {
    if (!room) return;
    api.list(room.code, room.key, lastId).then(function (rows) {
      if (!rows || !rows.length) return;
      rows.forEach(function (a) {
        a.id = +a.id; if (!isFinite(a.id)) return;
        lastId = Math.max(lastId, a.id);
        if (a.kind !== 'ask') Object.keys(cache).forEach(function (id) { var b = cache[id]; if (b.qid === a.qid && b.device === a.device) delete cache[id]; });
        cache[a.id] = a;
      });
      paintFab(); paintPills(); renderPanel(); paintMarks();
    }).catch(function () {});
  }
  function pollPeople() {
    if (!room || presOff) return;
    api.people(room.code, room.key).then(function (rows) {
      pres = splitPeople(rows); paintFab(); renderPres();
    }).catch(function (e) { if (e && e.status === 404) { presOff = true; pres = null; paintFab(); renderPres(); } });
  }

  /* 방 열기·닫기 */
  function setRoom(r) {
    room = r; cache = {}; lastId = 0; wantJson = 'null'; sentJson = 'null'; qJson = 'null'; cur = null; pres = null; showAway = false;
    deck = null; deckState = 'none'; deckSize = 0; pace = { lock: true, pause: false }; quick = null; quickUsed = {}; showMarks = {}; marksKey = ''; inkOff = false;
    if (r) { r.srv = CFG.url; try { localStorage.setItem(STORE, JSON.stringify(r)); } catch (e) {} document.documentElement.classList.add('ans-live'); }
    else { try { localStorage.removeItem(STORE); } catch (e) {} document.documentElement.classList.remove('ans-live'); panel.classList.remove('ans-open'); }
    paintFab(); paintPills(); renderPanel(); paintMarks();
    if (r) { pollPeople(); bind(); sendDeck(); }
  }
  function overlay(html) {
    var ov = guard(document.createElement('div')); ov.className = 'ans-ov nonav'; ov.innerHTML = html;
    document.body.appendChild(ov);
    ov.addEventListener('click', function (e) { if (e.target === ov || e.target.closest('[data-close]')) ov.remove(); });
    return ov;
  }
  function openDialog() {
    var share = !!(LS() && LS().snapshot);
    var ov = overlay('<div class="ans-dlg"><h3>' + (share ? '함께 보기를 시작할까요?' : '학생 답 받기를 시작할까요?') + '</h3>' +
      '<p>학생은 휴대폰으로 코드를 넣고 들어옵니다. 이름은 받지 않습니다.</p>' +
      (share ? '<label><input type="checkbox" id="ansDeck" checked> <span>슬라이드를 학생 기기에 띄우기<br><small>슬라이드 내용이 서버에 올라가 방 코드를 아는 사람이 볼 수 있고, 방을 닫으면 지워집니다. 끄면 질문과 답만 주고받습니다.</small></span></label>' : '') +
      '<label><input type="checkbox" id="ansNum"> <span>번호 받기<br><small>세특 기록처럼 누가 쓴 답인지 알아야 할 때, 나간 학생 번호를 보고 싶을 때만 켭니다. 번호는 칠판에 저절로 뜨지 않습니다.</small></span></label>' +
      '<div class="ans-r"><button class="ans-b" data-close type="button">취소</button><button class="ans-b ans-pri" id="ansGo" type="button">시작</button></div></div>');
    ov.querySelector('#ansGo').addEventListener('click', function () {
      var useNum = ov.querySelector('#ansNum').checked, dk = ov.querySelector('#ansDeck'), nodeck = !!(dk && !dk.checked);
      this.disabled = true; this.textContent = '여는 중…';
      api.open(document.title.slice(0, 120), useNum).then(function (r) {
        ov.remove(); setRoom({ code: r.code, key: r.key, title: document.title, at: Date.now(), nodeck: nodeck }); showQR(); tick();
      }).catch(function (e) {
        if (e && e.msg === 'own') { ov.remove(); needOwn(); return; }
        ov.querySelector('#ansGo').textContent = '서버에 연결하지 못했습니다';
      });
    });
  }
  // 이 서버가 정해 둔 사이트의 화면이 아닐 때: 내 Supabase 를 연결하는 길을 알려 준다
  function needOwn() {
    overlay('<div class="ans-dlg"><h3>' + (OWN ? '이 화면에서는 방을 열 수 없습니다' : '내 Supabase를 연결해 주세요') + '</h3>' +
      (OWN ? '<p>이 서버는 정해 둔 사이트에 올린 화면에서만 방을 엽니다. 그 사이트에 올린 화면에서 열어 주세요.</p>'
           : '<p>설정 없이 쓰는 서버는 예시와 시연 화면에서만 방을 엽니다. 내 화면에서 학생 답을 받고 함께 보기를 쓰려면, 무료 Supabase에 설치 SQL을 한 번 돌리고 주소와 키 두 줄을 이 화면 파일에 넣습니다.</p>') +
      '<div class="ans-r"><button class="ans-b" data-close type="button">닫기</button>' +
      (OWN ? '' : '<a class="ans-b ans-pri" href="https://scienceisjo.github.io/growing-teachers/lecture-board-ai/guide/#mysb" target="_blank" rel="noopener">순서 보기</a>') + '</div></div>');
  }
  var qrLib = null;
  function needQR() {
    if (window.qrcode) return Promise.resolve(window.qrcode);
    if (qrLib) return qrLib;
    qrLib = new Promise(function (res, rej) { var s = document.createElement('script'); s.setAttribute('data-ans-ui', ''); s.src = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js'; s.onload = function () { res(window.qrcode); }; s.onerror = rej; document.head.appendChild(s); });
    return qrLib;
  }
  function showQR() {
    var url = studentUrl(room.code);
    var ov = overlay('<div class="ans-qr" id="ansQR"></div><div class="ans-big">' + esc(room.code) + '</div>' + (OWN ? '' : '<div class="ans-url">' + esc(url) + '</div>') +
      '<div class="ans-say" style="font-size:min(3vw,28px);font-weight:500">' + (OWN ? '휴대폰 카메라로 QR을 찍어요.' : '휴대폰 카메라로 찍거나, 주소에 들어가 코드를 넣어요.') + '</div><button class="ans-b" data-close type="button">닫기</button>');
    needQR().then(function (qr) { var q = qr(0, 'M'); q.addData(url); q.make(); ov.querySelector('#ansQR').innerHTML = q.createImgTag(8, 0); }).catch(function () { ov.querySelector('#ansQR').remove(); });
  }
  function closeRoom() {
    var ov = overlay('<div class="ans-dlg"><h3>방을 닫을까요?</h3><p>닫으면 이 수업에서 받은 답이 서버에서 지워집니다. 남겨 두려면 먼저 「모아보기」에서 CSV로 받아 두세요.</p>' +
      '<div class="ans-r"><button class="ans-b" data-close type="button">취소</button><button class="ans-b ans-pri" id="ansDel" type="button">닫고 지우기</button></div></div>');
    ov.querySelector('#ansDel').addEventListener('click', function () { var r = room; api.close(r.code, r.key).then(function () { ov.remove(); setRoom(null); }).catch(function () { ov.remove(); setRoom(null); }); });
  }

  /* 패널 */
  function togglePanel() { if (panel.classList.contains('ans-open')) panel.classList.remove('ans-open'); else openPanel(true); }
  function openPanel(followCur) { if (followCur && cur) sel = cur.qid; panel.classList.add('ans-open'); renderPanel(); }   // 단추로 열면 지금 질문, 알약으로 열면 그 알약의 질문
  function qList() {
    var seen = {}, out = [];
    asks().forEach(function (el) { var q = qInfo(el); if (!seen[q.qid]) { seen[q.qid] = 1; out.push(q); } });
    Object.keys(quickUsed).forEach(function (id) { if (!seen[id]) { seen[id] = 1; out.push(quickUsed[id]); } });
    // 새로 고친 뒤에도 그 자리에서 받은 표시가 보이게, 받은 답 가운데 「mark번호」 꼴만 탭으로 되살린다
    Object.keys(cache).forEach(function (id) { var a = cache[id]; if (a.kind === 'mark' && /^mark\d{1,3}$/.test(a.qid) && !seen[a.qid]) { seen[a.qid] = 1; out.push({ qid: a.qid, kind: 'mark', prompt: '화면에 표시해요', choices: null }); } });
    out.push({ qid: 'ask', kind: 'ask', prompt: '학생이 보낸 질문', choices: null });
    return out;
  }
  function answersOf(qid) { return Object.keys(cache).map(function (id) { return cache[id]; }).filter(function (a) { return a.qid === qid; }).sort(function (a, b) { return a.id - b.id; }); }
  function norm(s) { return String(s).replace(/[\s.,!?·~"'()]/g, '').toLowerCase(); }
  function bars(rows, total, okFn) {
    return rows.map(function (r) { var p = total ? Math.round(r.n * 100 / total) : 0; return '<div class="ans-row' + (okFn && okFn(r) ? ' ans-ok' : '') + '"><span class="ans-lb">' + esc(r.label) + '</span><span class="ans-bar"><i style="width:' + p + '%"></i></span><span class="ans-c">' + r.n + '</span></div>'; }).join('');
  }
  function actualOf(q) {
    if (q.actualFrom) { var e = document.querySelector(q.actualFrom); if (e) { var m = (e.textContent || '').match(/-?\d+(\.\d+)?/); if (m) return +m[0]; } }
    return q.actual !== '' && q.actual != null && !isNaN(+q.actual) ? +q.actual : null;
  }
  // 보는 학생 수 줄. 나간 학생 번호는 칠판에 그냥 뜨지 않게 「보기」를 눌렀을 때만 펼친다.
  function presHTML() {
    var h = '';
    if (!pres) h = '<span class="ans-mute">들어온 학생을 세는 중…</span>';
    else {
      h = '<span>보는 중 <b>' + pres.here + '</b>명</span>';
      if (pres.away.length) h += '<button class="ans-b' + (showAway ? ' ans-on' : '') + '" data-a="away" type="button">나감 ' + pres.away.length + '명 · ' + (showAway ? '접기' : '보기') + '</button>';
      else if (pres.total) h += '<span class="ans-mute">나간 학생 없음</span>';
      if (showAway && pres.away.length) {
        var nums = pres.away.filter(function (p) { return p.num; }), noNum = pres.away.length - nums.length;
        h += '<div class="ans-away-list">' + nums.map(function (p) { return '<span>' + esc(p.num) + '번 · ' + agoText(p.ago) + (p.left_count > 1 ? ' · ' + p.left_count + '회' : '') + '</span>'; }).join('') +
          (noNum ? '<span>번호 없는 기기 ' + noNum + '대</span>' : '') + '</div>';
      }
    }
    return h;
  }
  function renderPres() {
    var el = panel.querySelector('.ans-pres'); if (!el) return;
    var h = presOff ? '' : presHTML();
    if (!viewInfo() && (deckState === 'none' || deckState === 'na')) h += '<div class="ans-note">학생 휴대폰에 이 화면이 같이 뜨는 것은 인터넷 주소(https://…)로 연 화면에서만 됩니다.</div>';
    el.hidden = !h; el.innerHTML = h;
  }
  function renderPanel() {
    if (!panel.classList.contains('ans-open') || !room) { if (!room) panel.innerHTML = ''; return; }
    var qs = qList();
    if (!sel || !qs.some(function (q) { return q.qid === sel; })) sel = (cur && cur.qid) || qs[0].qid;
    var q = qs.filter(function (x) { return x.qid === sel; })[0];
    var list = answersOf(q.qid), total = list.length;
    var h = '<div class="ans-hd"><div class="ans-code">' + esc(room.code) + '<small>학생 입장 코드</small></div><span class="ans-sp"></span>' +
      '<button class="ans-b" data-a="qr" type="button">QR</button>' +
      '<button class="ans-b' + (blur ? ' ans-on' : '') + '" data-a="blur" type="button">' + (blur ? '답 보이기' : '답 가리기') + '</button>' +
      '<button class="ans-b" data-a="review" type="button">모아보기</button>' +
      '<button class="ans-b" data-a="close" type="button">방 닫기</button>' +
      '<button class="ans-b" data-a="hide" type="button">접기</button></div>';
    h += '<div class="ans-pres"></div><div class="ans-share"></div>';
    h += '<div class="ans-tabs">' + qs.map(function (x) {
      var n = x.qid === 'ask' ? answersOf('ask').length : devicesFor(x.qid);
      return '<button type="button" data-q="' + esc(x.qid) + '" class="' + (x.qid === sel ? 'ans-on' : '') + '" title="' + esc(x.prompt) + '">' + (cur && cur.qid === x.qid ? '<span class="ans-dot"></span>' : '') + esc(x.kind === 'ask' ? '질문함' : (x.prompt || x.qid)) + ' · ' + n + '</button>';
    }).join('') + '</div>';
    h += '<div class="ans-bd' + (blur ? ' ans-blur' : '') + '"><p class="ans-q">' + esc(q.prompt) + '</p><p class="ans-meta">' + esc(KINDS[q.kind]) + ' · ' + (q.kind === 'ask' ? total + '개' : devicesFor(q.qid) + '명 냈어요') + '</p><div class="ans-res">';
    if (!total) h += '<div class="ans-empty">아직 들어온 답이 없습니다.</div>';
    else if (q.kind === 'choice' || q.kind === 'blank') {
      var g = Object.create(null), order = [];
      (q.choices || []).forEach(function (c) { var k = norm(c); g[k] = { label: c, n: 0 }; order.push(k); });
      list.forEach(function (a) { var k = norm(a.body); if (!g[k]) { g[k] = { label: a.body, n: 0 }; order.push(k); } g[k].n++; });
      var rows = order.map(function (k) { return g[k]; });
      if (q.kind === 'blank') rows.sort(function (a, b) { return b.n - a.n; });
      var okOn = !!showAnswer[q.qid] && q.answer;
      h += bars(rows, total, okOn ? function (r) { return norm(r.label) === norm(q.answer); } : null);
      if (q.answer) h += '<p style="margin-top:14px"><button class="ans-b' + (okOn ? ' ans-on' : '') + '" data-a="ok" type="button">' + (okOn ? '정답 표시 끄기' : '정답 표시') + '</button></p>';
    } else if (q.kind === 'predict') {
      var nums = list.map(function (a) { var m = String(a.body).replace(/,/g, '').match(/-?\d+(\.\d+)?/); return m ? +m[0] : null; }).filter(function (v) { return v !== null; });
      var act = showAnswer[q.qid] ? actualOf(q) : null;
      if (!nums.length) h += '<div class="ans-empty">숫자로 된 답이 아직 없습니다.</div>';
      else {
        var all = nums.concat(act !== null ? [act] : []), lo = Math.min.apply(null, all), hi = Math.max.apply(null, all);
        if (lo === hi) { lo -= 1; hi += 1; }
        var pad = (hi - lo) * 0.08; lo -= pad; hi += pad;
        var stack = {}, dots = nums.map(function (v) { var x = (v - lo) / (hi - lo) * 100, key = Math.round(x); stack[key] = (stack[key] || 0) + 1; return '<i style="left:' + x.toFixed(2) + '%;bottom:' + ((stack[key] - 1) * 26 + 4) + 'px" title="' + v + '"></i>'; }).join('');
        var srt = nums.slice().sort(function (a, b) { return a - b; }), med = srt.length % 2 ? srt[(srt.length - 1) / 2] : (srt[srt.length / 2 - 1] + srt[srt.length / 2]) / 2;
        h += '<div class="ans-dots">' + dots + (act !== null ? '<div class="ans-act" style="left:' + ((act - lo) / (hi - lo) * 100).toFixed(2) + '%"><span>실제 ' + act + ' ' + esc(q.unit) + '</span></div>' : '') + '</div>' +
          '<div class="ans-axis"><span>' + (+lo.toFixed(1)) + '</span><span>' + (+hi.toFixed(1)) + ' ' + esc(q.unit) + '</span></div>' +
          '<p style="font-size:24px">가운데 값 <b>' + (+med.toFixed(2)) + ' ' + esc(q.unit) + '</b> · 가장 작은 값 ' + srt[0] + ' · 가장 큰 값 ' + srt[srt.length - 1] + '</p>';
      }
      if (q.actual || q.actualFrom) h += '<p><button class="ans-b' + (showAnswer[q.qid] ? ' ans-on' : '') + '" data-a="ok" type="button">' + (showAnswer[q.qid] ? '실제 값 숨기기' : '실제 값과 견주기') + '</button></p>';
    } else if (q.kind === 'mark') {
      var mlist = list.map(function (a) { return mkParse(a.body); }).filter(Boolean);
      h += '<p style="margin:0 0 12px"><button class="ans-b' + (showMarks[q.qid] ? ' ans-on' : '') + '" data-a="marks" type="button">' + (showMarks[q.qid] ? '겹친 표시 끄기' : '슬라이드에 겹쳐 보기') + '</button></p>';
      h += '<div class="ans-mkbox">' + mkSVG(mlist.map(function (p) { return p.strokes; }), { label: q.prompt }) + '</div>';
    } else if (q.kind === 'sketch') {
      var parsed = list.map(function (a) { return skParse(a.body); }).filter(Boolean), first = parsed[0] || {};
      var sax = q.xmin !== undefined ? skAxes(q) : skAxes({ x: '', y: '', xmin: first.xmin, xmax: first.xmax, ymin: first.ymin, ymax: first.ymax });
      var curves = parsed.map(function (p) { return p.vals; }), sact = showAnswer[q.qid] ? skActual(q.actual) : null;
      h += '<div class="ans-skkey"><span><i class="ans-l1"></i>학생 ' + curves.length + '명</span>' + (curves.length >= 5 ? '<span><i class="ans-l2"></i>반의 가운데 선</span>' : '') + (sact && sact.length >= 2 ? '<span><i class="ans-l3"></i>실제</span>' : '') +
        (q.actual ? '<button class="ans-b' + (showAnswer[q.qid] ? ' ans-on' : '') + '" data-a="ok" type="button">' + (showAnswer[q.qid] ? '실제 그래프 숨기기' : '실제 그래프와 견주기') + '</button>' : '') + '</div>';
      h += '<div class="ans-skbox">' + skSVG(sax, curves, { size: 'board', median: true, actual: sact, label: q.prompt }) + '</div>';
    } else {
      h += '<div class="ans-cards">' + list.slice().reverse().map(function (a) {
        return '<div class="ans-card' + (hiddenCards[a.id] ? ' ans-hid' : '') + '" data-card="' + a.id + '">' + esc(a.body) + '<button class="ans-x" type="button" data-hide="' + a.id + '">' + (hiddenCards[a.id] ? '보이기' : '가리기') + '</button></div>';
      }).join('') + '</div>';
    }
    h += '</div></div>';
    var oldBd = panel.querySelector('.ans-bd'), top = oldBd ? oldBd.scrollTop : 0, same = panel.getAttribute('data-ans-q') === q.qid;
    panel.innerHTML = h; panel.setAttribute('data-ans-q', q.qid);
    if (same && top) panel.querySelector('.ans-bd').scrollTop = top;   // 새 답이 들어와도 보던 자리 그대로
    renderShare();
  }
  panel.addEventListener('click', function (e) {
    var b = e.target.closest('[data-a],[data-q],[data-hide],[data-card]'); if (!b) return;
    if (b.dataset.q) { sel = b.dataset.q; renderPanel(); return; }
    if (b.dataset.hide) { var id = b.dataset.hide; hiddenCards[id] = !hiddenCards[id]; renderPanel(); return; }
    if (b.dataset.card) { var a = cache[b.dataset.card]; if (a && !hiddenCards[a.id]) overlay('<div class="ans-say">' + esc(a.body) + '</div><button class="ans-b" data-close type="button">닫기</button>'); return; }
    var act = b.dataset.a;
    if (act === 'qr') showQR();
    else if (act === 'blur') { blur = !blur; renderPanel(); }
    else if (act === 'review') window.open(reviewUrl(room.code, room.key), '_blank', 'noopener');
    else if (act === 'close') closeRoom();
    else if (act === 'hide') panel.classList.remove('ans-open');
    else if (act === 'ok') { showAnswer[sel] = !showAnswer[sel]; renderPanel(); }
    else if (act === 'away') { showAway = !showAway; renderPres(); }
    else if (act === 'lock') { pace = { lock: !pace.lock, pause: pace.pause }; renderShare(); tick(); }
    else if (act === 'pause') { pace = { lock: pace.lock, pause: !pace.pause }; renderShare(); tick(); }
    else if (act === 'resend') { if (deckState !== 'busy') { deckState = 'none'; sendDeck(true); } }
    else if (act === 'quick') {
      var L = LS(); if (!L) return;
      if (quick) quick = null;
      else { quick = { qid: 'mark' + (L.index + 1), prompt: '화면에 표시해요', slide: L.index }; quickUsed[quick.qid] = { qid: quick.qid, kind: 'mark', prompt: quick.prompt, choices: null }; }
      tick(); renderPanel();
    }
    else if (act === 'marks') { showMarks[sel] = !showMarks[sel]; marksKey = ''; paintMarks(); if (showMarks[sel]) panel.classList.remove('ans-open'); else renderPanel(); }
  });

  /* 다시 열면 이어서 */
  var resumed = (function resume() {
    var r = null; try { r = JSON.parse(localStorage.getItem(STORE)); } catch (e) {}
    if (!r || !r.code || Date.now() - (r.at || 0) > 12 * 3600 * 1000) { try { localStorage.removeItem(STORE); } catch (e) {} return Promise.resolve(); }
    if (r.srv && r.srv !== CFG.url) return Promise.resolve();        // 다른 서버에서 연 방의 열쇠는 이 서버로 보내지 않는다
    if (window.parent !== window) return Promise.resolve();          // 다른 페이지 안에 끼워진 화면에서는 저장해 둔 방을 저절로 잇지 않는다
    return api.room(r.code).then(function (x) { if (x) setRoom(r); else setRoom(null); }).catch(function () { setRoom(r); });
  })();
  // 공용 엔진의 「함께 보기」 단추가 부른다. 열어 둔 방이 있으면 패널을, 없으면 시작 창을 연다.
  window.Answers.open = function () { resumed.then(function () { if (!room) { if (!document.querySelector('.ans-dlg')) openDialog(); } else openPanel(true); }); };
  setInterval(tick, 700);
  setInterval(poll, 2500);
  setInterval(pollPeople, 3000);
})();
