export function oval(c, color, x, y, w, h = w, angle = 0) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, w, h, angle, 0, Math.PI * 2);
  c.fill();
}

export function box(c, color, x, y, w, h, r = 0) {
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}

export function path(c, color, points, width = 0) {
  c.beginPath();
  c.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i+1]);
  if (width) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineJoin = c.lineCap = "round";
    c.stroke();
  } else {
    c.fillStyle = color;
    c.fill();
  }
}

export function star(c, color, x, y, r, n = 4) {
  const p = [];
  for (let i = 0; i < n * 2; i++) {
    const a = Math.PI * i / n, d = i % 2 ? r * .38 : r;
    p.push(x + Math.sin(a) * d, y - Math.cos(a) * d);
  }
  path(c, color, p);
}
