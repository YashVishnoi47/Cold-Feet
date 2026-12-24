import { box, oval, path, star } from "./shapes";

const red="#c52036", gold="#ffcb50", cream="#fff8e1", dark="#552b25";
const duration=6.8;

// A scenery event on the run clock. Pausing also freezes the team and its trail.
export function updateSleigh(g){
  if(g.time>g.santaAt+duration) g.santaAt=g.time+19+Math.random()*13;
  g.flight=(g.time-g.santaAt)/duration;
}

function reindeer(c,x,y,phase,lead){
  c.save();
  c.translate(x,y);
  const fur=lead?"#93401f":"#844329";
  for(const d of [-1,1]){
    for(const side of [-1,1]){
      const hip=d*9, swing=Math.sin(phase+side*1.3)*d;
      const knee=hip+5*d+6*swing,ankle=knee+5*d+3*swing;
      const height=8-4*swing;
      path(c,side===1?fur:dark,[hip,1,knee,height,ankle,height+4],3);
      path(c,dark,[ankle,height+4,ankle+2*d,height+4],3.5);
    }
  }
  oval(c,cream,-14,-4,6,3,.65);
  oval(c,fur,0,0,15,7);
  oval(c,"#e5ac6c",2,4,10,3);
  path(c,fur,[9,0,15,-12],9);
  path(c,cream,[13,0,17,-10],3);
  for(const offset of [-3,2]){
    const a=12+offset;
    path(c,dark,[a+2,-15,a,-23,a-6,-27,a-7,-32],2);
    path(c,dark,[a,-23,a+1,-30],2);
    path(c,dark,[a-4,-26,a-9,-25],2);
  }
  oval(c,fur,10,-18,6,2.5,.55);
  oval(c,fur,17,-14,8,7);
  oval(c,"#f4ce9a",23,-12,6,3.7);
  oval(c,"#281c21",19,-16,1.55);
  oval(c,cream,19.5,-16.5,.56);
  if(lead){
    oval(c,"#ff573585",29,-13,6+Math.sin(phase));
    oval(c,"#ff2035",29,-13,3.6);
    oval(c,cream,30,-14,1);
  }else oval(c,dark,28,-13,2.5);
  path(c,red,[8,-9,17,-5],3);
  oval(c,gold,15,-3,2.3);
  c.restore();
}

function sleigh(c,t){
  // Runners, sack and parcels
  path(c,gold,[-38,14,36,14,43,11,45,6,42,4],3);
  for(const x of [-26,24]) path(c,dark,[x,5,x+3,13],3);
  oval(c,"#17644d",-24,-12,18,19,-.45);
  path(c,"#267b53",[-30,-23,-45,-35,-25,-36]);
  path(c,gold,[-38,-26,-30,-31],2);
  box(c,"#bc233c",-26,-38,15,14,1);
  box(c,gold,-20,-38,3,14);
  box(c,gold,-26,-34,15,3);
  // Santa waves toward the trail.
  oval(c,red,5,-13,16,18);
  c.save();
  c.translate(-2,-21);
  c.rotate(.33*Math.sin(t*7)-.46);
  path(c,red,[0,0,0,-14],8);
  oval(c,cream,0,-14,5,2.4);
  oval(c,"#1a5c46",0,-19,4,5);
  oval(c,"#1a5c46",3,-18,2,3);
  c.restore();
  oval(c,cream,8,-32,12,12);
  oval(c,"#f5a671",11,-34,9,7);
  oval(c,cream,11,-25,10,8);
  oval(c,cream,13,-21,6,7,-.45);
  oval(c,dark,13,-35,1.4);
  oval(c,"#f58562",19,-32,3,2.4);
  path(c,red,[-3,-40,2,-49,-11,-45,1,-55,13,-51,19,-39]);
  oval(c,cream,8,-41,13,3.5);
  oval(c,cream,-11,-45,3.8);
  path(c,red,[13,-19,26,-14],7);
  oval(c,cream,25,-14,3);
  oval(c,"#13513e",29,-14,3.8);
  path(c,"#84142e",[-44,-23,-24,-7,28,-7,42,-14,32,8,-27,8]);
  path(c,red,[-39,-20,-22,-8,33,-8,26,3,-25,3]);
  path(c,gold,[-45,-23,-24,-8,30,-8,42,-15],3);
  star(c,gold,0,-1,6,5);
}

export function drawSleigh(c,g,w){
  const u=g.flight;
  if(g.mode==="menu" || u<0 || u>=1) return;
  const scale=Math.min(1.25,w/490);
  const start=w+245*scale;
  const x=start-u*(start+185*scale);
  const t=g.time;
  c.save();
  c.translate(x,215+42*Math.sin(u*6.28)+4*Math.sin(t*3));
  c.scale(-scale,scale);
  c.rotate(.085*Math.cos(u*6.28));
  for(let i=0;i<35;i++){
    const age=(i/35+t*.64)%1;
    c.globalAlpha=1-age;
    const dx=-29-155*age,dy=9+age*22*Math.sin(i*17)+5*Math.sin(age*6);
    oval(c,"#ffdb6b77",dx,dy,3.4);
    star(c,i%3?cream:gold,dx,dy,2+3*Math.abs(Math.sin(i+t*5)));
  }
  c.globalAlpha=1;
  let px=29,py=-14;
  for(let i=0;i<3;i++){
    const phase=t*9-i*1.45;
    const dx=75+i*55,dy=-10-i*6+Math.sin(phase)*3;
    c.beginPath();
    c.moveTo(px,py);
    c.quadraticCurveTo((px+dx)/2,py+9,dx+9,dy-6);
    c.strokeStyle=dark;c.lineWidth=1.6;c.stroke();
    reindeer(c,dx,dy,phase,i===2);
    px=dx+10;py=dy-6;
  }
  sleigh(c,t);
  c.restore();
}
