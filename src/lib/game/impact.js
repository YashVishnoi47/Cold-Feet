import { oval, path, star } from "./shapes";
import { variants } from "./constants";

const quips = {
  hole:["I found the basement.", "Shortcut. Probably.", "Great. A walk-in freezer.", "I meant to do that.", "Ground floor, please."],
  crash:["Some assembly required.", "Nailed the dismount.", "That was my good carrot.", "Totally stuck the landing.", "I’m fine. All 83 pieces."],
};

export function breakup(g,hole){
  const lines=quips[hole?"hole":"crash"].filter(line=>line!==g.message);
  g.message=lines[Math.floor(Math.random()*lines.length)];
  if(hole) return;
  const force=g.speed/505;
  g.debris=Array.from({length:Math.round(48+force*27)},(_,i)=>{
    const angle=Math.random()*Math.PI*2;
    const velocity=(65+Math.random()*220)*force;
    const special=i<7;
    return {
      x:0,y:-g.y-42-Math.random()*25,
      vx:Math.cos(angle)*velocity+force*32,
      vy:Math.sin(angle)*velocity-(special?215:100)*force,
      spin:(Math.random()-.5)*17,angle,
      size:1+Math.random()*(i%5?4:10),life:special?2:.48+Math.random()*.68,
    };
  });
}

export function scatter(g,dt){
  for(const s of g.debris){
    s.life-=dt;
    s.x+=s.vx*dt;
    s.vy+=840*dt;
    s.y+=s.vy*dt;
    s.angle+=s.spin*dt;
    if(s.y>0){
      s.y=0;s.vy*=-.32;s.vx*=.68;s.spin*=.58;
    }
  }
}

export function drawImpact(c,g){
  c.save();
  c.translate(g.x,0);
  if(g.death<.32){
    const t=g.death/.32;
    c.globalAlpha=1-t;
    star(c,"#ffffffda",0,-g.y-45,18+t*g.speed*.19,13);
  }
  g.debris.forEach((s,i)=>{
    if(s.life<=0) return;
    c.save();
    c.globalAlpha=Math.min(1,s.life*3);
    c.translate(s.x,s.y);
    c.rotate(s.angle);
    if(i===0) path(c,"#ff8120",[-10,-4,15,0,-10,5]);
    else if(i===1) path(c,variants[g.variant].scarf,[-15,-5,-2,3,14,-4],8);
    else if(i===2||i===3) path(c,"#733d27",[-15,0,12,0,17,-5,12,0,19,2],3);
    else if(i<7) oval(c,"#18334c",0,0,3);
    else {
      oval(c,"#b8e4fb",0,1,s.size);
      oval(c,"white",0,-1,s.size*.94);
    }
    c.restore();
  });
  c.restore();
}
