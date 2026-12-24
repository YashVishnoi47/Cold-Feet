import { oval, path, box, star } from "./shapes";

const white="#fff", red="#ee344d", ink="#193455", gold="#ffc22b";

function tree(c, lit, t) {
  box(c,"#895039",-6,-25,12,25);
  for(let i=0;i<3;i++){
    const w=28-i*6,y=-10-i*19;
    path(c,i===0?"#085967":"#048472",[0,y-35,-w,y,0,y+5,w,y]);
    path(c,"#23b395",[0,y-33,-w+2,y-2,-6,y-9,0,y]);
    path(c,white,[0,y-36,-w,y,-w*.55,y-5,-w*.25,y-3,0,y-9,w*.5,y-3,w,y]);
    if(lit) for(let j=-1;j<=1;j++){
      const x=j*w*.52;
      oval(c,(i+j)%2?red:gold,x,y-6,3.6);
      if(Math.sin(t*6+i+j)>0) star(c,white,x,y-7,4);
    }
  }
  if(lit) star(c,gold,0,-83,10,5);
}

export function obstacle(c,o,t){
  c.save();
  c.translate(o.x,-o.bottom);
  switch(o.kind){
    case "pine": c.scale(.85,.83);tree(c,false,t);break;
    case "tree": tree(c,true,t);break;
    case "pair":
      c.scale(.84,.84);c.translate(-26,0);tree(c,false,t);c.translate(52,0);tree(c,false,t);break;
    case "pile":
      path(c,"#794229",[-36,-31,-18,-10,35,-22],4);
      oval(c,"#83c5e6",0,-9,39,12);
      oval(c,white,0,-12,38,11);
      c.rotate(.38);
      oval(c,"#d4efff",0,-20,17);
      box(c,ink,-14,-48,28,14,3);
      box(c,ink,-19,-37,38,5,2);
      for(const x of [-7,6]) oval(c,ink,x,-21,2.5);
      path(c,"#ff8422",[-2,-19,21,-12,0,-13]);break;
    case "gifts":
      for(const [x,y,color] of [[-18,-32,red],[15,-30,"#057e87"],[1,-59,"#9447b9"]]){
        box(c,color,x-16,y,32,31,3);
        box(c,gold,x-3,y,6,31);
        box(c,"#ffffff55",x-17,y,34,7);
        for(const d of [-1,1]) oval(c,gold,x+d*5,y-3,7,3,-d*.6);
      }break;
    case "candy":
      for(const x of [-21,10]){
        c.strokeStyle=red;c.lineWidth=12;
        c.beginPath();c.moveTo(x,0);c.lineTo(x,-51);c.arc(x+9,-51,9,Math.PI,2*Math.PI);c.stroke();
        for(let i=0;i<4;i++) path(c,white,[x-4,-7-i*13,x+4,-3-i*13],4);
        oval(c,white,x+9,-60,3,6);
      }break;
    case "stump":
      box(c,"#884c36",-24,-40,48,40,5);
      for(let x=-19;x<=19;x+=11) box(c,"#b87849",x,-38,5,32,2);
      oval(c,"#9bdcff",0,-37,28,10);
      oval(c,white,0,-40,28,8);break;
    case "ice":
      path(c,"#218bd3",[-32,0,-24,-30,1,-53,29,-32,34,0]);
      path(c,"#79def9",[-32,0,-24,-30,1,-53,9,-9]);
      path(c,white,[-27,-26,1,-55,30,-31,9,-34,0,-26,-8,-33]);break;
    case "owl":
      for(const d of [-1,1]){
        oval(c,"#63789c",d*22,-20,17,7,d*Math.sin(t*14));
        path(c,ink,[d*15,-45,d*6,-34,d*15,-30]);
      }
      oval(c,"#d7eeff",0,-20,18,21);
      for(const x of [-8,8]){
        oval(c,ink,x,-25,8);
        oval(c,gold,x,-25,5);
        oval(c,ink,x,-25,2);
      }
      path(c,"#f28c21",[-4,-19,4,-19,0,-13]);break;
    case "bauble":
      box(c,gold,-7,-48,14,10,2);
      oval(c,red,0,-21,21);
      star(c,gold,0,-21,14,6);
      oval(c,white,-10,-33,3);break;
    case "icicle":
      path(c,"#176ec9",[-18,-50,18,-50,-4,0]);
      path(c,"#6ae3ff",[-18,-50,4,-50,-4,0]);
      oval(c,white,0,-49,18,6);
      star(c,white,-7,-37,6);
  }
  c.restore();
}
