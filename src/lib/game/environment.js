import { oval, star, path } from "./shapes";
import { skyPhase } from "./settings";

export function backdrop(c,g,image,w,opacity){
  if(opacity>0 && image.naturalWidth){
    const scale=Math.max(w/image.naturalWidth,800/image.naturalHeight);
    const sw=w/scale,sh=800/scale;
    c.globalAlpha=opacity;
    c.drawImage(image,(image.naturalWidth-sw)/2,(image.naturalHeight-sh)*.78,sw,sh,0,0,w,800);
    const phase=skyPhase(g);
    const sunset=Math.max(0,1-Math.abs(phase-1)),night=Math.max(0,1-Math.abs(phase-2));
    if(sunset||night){
      const tint=c.createLinearGradient(0,0,0,800);
      tint.addColorStop(0,night>.5?"#061741":"#932a68");
      tint.addColorStop(.6,night>.5?"#184186":"#ff8842");
      tint.addColorStop(1,night>.5?"#172962":"#7b456f");
      c.fillStyle=tint;c.globalAlpha=opacity*(night*.83+sunset*.48);
      c.fillRect(0,0,w,800);
      if(night>.5){
        c.globalAlpha=opacity*.61;
        for(let j=0;j<75;j++) star(c,"white",w*((j*.618)%1),28+Math.sin(j)*85+110,1.8+Math.sin(j+g.clock));
        const glow=c.createLinearGradient(0,0,0,230);
        glow.addColorStop(0,"#34ffa400");glow.addColorStop(.62,"#5effcd61");glow.addColorStop(1,"#63ffba00");
        c.fillStyle=glow;
        for(let x=0;x<w;x+=4){
          const offset=35*Math.sin(x*.009+g.clock*.45)-24;
          c.globalAlpha=opacity*(.49+.13*Math.sin(x*.07+g.clock));
          c.save();c.translate(x,offset);c.fillRect(0,0,4,230);c.restore();
        }
      }
    }
    c.globalAlpha=1;
  }
  if(g.settings.weather>=2){
    c.fillStyle=g.settings.weather===3?"#e2efff61":"#24497142";
    c.fillRect(0,0,w,800);
  }
  if(g.settings.holiday===1){
    for(let j=0;j<3;j++){
      const t=(g.clock*.58+j*.37)%1;
      const x=w*(.19+j*.31), y=125+j%2*78;
      c.globalAlpha=1-t;
      for(let i=0;i<24;i++){
        const a=i*Math.PI/12,dx=Math.cos(a)*t*95,dy=Math.sin(a)*t*95;
        path(c,["#ffe19b","#ff8897","#77ffef"][j],[x+dx*.75,y+dy*.75+t*t*30,x+dx,y+dy+t*t*30],2);
      }
    }
    c.globalAlpha=1;
  }
  if(g.settings.holiday===0){
    for(let i=0;i<18;i++){
      const x=(w*2+i*139-g.clock*8)%w,y=240+Math.sin(i*33+g.clock*.42)*165;
      c.globalAlpha=.3+.26*Math.sin(i+g.clock*2);
      oval(c,"#ffe39c",x,y,4);
      star(c,"white",x,y,7);
    }
    c.globalAlpha=1;
  }
}

export function shadow(c,x,y,unit){
  c.save();
  c.translate(x,y);c.scale(unit,unit*.21);
  const shade=c.createRadialGradient(0,0,2,0,0,42);
  shade.addColorStop(0,"#12274ec9");shade.addColorStop(.5,"#29427163");shade.addColorStop(1,"#243b6500");
  oval(c,shade,0,0,42);
  oval(c,"#2a437330",17,-2,35,15,-.26);
  c.restore();
}
