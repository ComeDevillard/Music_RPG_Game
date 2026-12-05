// ============================================================
//  Recherche de chemin (A*) : quand on clique/touche le sol,
//  le personnage trouve un chemin en évitant les zones bloquantes,
//  comme dans Dofus.
// ============================================================
window.G = window.G || {};

G.PathGrid = class {
  // isWalkable(x, y) dit si un point du décor est accessible
  constructor(width, height, cell, isWalkable) {
    this.cell = cell;
    this.cols = Math.ceil(width / cell);
    this.rows = Math.ceil(height / cell);
    this.isWalkable = isWalkable;
    this.grid = new Uint8Array(this.cols * this.rows);
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const x = c * cell + cell / 2, y = r * cell + cell / 2;
        this.grid[r * this.cols + c] = isWalkable(x, y) ? 1 : 0;
      }
    }
  }

  ok(c, r) {
    return c >= 0 && r >= 0 && c < this.cols && r < this.rows && this.grid[r * this.cols + c] === 1;
  }

  // Trouve la case accessible la plus proche (si on clique dans un mur)
  nearestOpen(c, r) {
    if (this.ok(c, r)) return [c, r];
    for (let rad = 1; rad < 40; rad++) {
      let best = null, bestD = Infinity;
      for (let dr = -rad; dr <= rad; dr++) {
        for (let dc = -rad; dc <= rad; dc++) {
          if (Math.max(Math.abs(dc), Math.abs(dr)) !== rad) continue;
          if (this.ok(c + dc, r + dr)) {
            const d = dc * dc + dr * dr;
            if (d < bestD) { bestD = d; best = [c + dc, r + dr]; }
          }
        }
      }
      if (best) return best;
    }
    return null;
  }

  // Ligne droite possible entre deux points ? (pour lisser le chemin)
  lineClear(ax, ay, bx, by) {
    const steps = Math.ceil(G.geo.dist(ax, ay, bx, by) / (this.cell / 2));
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      if (!this.isWalkable(ax + (bx - ax) * t, ay + (by - ay) * t)) return false;
    }
    return true;
  }

  // Renvoie une liste de points [x, y] de (sx, sy) vers (tx, ty), ou null
  find(sx, sy, tx, ty) {
    const cell = this.cell;
    const start = this.nearestOpen(Math.floor(sx / cell), Math.floor(sy / cell));
    const goal = this.nearestOpen(Math.floor(tx / cell), Math.floor(ty / cell));
    if (!start || !goal) return null;

    const cols = this.cols;
    const idx = (c, r) => r * cols + c;
    const startI = idx(start[0], start[1]);
    const goalI = idx(goal[0], goal[1]);
    const g = new Float32Array(cols * this.rows).fill(Infinity);
    const came = new Int32Array(cols * this.rows).fill(-1);
    const closed = new Uint8Array(cols * this.rows);
    const h = (i) => {
      const dc = Math.abs((i % cols) - goal[0]);
      const dr = Math.abs(Math.floor(i / cols) - goal[1]);
      return Math.max(dc, dr) + 0.414 * Math.min(dc, dr);
    };

    // File de priorité (tas binaire)
    const heap = [];
    const push = (i, f) => {
      heap.push([f, i]);
      let k = heap.length - 1;
      while (k > 0) {
        const p = (k - 1) >> 1;
        if (heap[p][0] <= heap[k][0]) break;
        [heap[p], heap[k]] = [heap[k], heap[p]];
        k = p;
      }
    };
    const pop = () => {
      const top = heap[0];
      const last = heap.pop();
      if (heap.length) {
        heap[0] = last;
        let k = 0;
        for (;;) {
          const l = 2 * k + 1, r = l + 1;
          let m = k;
          if (l < heap.length && heap[l][0] < heap[m][0]) m = l;
          if (r < heap.length && heap[r][0] < heap[m][0]) m = r;
          if (m === k) break;
          [heap[m], heap[k]] = [heap[k], heap[m]];
          k = m;
        }
      }
      return top[1];
    };

    g[startI] = 0;
    push(startI, h(startI));
    const dirs = [[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]];
    let found = false;
    while (heap.length) {
      const cur = pop();
      if (closed[cur]) continue;
      if (cur === goalI) { found = true; break; }
      closed[cur] = 1;
      const c = cur % cols, r = Math.floor(cur / cols);
      for (const [dc, dr, cost] of dirs) {
        const nc = c + dc, nr = r + dr;
        if (!this.ok(nc, nr)) continue;
        // pas de diagonale qui "coupe" un coin de mur
        if (dc && dr && (!this.ok(c + dc, r) || !this.ok(c, r + dr))) continue;
        const ni = idx(nc, nr);
        const ng = g[cur] + cost;
        if (ng < g[ni]) {
          g[ni] = ng;
          came[ni] = cur;
          push(ni, ng + h(ni));
        }
      }
    }
    if (!found) return null;

    // Reconstruit le chemin
    const cells = [];
    for (let i = goalI; i !== -1; i = came[i]) cells.push(i);
    cells.reverse();
    const pts = cells.map((i) => [(i % cols) * cell + cell / 2, Math.floor(i / cols) * cell + cell / 2]);
    // Le dernier point = l'endroit exact cliqué s'il est accessible
    if (this.isWalkable(tx, ty)) pts[pts.length - 1] = [tx, ty];

    // Lissage : on saute les points intermédiaires quand une ligne droite suffit
    const smooth = [];
    let from = [sx, sy];
    let k = 0;
    while (k < pts.length) {
      let far = k;
      for (let j = pts.length - 1; j > k; j--) {
        if (this.lineClear(from[0], from[1], pts[j][0], pts[j][1])) { far = j; break; }
      }
      smooth.push(pts[far]);
      from = pts[far];
      k = far + 1;
    }
    return smooth;
  }
};
