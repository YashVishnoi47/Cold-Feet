import { drawSleigh } from "./santa";
import { backdrop, shadow } from "./environment";
import { skyPhase } from "./settings";
import { drawImpact } from "./impact";
import { skies, fallDuration } from "./constants";
import { oval, path, star } from "./shapes";
import { obstacle } from "./obstacles";
import { snowman } from "./snowmen";

const W=1600, H=800;
const noise=i=>Math.abs(Math.sin(i*78.233+3.4)*43758.5453)%1;
const white="#fff";

function layer(draw){
  const tile=document.createElement("canvas");
  tile.width=W;tile.height=H;
  draw(tile.getContext("2d"));
  return tile;
}

function pine(c,x,y,h,near){
  c.save();
  c.translate(x,y);
  c.scale(h/100,h/100);
  for(let i=0;i<5;i++){
    const w=29-i*4.8,b=-i*15-4;
    path(c,near?"#21668a":"#68aacc",[0,b-36,-w,b+1,-9,b-2,0,b+3,w,b,9,b-14]);
    if(near){
      path(c,"#acd9f3",[0,b-38,-w,b-3,-w*.55,b-5,-w*.3,b,0,b-4,w*.4,b-1,w,b-4]);
      path(c,"#f6fdff",[0,b-39,-w,b-5,-w*.55,b-8,-w*.35,b-5,0,b-12,w*.43,b-7,w,b-5]);
    }
  }
  if(near && h>100){
    for(let row=0;row<4;row++){
      const span=8+row*4;
      const cord=[];
      for(let i=-3;i<=3;i++){
        const xx=i*span/3, yy=-68+row*15+5*Math.cos(i*.65);
        cord.push(xx,yy);
      }
      path(c,"#395b58",cord,.75);
      for(let j=0;j<cord.length;j+=2){
        const x=cord[j],y=cord[j+1]+1;
        const color=["#ffe779","#ff5353","#68fbea"][(j+row)%3];
        oval(c,color+"45",x,y,3.4);
        oval(c,color,x,y,1.55);
        oval(c,white,x-.35,y-.44,.58);
      }
    }
    star(c,"#ffca41",0,-98,6,5);
    star(c,"#fff2ba",0,-98,3,5);
  }
  c.restore();
}

function alpineLayer(c,image){
  c.drawImage(image,0,0,W,H);
  const fade=c.createLinearGradient(0,0,0,H);
  fade.addColorStop(0,"transparent");
  fade.addColorStop(.23,"#fff");
  fade.addColorStop(.63,"#fff");
  fade.addColorStop(.745,"transparent");
  c.globalCompositeOperation="destination-in";
  c.fillStyle=fade;
  c.fillRect(0,0,W,H);
}

function forest(c){
  for(let i=0;i<8;i++) oval(c,"#caeafd",i*240,606,268,42+noise(i)*12);
  for(const [x,h] of [[28,188],[115,116],[155,155],[312,82],[438,57],[632,90],[729,60],[943,70],[1130,94],[1190,135],[1350,78],[1490,204],[1562,115]]){
    for(const shift of [-W,0,W]) pine(c,x+shift,583,h,true);
  }
  for(let i=0;i<11;i++) oval(c,i%2?"#edfaff":"#fff",i*160,607,168,38+noise(i+4)*18);
}

function clouds(c){
  for(let i=0;i<9;i++){
    const x=i*185,y=65+noise(i)*276;
    for(const offset of [-W,0,W]){
      const left=x+offset;
      const vapor=c.createRadialGradient(left,y,3,left,y,118);
      vapor.addColorStop(0,"#ffffffc9");vapor.addColorStop(1,"#ffffff00");
      oval(c,vapor,left,y,119,11);
      for(let j=-6;j<=6;j++){
        const cx=left+j*14,cy=y-6-noise(i+j)*20;
        const r=25+noise(i*11+j)*28;
        const mist=c.createRadialGradient(cx,cy,0,cx,cy,r);
        mist.addColorStop(0,"#ffffffa6");mist.addColorStop(1,"#ffffff00");
        oval(c,mist,cx,cy,r,r);
      }
    }
  }
}

function surface(c){
  const grad=c.createLinearGradient(0,596,0,800);
  grad.addColorStop(0,"#9ed6f6");grad.addColorStop(.38,"#d3f1ff");grad.addColorStop(1,"#eefbff");
  c.fillStyle=grad;c.fillRect(0,596,W,204);
  for(let i=0;i<210;i++){
    const x=noise(i)*W,y=625+noise(i+9)*175;
    oval(c,i%2?"#fff9":"#67b7e42b",x,y,2+noise(i-3)*33,1+noise(i)*2);
    if(i%7===0) star(c,white,x,y,3+noise(i)*5);
  }
  for(let i=0;i<95;i++){
    const x=noise(i+47)*W,y=634+noise(i+9)*171;
    const r=32+noise(i)*160;
    c.beginPath();
    c.moveTo(x-r,y+6);
    c.quadraticCurveTo(x,y-12,x+r,y+2);
    c.quadraticCurveTo(x,y-5,x-r,y+6);
    c.fillStyle=i%2?"#63b3dc18":"#ffffff66";
    c.fill();
  }
  for(let i=0;i<5200;i++){
    c.fillStyle=i%3?"#ffffffa1":"#4397ca40";
    c.fillRect(noise(i)*W,603+noise(i+6000)*197,1+noise(i+24)*2,1);
  }
  c.fillStyle="#75bee9";c.fillRect(0,596,W,14);
  for(let i=0;i<=100;i++){
    const x=i*16;
    oval(c,"#94d5f9",x,609,15,4+noise(i)*11);
    oval(c,white,x,601,18,6+noise(i)*6);
  }
  c.fillStyle=white;c.fillRect(0,592,W,10);
}

function mix(a,b,t){
  return "rgb("+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t)).join(",")+")";
}

function atmosphere(c,g,w){
  const s=skyPhase(g)%3,i=Math.floor(s),t=(1-Math.cos((s-i)*Math.PI))/2;
  const grad=c.createLinearGradient(0,0,0,555);
  skies[i].forEach((a,j)=>grad.addColorStop(j*.5,mix(a,skies[(i+1)%3][j],t)));
  c.fillStyle=grad;c.fillRect(0,0,w,H);
  const night=i===1?t:i===2?1-t:0;
  const sx=w*.81;
  const sun=c.createRadialGradient(sx,180,13,sx,180,177);
  sun.addColorStop(0,"#fffde4");sun.addColorStop(.14,"#fff8d786");sun.addColorStop(1,"#ffefc000");
  c.globalAlpha=.85-night*.62;
  oval(c,sun,sx,180,177);
  oval(c,"#fffef3",sx,180,19);
  c.globalAlpha=1;
  if(night>.01){
    for(let j=0;j<w/8;j++){
      c.globalAlpha=night*(.6+.38*Math.sin(j+g.clock*2));
      star(c,white,j*8,noise(j)*410,noise(j+2)*3);
    }
    const glow=c.createLinearGradient(0,32,0,300);
    glow.addColorStop(0,"#75ffd700");glow.addColorStop(.65,"#62ffce");glow.addColorStop(1,"#88eaff00");
    c.fillStyle=glow;
    for(let x=0;x<w;x+=5){
      c.globalAlpha=night*(.21+.08*Math.sin(x*.09+g.clock));
      const y=Math.sin(x*.007+g.clock*.5)*62;
      c.save();c.translate(x,y);c.fillRect(0,20,5,290);c.restore();
    }
    c.globalAlpha=1;
  }
  return night;
}

function pit(c,o,depth){
  const a=o.x-o.w/2,b=a+o.w;
  const grad=c.createLinearGradient(0,0,0,depth);
  grad.addColorStop(0,"#224e76");grad.addColorStop(1,"#04142e");
  path(c,grad,[a,-4,b,-4,b-9,16,b-3,37,b-13,depth,a+12,depth,a+6,45,a+10,22]);
  for(const [x,d] of [[a,1],[b,-1]]){
    path(c,"#69c9f1",[x,-2,x+13*d,10,x+6*d,40]);
    oval(c,white,x,-1,8,5);
  }
}

export function makeRenderer(c,character){
  let peaks;
  const image=new Image();
  image.onload=()=>{peaks=layer(ctx=>alpineLayer(ctx,image))};
  image.src="/alpine.webp";
  const skyClouds=layer(clouds),trees=layer(forest),snow=layer(surface);
  return g=>{
    const k=g.h/H,w=g.w/k;
    c.setTransform(c.canvas.width/w,0,0,c.canvas.height/H,0,0);
    const lobby=g.mode==="menu";
    const blend=lobby?1:g.fromLobby?Math.pow(Math.max(0,1-g.time/.55),2):0;
    if(blend<1 || !image.naturalWidth){
      const night=atmosphere(c,g,w);
      function repeat(tile,shift,alpha=1){
        c.globalAlpha=alpha;
        for(let x=-(shift%W);x<w;x+=W) c.drawImage(tile,x,0,W+.25,H);
        c.globalAlpha=1;
      }
      repeat(skyClouds,g.clock*6,.4-night*.31);
      repeat(skyClouds,800+g.clock*11,.23-night*.18);
      if(peaks){
        const shift=g.scroll*30+(W-w)/2;
        for(let i=Math.floor(shift/W);i*W-shift<w;i++){
          c.save();
          c.translate(i*W-shift,0);
          if(i%2){c.translate(W,0);c.scale(-1,1);}
          c.drawImage(peaks,0,0,W+.35,H);
          c.restore();
        }
      }
      const sunset=Math.max(0,1-Math.abs(skyPhase(g)-1));
      if(sunset){c.fillStyle="rgba(255,129,97,"+sunset*.32+")";c.fillRect(0,0,w,H);}
      repeat(trees,g.scroll*167);
      if(night){c.fillStyle="rgba(18,40,110,"+night*.52+")";c.fillRect(0,0,w,H);}
      repeat(snow,g.scroll*H);
    }
    backdrop(c,g,image,w,blend);
    drawSleigh(c,g,w);
    c.save();
    c.translate(0,596);
    c.scale(g.scale/k,g.scale/k);
    for(const o of g.objects) if(o.kind==="hole") pit(c,o,(g.h-g.ground)/g.scale+1);
    for(const m of g.prints){
      oval(c,"#9acdea99",m.x,m.side*3,11,2.6);
      oval(c,white,m.x,m.side*3+2,9,1);
    }
    for(const o of g.objects) if(o.kind!=="hole"){
      oval(c,"#569cc944",o.x,2,o.w*.57,4);
      obstacle(c,o,g.clock);
    }
    if(g.mode==="over"||(g.mode==="crash"&&(!g.hole||g.death>=fallDuration))){
      character?.hide();
      if(g.mode==="crash"&&!g.hole) drawImpact(c,g);
    }else{
      const fall=g.hole, progress=g.death/fallDuration;
      const center=g.w/g.scale*(g.w<g.h?.53:.5);
      const portrait=Math.min(g.h*.0057,g.w*.00655)/g.scale;
      let x=g.x+(center-g.x)*blend, y=-g.y+g.h*(g.w<g.h?-.105:-.016)/g.scale*blend;
      let scale=1+(portrait-1)*blend;
      if(fall){
        const gap=g.objects.find(o=>o.kind==="hole" && Math.abs(o.x-g.x)<o.w/2);
        // Ease toward the opening before accelerating past the bottom edge.
        const centerWeight=1-Math.pow(Math.max(0,1-progress*4),3);
        x+=((gap?.x??x)-x)*centerWeight;
        scale*=1-.86*progress;
        y+=progress*progress*(Math.min(280,(g.h-g.ground)/g.scale)+38);
      }else shadow(c,x,g.h*(g.w<g.h?-.105:-.016)/g.scale*blend,scale*(1-g.y*.002));
      if(!lobby && !fall && !g.duck && !g.y && g.time>.65){
        // Condensation expands and trails back in the slipstream.
        const age=(g.time-.65)%1.75;
        if(age<.58){
          c.save();
          for(let i=0;i<4;i++){
            const a=age-i*.047;
            if(a<=0) continue;
            c.globalAlpha=.46*(1-age/.58);
            oval(c,white,x+24+a*52-a*a*g.speed*.55,y-54-a*49+Math.sin(i*2)*3,2+a*19,2+a*13);
          }
          c.restore();
        }
      }
      if(!character?.draw(g,x*g.scale,g.ground+y*g.scale,scale*g.scale,lobby,blend)){
        c.save();
        if(fall) c.globalAlpha=1-progress*progress;
        c.translate(x,y);
        if(lobby){
          const turn=Math.cos(g.show.angle+(g.show.move==="spin"?g.show.elapsed*Math.PI*2:0));
          c.scale(turn<0?-.85:.85+turn*.15,1);
          if(g.show.move) c.translate(0,-16*scale*Math.sin(g.show.elapsed*Math.PI));
        }
        c.rotate(fall?.25*Math.sin(progress*10):lobby?.04*Math.sin(g.clock*2):g.duck?.31:.08-g.vy*.00022);
        const squash=g.duck?.62:g.impact*.22-Math.max(0,g.vy)*.0002;
        c.scale(scale*(1+squash*.48),scale*(1-squash));
        snowman(c,g.variant,lobby?null:g);
        c.restore();
      }
    }
    for(const s of g.dust){
      c.globalAlpha=s.life/s.max*(s.puff?.58:1);
      oval(c,white,s.x,-s.y,s.r*(s.puff?2-s.life/s.max:1));
    }
    c.restore();
    for(let j=0;j<g.count;j++){
      const f=g.flakes[j];
      c.globalAlpha=.45+f.z*.21;
      const r=(1+f.z)*f.r;
      if(f.z===2 && j%5===2){
        c.save();
        c.translate(f.x*w,f.y*H);
        c.rotate(g.clock*.6+f.seed);
        for(let arm=0;arm<3;arm++){
          path(c,white,[0,-r*1.65,0,r*1.65],1.1);
          c.rotate(Math.PI/3);
        }
        c.restore();
      }else oval(c,white,f.x*w,f.y*H,r);
    }
    c.globalAlpha=1;
  };
}
