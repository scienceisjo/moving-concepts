/* 전기와 자기 12쪽 · 오른손 규칙: 전류가 뒤집히면 자기장이 도는 방향도 뒤집힌다 */
(function () {
  const TAU = Math.PI * 2;
  const UP = [90, 303], LOW = [90, 435], RADII = [34.6, 49.5], COUNT = [3, 4];   // 동심원 중심, 반지름, 표시 개수
  const SPEED = 52;                                       // 표시가 도는 빠르기(pt/s)
  const LOOP = 'M550 274C495.4 274 495.4 426.1 550 426.1C604.6 426.1 604.6 274 550 274';   // 원형 도선: 전류가 흐르는 순서(먼 쪽 아래로, 가까운 쪽 위로)
  const T = { arc1: 0.15, low: 1.8, flip: 2.6, flipD: 0.45, arc2: 3.0, pan0: 4.5, pan1: 5.3, cur: 5.2, fld: 6.5,
    out0: 8.0, out1: 8.8, off: 9.35, band: 9.7 };
  let S = null;

  // 전류의 방향 값: +1 = 종이 밖으로(⊙), −1 = 종이 안으로(⊗). 아래 그림은 T.flip 에 뒤집힌다
  const flipU = (M, t) => M.prog(t, T.flip, T.flipD);
  // 자기장이 도는 쪽: 화면에서 시계 방향을 +로 잡으면 (전류 밖으로 → 반시계 = −1), (안으로 → 시계 = +1)
  const spinLow = (M, t) => { const u = flipU(M, t); return -1 + 2 * u * u * (3 - 2 * u); };
  // 아래 그림 표시가 지금까지 돈 양(spinLow 를 시간으로 쌓은 값)
  function turnLow(M, t) {
    const a = Math.min(t, T.flip) - T.low, u = flipU(M, t), after = Math.max(0, t - T.flip - T.flipD);
    return -a + T.flipD * (-u + 2 * (u * u * u - u * u * u * u / 2)) + after;
  }

  function chevrons(M, c) {
    const list = [];
    RADII.forEach((r, k) => { for (let i = 0; i < COUNT[k]; i++) list.push({ r, a0: TAU * i / COUNT[k] + k * 0.7, el: M.el('path', { fill: 'none', stroke: '#23624a', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }) }); });
    return { c, list };
  }
  // turn: 돈 양(초), spin: 지금 도는 쪽(−1 반시계 ~ +1 시계). 화살촉은 도는 쪽을 가리키고, 뒤집힐 때 납작해졌다가 반대로 선다
  function drawChevrons(set, turn, spin, op) {
    for (const m of set.list) {
      const a = m.a0 + turn * SPEED / m.r, cs = Math.cos(a), sn = Math.sin(a);
      const px = set.c[0] + m.r * cs, py = set.c[1] + m.r * sn, tx = -sn, ty = cs;      // (tx,ty): 시계 방향 접선
      const f = (k, n) => (px + k * spin * tx + n * cs).toFixed(2) + ' ' + (py + k * spin * ty + n * sn).toFixed(2);
      m.el.setAttribute('d', `M${f(-2.6, 3.4)}L${f(2.6, 0)}L${f(-2.6, -3.4)}`);
      m.el.style.opacity = op;
    }
  }
  function symbol(M, parent) {                            // ⊙ / ⊗ : 카드의 기호와 같은 크기
    const g = M.el('g', {}, parent);
    M.el('circle', { r: 11.55, fill: 'none', stroke: '#a44c44', 'stroke-width': 1.27 }, g);
    const dot = M.el('circle', { r: 2.2, fill: '#a44c44' }, g);
    const cross = M.el('path', { d: 'M-5.2 -5.2L5.2 5.2M-5.2 5.2L5.2 -5.2', fill: 'none', stroke: '#a44c44', 'stroke-width': 1.5 }, g);
    return { g, dot, cross };
  }

  Motion.scene({
    id: 'e12', duration: 11.4, fps: 30,

    setup(M) {
      const R = M.region, show = M.show, isPath = o => o.tag === 'path';
      const green = o => isPath(o) && o.stroke === '#3f7a62', red = o => isPath(o) && (o.stroke === '#a44c44' || o.fill === '#a44c44');
      // ── 직선 도선 그림(위: 종이 밖으로, 아래: 종이 안으로)
      R('sym1', [77, 290, 103, 316], { filter: red }); R('sym2', [77, 422, 103, 448], { hide: true, filter: red });
      R('arc1in', [80, 293, 100, 313], { filter: o => green(o) && o.w > 60 && o.w < 80 }); R('arc1out', [80, 293, 100, 313], { filter: o => green(o) && o.w > 90 });
      R('head1in', [101, 330, 112, 337], { filter: green }); R('head1out', [107, 342, 120, 350], { filter: green });
      R('arc2in', [80, 425, 100, 445], { filter: o => green(o) && o.w > 60 && o.w < 80 }); R('arc2out', [80, 425, 100, 445], { filter: o => green(o) && o.w > 90 });
      R('head2in', [101, 401, 112, 408], { filter: green }); R('head2out', [107, 388, 120, 396], { filter: green });
      R('leg1', [29, 512, 45, 528], { filter: red }); R('leg2', [202, 512, 218, 528], { filter: red });
      // ── 원형 도선 그림(도선 자체는 늘 보인다)
      R('cur1', [504, 329, 515, 371], { filter: red }); R('cur2', [584, 329, 596, 371], { filter: red });
      R('bShaft', [409, 348, 678, 352], { big: true, filter: o => green(o) && o.w > 100 }); R('bHead', [408, 342, 423, 358], { filter: green });
      R('pCur', [596, 293, 629, 320], { filter: red }); R('pB', [416, 327, 439, 346], { filter: green });
      R('lblCur', [623, 267, 656, 293], { filter: o => o.tag === 'use' }); R('lblB', [393, 299, 446, 325], { filter: o => o.tag === 'use' });
      R('div', [371, 140, 373, 526], { big: true, filter: o => o.stroke === '#b7c9c2' });
      M.autoText();

      // ── 나타나는 때
      M.keep('sym1');
      show('arc1in', T.arc1, 0.7, 'draw'); show('head1in', T.arc1 + 0.42, 0.1, 'fade');
      show('arc1out', T.arc1 + 0.15, 0.7, 'draw'); show('head1out', T.arc1 + 0.57, 0.1, 'fade');
      M.showText('전류: 종이 밖으로', 0.6, 0.4); M.showText('나오는 방향', 0.95, 0.3); M.showText('자기장: 반시계', 1.25, 0.4);
      show('sym2', T.flip + T.flipD + 0.03, 0.01, 'fade');
      show('arc2in', T.arc2, 0.7, 'draw'); show('head2in', T.arc2 + 0.42, 0.1, 'fade');
      show('arc2out', T.arc2 + 0.15, 0.7, 'draw'); show('head2out', T.arc2 + 0.57, 0.1, 'fade');
      M.showText('전류: 종이 안으로', T.flip + 0.3, 0.4); M.showText('들어가는 방향', T.flip + 0.65, 0.3); M.showText('자기장: 시계', T.arc2 + 0.6, 0.35);
      show('cur1', T.cur, 0.3, 'draw'); show('cur2', T.cur + 0.2, 0.3, 'draw');
      show('lblCur', T.cur + 0.4, 0.2, 'write'); show('pCur', T.cur + 0.5, 0.25, 'draw');
      M.showText('전류 방향으로', T.cur + 0.65, 0.6);
      show('bShaft', T.fld, 0.8, 'draw'); show('bHead', T.fld + 0.42, 0.1, 'fade');
      show('lblB', T.fld + 0.5, 0.25, 'write'); show('pB', T.fld + 0.65, 0.25, 'draw');
      M.showText('엄지가 자기장', T.fld + 0.6, 0.6);
      show('div', T.out0 + 0.3, 0.5, 'draw');
      M.writeRest(T.out0 + 0.55, T.band);
      show('leg1', M.line('화살의 촉').t0 - 0.05, 0.2, 'fade'); show('leg2', M.line('화살의 깃').t0 - 0.05, 0.2, 'fade');

      M.camera([{ t: 0, v: [175, 388, 350] }, { t: T.pan0, v: [175, 388, 350] }, { t: T.pan1, v: [545, 374, 345] },
        { t: T.out0, v: [545, 374, 345] }, { t: T.out1, v: M.FULL }]);

      // ── 덧그리는 요소
      S = {};
      S.guide = RADII.map(r => M.el('circle', { cx: LOW[0], cy: LOW[1], r, fill: 'none', stroke: '#3f7a62', 'stroke-width': 1.1, 'stroke-dasharray': '2.5 3.5' }));
      S.up = chevrons(M, UP); S.low = chevrons(M, LOW);
      S.sym = symbol(M); S.sym.g.setAttribute('transform', `translate(${LOW[0]} ${LOW[1]})`);
      S.loop = M.el('path', { d: LOOP, fill: 'none', stroke: 'none' });
      S.dots = [...Array(6)].map(() => M.el('circle', { r: 2.3, fill: '#d2402f' }));

      S.band = M.bandBehind('엄지가 자기장', '#b0e98d');

      M.hud.innerHTML = '<div class="chip" id="cChip"><span>전류 방향</span><svg viewBox="-16 -16 32 32"><g id="cSym"><circle r="11.5"/><circle id="cDot" r="2.6"/><path id="cCross" d="M-5.2 -5.2L5.2 5.2M-5.2 5.2L5.2 -5.2"/></g></svg><b id="cTxt"></b></div>';
      S.chip = document.getElementById('cChip'); S.cSym = document.getElementById('cSym'); S.cDot = document.getElementById('cDot');
      S.cCross = document.getElementById('cCross'); S.cTxt = document.getElementById('cTxt');
    },

    frame(M, t) {
      const { prog, clamp, ease } = M;
      const off = 1 - prog(t, T.off, 0.3);

      // ── 위 그림: 전류가 종이 밖으로 → 자기장은 반시계 방향
      drawChevrons(S.up, -(t - T.arc1), -1, prog(t, T.arc1 + 0.45, 0.3) * off);

      // ── 아래 그림: 전류를 뒤집으면 도는 방향이 뒤집힌다
      const u = flipU(M, t), spin = spinLow(M, t), lowIn = prog(t, T.low, 0.25);
      drawChevrons(S.low, turnLow(M, t), spin, lowIn * off);
      S.guide.forEach(g => { g.style.opacity = 0.45 * lowIn * (1 - prog(t, T.arc2 + 0.3, 0.5)); });
      const sx = Math.max(0.04, Math.abs(Math.cos(Math.PI * u))), out = u < 0.5;
      S.sym.g.setAttribute('transform', `translate(${LOW[0]} ${LOW[1]}) scale(${sx.toFixed(3)} 1)`);
      S.sym.dot.style.opacity = out ? 1 : 0; S.sym.cross.style.opacity = out ? 0 : 1;
      S.sym.g.style.opacity = lowIn * (1 - prog(t, T.flip + T.flipD + 0.05, 0.05));

      // ── 원형 도선: 전류를 따라 도는 알갱이
      const len = S.loop.__len || (S.loop.__len = S.loop.getTotalLength()), n = S.dots.length, curIn = prog(t, T.cur, 0.3) * off;
      S.dots.forEach((d, i) => {
        const s = (((t - T.cur) * 95 + i * len / n) % len + len) % len, p = S.loop.getPointAtLength(s);
        const far = s < len / 2;                             // 앞 절반은 먼 쪽(옅은 선)
        d.setAttribute('cx', p.x.toFixed(2)); d.setAttribute('cy', p.y.toFixed(2)); d.setAttribute('r', far ? 1.8 : 2.5);
        d.style.opacity = curIn * (far ? 0.6 : 1);
      });

      // ── 표시 칸: 전류 방향 값
      S.cSym.setAttribute('transform', `scale(${sx.toFixed(3)} 1)`);
      S.cDot.style.opacity = out ? 1 : 0; S.cCross.style.opacity = out ? 0 : 1;
      S.cTxt.textContent = out ? '종이 밖으로' : '종이 안으로';
      const bump = t >= T.flip + T.flipD / 2 ? 1 - clamp((t - T.flip - T.flipD / 2) / 0.3) : 0;
      S.chip.style.transform = `translateX(-50%) scale(${(1 + 0.07 * bump).toFixed(3)})`;
      S.chip.style.opacity = prog(t, 0.1, 0.25) * (1 - prog(t, T.pan0 - 0.15, 0.3));

      S.band.set(prog(t, T.band, 0.45, ease.io));
    }
  });
})();
