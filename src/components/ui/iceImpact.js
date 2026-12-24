const TAU = Math.PI * 2;
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const CRACKS = {
  low: { rays: 6, rings: [0.2, 0.45] },
  medium: { rays: 8, rings: [0.16, 0.32, 0.55] },
  high: { rays: 11, rings: [0.12, 0.25, 0.42, 0.65] },
};

const FALL_PAD_X = 132;
const FALL_PAD_TOP = 100;
const FALL_PAD_BOTTOM = 280;

function buildCrack(w, h, ox, oy, density) {
  const reach = Math.hypot(Math.max(ox, w - ox), Math.max(oy, h - oy));
  const { rays, rings } = CRACKS[density] || CRACKS.medium;
  const slice = TAU / rays;
  const base = rand(0, TAU);
  const angles = [];
  const lens = [];
  let d = "";

  for (let j = 0; j < rays; j++) {
    const a0 = base + j * slice + rand(-0.25, 0.25) * slice;
    const len = reach * rand(0.55, 1.15);
    angles.push(a0);
    lens.push(len);
    const steps = Math.max(3, Math.round(len / 14));
    const step = len / steps;
    let ang = a0;
    let x = ox;
    let y = oy;
    d += `M${ox.toFixed(1)} ${oy.toFixed(1)}`;
    for (let s = 1; s <= steps; s++) {
      ang += rand(-0.18, 0.18);
      x += Math.cos(ang) * step;
      y += Math.sin(ang) * step;
      d += `L${x.toFixed(1)} ${y.toFixed(1)}`;
      if (s > 1 && s < steps && Math.random() < 0.28) {
        const ba = ang + (Math.random() < 0.5 ? -1 : 1) * rand(0.5, 1);
        const bl = step * rand(1.2, 3);
        d += `M${x.toFixed(1)} ${y.toFixed(1)}L${(x + Math.cos(ba) * bl).toFixed(1)} ${(y + Math.sin(ba) * bl).toFixed(1)}M${x.toFixed(1)} ${y.toFixed(1)}`;
      }
    }
  }

  rings.forEach((t) => {
    const r = reach * t;
    for (let j = 0; j < rays; j++) {
      const j2 = (j + 1) % rays;
      if (lens[j] < r || lens[j2] < r || Math.random() < 0.35) continue;
      let a1 = angles[j];
      let a2 = angles[j2];
      if (a2 < a1) a2 += TAU;
      let first = true;
      for (let k = 0; k <= 3; k++) {
        const a = a1 + ((a2 - a1) * k) / 3;
        const rr = r * rand(0.92, 1.08);
        d += `${first ? "M" : "L"}${(ox + Math.cos(a) * rr).toFixed(1)} ${(oy + Math.sin(a) * rr).toFixed(1)}`;
        first = false;
      }
    }
  });

  return { d, reach };
}

// Falling ice: chips, dust, drifting flakes and glints. One shared canvas, loop sleeps when idle.
function emitIce(canvas, store, o) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (!store.raf) {
    canvas.style.left = `${-FALL_PAD_X}px`;
    canvas.style.top = `${-FALL_PAD_TOP}px`;
    canvas.style.width = `${o.w + FALL_PAD_X * 2}px`;
    canvas.style.height = `${o.h + FALL_PAD_TOP + FALL_PAD_BOTTOM}px`;
    canvas.width = Math.round((o.w + FALL_PAD_X * 2) * dpr);
    canvas.height = Math.round((o.h + FALL_PAD_TOP + FALL_PAD_BOTTOM) * dpr);
  }
  store.dpr = dpr;
  store.gravity = 520 * o.gravity;

  const list = store.list;
  for (let i = 0; i < o.count; i++) {
    const x = clamp(o.ox + (Math.random() - 0.5) * Math.random() * o.w * 0.9, 3, o.w - 3);
    const y = clamp(o.oy + (Math.random() - 0.5) * o.h * 0.7, 2, o.h - 2);
    const roll = Math.random();
    const type = roll < 0.26 ? 0 : roll < 0.8 ? 1 : roll < 0.92 ? 2 : 3;
    list.push({
      x: x + FALL_PAD_X,
      y: y + FALL_PAD_TOP,
      vx: rand(-150, 150) + (x - o.ox) * 1.25,
      vy: rand(-310, 45),
      rot: rand(0, TAU),
      vr: rand(-15, 15),
      s: type === 0 ? rand(1, 2.4) : type === 1 ? rand(3.5, 9) : type === 2 ? rand(3.5, 5.5) : rand(3.5, 6.5),
      life: rand(.52, .95),
      age: -rand(.04, .15),
      type,
      color: o.colors[(Math.random() * o.colors.length) | 0],
      tw: rand(0, TAU),
    });
  }

  if (store.raf) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    list.length = 0;
    return;
  }
  store.last = performance.now();
  const frame = (now) => {
    const dt = Math.min((now - store.last) / 1000, 0.034);
    store.last = now;
    const k = store.dpr;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const damp = Math.exp(-1.4 * dt);

    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i];
      p.age += dt;
      if (p.age >= p.life) {
        list[i] = list[list.length - 1];
        list.pop();
        continue;
      }
      if (p.age < 0) continue;

      const flake = p.type === 2;
      p.vx *= damp;
      p.vy += store.gravity * (flake ? 0.4 : 1) * dt;
      p.x += p.vx * dt + (flake ? Math.sin(p.age * 5 + p.tw) * 18 * dt : 0);
      p.y += p.vy * dt;
      p.rot += p.vr * dt;

      const t = p.age / p.life;
      const alpha = t < 0.55 ? 1 : 1 - (t - 0.55) / 0.45;
      const c = Math.cos(p.rot) * k;
      const s = Math.sin(p.rot) * k;
      ctx.setTransform(c, s, -s, c, p.x * k, p.y * k);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;

      if (p.type === 0) {
        ctx.beginPath();
        ctx.arc(0, 0, p.s, 0, TAU);
        ctx.fill();
      } else if (p.type === 1) {
        ctx.beginPath();
        ctx.moveTo(p.s, 0);
        ctx.lineTo(-p.s * 0.7, p.s * 0.8);
        ctx.lineTo(-p.s * 0.5, -p.s * 0.9);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#ffb0ac";
        ctx.lineWidth = 0.8;
        ctx.stroke();
      } else if (flake) {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        for (let a = 0; a < 3; a++) {
          const ca = Math.cos((a * Math.PI) / 3) * p.s;
          const sa = Math.sin((a * Math.PI) / 3) * p.s;
          ctx.moveTo(ca, sa);
          ctx.lineTo(-ca, -sa);
        }
        ctx.stroke();
      } else {
        ctx.globalAlpha = alpha * (0.55 + 0.45 * Math.sin(p.age * 22 + p.tw));
        const r = p.s;
        const n = r * 0.22;
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.lineTo(n, -n);
        ctx.lineTo(r, 0);
        ctx.lineTo(n, n);
        ctx.lineTo(0, r);
        ctx.lineTo(-n, n);
        ctx.lineTo(-r, 0);
        ctx.lineTo(-n, -n);
        ctx.closePath();
        ctx.fill();
      }
    }

    if (list.length) {
      store.raf = requestAnimationFrame(frame);
    } else {
      store.raf = 0;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };
  store.raf = requestAnimationFrame(frame);
}


// Shared edges keep the pieces fitted together until the impact pushes them apart.
function splitIce(layer,w,h,ox,oy){
  const rim=[];
  const corners=[[0,0],[w,0],[w,h],[0,h]];
  for(let i=0;i<4;i++){
    const [x,y]=corners[i], [nextX,nextY]=corners[(i+1)%4];
    const n=i%2?2:5;
    for(let j=0;j<n;j++){
      const f=j?(j+rand(-.32,.32))/n:0;
      rim.push([x+(nextX-x)*f,y+(nextY-y)*f]);
    }
  }
  const ring=rim.map(([x,y])=>{
    const t=rand(.32,.68);
    return [ox+(x-ox)*t,oy+(y-oy)*t];
  });

  function shard(points,inner){
    const cx=points.reduce((sum,p)=>sum+p[0],0)/points.length;
    const cy=points.reduce((sum,p)=>sum+p[1],0)/points.length;
    const angle=Math.atan2(cy-oy,cx-ox);
    const vx=Math.cos(angle)*rand(36,82)+(cx-ox)*.27;
    const vy=Math.sin(angle)*rand(36,95)-rand(24,76);
    const spin=rand(-68,68);
    const piece=document.createElement("i");
    piece.className="iceShard";
    piece.style.clipPath="polygon("+points.map(([x,y])=>x+"px "+y+"px").join(",")+")";
    piece.style.transformOrigin=cx+"px "+cy+"px";
    piece.style.setProperty("--cut",rand(15,165)+"deg");
    layer.appendChild(piece);
    piece.animate([0,.12,.28,.5,.76,1].map(t=>({
      offset:t,
      transform:"translate("+vx*t+"px,"+(vy*t+148*t*t)+"px) rotate("+spin*t+"deg) scale("+(1-.65*t*t)+")",
      opacity:Math.min(1,(1-t)*1.8)
    })),{delay:(inner?116:146)+rand(0,38),duration:rand(385,570),fill:"forwards"});
  }
  rim.forEach((point,i)=>{
    const next=(i+1)%rim.length;
    shard([[ox,oy],ring[i],ring[next]],true);
    shard([ring[i],point,rim[next],ring[next]],false);
  });
}

function jolt(element){
  element.animate([
    "none","translateX(-5px) rotate(-1.8deg) scale(.94)",
    "translateX(5px) rotate(1.5deg) scale(1.025)",
    "translateX(-3px) rotate(-1deg)","translateX(2px) rotate(.65deg)",
    "translateX(-1px)","none"
  ].map(transform=>({transform})),{duration:215,easing:"ease-out"});
}

// Keep the impact alive after the lobby or pause overlay unmounts.
export function iceImpact(button,clientX,clientY){
  const {width:w,height:h,left,top}=button.getBoundingClientRect();
  const ox=clientX==null?w/2:clientX-left;
  const oy=clientY==null?h/2:clientY-top;
  const {d,reach}=buildCrack(w,h,ox,oy,"high");
  const layer=document.createElement("div");
  layer.className="iceImpact";
  Object.assign(layer.style,{left:left+"px",top:top+"px",width:w+"px",height:h+"px",
    borderRadius:getComputedStyle(button).borderRadius});
  layer.style.setProperty("--impact",ox+"px "+oy+"px");
  layer.style.setProperty("--reach",reach+"px");
  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
  const path=document.createElementNS(svg.namespaceURI,"path");
  path.setAttribute("d",d);
  svg.appendChild(path);
  layer.appendChild(svg);
  document.body.appendChild(layer);
  if(!matchMedia("(prefers-reduced-motion: reduce)").matches){
    jolt(button);
    jolt(layer);
    splitIce(layer,w,h,ox,oy);
    const canvas=document.createElement("canvas");
    layer.appendChild(canvas);
    emitIce(canvas,{list:[]},{w,h,ox,oy,gravity:1.95,count:40,
      colors:["#8a2139","#ac3546","#d95261","#f08888"]});
  }
  setTimeout(()=>layer.remove(),1250);
}
