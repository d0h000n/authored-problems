/* 신촌방위본부 메인 솔루션(dohoon-compact_MCS) 단계별 시각화.
   알고리즘은 C++ 코드를 그대로 옮겼다: find_centroid, find_pair_of_centroid, closer_centroid,
   step1::newjeans_hanni / color, step2::guess_object. */
const VIZ = (() => {
  let st = null;

  function genTree(seed, n) {
    const R = rng(seed), deg = Array(n + 1).fill(0), E = [];
    for (let i = 2; i <= n; i++) {
      const cand = [];
      for (let j = 1; j < i; j++) if (deg[j] < 3) cand.push(j);
      const p = cand[Math.floor((1 - R() * R()) * cand.length)];
      E.push([p, i]); deg[p]++; deg[i]++;
    }
    // 번호를 섞어 입력처럼 만든다
    const perm = Array.from({ length: n }, (_, i) => i + 1);
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
    const edges = E.map(([a, b]) => [perm[a - 1], perm[b - 1]]);
    const c = [0]; for (let i = 1; i <= n; i++) c.push(R() < 0.5 ? 1 : 0);
    return { n, edges, c, x: 1 + Math.floor(R() * n), R };
  }
  function adjOf(n, edges) {
    const adj = Array.from({ length: n + 1 }, () => []);
    edges.forEach(([u, v]) => { adj[u].push(v); adj[v].push(u); });
    return adj;
  }
  function distFrom(adj, s, n) {
    const d = Array(n + 1).fill(-1); d[s] = 0; const q = [s];
    for (let i = 0; i < q.length; i++) for (const u of adj[q[i]]) if (d[u] < 0) { d[u] = d[q[i]] + 1; q.push(u); }
    return d;
  }
  // centroid namespace (그대로)
  function mkCent(adj, n) {
    const sub = Array(n + 1).fill(0), erased = Array(n + 1).fill(false);
    function setSub(s, e) { sub[s] = 1; for (const u of adj[s]) if (u !== e && !erased[u]) { setSub(u, s); sub[s] += sub[u]; } }
    function findCentroid(s) {
      setSub(s, -1); const S = sub[s];
      const dfs = (s, e) => { for (const u of adj[s]) if (u !== e && !erased[u]) { if (sub[u] > Math.floor(S / 2)) return dfs(u, s); } return s; };
      return dfs(s, -1);
    }
    function pair(s) {
      const a = findCentroid(s); let b = -1; const S = sub[s];
      if (S % 2) return [a, b];
      for (const u of adj[a]) if (!erased[u]) {
        setSub(u, -1); let flag = true;
        for (const v of adj[u]) if (!erased[v]) { if (sub[v] > Math.floor(S / 2)) flag = false; }
        if (flag) b = u;
      }
      return [a, b];
    }
    function closer(s, dist) { const [a, b] = pair(s); if (b === -1 || dist[a] < dist[b]) return a; return b; }
    function comp(s) { const seen = new Set([s]), q = [s]; for (let i = 0; i < q.length; i++) for (const u of adj[q[i]]) if (!erased[u] && !seen.has(u)) { seen.add(u); q.push(u); } return [...seen]; }
    return { erased, pair, closer, comp };
  }

  function run(T) {
    const { n, edges, x } = T, adj = adjOf(n, edges), ev = [];
    const c = T.c.slice();
    ev.push({ run: 1, kind: 'input', c: c.slice() });
    const dX = distFrom(adj, x, n), C = mkCent(adj, n);
    const [a, b] = C.pair(1);
    let root, dummy = [];
    if (b === -1) root = a; else if (dX[a] < dX[b]) { root = a; dummy = [b]; } else { root = b; dummy = [a]; }
    ev.push({ run: 1, kind: 'root', a, b, root, dummy, c: c.slice() });
    const dR = distFrom(adj, root, n);
    const blacks = [], whites = [];
    (function hanni(s) {
      const compAll = C.comp(s);
      blacks.push(s); C.erased[s] = true;
      let object = -1, d = 1e9;
      for (const u of adj[s]) if (!C.erased[u]) { if (d > dX[u]) { object = u; d = dX[u]; } }
      if (dX[s] === 0) object = -1;
      const parts = [], next = [];
      for (const u of adj[s]) if (!C.erased[u]) {
        const cv = C.closer(u, dR);
        const verts = C.comp(u);
        if (u === object) { parts.push({ verts, cent: cv, path: true }); next.push(cv); }
        else { whites.push(cv); parts.push({ verts, cent: cv, path: false }); }
      }
      ev.push({ run: 1, kind: 'level', s, comp: compAll, parts, atX: dX[s] === 0, blacks: blacks.slice(), whites: whites.slice(), c: c.slice() });
      if (dX[s] > 0) next.forEach(hanni);
    })(root);
    // color()
    if (dummy.length === 1 && !whites.includes(dummy[0])) whites.push(dummy[0]);
    const B = new Set(blacks), W = new Set(whites);
    let need = [], noNeed = [];
    for (let i = 1; i <= n; i++) {
      if (B.has(i) && !c[i]) need.push(i);
      else if (W.has(i) && c[i]) need.push(i);
      else if (B.has(i) || W.has(i)) noNeed.push(i);
    }
    const need1 = need.slice(), need0 = noNeed.slice();
    let on = 1;
    if (noNeed.length < need.length) { [need, noNeed] = [noNeed, need]; on = 0; }
    ev.push({ run: 1, kind: 'choose', blacks: blacks.slice(), whites: whites.slice(), dummy, need1, need0, on, c: c.slice() });
    const ans = [];
    for (const i of need) { c[i] ^= 1; ans.push(i); }
    ev.push({ run: 1, kind: 'flip', blacks: blacks.slice(), whites: whites.slice(), flipped: need.slice(), on, c: c.slice() });
    let xr = 0; for (let i = 1; i <= n; i++) xr ^= c[i];
    let extra = null;
    if (xr !== c[root]) { for (let i = 1; i <= n; i++) if (!B.has(i) && !W.has(i)) { c[i] ^= 1; ans.push(i); extra = i; break; } }
    let xr2 = 0; for (let i = 1; i <= n; i++) xr2 ^= c[i];
    ev.push({ run: 1, kind: 'parity', blacks: blacks.slice(), whites: whites.slice(), xr, rootc: c[root], extra, xr2, K: ans.length, ans, c: c.slice() });

    // ---- 2차 실행: 번호와 간선 순서를 섞는다 ----
    const R = T.R2, q = Array.from({ length: n }, (_, i) => i + 1);
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; }
    const toNew = [0, ...q], toOld = Array(n + 1); for (let i = 1; i <= n; i++) toOld[toNew[i]] = i;
    const e2 = edges.map(([u, v]) => R() < .5 ? [toNew[u], toNew[v]] : [toNew[v], toNew[u]]);
    for (let i = e2.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [e2[i], e2[j]] = [e2[j], e2[i]]; }
    const c2 = Array(n + 1).fill(0); for (let i = 1; i <= n; i++) c2[toNew[i]] = c[i];
    const adj2 = adjOf(n, e2), C2 = mkCent(adj2, n);
    let every = 0; for (let i = 1; i <= n; i++) every ^= c2[i];
    const O = v => toOld[v];               // 그림 좌표는 원래 정점 기준
    const cOld = () => c.slice();
    ev.push({ run: 2, kind: 'input2', every, toNew, c: cOld() });
    const [a2, b2] = C2.pair(1);
    const root2 = (b2 === -1 || every === c2[a2]) ? a2 : b2;
    ev.push({ run: 2, kind: 'root2', a: O(a2), b: b2 === -1 ? -1 : O(b2), root: O(root2), every, toNew, c: cOld() });
    const dR2 = distFrom(adj2, root2, n), path = [];
    const answer = (function guess(s) {
      const compAll = C2.comp(s).map(O);
      C2.erased[s] = true; path.push(O(s));
      const parts = []; let go = -1;
      for (const u of adj2[s]) if (!C2.erased[u]) {
        const xx = C2.closer(u, dR2);
        const hit = c2[xx] === every;
        parts.push({ verts: C2.comp(u).map(O), cent: O(xx), path: hit && go === -1 });
        if (hit && go === -1) go = xx;
      }
      ev.push({ run: 2, kind: 'level2', s: O(s), comp: compAll, parts, every, stop: go === -1, trail: path.slice(), toNew, c: cOld() });
      return go === -1 ? s : guess(go);
    })(root2);
    ev.push({ run: 2, kind: 'answer', ans: O(answer), ansLabel: answer, x, ok: O(answer) === x, trail: path.slice(), toNew, every, c: cOld() });
    return { adj, root, ev, ans1: ans, inst2: { n, c2, e2 }, answer2: answer };
  }

  function layout(adj, n, root) {
    const leaves = Array(n + 1).fill(0), par = Array(n + 1).fill(0), dep = Array(n + 1).fill(0), order = [root];
    par[root] = -1;
    for (let i = 0; i < order.length; i++) for (const u of adj[order[i]]) if (u !== par[order[i]]) { par[u] = order[i]; dep[u] = dep[order[i]] + 1; order.push(u); }
    for (let i = order.length - 1; i >= 0; i--) { const v = order[i]; const ch = adj[v].filter(u => u !== par[v]); leaves[v] = ch.length ? ch.reduce((s, u) => s + leaves[u], 0) : 1; }
    const P = Array(n + 1), md = Math.max(...dep.slice(1));
    (function place(v, a0, a1) {
      const r = dep[v] / Math.max(md, 1), ang = (a0 + a1) / 2;
      P[v] = [Math.cos(ang) * r, Math.sin(ang) * r];
      let a = a0; for (const u of adj[v]) if (u !== par[v]) { const w = (a1 - a0) * leaves[u] / leaves[v]; place(u, a, a + w); a += w; }
    })(root, -Math.PI / 2, Math.PI * 1.5);
    return P;
  }

  function steps() { return st.R.ev; }
  const ro = b => b ? '1로' : '0으로';
  function text(e) {
    const L = v => e.run === 2 ? e.toNew[v] : v;
    switch (e.kind) {
      case 'input': return ['입력', `정점 ${st.T.n}개, 목표는 ${st.T.x}번이다. 색은 무작위로 칠했다. 목표를 바꾸려면 정점을 누르면 된다.`];
      case 'root': return ['전체 트리의 센트로이드', e.b === -1 ? `센트로이드는 ${e.root}번 하나다. 여기서 내려가기 시작한다.` : `센트로이드가 ${e.a}번과 ${e.b}번 둘이다. 목표에 더 가까운 ${e.root}번에서 시작하고, ${e.dummy[0]}번은 나중에 "꺼짐"으로 칠해 2차 실행이 둘을 구별하게 한다.`];
      case 'level': {
        const off = e.parts.filter(p => !p.path).map(p => p.cent + '번'), on = e.parts.find(p => p.path);
        return [`센트로이드 ${e.s}번`, e.atX ? (e.parts.length ? `${e.s}번이 목표다. "켜짐"으로 표시하고, 남은 갈래 ${e.parts.length}개의 센트로이드(${off.join(', ')})는 모두 "꺼짐"으로 표시한 뒤 멈춘다.` : `${e.s}번이 목표다. "켜짐"으로 표시하고, 남은 갈래가 없으니 여기서 멈춘다.`) : `${e.s}번을 "켜짐"으로 표시하고 지운다. 갈래 ${e.parts.length}개가 남는다. 목표가 있는 갈래의 센트로이드 ${on.cent}번으로 내려가고, 나머지 갈래의 센트로이드${off.length ? '(' + off.join(', ') + ')' : ''}는 "꺼짐"으로 표시한다.`];
      }
      case 'choose': return ['뒤집을 정점 고르기', `"켜짐"을 1로 정하면 ${e.need1.length}개, 0으로 정하면 ${e.need0.length}개를 뒤집어야 한다. ` + (e.need1.length === e.need0.length ? `둘이 같으니 "켜짐"을 그대로 1로 정한다.` : `적은 쪽을 골라 "켜짐"을 ${ro(e.on)} 정한다.`)];
      case 'flip': return ['뒤집기', `${e.flipped.length}개를 뒤집었다. 이제 "켜짐" 표시는 모두 ${e.on}, "꺼짐" 표시는 모두 ${1 - e.on}이다.`];
      case 'parity': return ['전체 XOR 맞추기', e.extra === null ? `전체 색의 XOR이 ${e.xr}이라 "켜짐" 색과 같다. 더 뒤집을 것이 없고, 총 K = ${e.K}.` : `전체 색의 XOR이 ${e.xr}이라 "켜짐" 색과 다르다. 표시하지 않은 ${e.extra}번을 하나 더 뒤집어 맞춘다. 총 K = ${e.K}.`];
      case 'input2': return ['2차 실행: 섞인 입력', `번호와 간선 순서가 모두 바뀌었고 목표는 알려 주지 않는다. 그림은 비교하기 쉽게 같은 자리에 그렸다. 전체 색의 XOR을 계산하면 ${e.every}이므로 "켜짐" 색은 ${e.every}이다.`];
      case 'root2': return ['센트로이드 다시 찾기', e.b === -1 ? `센트로이드는 ${L(e.root)}번 하나다. 모양이 같으니 1차 실행과 같은 정점이다.` : `센트로이드가 ${L(e.a)}번, ${L(e.b)}번 둘이다. 색이 "켜짐"(${e.every})인 ${L(e.root)}번에서 시작한다.`];
      case 'level2': {
        const hit = e.parts.find(p => p.path);
        const list = e.parts.map(p => `${L(p.cent)}번(${e.c[p.cent]})`).join(', ');
        return [`센트로이드 ${L(e.s)}번`, e.stop ? (e.parts.length ? `${L(e.s)}번을 지우고 남은 갈래의 센트로이드 ${list} 중 "켜짐" 색(${e.every})인 것이 없다. 여기서 멈춘다.` : `${L(e.s)}번을 지우면 남는 갈래가 없다. 여기서 멈춘다.`) : `${L(e.s)}번을 지우고 남은 갈래의 센트로이드 ${list} 중 "켜짐" 색(${e.every})인 ${L(hit.cent)}번으로 내려간다.`];
      }
      case 'answer': return ['답', `${e.ansLabel}번을 출력한다. 1차 실행의 목표 ${e.x}번과 같은 정점이다${e.ok ? '' : ' (불일치)'}.`];
    }
  }

  function marks(e) {
    const on = new Set(), off = new Set();
    (e.blacks || []).forEach(v => on.add(v)); (e.whites || []).forEach(v => off.add(v));
    if (e.kind === 'root' && e.dummy.length) off.add(e.dummy[0]);
    if (e.run === 2) (e.trail || []).forEach(v => on.add(v));
    const parts = new Map(); (e.parts || []).forEach(p => p.verts.forEach(v => parts.set(v, p)));
    const isRoot = e.kind === 'root' || e.kind === 'root2';
    const cur = e.s != null ? e.s : (isRoot ? e.root : null);
    const cand = new Set((e.parts || []).map(p => p.cent));
    if (isRoot) { cand.add(e.a); if (e.b !== -1) cand.add(e.b); }
    cand.delete(cur);
    const target = e.run === 1 ? st.T.x : (e.kind === 'answer' ? e.ans : null);
    return { on, off, parts, cur, cand, target, flipped: new Set(e.flipped || (e.extra ? [e.extra] : [])),
      comp: e.comp ? new Set(e.comp) : null, lab: v => e.run === 2 ? e.toNew[v] : v };
  }
  function rings(M, v, x, y, k) {
    let r = '';
    if (v === M.target) r += `<circle class="r-target" cx="${x}" cy="${y}" r="${17 * k}"/>`;
    if (M.on.has(v)) r += `<circle class="r-on" cx="${x}" cy="${y}" r="${13.5 * k}"/>`;
    else if (M.off.has(v)) r += `<circle class="r-off" cx="${x}" cy="${y}" r="${13.5 * k}"/>`;
    if (M.cand.has(v)) r += `<circle class="r-cand" cx="${x}" cy="${y}" r="${13.5 * k}"/>`;
    if (v === M.cur) r += `<circle class="r-cur" cx="${x}" cy="${y}" r="${14 * k}"/>`;
    if (M.flipped.has(v)) r += `<circle class="r-flip" cx="${x}" cy="${y}" r="${20 * k}"/>`;
    return r;
  }
  function norm() {
    const n = st.T.n, P = st.P;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (let v = 1; v <= n; v++) { x0 = Math.min(x0, P[v][0]); x1 = Math.max(x1, P[v][0]); y0 = Math.min(y0, P[v][1]); y1 = Math.max(y1, P[v][1]); }
    return { x0, x1, y0, y1 };
  }
  function flatSVG(e, M) {
    const n = st.T.n, P = st.P, W = 600, H = 560, pad = 30, B = norm();
    const sc = Math.min((W - 2 * pad) / Math.max(B.x1 - B.x0, 1e-9), (H - 2 * pad) / Math.max(B.y1 - B.y0, 1e-9));
    const ox = (W - (B.x1 - B.x0) * sc) / 2 - B.x0 * sc, oy = (H - (B.y1 - B.y0) * sc) / 2 - B.y0 * sc;
    const X = v => ox + P[v][0] * sc, Y = v => oy + P[v][1] * sc;
    let svg = '';
    st.edges.forEach(([u, v]) => {
      const dim = M.comp && !(M.comp.has(u) && M.comp.has(v));
      svg += `<line x1="${X(u)}" y1="${Y(u)}" x2="${X(v)}" y2="${Y(v)}" class="${dim ? 'dim' : ''}"/>`;
    });
    for (let v = 1; v <= n; v++) {
      const dim = M.comp && !M.comp.has(v), part = M.parts.get(v);
      const cls = ['v', e.c[v] ? 'one' : 'zero'];
      if (dim) cls.push('dim');
      if (part && part.path && !dim) cls.push('pathpart');
      svg += `<g class="${cls.join(' ')}" data-v="${v}">${rings(M, v, X(v), Y(v), 1)}<circle class="vdot" cx="${X(v)}" cy="${Y(v)}" r="10"/><text x="${X(v)}" y="${Y(v) + 3.6}">${M.lab(v)}</text></g>`;
    }
    return { svg, vb: `0 0 ${W} ${H}` };
  }
  // 센트로이드 분해 전체: 메인 솔루션과 같은 규칙(루트에서의 거리로 가까운 센트로이드)으로 끝까지 나눈다
  function decomp(adj, n, root) {
    const C = mkCent(adj, n), dR = distFrom(adj, root, n), dep = Array(n + 1).fill(-1), cpar = Array(n + 1).fill(0);
    (function go(s, d, p) {
      dep[s] = d; cpar[s] = p; C.erased[s] = true;
      for (const u of adj[s]) if (!C.erased[u]) go(C.closer(u, dR), d + 1, s);
    })(root, 0, 0);
    return { dep, cpar, D: Math.max(...dep.slice(1)) };
  }
  function layerSVG(e, M) {
    const n = st.T.n, P = st.P, B = norm(), { dep, cpar, D } = st.dec;
    const S = 168, gap = 104, tilt = 0.29, pad = 30, ext = 1.1;
    const half = S * ext * Math.SQRT2;
    const W = 2 * half + 2 * pad + 40, H = 2 * half * tilt + D * gap + 2 * pad;
    const cx = W / 2 + 20, top = pad + half * tilt;
    const mx = (B.x0 + B.x1) / 2, my = (B.y0 + B.y1) / 2, sp = Math.max(B.x1 - B.x0, B.y1 - B.y0) / 2 || 1;
    const c = Math.cos(st.rot), s = Math.sin(st.rot);
    const pr = (x, y, k) => { const X = x * c - y * s, Y = x * s + y * c; return [cx + X * S, top + Y * S * tilt + k * gap]; };
    const pv = (v, k) => pr((P[v][0] - mx) / sp, (P[v][1] - my) / sp, k);
    // 강조할 층과 성분
    const lv = (e.kind === 'level' || e.kind === 'level2') ? dep[e.s] : ((e.kind === 'root' || e.kind === 'root2') ? 0 : -1);
    const act = (v, k) => lv < 0 || !M.comp ? true : (k === lv || k === lv + 1) && M.comp.has(v) && !(k === lv + 1 && v === e.s);
    let out = '';
    for (let k = D; k >= 0; k--) {
      const corners = [[-ext, -ext], [ext, -ext], [ext, ext], [-ext, ext]].map(([x, y]) => pr(x, y, k));
      const left = corners.reduce((a, b) => a[0] < b[0] ? a : b);
      out += `<polygon class="plane${k === lv ? ' focus' : ''}" points="${corners.map(p => p.join(',')).join(' ')}"/>`;
      out += `<text class="lvl${k === lv ? ' focus' : ''}" x="${left[0] - 8}" y="${left[1] + 4}">깊이 ${k}</text>`;
      // 이 층에 남은 숲: 깊이가 k 이상인 정점과 그 사이 간선
      st.edges.forEach(([u, v]) => {
        if (dep[u] < k || dep[v] < k) return;
        const [x1, y1] = pv(u, k), [x2, y2] = pv(v, k);
        out += `<line class="fe${act(u, k) && act(v, k) ? '' : ' mut'}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
      });
      for (let v = 1; v <= n; v++) if (dep[v] > k) { const [x, y] = pv(v, k); out += `<circle class="fd${act(v, k) ? '' : ' mut'}" cx="${x}" cy="${y}" r="2.3"/>`; }
      // 아래 층(k+1) 센트로이드에서 이 층의 부모로 올라가는 연결선
      for (let v = 1; v <= n; v++) if (dep[v] === k + 1) {
        const [x1, y1] = pv(v, k + 1), [x2, y2] = pv(cpar[v], k);
        const hot = cpar[v] === M.cur && lv >= 0 ? (M.parts.get(v) && M.parts.get(v).path ? ' hot' : ' warm') : (M.on.has(v) && M.on.has(cpar[v]) ? ' hot' : '');
        out += `<line class="cn${hot}${lv >= 0 && !hot ? ' mut' : ''}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
      }
      // 이 층에서 센트로이드가 되는 정점
      for (let v = 1; v <= n; v++) if (dep[v] === k) {
        const [x, y] = pv(v, k);
        const marked = M.on.has(v) || M.off.has(v) || M.cand.has(v) || v === M.cur || v === M.target || M.flipped.has(v);
        const mut = lv >= 0 && !marked && !act(v, k) && !(k < lv);
        out += `<g class="v ${e.c[v] ? 'one' : 'zero'}${mut ? ' dim' : ''}" data-v="${v}">${rings(M, v, x, y, .78)}<circle class="vdot" cx="${x}" cy="${y}" r="8.4"/><text x="${x}" y="${y + 3.1}" class="sm">${M.lab(v)}</text></g>`;
      }
    }
    return { svg: out, vb: `0 0 ${W} ${H}` };
  }

  function draw() {
    const ev = steps(), e = ev[st.i];
    const M = marks(e);
    const R = st.mode === 'layer' ? layerSVG(e, M) : flatSVG(e, M);
    const box = st.el; let svg0;
    box.querySelector('svg').innerHTML = R.svg;
    box.querySelector('svg').setAttribute('viewBox', R.vb);
    box.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === st.mode));
    box.querySelector('.vz-hint').textContent = st.mode === 'layer' ? '각 층은 위 층의 센트로이드를 지우고 남은 트리다. 그림을 좌우로 끌면 돌아간다.' : '정점 위치는 원래 트리 모양 그대로다.';
    const [h, p] = text(e);
    const k1 = ev.filter(x => x.run === 1).length;
    box.querySelector('.vz-run').textContent = e.run === 1 ? `1차 실행 ${st.i + 1}/${k1}` : `2차 실행 ${st.i - k1 + 1}/${ev.length - k1}`;
    box.querySelector('.vz-h').textContent = h;
    box.querySelector('.vz-p').textContent = p;
    box.querySelector('[data-a=prev]').disabled = st.i === 0;
    box.querySelector('[data-a=next]').disabled = st.i === ev.length - 1;
    box.querySelector('.vz-bar i').style.width = ((st.i + 1) / ev.length * 100) + '%';
    svg0 = box.querySelector('svg'); svg0.classList.toggle('pick', st.i === 0); svg0.classList.toggle('rot', st.mode === 'layer');
  }

  function rebuild(seed, x) {
    const T = genTree(seed, 42);
    if (x) T.x = x;
    T.R2 = rng(seed * 7 + 3);
    const R = run(T);
    st = { ...st, seed, T, R, edges: T.edges, P: layout(R.adj, T.n, R.root), dec: decomp(R.adj, T.n, R.root), i: 0 };
    draw();
  }


  // 첫 화면 배너용 작은 층 그림. 기본 트리의 1차 실행 마지막 단계를 그린다.
  function thumb(svg, seed = 27) {
    const save = st;
    const T = genTree(seed, 42); T.R2 = rng(seed * 7 + 3);
    const R = run(T);
    const local = { mode: 'layer', rot: 0.62, T, R, edges: T.edges, P: layout(R.adj, T.n, R.root), dec: decomp(R.adj, T.n, R.root), i: 0 };
    const e = R.ev.find(x => x.kind === 'parity');
    const paint = () => { st = local; const o = layerSVG(e, marks(e)); st = save; svg.setAttribute('viewBox', o.vb); svg.innerHTML = o.svg; };
    paint();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let last = performance.now();
    const tick = now => {
      if (!document.body.contains(svg)) return;
      local.rot += (now - last) * 0.00018; last = now;
      paint(); requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  function init() {
    const el = document.getElementById('viz'); if (!el) return;
    st = { el, mode: 'layer', rot: 0.62 };
    el.querySelector('[data-a=prev]').onclick = () => { if (st.i > 0) { st.i--; draw(); } };
    el.querySelector('[data-a=next]').onclick = () => { if (st.i < steps().length - 1) { st.i++; draw(); } };
    el.querySelector('[data-a=reset]').onclick = () => { st.i = 0; draw(); };
    el.querySelector('[data-a=new]').onclick = () => rebuild(st.seed + 1);
    const svg = el.querySelector('svg');
    let drag = null;
    svg.addEventListener('pointerdown', ev => { if (st.mode === 'layer') ev.preventDefault(); drag = { x: ev.clientX, r: st.rot, moved: false }; });
    window.addEventListener('pointermove', ev => {
      if (!drag || st.mode !== 'layer') return;
      const dx = ev.clientX - drag.x; if (Math.abs(dx) > 4) drag.moved = true;
      if (drag.moved) { st.rot = drag.r + dx * 0.012; if (!st.raf) st.raf = requestAnimationFrame(() => { st.raf = 0; draw(); }); }
    });
    window.addEventListener('pointerup', () => { setTimeout(() => { drag = null; }, 0); });
    svg.addEventListener('click', ev => {
      if (drag && drag.moved) return;
      if (st.i !== 0) return;
      const g = ev.target.closest('g[data-v]'); if (!g) return;
      rebuild(st.seed, +g.dataset.v);
    });
    el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { st.mode = b.dataset.m; draw(); });
    el.addEventListener('keydown', ev => {
      if (ev.key === 'ArrowRight') el.querySelector('[data-a=next]').click();
      if (ev.key === 'ArrowLeft') el.querySelector('[data-a=prev]').click();
    });
    rebuild(st.seed || 27);
  }
  return { init, thumb, run, genTree, decomp, adjOf };
})();
FEATURE_JS[31426] = { init: tab => { if (tab === 'viz') VIZ.init(); }, thumb: svg => VIZ.thumb(svg) };
