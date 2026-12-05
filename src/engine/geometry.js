// ============================================================
//  Petites fonctions de géométrie (points, polygones, rectangles)
// ============================================================
window.G = window.G || {};

G.geo = {
  // Est-ce que le point (x, y) est dans le polygone ? (liste de [x, y])
  pointInPoly(x, y, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0], yi = poly[i][1];
      const xj = poly[j][0], yj = poly[j][1];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
        inside = !inside;
      }
    }
    return inside;
  },

  // Est-ce que le point est dans le rectangle {x, y, w, h} ?
  inRect(x, y, r) {
    return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  },

  dist(ax, ay, bx, by) {
    return Math.hypot(ax - bx, ay - by);
  },

  clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  },
};
