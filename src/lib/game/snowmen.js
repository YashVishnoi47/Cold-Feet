import { variants } from "./constants";
import { box, oval, path, star } from "./shapes";

const ink = "#142c48", white = "#fff", red = "#ec293d", gold = "#ffbd29";

function snow(c, x, y, r) {
  const g = c.createRadialGradient(x-6,y-9,5,x,y,r);
  g.addColorStop(0,white);
  g.addColorStop(.51,"#f5fcff");
  g.addColorStop(.84,"#d9efff");
  g.addColorStop(1,"#b1ddf5");
  oval(c,"#5895bb",x,y,r+1);
  oval(c,g,x,y,r);
  for(let i=0;i<36;i++){
    const a=i*2.4,dist=r*Math.sqrt((i+.5)/36);
    oval(c,i%3?"#ffffffaf":"#77b2d32b",x+Math.cos(a)*dist,y+Math.sin(a)*dist,.38+i%4*.08);
  }
}

function hat(c, id) {
  c.save();
  c.rotate(-.1);
  if (id === 0 || id === 4) {
    const gent = id === 4;
    box(c,ink,-17,-39,34,24,gent ? 13 : 3);
    box(c,"#344965",-14,-37,6,14,3);
    box(c,gent ? "#a22b55" : red,-17,-25,34,7);
    box(c,ink,-24,-20,48,6,3);
    if (!gent) {
      oval(c,"#078967",-19,-27,4,8,-.55);
      oval(c,"#0cbf74",-11,-27,3,7,.7);
      for (const x of [-19,-13,-16]) oval(c,red,x,x===-16?-19:-23,3.3);
    }
  } else if (id === 1) {
    c.fillStyle=red;
    c.beginPath();
    c.moveTo(-21,-14);
    c.bezierCurveTo(-22,-41,21,-52,29,-20);
    c.lineTo(16,-26);
    c.lineTo(20,-14);
    c.fill();
    snow(c,29,-19,6);
    box(c,"#cee8f8",-24,-23,48,12,6);
    box(c,white,-24,-23,48,9,5);
  } else if (id === 2) {
    c.save();c.beginPath();c.rect(-24,-40,48,25);c.clip();
    oval(c,"#009998",0,-15,22,20);
    c.restore();
    snow(c,0,-36,7);
    box(c,"#fff0c6",-24,-21,48,10,5);
    for(let x=-18;x<=18;x+=6) path(c,"#e2c69a",[x,-19,x,-13],2);
    for(const x of [-22,22]){
      oval(c,"#12536b",x,-3,7,12);
      oval(c,"#11c4b6",x-1,-4,5,9);
    }
  } else {
    box(c,ink,-24,-20,48,9,4);
    for(const x of [-11,11]){
      box(c,ink,x-11,-26,22,16,6);
      box(c,"#289be6",x-9,-24,18,12,4);
      path(c,"#98fafa",[x-7,-16,x-2,-22,x+4,-22,x-3,-14]);
    }
  }
  c.restore();
}

export function moveScarf(g, dt) {
  let y = 0;
  g.tail.forEach((s,i)=>{
    const target = y + 1.4 + Math.sin(g.time*16-i*.9)*2 + g.vy*.006;
    s.v += ((target-s.y)*270-s.v*23)*dt;
    s.y += s.v*dt;
    y = s.y;
  });
}

export function snowman(c,id,g,portraitTime=0) {
  const t=g?.clock??portraitTime;
  const beat=t*(1.8+id*.21)+id*1.57;
  const blink=(t+id*.8)%(3.5+id*.18);
  const looking=g?.flight>.28 && g.flight<.72?Math.sin((g.flight-.28)*Math.PI/.44):0;
  const scarf = variants[id].scarf;
  const step = g ? Math.cos(g.phase) : 0;
  const tuck = g?.y > 0;
  c.save();
  if(!g) c.translate(0,1.6*Math.sin(beat));
  if(g) {
    const points=[-10,-43];
    g.tail.forEach((s,i)=>points.push(-18-i*6,-43+s.y));
    path(c,scarf,points,10);
    path(c,"#ffffff60",points.slice(-6,-2),4);
  }
  if(id===3) box(c,"#235481",-34,-44,21,34,7);
  for(const d of [-1,1]){
    const swing=step*d;
    const lift=g?Math.max(0,-Math.sin(g.phase)*d):0;
    const x=tuck?d*14:step*17*d;
    const y=tuck?-10-d*4:-4-12*lift;
    const tilt=tuck?-.48*d:lift*.64-swing*.16;
    oval(c,"#6ea5ca",x,y,11,6,tilt);
    oval(c,"#f8fdff",x,y-1.6,10,5,tilt);
    const reach=tuck?d*32:d*19-swing*19;
    const wave=d===-1&&!tuck&&!g?.duck?looking:0;
    const ax=reach*(1-wave)-wave*31, ay=tuck?-46-d*11:-30-Math.abs(swing)*9+d*3-wave*(26+Math.sin(t*14)*6);
    const elbow=d*23-swing*8;
    path(c,"#603924",[d*14,-30,elbow,-23,ax,ay,ax+d*6,ay-6],4);
    path(c,"#935837",[ax,ay,ax+d*8,ay+1],3);
    oval(c,"#fff",ax+d*6,ay-7,2);
  }
  if(g) c.translate(0,g.duck?0:tuck?-1:-Math.abs(Math.sin(g.phase))*3.5);
  snow(c,0,-24,23);
  for(const y of [-32,-23,-14]) oval(c,id===4?gold:ink,4,y,2.8);
  if(id===1){
    box(c,ink,-23,-25,46,9,3);
    box(c,gold,-3,-26,14,11,2);
    box(c,ink,0,-23,8,5);
  }
  oval(c,"#5487b935",0,-39,18,4);
  c.translate(2,-63);
  c.rotate(g?(tuck?-g.vy*.00023:step*.048-looking*.26):.09*Math.sin(beat*.7));
  if(id===3){
    oval(c,"#2887d6",0,-2,29);
    for(let i=0;i<20;i++) oval(c,"#a9edff",24*Math.cos(i*.314),24*Math.sin(i*.314),5);
  }
  snow(c,0,0,22);
  for(const x of [-9,11]){
    oval(c,id===1?"#ff9595":"#ffb9b1",x*1.46,5,4,2.6);
    if(g?.hole) oval(c,ink,x,-3,4,4.7);
    else if(blink<.14) path(c,ink,[x-3,-3,x+3,-3],2);
    else {
      const offset=g?1:Math.sin(beat*.52)*1.6;
      oval(c,ink,x+offset,-3-looking,3.1,4);
      oval(c,white,x+offset-1,-4-looking,1);
    }
  }
  const smile=[];
  for(let i=-3;!g?.hole && i<=3;i++) {
    const x=1+i*3,y=12-i*i*(.54+.085*Math.sin(beat));
    if(id===2) smile.push(x,y);
    else oval(c,ink,x,y,1.15);
  }
  if(smile.length) path(c,ink,smile,2);
  if(g?.hole) oval(c,ink,2,11,6,4);
  path(c,"#ff771b",[1,-2,17,2,1,6]);
  oval(c,"#ff8c21",1,2,3.5,4);
  path(c,"#c45716",[6,0,5,2,7,2],.8);
  hat(c,id);
  if(id===4){
    c.strokeStyle=gold;
    c.lineWidth=1.6;
    c.beginPath(); c.arc(11,-3,7,0,Math.PI*2); c.stroke();
    path(c,gold,[17,1,20,14],1);
    star(c,white,16,-8,5);
  }
  box(c,scarf,-24,16,47,12,6);
  box(c,"#ffffff40",-20,17,36,3,2);
  for(let i=-16;i<20;i+=6) path(c,"#50183122",[i,21,i-2,26],2);
  box(c,scarf,-18,22,11,16,4);
  if(id===4){
    for(const d of [-1,1]){
      path(c,white,[0,23,13*d,16,13*d,30]);
      path(c,red,[7*d,21,9*d,26],3);
    }
    oval(c,red,0,23,4);
  }
  c.restore();
}
