/* 모션 카드 공통 틀.
   카드 한 장(PDF에서 꺼낸 SVG)을 시간 t 에 따라 그려 준다.
   - 좌표는 전부 카드 PDF의 pt 단위(가로 744.095, 세로 595.276).
   - renderAt(t) 는 t 만 보고 화면을 정하므로, 같은 t 는 언제나 같은 그림이다(프레임 캡처용). */
(function () {
  'use strict';
  const PT_W = (window.CARD && window.CARD.w) || 744.095, PT_H = (window.CARD && window.CARD.h) || 595.276, PX_W = 1350, PX_H = 1080;   // 카드 PDF 한 쪽의 크기(pt)
  const SVGNS = 'http://www.w3.org/2000/svg';
  const QS = new URLSearchParams(location.search);
  const CAPTURE = QS.has('capture'), RAW = QS.has('raw');   // raw: 빈 시간 줄이기와 끝 안내 없이 장면 그대로(점검용)

  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, u) => a + (b - a) * u;
  const ease = {
    lin: u => u,
    io: u => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2),
    out: u => 1 - Math.pow(1 - u, 3),
    in: u => u * u * u,
    back: u => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); }
  };
  const prog = (t, t0, d, e = ease.lin) => e(clamp((t - t0) / d));
  function rng(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) | 0;
      let r = Math.imul(s ^ (s >>> 15), 1 | s);
      r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }

  const M = { PT_W, PT_H, PX_W, PX_H, clamp, lerp, ease, prog, rng, CAPTURE, R: {} };
  let stage, card, over, hud, scene = null, camKeys = null, clipSeq = 0;
  const els = [], regions = [];

  M.el = function (tag, attrs, parent) {
    const e = document.createElementNS(SVGNS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    (parent || over).appendChild(e);
    return e;
  };
  M.set = function (e, attrs) { for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };

  /* 화살표(몸통 + V자 머리) 경로 */
  M.arrowD = function (x0, y0, x1, y1, head = 6.6, half = 0.464) {
    const a = Math.atan2(y1 - y0, x1 - x0);
    const p = (ang) => `${(x1 - head * Math.cos(ang)).toFixed(2)} ${(y1 - head * Math.sin(ang)).toFixed(2)}`;
    return `M${x0.toFixed(2)} ${y0.toFixed(2)}L${x1.toFixed(2)} ${y1.toFixed(2)}M${p(a - half)}L${x1.toFixed(2)} ${y1.toFixed(2)}L${p(a + half)}`;
  };

  /* 내가 그린 선(over 안의 path)을 u(0~1)만큼 긋는다 */
  M.dash = function (pathEl, u) {
    const len = pathEl.__len || (pathEl.__len = pathEl.getTotalLength());
    u = clamp(u);
    if (u >= 1) { pathEl.style.strokeDasharray = ''; pathEl.style.strokeDashoffset = ''; pathEl.style.opacity = 1; }
    else { pathEl.style.strokeDasharray = len + ' ' + len; pathEl.style.strokeDashoffset = (len * (1 - u)).toFixed(2); pathEl.style.opacity = u > 0.004 ? 1 : 0; }
  };

  /* 카드 SVG의 요소 하나하나에 위치·색 정보를 붙인다 */
  function index() {
    const r0 = card.getBoundingClientRect();
    const k = r0.width / PT_W;
    let i = 0;
    // 카드에 따라 그림이 묶음(<g>) 안에 들어 있다(크롬으로 인쇄한 PDF). 글자·선이 바로 들어 있는 묶음은 풀어서 하나하나를 요소로 본다.
    const leaves = [];
    (function walk(node) {
      for (const e of Array.from(node.children)) {
        const tag = e.tagName.toLowerCase();
        if (tag === 'g' && Array.from(e.children).some(c => /^(path|use|g)$/i.test(c.tagName)) && e.querySelector('path,use')) walk(e);
        else leaves.push(e);
      }
    })(card);
    for (const e of leaves) {
      const tag = e.tagName.toLowerCase();
      if (tag === 'defs') continue;
      const r = e.getBoundingClientRect();
      const o = {
        el: e, i: i++, tag,
        x0: (r.left - r0.left) / k, y0: (r.top - r0.top) / k, x1: (r.right - r0.left) / k, y1: (r.bottom - r0.top) / k,
        stroke: e.getAttribute('stroke'), fill: e.getAttribute('fill'),
        sw: parseFloat(e.getAttribute('stroke-width')) || 0, ch: e.getAttribute('data-text'), region: null
      };
      o.hasStroke = !!o.stroke && o.stroke !== 'none'; o.hasFill = !!o.fill && o.fill !== 'none';
      o.w = o.x1 - o.x0; o.h = o.y1 - o.y0; o.cx = (o.x0 + o.x1) / 2; o.cy = (o.y0 + o.y1) / 2;
      if (tag === 'use') {
        const m = /matrix\(([^)]+)\)/.exec(e.getAttribute('transform') || '');
        if (m) {
          const v = m[1].split(/[ ,]+/).map(Number);
          o.gs = v[0]; o.gx = v[4]; o.gy = v[5];
          o.cx = o.gx + o.gs * 0.25; o.cy = o.gy - o.gs * 0.3;
        }
      }
      els.push(o);
    }
  }
  M.els = els;

  function makeRegion(name, list, opt) {
    const R = Object.assign({ name, list, mode: 'write', t0: null, dur: 0.6, hide: false, out: null }, opt);
    list.forEach(o => { o.region = R; });
    const glyphs = list.filter(o => o.tag === 'use');
    const lines = [...new Set(glyphs.map(o => Math.round(o.gy)))].sort((a, b) => a - b);
    glyphs.forEach(o => { o.key = lines.indexOf(Math.round(o.gy)) * 100000 + o.gx; });
    const keys = [...new Set(glyphs.map(o => o.key))].sort((a, b) => a - b);
    glyphs.forEach(o => { o.rank = keys.length > 1 ? keys.indexOf(o.key) / (keys.length - 1) : 0; });
    const paths = list.filter(o => o.tag !== 'use');
    paths.forEach((o, j) => {
      o.prank = paths.length > 1 ? j / (paths.length - 1) : 0;
      o.isBand = !o.hasStroke && o.hasFill && o.w > 30 && o.h < 26;
      if (o.isBand) {
        const bb = o.el.getBBox();
        const id = 'wipe' + (++clipSeq);
        const cp = document.createElementNS(SVGNS, 'clipPath');
        cp.setAttribute('id', id); cp.setAttribute('clipPathUnits', 'userSpaceOnUse');
        const rc = document.createElementNS(SVGNS, 'rect');
        M.set(rc, { x: bb.x - 1, y: bb.y - 2, width: 0, height: bb.height + 4 });
        cp.appendChild(rc); card.querySelector('defs').appendChild(cp);
        o.el.setAttribute('clip-path', `url(#${id})`);
        o.wipe = rc; o.wipeW = bb.width + 2;
      } else if (o.hasStroke && !o.hasFill) {
        try { o.len = o.el.getTotalLength(); } catch (err) { o.len = 0; }
      }
    });
    R.glyphs = glyphs; R.paths = paths;
    regions.push(R); M.R[name] = R;
    return R;
  }

  /* 구역: 사각형 [x0,y0,x1,y1] 안에 중심이 들어오는 요소를 묶는다. 먼저 정한 구역이 요소를 가져간다.
     opt.filter(o) 로 고르고, 가로나 세로가 260pt 넘는 큰 요소는 opt.big 이 있어야 들어온다. opt.hide 면 처음에 숨긴다. */
  M.region = function (name, rect, opt = {}) {
    const list = els.filter(o => !o.region && !o.claimed
      && o.cx >= rect[0] && o.cx <= rect[2] && o.cy >= rect[1] && o.cy <= rect[3]
      && (opt.big || (o.w < 260 && o.h < 260))
      && (!opt.filter || opt.filter(o)));
    return makeRegion(name, list, Object.assign({ rect }, opt));
  };

  /* 구역이 나타나는 때를 정한다. mode: write(한 글자씩) | fade | draw(선 긋기) */
  M.show = function (name, t0, dur, mode) {
    const R = typeof name === 'string' ? M.R[name] : name;
    if (!R) throw new Error('구역 없음: ' + name);
    R.t0 = t0; if (dur != null) R.dur = dur; if (mode) R.mode = mode;
    return R;
  };

  /* 아직 구역에 들어가지 않은 글줄을 줄마다 구역으로 만든다(번호 칸은 'badge').
     바닥글과 오른쪽 위 '개념 단권화'는 건드리지 않아 늘 보인다. 형광펜 띠와 제목 밑줄은 가까운 글줄에 붙는다.
     그림 속 이름표도 글줄이므로 여기서 구역이 된다. 그림 요소 구역을 먼저 정한 뒤에 부른다. */
  M.autoText = function (opt = {}) {
    const lines = ((window.CARD && window.CARD.lines) || []).map((ln, idx) => Object.assign({ idx }, ln));
    if (opt.badge !== false && !M.R.badge) M.region('badge', [28, 38, 92, 93]);
    const groups = [];
    for (const ln of lines) {
      if (ln.y0 > 544) continue;
      if (ln.y1 < 41 && ln.x0 > 600) continue;
      const list = els.filter(o => !o.region && !o.claimed && o.tag === 'use'
        && o.gx >= ln.x0 - 2 && o.gx <= ln.x1 + 2 && o.gy >= ln.y0 && o.gy <= ln.y1 + 2);
      if (!list.length) continue;
      list.forEach(o => { o.claimed = true; });
      groups.push({ ln, list });
    }
    for (const o of els) {
      if (o.region || o.claimed || o.tag === 'use') continue;
      const isBand = !o.hasStroke && o.hasFill && o.w > 30 && o.h < 26 && o.w < 720;
      const isUnder = o.hasStroke && !o.hasFill && o.h < 3 && o.w > 40 && o.y0 > 88 && o.y1 < 100;
      if (!isBand && !isUnder) continue;
      let best = null, bestOv = 0;
      for (const g of groups) {
        const ln = g.ln;
        if (o.y0 > ln.y1 + 10 || o.y1 < ln.y0) continue;
        const ov = Math.min(o.x1, ln.x1) - Math.max(o.x0, ln.x0);
        if (ov > bestOv) { bestOv = ov; best = g; }
      }
      if (best && bestOv > 0.4 * Math.min(o.w, best.ln.x1 - best.ln.x0)) { best.list.push(o); o.claimed = true; }
    }
    const out = [];
    for (const g of groups) {
      g.list.sort((a, b) => a.i - b.i);
      out.push(makeRegion('T' + g.ln.idx, g.list, { auto: true, text: g.ln.text, rect: [g.ln.x0, g.ln.y0, g.ln.x1, g.ln.y1] }));
    }
    return out;
  };

  /* 글줄 구역을 글 내용으로 찾는다. 같은 글이 여러 번 나오면 n(0부터, 위→아래·왼→오른 순) */
  M.line = function (sub, n = 0) {
    const c = regions.filter(R => R.auto && R.text.includes(sub)).sort((a, b) => (a.rect[1] - b.rect[1]) || (a.rect[0] - b.rect[0]));
    if (!c[n]) throw new Error('글줄 없음: "' + sub + '" #' + n);
    return c[n];
  };
  M.showText = function (sub, t0, dur, mode, n) {
    const R = M.line(sub, n || 0);
    R.t0 = t0; if (dur != null) R.dur = dur; R.mode = mode || 'write';
    return R;
  };
  /* 처음부터 보이게 둘 글줄(글 내용)이나 구역(이름) */
  M.keep = function (...subs) {
    subs.forEach(s => { const R = typeof s === 'string' ? (M.R[s] || M.line(s)) : s; R.t0 = -1; R.dur = 0.01; R.mode = 'fade'; });
  };
  /* 때를 정하지 않은 글줄을 읽는 순서대로 t0~t1 사이에 써 내려간다. opt.inside=[x0,y0,x1,y1] 이면 그 안의 글줄만 */
  M.writeRest = function (t0, t1, opt = {}) {
    let list = regions.filter(R => R.auto && R.t0 == null && !R.hide);
    if (opt.inside) { const q = opt.inside; list = list.filter(R => R.rect[0] >= q[0] && R.rect[2] <= q[2] && R.rect[1] >= q[1] && R.rect[3] <= q[3]); }
    list.sort((a, b) => (Math.round(a.rect[1] / 8) - Math.round(b.rect[1] / 8)) || (a.rect[0] - b.rect[0]));
    if (M.R.badge && M.R.badge.t0 == null && !opt.inside) { M.R.badge.t0 = t0; M.R.badge.dur = 0.2; }
    const n = list.length;
    list.forEach((R, i) => {
      R.dur = clamp(0.2 + 0.007 * R.glyphs.length, 0.22, 0.6);
      R.t0 = n > 1 ? t0 + (t1 - 0.45 - t0) * i / (n - 1) : t0; R.mode = 'write';
    });
    return list;
  };

  /* 점검용: 구역 목록과, 어느 구역에도 안 들어가 처음부터 보이는 요소 */
  M.debug = function () {
    const free = els.filter(o => !o.region), txt = {};
    free.filter(o => o.tag === 'use' && o.hasFill).forEach(o => { const k = Math.round(o.gy); txt[k] = (txt[k] || '') + o.ch; });
    return {
      regions: regions.map(R => [R.name, R.text || '', R.list.length, R.t0, R.hide ? 'hide' : ''].join(' | ')),
      alwaysVisibleText: txt,
      alwaysVisiblePaths: free.filter(o => o.tag !== 'use' && !(o.hasStroke && o.sw < 0.45 && (o.w > 300 || o.h > 300)))
        .map(o => [o.stroke || '-', o.fill || '-', 'sw' + o.sw, Math.round(o.x0), Math.round(o.y0), Math.round(o.w), Math.round(o.h)].join(' '))
    };
  };

  /* 차분한 글: 한 글자씩 쓰는 효과를 주지 않고 처음부터 보이게 둘 구역인가.
     - 글줄(글자가 든 구역)을 write 로 나타내던 것 → 처음부터 보임
     - 글 사이의 긴 구분선을 draw 로 긋던 것 → 처음부터 보임
     원본을 숨겼다가 되돌리는 구역(hide), 사라지는 구역(out), fade 로 맞바꾸는 구역은 그대로 둔다. */
  function isCalm(R) {
    if (R.hide || R.out || R.t0 == null) return false;
    if (R.glyphs.length) return R.mode === 'write';
    return R.mode === 'draw' && R.paths.length > 0 &&
      R.paths.every(o => o.hasStroke && !o.hasFill && Math.min(o.w, o.h) < 2.5 && Math.max(o.w, o.h) > 250);
  }

  function applyRegion(R, t) {
    if (R.calm) {
      for (const o of R.list) {
        o.el.style.opacity = 1; o.el.style.strokeDasharray = ''; o.el.style.strokeDashoffset = '';
        if (o.wipe) o.wipe.setAttribute('width', o.wipeW);
      }
      return;
    }
    if (R.t0 == null) {
      const v = R.hide ? 0 : 1;
      for (const o of R.list) {
        o.el.style.opacity = v;
        if (o.wipe) o.wipe.setAttribute('width', o.wipeW);   // 때를 정하지 않은 구역의 띠 모양 채움은 처음부터 다 보인다
      }
      return;
    }
    const outK = R.out ? 1 - prog(t, R.out.t, R.out.dur) : 1;
    const { t0, dur, mode } = R;
    for (const o of R.glyphs) {
      let a;
      if (mode === 'write') a = clamp((t - (t0 + dur * o.rank)) / 0.07);
      else if (mode === 'draw') a = prog(t, t0 + dur * 0.5, 0.2);
      else a = prog(t, t0, dur);
      o.el.style.opacity = a * outK;
    }
    for (const o of R.paths) {
      let a = 1;
      if (o.isBand) {
        const u = mode === 'fade' ? prog(t, t0, dur, ease.io) : prog(t, t0 + dur * 0.55, dur * 0.45 + 0.25, ease.io);
        o.wipe.setAttribute('width', (o.wipeW * u).toFixed(2));
        a = u > 0 ? 1 : 0;
      } else if (mode === 'draw') {
        const st = t0 + o.prank * dur * 0.6, d = dur * 0.4 + 0.12;
        if (o.len > 12) {
          const u = prog(t, st, d, ease.io);
          if (u >= 1) { o.el.style.strokeDasharray = ''; o.el.style.strokeDashoffset = ''; }
          else { o.el.style.strokeDasharray = o.len + ' ' + o.len; o.el.style.strokeDashoffset = (o.len * (1 - u)).toFixed(2); }
          a = u > 0.004 ? 1 : 0;
        } else a = prog(t, t0 + dur + 0.02, 0.1);   // 화살촉 같은 짧은 선은 긴 선이 다 그어진 뒤에
      } else if (mode === 'write') a = prog(t, t0 + dur * 0.15, 0.25);
      else a = prog(t, t0, dur);
      o.el.style.opacity = a * outK;
    }
  }

  /* 형광펜 띠: beforeEl 앞(= 글자 뒤)에 끼워 넣고 왼쪽에서 오른쪽으로 긋는다. 돌려받은 것의 set(u) 로 조절 */
  M.band = function (pts, color, beforeEl) {
    const id = 'band' + (++clipSeq);
    const cp = document.createElementNS(SVGNS, 'clipPath');
    cp.setAttribute('id', id); cp.setAttribute('clipPathUnits', 'userSpaceOnUse');
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const rc = document.createElementNS(SVGNS, 'rect');
    M.set(rc, { x: x0 - 1, y: y0 - 2, width: 0, height: y1 - y0 + 4 });
    cp.appendChild(rc); card.querySelector('defs').appendChild(cp);
    const p = document.createElementNS(SVGNS, 'polygon');
    M.set(p, { points: pts.map(q => q.join(',')).join(' '), fill: color, 'clip-path': `url(#${id})` });
    beforeEl.parentNode.insertBefore(p, beforeEl);
    return { set(u) { rc.setAttribute('width', ((x1 - x0 + 2) * clamp(u)).toFixed(2)); } };
  };
  /* 글줄(글 내용으로 찾음) 뒤에 형광펜 띠를 새로 만든다. 글자 아래쪽 60%를 덮는다 */
  M.bandBehind = function (regionOrText, color) {
    const R = typeof regionOrText === 'string' ? (M.R[regionOrText] || M.line(regionOrText)) : regionOrText;
    const [x0, y0, x1, y1] = R.rect, h = y1 - y0;
    const first = R.list.reduce((a, b) => (a.i < b.i ? a : b)).el;
    return M.band([[x0 - 2, y0 + h * 0.46], [x1 + 3, y0 + h * 0.41], [x1 + 2.2, y1 + 2.4], [x0 - 1.2, y1 + 3.4]], color, first);
  };

  /* 카메라: [{t, v:[중심x, 중심y, 보이는 가로폭]}] */
  M.camera = function (keys) { camKeys = keys.map(k => ({ t: k.t, v: snapView(k.v) })); };
  /* 글이 처음부터 다 보이므로, 확대 화면의 가장자리가 글줄을 반쯤 자르면 지저분하다.
     화면을 조금 옮기거나 넓혀서 가장자리가 글줄 사이에 오게 한다. */
  function cutCost(q) {
    const lines = (window.CARD && window.CARD.lines) || [];
    const X0 = q.x, X1 = q.x + q.w, Y0 = q.y, Y1 = q.y + q.h;
    let c = 0;
    const PAD = 3.5;                                                    // 가장자리와 글줄 사이에 둘 여백(pt)
    for (const L of lines) {
      const hh = L.y1 - L.y0, a = L.y0 + 0.06 * hh, b = L.y1 - 0.04 * hh;   // 글자가 실제로 차지하는 높이
      const ox = Math.min(X1, L.x1) - Math.max(X0, L.x0);
      if (ox <= 0 || b <= Y0 || a >= Y1) continue;                      // 화면 밖
      const lw = L.x1 - L.x0;
      if (a < Y0 + PAD || b > Y1 - PAD) c += Math.min(1, ox / 60);      // 위아래로 잘리거나 가장자리에 딱 붙음
      else if (ox < lw - 0.5) {
        const f = ox / lw;
        if (lw < 100) c += 1;                                           // 짧은 이름표(폐정맥·숨관가지)는 옆으로 잘려도 이름이 망가진다(2026-11-30)
        else if (f < 0.12 || ox < 22 || f > 0.88) c += 0.5;             // 긴 글줄: 옆으로 조금만 걸치거나 조금만 잘림
      }
    }
    return c;
  }
  M.camSnaps = [];
  function snapView(v) {
    if (v[2] >= PT_W - 1) return v;
    const q0 = viewOf(v), c0 = cutCost(q0);
    let best = v, bestC = c0;
    if (c0 > 0) {
      // 원래 구도에 온전히 들어 있던 그림은 고친 뒤에도 온전히 들어 있어야 한다
      let u = null;
      for (const o of els) {
        if (o.tag !== 'path' || o.w + o.h <= 0.5 || (o.w > 600 && o.h > 400) || (o.hasStroke && !o.hasFill && o.sw < 0.45)) continue;
        if (o.x0 >= q0.x - 0.5 && o.x1 <= q0.x + q0.w + 0.5 && o.y0 >= q0.y - 0.5 && o.y1 <= q0.y + q0.h + 0.5)
          u = u ? [Math.min(u[0], o.x0), Math.min(u[1], o.y0), Math.max(u[2], o.x1), Math.max(u[3], o.y1)] : [o.x0, o.y0, o.x1, o.y1];
      }
      for (const sc of [1, 1.03, 1.06, 0.97, 0.94, 1.09, 1.12, 1.15, 0.91, 1.2, 1.25]) for (let dy = -30; dy <= 30; dy += 2) for (let dx = -24; dx <= 24; dx += 4) {   // 2026-11-30 넓힘(동물 새 판)
        const cand = [v[0] + dx, v[1] + dy, v[2] * sc], q = viewOf(cand);
        if (u && (u[0] < q.x - 0.6 || u[2] > q.x + q.w + 0.6 || u[1] < q.y - 0.6 || u[3] > q.y + q.h + 0.6)) continue;
        const c = cutCost(q) + 0.012 * (Math.abs(dx) + Math.abs(dy)) + 1.5 * Math.abs(sc - 1);
        if (c < bestC - 1e-9) { bestC = c; best = cand; }
      }
    }
    M.camSnaps.push([v.map(n => +n.toFixed(1)), best.map(n => +n.toFixed(1)), +c0.toFixed(2), +cutCost(viewOf(best)).toFixed(2)]);
    return best;
  }
  function applyCamera(t) {
    let v = camKeys ? camKeys[0].v : [PT_W / 2, PT_H / 2, PT_W];
    if (camKeys) {
      const last = camKeys[camKeys.length - 1];
      if (t >= last.t) v = last.v;
      else for (let i = 0; i < camKeys.length - 1; i++) {
        const a = camKeys[i], b = camKeys[i + 1];
        if (t >= a.t && t < b.t) {
          const u = ease.io((t - a.t) / (b.t - a.t));
          v = [lerp(a.v[0], b.v[0], u), lerp(a.v[1], b.v[1], u), a.v[2] * Math.pow(b.v[2] / a.v[2], u)];
          break;
        }
      }
    }
    const q = viewOf(v), vb = `${q.x.toFixed(3)} ${q.y.toFixed(3)} ${q.w.toFixed(3)} ${q.h.toFixed(3)}`;
    card.setAttribute('viewBox', vb); over.setAttribute('viewBox', vb);
    M.view = q;
  }
  function viewOf(v) {
    const w = Math.min(v[2], PT_W), h = w * PT_H / PT_W;
    return { x: clamp(v[0] - w / 2, 0, PT_W - w), y: clamp(v[1] - h / 2, 0, PT_H - h), w, h, k: PX_W / w };
  }

  /* 표시 칸(.chip) 자리 잡기: 그때 화면에 잡힌 글과 그림을 가리지 않는 자리로 옮긴다.
     카메라가 멈춰 있는 구간마다 자리를 하나 정하고, 카메라가 움직이는 동안은 앞뒤 자리를 같은 빠르기로 잇는다(t 만으로 정해진다). */
  let occ = null;
  const spotCache = new Map();
  function occupied() {
    if (occ) return occ;
    occ = [];
    for (const o of els) {
      if (o.w + o.h <= 0.5) continue;
      if (o.tag !== 'use' && ((o.w > 600 && o.h > 400) || (o.hasStroke && !o.hasFill && o.sw < 0.45) || (Math.min(o.w, o.h) < 2.5 && Math.max(o.w, o.h) > 200))) continue;
      if (o.tag === 'path' && o.hasStroke && !o.hasFill && o.w > 24 && o.h > 24) {
        // 비스듬한 선·곡선은 네모로 잡으면 빈 곳까지 막히므로, 선을 따라 작은 점들로 잡는다
        const m = /matrix\(([^)]+)\)/.exec(o.el.getAttribute('transform') || ''), q = m ? m[1].split(/[ ,]+/).map(Number) : [1, 0, 0, 1, 0, 0];
        let len = 0; try { len = o.el.getTotalLength(); } catch (err) { len = 0; }
        if (len > 0) {
          const n = Math.max(2, Math.ceil(len / 5)), r = Math.max(1.2, o.sw / 2 + 0.6);
          for (let i = 0; i <= n; i++) {
            const pt = o.el.getPointAtLength(len * i / n), x = q[0] * pt.x + q[2] * pt.y + q[4], y = q[1] * pt.x + q[3] * pt.y + q[5];
            occ.push([x - r, y - r, x + r, y + r]);
          }
          continue;
        }
      }
      occ.push([o.x0, o.y0, o.x1, o.y1]);
    }
    return occ;
  }
  function bestSpot(v, w, h, taken) {
    const q = viewOf(v), key = [q.x.toFixed(1), q.y.toFixed(1), q.w.toFixed(1), Math.round(w / 12), Math.round(h / 12), taken.map(r => r.map(Math.round).join(',')).join(';')].join('|');
    if (spotCache.has(key)) return spotCache.get(key);
    const rects = occupied().map(r => [(r[0] - q.x) * q.k - 6, (r[1] - q.y) * q.k - 5, (r[2] - q.x) * q.k + 6, (r[3] - q.y) * q.k + 5])
      .filter(r => r[2] > 0 && r[0] < PX_W && r[3] > 0 && r[1] < PX_H).concat(taken);
    const rectsP = rects.map(r => [r[0] - 5, r[1] - 4, r[2] + 5, r[3] + 4]);
    let best = null, bestCost = Infinity;
    for (let y = 18; y <= PX_H - h - 18; y += 22) for (let cx = w / 2 + 18; cx <= PX_W - w / 2 - 18; cx += 27) {
      const x0 = cx - w / 2, x1 = cx + w / 2, y1 = y + h;
      let area = 0;
      for (const r of rectsP) { const ox = Math.min(x1, r[2]) - Math.max(x0, r[0]), oy = Math.min(y1, r[3]) - Math.max(y, r[1]); if (ox > 0 && oy > 0) area += ox * oy; }
      const edge = Math.min(y - 18, PX_H - h - 18 - y);
      const cost = area + 0.06 * Math.abs(cx - PX_W / 2) + 0.25 * edge + (y < PX_H / 2 ? 6 : 0);
      if (cost < bestCost) { bestCost = cost; best = [cx, y, Math.round(area)]; }
    }
    spotCache.set(key, best);
    return best;
  }
  function placeChips(t) {
    if (!camKeys || !hud) return;
    const chips = hud.querySelectorAll('.chip');
    if (!chips.length) return;
    let a = camKeys[camKeys.length - 1], b = a, u = 0;
    for (let i = 0; i < camKeys.length - 1; i++) if (t >= camKeys[i].t && t < camKeys[i + 1].t) { a = camKeys[i]; b = camKeys[i + 1]; u = ease.io((t - a.t) / (b.t - a.t)); break; }
    if (t < camKeys[0].t) a = b = camKeys[0];
    const same = a.v[0] === b.v[0] && a.v[1] === b.v[1] && a.v[2] === b.v[2];
    const takenA = [], takenB = [];
    const sr = stage.getBoundingClientRect(), k = sr.width / PX_W;
    for (const c of chips) {
      const cs = getComputedStyle(c);
      if (cs.display === 'none' || parseFloat(cs.opacity) < 0.01) continue;
      const m = /matrix\(([^)]+)\)/.exec(cs.transform), tr = m ? m[1].split(',').map(Number) : [1, 0, 0, 1, 0, 0];
      // 칸을 (0,0)에 놓았을 때 실제로 어디에 얼마만 하게 그려지는지 재고, 거기서부터 옮긴다(축소·transform 과 무관하게 맞는다)
      c.style.right = 'auto'; c.style.bottom = 'auto'; c.style.left = '0px'; c.style.top = '0px';
      const r0 = c.getBoundingClientRect();
      const w = Math.round(r0.width / k / (Math.abs(tr[0]) || 1) / 4) * 4, h = Math.round(r0.height / k / (Math.abs(tr[3]) || 1) / 4) * 4;
      if (!w || !h) continue;
      c.style.left = '100px';
      const z = (c.getBoundingClientRect().left - r0.left) / (100 * k) || 1;
      const pa = bestSpot(a.v, w, h, takenA), pb = same ? pa : bestSpot(b.v, w, h, takenB);
      takenA.push([pa[0] - w / 2 - 8, pa[1] - 8, pa[0] + w / 2 + 8, pa[1] + h + 8]);
      takenB.push([pb[0] - w / 2 - 8, pb[1] - 8, pb[0] + w / 2 + 8, pb[1] + h + 8]);
      // 카메라가 옮겨 가는 동안 칸이 화면을 가로질러 미끄러지지 않게: 제자리에서 흐려졌다가 새 자리에서 다시 나타난다
      const far = Math.hypot(pa[0] - pb[0], pa[1] - pb[1]) > 4;
      const cx = far && u >= 0.5 ? pb[0] : pa[0], y = far && u >= 0.5 ? pb[1] : pa[1];
      c.style.filter = far && u > 0 ? 'opacity(' + clamp(Math.abs(2 * u - 1) * 1.8 - 0.3).toFixed(3) + ')' : '';
      c.dataset.cover = Math.max(pa[2], pb[2]);                    // 점검용: 이 자리에서 가리는 넓이(px²)
      const c0x = ((r0.left + r0.right) / 2 - sr.left) / k, c0y = ((r0.top + r0.bottom) / 2 - sr.top) / k;
      c.style.left = ((cx - c0x) / z).toFixed(1) + 'px';
      c.style.top = ((y + h / 2 - c0y) / z).toFixed(1) + 'px';
    }
  }

  M.FULL = [PT_W / 2, PT_H / 2, PT_W];

  M.scene = function (def) { scene = def; };

  /* 시간: 화면이 그대로 멈춰 있는 긴 구간(CARD.cuts, 장면 시각 기준)은 건너뛰고,
     장면이 다 끝나면 TAIL 동안 전체 카드를 세워 둔 채 작은 안내를 띄웠다가 지운다. */
  const TAIL = RAW ? 0 : 3.8;
  let cuts = [], contentDur = 0, note = null;
  function sceneTime(tOut) {
    let t = tOut;
    for (const c of cuts) { if (t >= c[0]) t += c[1] - c[0]; else break; }
    return t;
  }
  function renderAt(tOut) {
    tOut = clamp(tOut, 0, contentDur + TAIL);
    const t = tOut >= contentDur ? scene.duration : Math.min(sceneTime(tOut), scene.duration);
    applyCamera(t);
    for (const R of regions) applyRegion(R, t);
    scene.frame(M, t);
    placeChips(t);
    if (note) {
      const u = tOut - contentDur;
      const a = prog(u, 0.5, 0.3, ease.out) * (1 - prog(u, 2.9, 0.3, ease.in));
      note.style.opacity = a.toFixed(3);
      note.style.transform = `translateX(-50%) translateY(${(-14 * (1 - a)).toFixed(1)}px)`;
    }
    return true;
  }

  function fit() {
    if (CAPTURE) return;
    const s = Math.min(innerWidth / PX_W, innerHeight / PX_H);
    stage.style.transform = `translate(${((innerWidth - PX_W * s) / 2).toFixed(1)}px,${((innerHeight - PX_H * s) / 2).toFixed(1)}px) scale(${s})`;
  }

  async function boot() {
    stage = document.getElementById('stage'); card = document.getElementById('card');
    over = document.getElementById('over'); hud = document.getElementById('hud');
    M.card = card; M.over = over; M.hud = hud;
    try { await document.fonts.load('40px Hand', '가1'); await document.fonts.ready; } catch (err) { /* 글꼴 없이도 진행 */ }
    index();
    scene.setup(M);
    regions.forEach(R => { R.calm = isCalm(R); });
    cuts = RAW ? [] : ((window.CARD && window.CARD.cuts) || []).filter(c => c[1] > c[0] && c[1] <= scene.duration + 1e-6);
    contentDur = scene.duration - cuts.reduce((a, c) => a + (c[1] - c[0]), 0);
    if (!RAW) {
      note = document.createElement('div'); note.id = 'endNote';
      note.innerHTML = '<i></i><span></span>';
      note.lastChild.textContent = (window.CARD && window.CARD.endNote) || '';
      stage.appendChild(note);
    }
    renderAt(0);
    window.__motion = { duration: contentDur + TAIL, sceneDuration: scene.duration, fps: scene.fps || 30, renderAt };
    if (!CAPTURE) {
      /* 브라우저에서 볼 때. 혼자 열면 계속 반복하고, 다른 페이지 안(iframe)에 들어가 있으면 한 번만 재생하고 끝 화면에 멈춘다.
         바깥 페이지와는 메시지로 주고받는다: 받는 것 motion-replay · motion-toggle / 보내는 것 motion-start · motion-end · motion-paused · motion-playing */
      const EMBED = window.parent !== window;
      if (EMBED) { document.documentElement.style.background = document.body.style.background = '#fff'; }
      fit(); addEventListener('resize', fit);
      const hold = 0.2, total = contentDur + TAIL;
      let start = performance.now(), paused = false, pausedAt = 0, ended = false;
      const post = type => { if (EMBED) try { window.parent.postMessage({ type, id: (window.CARD || {}).id }, '*'); } catch (e) { /* */ } };
      const restart = () => { start = performance.now(); paused = false; ended = false; post('motion-start'); };
      const toggle = () => {
        if (ended) { restart(); return; }
        paused = !paused;
        if (paused) pausedAt = performance.now(); else start += performance.now() - pausedAt;
        post(paused ? 'motion-paused' : 'motion-playing');
      };
      stage.addEventListener('click', restart);
      addEventListener('keydown', ev => { if (ev.code === 'Space') { toggle(); ev.preventDefault(); } });
      addEventListener('message', ev => {
        const d = ev.data || {};
        if (d.type === 'motion-replay') restart(); else if (d.type === 'motion-toggle') toggle();
      });
      const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduce && EMBED) { renderAt(total); ended = true; post('motion-end'); }
      const loop = now => {
        if (!paused && !ended) {
          const el = (now - start) / 1000;
          if (EMBED) {
            renderAt(Math.min(el, total));
            if (el >= total) { ended = true; post('motion-end'); }
          } else renderAt(Math.min(el % (total + hold), total));
        }
        requestAnimationFrame(loop);
      };
      post('motion-start');
      requestAnimationFrame(loop);
    }
  }

  window.Motion = M;
  window.__ready = new Promise(res => { addEventListener('DOMContentLoaded', () => boot().then(res, e => { console.error(e); res('ERR ' + (e && e.stack || e)); })); });
})();
