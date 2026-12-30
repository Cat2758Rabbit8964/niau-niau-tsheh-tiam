// 日本語を学ぼう — 核心:進度儲存、鎖與解鎖、高低音渲染、語音、練習與考試題目工具
(function () {
  'use strict';
  var JA = window.JA = window.JA || {};
  var PROFILES = 'ja.profiles', LAST = 'ja.last', TOTAL = 23, PASS_RATE = 8, EXAM_SIZE = 10;
  JA.TOTAL = TOTAL; JA.EXAM_SIZE = EXAM_SIZE; JA.PASS_MIN = PASS_RATE;

  /* ---------- 儲存(localStorage,不可用時退回記憶體) ---------- */
  var mem = {}, memLast = null, storageOk = true;
  try { var t = '__t'; window.localStorage.setItem(t, '1'); window.localStorage.removeItem(t); } catch (e) { storageOk = false; }
  JA.storageOk = storageOk;
  function readAll() {
    if (!storageOk) return mem;
    try { return JSON.parse(localStorage.getItem(PROFILES) || '{}') || {}; } catch (e) { return {}; }
  }
  function writeAll(o) {
    if (!storageOk) { mem = o; return; }
    try { localStorage.setItem(PROFILES, JSON.stringify(o)); } catch (e) { storageOk = false; JA.storageOk = false; mem = o; }
  }
  function getLast() { return storageOk ? localStorage.getItem(LAST) : memLast; }
  function setLast(k) {
    if (storageOk) { try { if (k) localStorage.setItem(LAST, k); else localStorage.removeItem(LAST); } catch (e) {} }
    memLast = k;
  }

  JA.validId = function (s) { return /^[A-Za-z0-9]{1,20}$/.test(s || ''); };
  function blank(display) { return { display: display, passed: {}, selfUnlock: 0 }; }
  // 課程順序調整(2026-12)前的舊編號 → 新編號。舊資料沒有 v 欄位,讀取時自動轉換。
  var OLD_TO_NEW = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 16, 19, 20, 18, 21, 23, 22, 17, 13];
  var NEW_TO_OLD = []; OLD_TO_NEW.forEach(function (nw, o) { if (o) NEW_TO_OLD[nw] = o; });
  function migrateUnlock(u) {   // 舊「解鎖到第 u 堂」→ 新的最大連續範圍
    var k = 0; while (k < TOTAL && NEW_TO_OLD[k + 1] <= u) k++;
    return k;
  }
  function clean(p) {
    p = p || {}; var out = blank(String(p.display || '')); var i;
    if (p.v === 2) {
      for (i = 1; i <= TOTAL; i++) if (p.passed && p.passed[i]) out.passed[i] = true;
      out.selfUnlock = Math.max(0, Math.min(TOTAL, parseInt(p.selfUnlock, 10) || 0));
    } else {
      for (i = 1; i <= TOTAL; i++) if (p.passed && p.passed[i]) out.passed[OLD_TO_NEW[i]] = true;
      out.selfUnlock = migrateUnlock(Math.max(0, Math.min(TOTAL, parseInt(p.selfUnlock, 10) || 0)));
    }
    return out;
  }

  JA.login = function (id) {
    if (!JA.validId(id)) return false;
    var k = id.toLowerCase(), all = readAll();
    if (!all[k]) all[k] = blank(id);
    writeAll(all); setLast(k);
    return true;
  };
  JA.logout = function () { setLast(null); };
  JA.current = function () {
    var k = getLast(); if (!k) return null;
    var all = readAll(); if (!all[k]) return null;
    var p = clean(all[k]); p.key = k; p.display = all[k].display || k;
    return p;
  };
  function save(p) { var all = readAll(); all[p.key] = { v: 2, display: p.display, passed: p.passed, selfUnlock: p.selfUnlock }; writeAll(all); }

  JA.requireLogin = function () {
    var p = JA.current();
    if (!p) { location.replace('index.html'); return null; }
    return p;
  };

  /* 開啟條件:第 1 堂;前一堂合格;或落在自行解鎖範圍內 */
  JA.isOpen = function (n, p) {
    p = p || JA.current(); if (!p) return false;
    return n === 1 || !!p.passed[n - 1] || n <= p.selfUnlock;
  };
  // 'passed' | 'self' | 'open' | 'locked'
  JA.status = function (n, p) {
    p = p || JA.current();
    if (p && p.passed[n]) return 'passed';
    if (!JA.isOpen(n, p)) return 'locked';
    if (n !== 1 && !p.passed[n - 1] && n <= p.selfUnlock) return 'self';
    return 'open';
  };
  JA.pass = function (n) { var p = JA.current(); if (!p) return; p.passed[n] = true; save(p); };
  JA.selfUnlock = function (n) { var p = JA.current(); if (!p) return; p.selfUnlock = Math.max(p.selfUnlock, n); save(p); };
  JA.reset = function () { var p = JA.current(); if (!p) return; p.passed = {}; p.selfUnlock = 0; save(p); };

  /* ---------- 備份碼 ---------- */
  JA.backup = function () {
    var p = JA.current(); if (!p) return '';
    var ps = []; for (var i = 1; i <= TOTAL; i++) if (p.passed[i]) ps.push(i);
    var raw = JSON.stringify({ v: 2, id: p.display, p: ps, u: p.selfUnlock });
    return 'JA2.' + btoa(unescape(encodeURIComponent(raw)));
  };
  // 回傳 {ok, id} 或 {ok:false}
  JA.restore = function (code) {
    try {
      code = String(code || '').trim();
      var ver = code.indexOf('JA2.') === 0 ? 2 : (code.indexOf('JA1.') === 0 ? 1 : 0);
      if (!ver) return { ok: false };
      var d = JSON.parse(decodeURIComponent(escape(atob(code.slice(4)))));
      if (!d || d.v !== ver || !JA.validId(d.id)) return { ok: false };
      JA.login(d.id);
      var p = JA.current(), i;
      (d.p || []).forEach(function (n) { n = parseInt(n, 10); if (ver === 1) n = OLD_TO_NEW[n]; if (n >= 1 && n <= TOTAL) p.passed[n] = true; });
      var u = Math.max(0, Math.min(TOTAL, parseInt(d.u, 10) || 0)); if (ver === 1) u = migrateUnlock(u);
      p.selfUnlock = Math.max(p.selfUnlock, u);
      save(p);
      return { ok: true, id: d.id };
    } catch (e) { return { ok: false }; }
  };

  /* ---------- 鎖的對話框 ---------- */
  JA.confirmLock = function (n, onConfirm, onBack) {
    var bg = document.createElement('div');
    bg.className = 'modal-bg';
    bg.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="lk-t">' +
      '<p id="lk-t">本課程需要前面課程的基礎知識,請確認前面的課程內容都已熟悉</p>' +
      '<div class="row"><button type="button" class="btn-ja" data-a="back">回前頁</button>' +
      '<button type="button" class="btn-ja primary" data-a="ok">已確認</button></div></div>';
    document.body.appendChild(bg);
    var okBtn = bg.querySelector('[data-a=ok]'); okBtn.focus();
    function close() { document.removeEventListener('keydown', key); bg.remove(); }
    function back() { close(); if (onBack) onBack(); }
    function key(e) { if (e.key === 'Escape') back(); }
    document.addEventListener('keydown', key);
    bg.addEventListener('click', function (e) {
      var a = e.target.getAttribute && e.target.getAttribute('data-a');
      if (a === 'ok') { JA.selfUnlock(n); close(); if (onConfirm) onConfirm(); }
      else if (a === 'back' || e.target === bg) back();
    });
  };

  /* ---------- 高低音渲染 ---------- */
  var MORA = /[ぁ-ゖァ-ヺー][ゃゅょゎぁぃぅぇぉャュョヮァィゥェォ]?/g;
  JA.moras = function (k) { return String(k).match(MORA) || []; };
  JA.pitchHTML = function (kana, a) {
    var m = JA.moras(kana); a = parseInt(a, 10) || 0;
    var s = m.map(function (x, i) {
      var pos = i + 1, high = a === 0 ? i > 0 : a === 1 ? i === 0 : (i >= 1 && pos <= a);
      return '<span class="pt-m' + (high ? ' h' : '') + (a > 0 && pos === a ? ' d' : '') + '">' + x + '</span>';
    }).join('');
    return '<span class="pt-w" aria-label="' + kana + ' 高低音 ' + a + '">' + s + '</span><span class="pt-n" aria-hidden="true">[' + a + ']</span>';
  };
  JA.enhance = function (root) {
    (root || document).querySelectorAll('.pt[data-k]:not([data-done])').forEach(function (el) {
      el.innerHTML = JA.pitchHTML(el.getAttribute('data-k'), el.getAttribute('data-a'));
      el.setAttribute('data-done', '1');
    });
  };
  JA.pt = function (k, a) { if (a == null) return k; return '<span class="pt" data-k="' + k + '" data-a="' + a + '"></span>'; };

  /* ---------- 語音 ----------
     瀏覽器內建的語音合成無法指定高低音(同樣的假名「はし」一律念成同一種),
     所以改播事先用 Open JTalk 依標註的高低音合成好的音檔(audio/ 資料夾)。
     平板型與尾高型單獨念時聽起來相同,差別只在後接助詞,
     所以這兩種的音檔會先念單字、停頓一下,再念「單字+が」。
     找不到音檔時,退回瀏覽器語音(只念假名,高低音不保證)。 */
  var voice = null, cur = null;
  function pickVoice() {
    if (!('speechSynthesis' in window)) return null;
    var vs = speechSynthesis.getVoices() || [];
    for (var i = 0; i < vs.length; i++) if (/^ja/i.test(vs[i].lang)) return vs[i];
    return null;
  }
  function checkTTS() {
    voice = pickVoice();
    document.documentElement.classList.toggle('no-ja-tts', !voice);
  }
  if ('speechSynthesis' in window) {
    checkTTS();
    speechSynthesis.addEventListener('voiceschanged', checkTTS);
    setTimeout(checkTTS, 1500);
  } else document.documentElement.classList.add('no-ja-tts');
  JA.audioSrc = function (kana, acc, ga) {
    var cp = Array.prototype.map.call(String(kana), function (ch) { return ch.charCodeAt(0).toString(16); }).join('_');
    return 'audio/' + cp + '-' + (parseInt(acc, 10) || 0) + (ga ? 'g' : '') + '.m4a';
  };
  // 平板型 [0] 與尾高型 [n] 單獨念時音高相同,要接「が」才聽得出差別,所以另外提供「單字+が」的音檔
  JA.needsGa = function (kana, acc) {
    var a = parseInt(acc, 10) || 0, n = JA.moras(kana).length;
    return n >= 1 && (a === 0 || a === n);
  };
  function ttsFallback(text) {
    if (!voice) return;
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text);
    u.lang = 'ja-JP'; u.voice = voice; u.rate = 0.85;
    speechSynthesis.speak(u);
  }
  JA.speak = function (text, acc, ga, useTts) {
    if (useTts) { if (cur) { try { cur.pause(); } catch (e) {} cur = null; } ttsFallback(ga ? text + 'が' : text); return; }
    if (cur) { try { cur.pause(); } catch (e) {} cur = null; }
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    var a = new Audio(JA.audioSrc(text, acc, ga));
    cur = a;
    a.addEventListener('error', function () { if (cur === a) { cur = null; ttsFallback(text); } });
    var p = a.play();
    if (p && p.catch) p.catch(function () { if (cur === a) { cur = null; ttsFallback(text); } });
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-say]');
    if (b) JA.speak(b.getAttribute('data-say'), b.getAttribute('data-acc'), b.getAttribute('data-ga'), b.getAttribute('data-tts'));
  });
  function btn(kana, acc, ga) {
    return '<button type="button" class="say-ja' + (ga ? ' ga' : '') + '" data-say="' + kana + '" data-acc="' + (parseInt(acc, 10) || 0) + '"' + (ga ? ' data-ga="1"' : '') +
      ' aria-label="播放 ' + kana + (ga ? 'が' : '') + '">' + (ga ? '🔊が' : '🔊') + '</button>';
  }
  // 單字的 🔊;平板型/尾高型會再多一個「🔊が」(單字+が)
  JA.sayBtn = function (kana, acc) {
    return btn(kana, acc, false) + (JA.needsGa(kana, acc) ? btn(kana, acc, true) : '');
  };
  JA.sayWord = function (kana, acc) { return btn(kana, acc, false); };
  JA.sayGa = function (kana, acc) { return JA.needsGa(kana, acc) ? btn(kana, acc, true) : ''; };

  /* ---------- 題目工具 ---------- */
  JA.shuffle = function (arr) {
    arr = arr.slice();
    for (var i = arr.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = arr[i]; arr[i] = arr[j]; arr[j] = t; }
    return arr;
  };
  JA.sample = function (arr, n) { return JA.shuffle(arr).slice(0, n); };
  // 題目:{ stem, big?, opts:[html], a:正確索引, why }。選項順序在此洗牌。
  JA.prepare = function (q) {
    var idx = JA.shuffle(q.opts.map(function (_, i) { return i; }));
    return { stem: q.stem, big: q.big, why: q.why || '', opts: idx.map(function (i) { return q.opts[i]; }), a: idx.indexOf(q.a) };
  };
  function esc(s) { return String(s); }
  // 單題即時作答(隨堂練習用)
  JA.practice = function (el, makeQ) {
    function next() {
      var q = JA.prepare(makeQ());
      el.innerHTML = '<h3>隨堂小練習(不計分)</h3><div class="q"><p class="stem' + (q.big ? ' big' : '') + '">' + q.stem + '</p><div class="opts">' +
        q.opts.map(function (o, i) { return '<button type="button" class="opt" data-i="' + i + '">' + o + '</button>'; }).join('') +
        '</div><p class="why" aria-live="polite"></p></div><button type="button" class="btn-ja small" data-next hidden>再一題</button>';
      JA.enhance(el);
      var done = false;
      el.querySelectorAll('.opt').forEach(function (b) {
        b.addEventListener('click', function () {
          if (done) return; done = true;
          var i = +b.getAttribute('data-i');
          b.classList.add(i === q.a ? 'right' : 'wrong');
          el.querySelectorAll('.opt')[q.a].classList.add('right');
          el.querySelector('.why').textContent = (i === q.a ? '答對了!' : '再想想。') + (q.why ? ' ' + q.why : '');
          el.querySelector('[data-next]').hidden = false;
        });
      });
      el.querySelector('[data-next]').addEventListener('click', next);
    }
    next();
  };

  /* ---------- 共用頁首 ---------- */
  JA.pageHeader = function (current) {
    return '<header class="topbar"><a class="brand" href="../index.html">🐱 貓貓冊店</a><nav>' +
      '<a href="../books.html">書籍介紹</a><a href="../columns.html">專欄文章</a><a href="../events.html">近期活動</a>' +
      '<a href="../friends.html">友好店家</a><a href="../rules.html">書店使用規約</a><a href="../manager.html">店長的話</a></nav></header>' +
      '<nav class="subnav" aria-label="日本語教室">' +
      '<a href="index.html"' + (current === 'map' ? ' aria-current="page"' : '') + '>闖關地圖</a>' +
      '<a href="dictionary.html"' + (current === 'dict' ? ' aria-current="page"' : '') + '>詞彙字典</a></nav>';
  };

  document.addEventListener('DOMContentLoaded', function () { JA.enhance(document); });
})();
