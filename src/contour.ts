// Generates the topographic contour SVG texture using marching squares over a 3-octave value-noise field
// and encodes it as a base64 data:image/svg+xml URL.

function hash2D(ix: number, iy: number, seed: number): number {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

function valueNoise2D(x: number, y: number, scale: number, seed: number): number {
  const sx = x / scale;
  const sy = y / scale;
  const ix = Math.floor(sx);
  const iy = Math.floor(sy);
  const fx = smoothstep(sx - ix);
  const fy = smoothstep(sy - iy);

  const v00 = hash2D(ix, iy, seed);
  const v10 = hash2D(ix + 1, iy, seed);
  const v01 = hash2D(ix, iy + 1, seed);
  const v11 = hash2D(ix + 1, iy + 1, seed);

  const nx0 = v00 + (v10 - v00) * fx;
  const nx1 = v01 + (v11 - v01) * fx;
  return nx0 + (nx1 - nx0) * fy;
}

function fieldValue(x: number, y: number): number {
  return (
    valueNoise2D(x, y, 260, 11) * 0.65 +
    valueNoise2D(x, y, 120, 37) * 0.25 +
    valueNoise2D(x, y, 55, 73) * 0.1
  );
}

function edgeWeight(x: number, y: number): number {
  const dx = (x - 720) / 720;
  const dy = (y - 450) / 450;
  const d = Math.max(Math.abs(dx) * 1.05, Math.abs(dy) * 0.6);
  const raw = (d - 0.35) / 0.5;
  return Math.max(0, Math.min(1, raw));
}

function interp(v1: number, v2: number, level: number): number {
  const denom = v2 - v1;
  if (Math.abs(denom) < 1e-6) return 0.5;
  return Math.max(0, Math.min(1, (level - v1) / denom));
}

export function buildContourDataUrl(): string {
  const W = 1440;
  const H = 900;
  const step = 12;
  const cols = W / step; // 120
  const rows = H / step; // 75

  // Sample field once
  const grid = new Float32Array((cols + 1) * (rows + 1));
  for (let r = 0; r <= rows; r++) {
    const y = r * step;
    for (let c = 0; c <= cols; c++) {
      grid[r * (cols + 1) + c] = fieldValue(c * step, y);
    }
  }

  const paths: [string[], string[], string[], string[]] = [[], [], [], []];

  // Marching squares lookup table for edge pairs per case 0..15
  // Edges: 0 = top (0-1), 1 = right (1-2), 2 = bottom (2-3), 3 = left (3-0)
  const TABLE: Record<number, Array<[number, number]>> = {
    1: [[3, 2]],
    2: [[2, 1]],
    3: [[3, 1]],
    4: [[0, 1]],
    5: [
      [3, 0],
      [2, 1],
    ],
    6: [[0, 2]],
    7: [[3, 0]],
    8: [[0, 3]],
    9: [[0, 2]],
    10: [
      [0, 1],
      [3, 2],
    ],
    11: [[0, 1]],
    12: [[1, 3]],
    13: [[1, 2]],
    14: [[2, 3]],
  };

  for (let iso = 0.3; iso <= 0.8001; iso += 0.03) {
    for (let r = 0; r < rows; r++) {
      const y0 = r * step;
      const y1 = y0 + step;
      for (let c = 0; c < cols; c++) {
        const x0 = c * step;
        const x1 = x0 + step;

        const v0 = grid[r * (cols + 1) + c]; // top-left
        const v1 = grid[r * (cols + 1) + c + 1]; // top-right
        const v2 = grid[(r + 1) * (cols + 1) + c + 1]; // bottom-right
        const v3 = grid[(r + 1) * (cols + 1) + c]; // bottom-left

        let mask = 0;
        if (v0 >= iso) mask |= 8;
        if (v1 >= iso) mask |= 4;
        if (v2 >= iso) mask |= 2;
        if (v3 >= iso) mask |= 1;

        if (mask === 0 || mask === 15) continue;

        const pairs = TABLE[mask];
        if (!pairs) continue;

        const edgePoint = (e: number): [number, number] => {
          switch (e) {
            case 0:
              return [x0 + interp(v0, v1, iso) * step, y0];
            case 1:
              return [x1, y0 + interp(v1, v2, iso) * step];
            case 2:
              return [x0 + interp(v3, v2, iso) * step, y1];
            default:
              return [x0, y0 + interp(v0, v3, iso) * step];
          }
        };

        for (let p = 0; p < pairs.length; p++) {
          const [eA, eB] = pairs[p];
          const [ax, ay] = edgePoint(eA);
          const [bx, by] = edgePoint(eB);
          const mx = (ax + bx) * 0.5;
          const my = (ay + by) * 0.5;
          const w = edgeWeight(mx, my);
          if (w <= 0.05) continue;

          // Bin into 4 density/opacity groups toward edges
          let group = 0;
          if (w >= 0.72) group = 3;
          else if (w >= 0.48) group = 2;
          else if (w >= 0.24) group = 1;

          // Keep sparser contours in lighter outer bands, full density near outer edge
          if (group === 0 && Math.round(iso * 100) % 6 !== 0) continue;
          if (group === 1 && Math.round(iso * 100) % 2 === 1 && w < 0.34) continue;

          paths[group].push(
            `M${ax.toFixed(1)} ${ay.toFixed(1)}L${bx.toFixed(1)} ${by.toFixed(1)}`
          );
        }
      }
    }
  }

  const opacities = ['.18', '.36', '.55', '.75'];
  const groupsXml = paths
    .map((segs, idx) =>
      segs.length
        ? `<g stroke-opacity="${opacities[idx]}"><path d="${segs.join('')}"/></g>`
        : ''
    )
    .join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 900" preserveAspectRatio="none"><g fill="none" stroke="#9AA0A6" stroke-width="1" stroke-linecap="round">${groupsXml}</g></svg>`;
  return `data:image/svg+xml;base64,${btoa(svg)}`;
}
