import { showcase, updateShowcase } from "./showcase";
import { updateSleigh } from "./santa";
import { challenge, choices } from "./settings";
import { rank, pace, spawn } from "./difficulty";
import { breakup, scatter } from "./impact";
import { physics as p } from "./constants";
import { moveScarf } from "./snowmen";
import { preferences, save } from "./storage";

const rand = Math.random;

function run() {
  return {
    show:showcase(), santaAt:1.25, flight:-1, score:0, distance:0, time:0, y:0, vy:0, phase:0, impact:0, duck:false,
    held:false, down:false, slide:0, buffer:0, grace:p.grace, death:0,
    debris:[], hole:false, lastKind:null, lastAir:false, record:false, objects:[], prints:[], dust:[], next:1.55, steps:0,
    tail:Array.from({length:7},()=>({y:0,v:0})),
  };
}

export function createGame(sound, notify) {
  const g = {
    ...preferences(), ...run(), sound, notify, mode:"menu", clock:0, scroll:0, sky:0,
    flakes:Array.from({length:300},(_,i)=>({
      x:rand(),y:rand(),z:i%3,r:.55+rand(),seed:rand()*6.28,
    })),
  };
  return g;
}

export function resize(g,w,h){
  const scale=Math.min(h/690,w/540);
  const x=w/scale*(w<h?.18:.265);
  for(const item of [...g.objects,...g.prints,...g.dust]) item.x+=x-g.x;
  Object.assign(g,{w,h,scale,x,ground:h*.745,width:w/scale});
}

export function status(g){
  return {mode:g.mode,variant:g.variant,best:g.best,score:g.score,
    music:g.music,sfx:g.sfx,record:g.record,settings:g.settings,level:rank(challenge(g)),speed:pace(challenge(g)).toFixed(2),
    message:g.message,hole:g.hole};
}

export function action(g,key,value){
  const play=g.mode==="play";
  if(key==="start" && (["menu","over"].includes(g.mode)||(g.mode==="crash"&&g.death>.65))){
    const turn=g.show.angle+(g.show.move==="spin"?2*Math.PI*g.show.elapsed**2*(3-2*g.show.elapsed):0);
    Object.assign(g,run(),{mode:"play",fromLobby:g.mode==="menu",entryYaw:Math.atan2(Math.sin(turn),Math.cos(turn))});
    g.sound.fx("start");
  }else if(key==="pause" && (play||g.mode==="paused")){
    g.mode=play?"paused":"play";
    g.down=g.held=false;
    g.slide=g.buffer=0;
  }else if(key==="lobby" && ["over","paused"].includes(g.mode)){
    Object.assign(g,run(),{mode:"menu",sky:0});
  }else if(g.mode==="menu" && Object.hasOwn(choices,key)){
    g.settings={...g.settings,[key]:value};
    save(g);
    g.sound.fx("variant");
  }else if(key==="variant" || key==="music" || key==="sfx"){
    if(key==="variant") g.show=showcase();
    g[key]=key==="variant"?value:!g[key];
    save(g);
  }else if(play){
    if(key==="jump"){
      g.held=value;
      if(value) g.buffer=p.buffer;
    }
    if(key==="down") g.down=value;
    if(key==="swipe") g.slide=.52;
    return;
  }else return;
  g.sound.sync(g);
  if(["variant","music","sfx","pause"].includes(key)) g.sound.fx(key);
  g.notify(status(g));
}

function spray(g,count,power,both=false){
  const cap=g.w<600?68:130;
  for(let i=0;i<count && g.dust.length<cap;i++){
    const puff=i%4===0,life=.18+rand()*.32;
    g.dust.push({x:g.x-10+rand()*12,y:0,life,max:life,puff,
      r:puff?5+rand()*7:1+rand()*3,
      vx:(both&&i%2?1:-1)*(40+rand()*150)*power,vy:(35+rand()*110)*power});
  }
}

function crash(g,hole){
  g.mode="crash";
  g.hole=hole;
  g.duck=false;
  g.impact=0;
  g.record=g.score>g.best;
  g.best=Math.max(g.best,g.score);
  save(g);
  g.sound.sync(g);
  g.sound.fx(hole?"plunge":"crash");
  breakup(g,hole);
  g.notify(status(g));
}

function simulate(g,dt){
  if(g.mode==="paused") return;
  g.clock+=dt;
  if(g.mode==="menu") updateShowcase(g.show,dt);
  const play=g.mode==="play";
  g.speed=Math.min(505,g.width*.61)*pace(challenge(g));
  const dx=dt*(play?g.speed:g.mode==="menu"?32:0);
  g.scroll+=dx*g.scale/g.h;
  const gust=g.settings.breeze===2?1.7+Math.sin(g.clock*2)*.6:0;
  const wind=g.settings.breeze===1?-.16:(play?g.speed/600:.08)+gust+(g.settings.weather===2?1.4:0);
  for(let i=0;i<g.count;i++){
    const f=g.flakes[i];
    f.x=(f.x+1+dt*(Math.sin(g.clock+f.seed)*10-7-wind*44)*(1+f.z*.6)/g.w)%1;
    f.y=(f.y+dt*(g.settings.weather===2?1.65:1)*(14+f.z*22)*f.r/g.h)%1;
  }
  for(const s of g.dust){
    s.life-=dt;s.x+=s.vx*dt-dx*.6;s.y+=s.vy*dt;s.vy-=365*dt;
  }
  g.dust=g.dust.filter(s=>s.life>0 && s.y>-5);
  if(g.mode==="crash"){
    g.death+=dt;
    scatter(g,dt);
    if(g.death>(g.hole?2.14:1.95)){
      g.mode="over";
      g.sound.sync(g);
      if(g.record) g.sound.fx("record");
      g.notify(status(g));
    }
  }
  if(!play) return;
  g.time+=dt;
  updateSleigh(g);
  g.distance+=dx;
  const score=Math.floor(g.distance/32);
  if(score!==g.score){
    g.score=score;
    if(score%100===0) g.sound.fx("bell");
    g.notify(status(g));
  }
  g.sky=(g.sky+dx/9600)%3;
  g.next-=dt;
  if(g.next<=0) spawn(g);
  for(const o of g.objects){
    o.x-=dx;
    if(o.air) o.bottom=53+5*Math.sin(g.time*4);
  }
  g.objects=g.objects.filter(o=>o.x>-o.w);
  for(const mark of g.prints) mark.x-=dx;
  g.prints=g.prints.filter(m=>m.x>-20);
  const gap=g.objects.some(o=>o.kind==="hole"&&Math.abs(g.x-o.x)<o.w*.5-6);
  if(!gap && g.y===0) g.grace=p.grace;
  else g.grace-=dt;
  g.slide-=dt;
  const duck=(g.down||g.slide>0)&&g.y===0;
  if(duck&&!g.duck) g.sound.fx("slide");
  g.duck=duck;
  if(g.buffer>0 && g.grace>0 && !duck){
    g.vy=p.launch;
    g.grace=g.buffer=0;
    g.sound.fx("jump");
    spray(g,12,1);
  }
  g.buffer-=dt;
  g.impact=Math.max(0,g.impact-dt*6);
  if(g.y>0||g.vy>0){
    g.vy-=dt*(g.down||g.slide>0?3200:g.vy<=0?p.fall:g.held?p.rise:p.release);
    g.y=Math.max(0,g.y+g.vy*dt);
    if(!g.y){
      if(!gap){
        g.impact=Math.min(1,-g.vy/700);
        spray(g,38,1.55,true);
        g.sound.fx("land",g.impact);
      }
      g.vy=0;
    }
  }
  moveScarf(g,dt);
  if(!g.y && gap && g.grace<=0) return crash(g,true);
  if(!g.y && !gap){
    const before=Math.floor(g.phase/Math.PI);
    g.phase+=dt*(10+g.speed*.012);
    if(Math.floor(g.phase/Math.PI)!==before){
      g.prints.push({x:g.x+9,side:before%2});
      spray(g,10,1);
      if(!duck) g.sound.fx("step");
    }
    if(duck) spray(g,2,1.22);
  }
  for(const o of g.objects){
    if(o.kind==="hole" || Math.abs(g.x-o.x)>(o.w+46)*.39) continue;
    if(g.y+4<o.bottom+o.h*.89 && g.y+(duck?37:81)>o.bottom+o.h*.08)
      return crash(g,false);
  }
}

export function advance(g,delta){
  g.count=Math.min(300,Math.round((82+g.w*g.h/6100)*[1,0,2.6,.16][g.settings.weather]));
  const elapsed=Math.min(.05,delta);
  const n=Math.ceil(elapsed*120);
  for(let i=0;i<n;i++) simulate(g,elapsed/n);
}
