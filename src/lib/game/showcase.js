const circle=Math.PI*2;
const moves=["hop","wave","spin","dance"];

export function showcase(){
  return {angle:0,speed:0,drag:null,move:null,next:0,elapsed:0,reduced:false};
}

export function updateShowcase(p,dt){
  if(!p.drag){
    p.angle+=p.speed*dt;
    p.speed*=Math.exp(-5.8*dt);
    if(Math.abs(p.speed)<.01) p.speed=0;
  }
  p.angle%=circle;
  if(p.move){
    p.elapsed+=dt;
    if(p.elapsed>=1) p.move=null;
  }
}

// Paint only a handful of loose clumps directly over the character. The browser
// owns their lifetime, so there is no second animation loop or React state.
function powder(g,x,y){
  const host=g.stage;
  if(!host) return;
  const {height,width,left,top}=host.getBoundingClientRect();
  const scale=Math.min(1.3,height/360);
  for(let i=0;i<(g.show.reduced?5:24);i++){
    const dot=document.createElement("i");
    const side=i%2?1:-1;
    const size=scale*(3+Math.random()*9);
    const fromHat=i<9;
    const px=fromHat?width*(.5+side*(.1+Math.random()*.15)):x-left;
    const py=fromHat?height*.2:y-top;
    const dx=side*scale*(32+Math.random()*95);
    const dy=Math.min(height-py+10,scale*(92+Math.random()*230));
    dot.style.cssText="left:"+px+"px;top:"+py+"px;width:"+size+"px;height:"+size+"px";
    host.appendChild(dot);
    const frames=g.show.reduced?[{opacity:1},{opacity:0}]:[
      {transform:"translate(0,0)",opacity:1},
      {transform:"translate("+dx*.38+"px,-"+(8+Math.random()*35)+"px)",offset:.26,opacity:1},
      {transform:"translate("+dx*.8+"px,"+dy*.28+"px)",offset:.65,opacity:.94},
      {transform:"translate("+dx+"px,"+dy+"px) scale(.45)",opacity:0},
    ];
    dot.animate(frames,{duration:g.show.reduced?180:520+Math.random()*350}).onfinish=()=>dot.remove();
  }
}

export function perform(g,name,x,y){
  if(g.mode!=="menu"||!g.stage) return;
  const p=g.show;
  const box=g.stage.getBoundingClientRect();
  p.reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  p.move=name||moves[p.next++%moves.length];
  p.elapsed=0;
  p.speed=0;
  powder(g,x??box.left+box.width/2,y??box.top+box.height*.42);
  g.sound.fx("step");
  g.sound.fx(p.move==="hop"?"jump":p.move==="spin"?"slide":"variant");
}

export function bindShowcase(g,stage,listen){
  g.stage=stage;
  listen(stage,"pointerdown",e=>{
    const p=g.show;
    if(!e.isPrimary||e.button!==0||p.drag) return;
    stage.setPointerCapture(e.pointerId);
    p.speed=0;
    p.drag={id:e.pointerId,start:e.clientX,x:e.clientX,y:e.clientY,when:e.timeStamp,moved:false};
  });
  listen(stage,"pointermove",e=>{
    const p=g.show,d=p.drag;
    if(d?.id!==e.pointerId) return;
    if(!d.moved && Math.hypot(e.clientX-d.start,e.clientY-d.y)<6) return;
    if(!d.moved){
      if(p.move==="spin") p.angle+=circle*p.elapsed*p.elapsed*(3-2*p.elapsed);
      p.move=null;
      d.moved=true;
    }
    const radians=(e.clientX-d.x)*circle/Math.max(275,stage.clientWidth*1.35);
    p.angle+=radians;
    p.speed=Math.max(-7,Math.min(7,radians*1000/Math.max(8,e.timeStamp-d.when)));
    d.x=e.clientX;
    d.when=e.timeStamp;
  });
  listen(stage,"pointerup",e=>{
    const p=g.show,d=p.drag;
    if(d?.id!==e.pointerId) return;
    p.drag=null;
    if(e.timeStamp-d.when>75||matchMedia("(prefers-reduced-motion: reduce)").matches) p.speed=0;
    if(!d.moved) perform(g,null,e.clientX,e.clientY);
  });
  for(const event of ["pointercancel","lostpointercapture"]) listen(stage,event,e=>{
    if(g.show.drag?.id===e.pointerId){g.show.drag=null;g.show.speed=0;}
  });
  listen(stage,"click",e=>{if(e.detail===0) perform(g)});
  listen(stage,"keydown",e=>{
    if(e.key==="ArrowLeft"||e.key==="ArrowRight"){
      e.preventDefault();
      g.show.speed=0;
      g.show.angle+=e.key==="ArrowLeft"?-circle/12:circle/12;
    }
  });
}

export function poseShowcase(model,p){
  const {root,head,hat,limbs,lids}=model;
  root.rotation.y+=p.angle;
  if(!p.move) return;
  const t=p.elapsed, lift=Math.sin(Math.PI*t),beat=Math.sin(t*4*Math.PI);
  if(p.reduced){
    lids.scale.y=1-.85*Math.max(0,1-t*6);
    return;
  }
  const hop=p.move==="hop",spin=p.move==="spin",dance=p.move==="dance";
  if(spin) root.rotation.y+=circle*t*t*(3-2*t);
  if(hop){
    root.position.y=lift*8;
    root.scale.y*=1+.045*Math.sin(t*2*Math.PI);
    hat.position.y+=lift*2;
  }
  if(dance){
    root.rotation.z+=beat*lift*.22;
    root.position.x-=beat*lift*7;
    head.rotation.z-=beat*lift*.31;
  }
  head.rotation.x-=lift*.14;
  for(const {arm,boot,d} of limbs){
    if(hop||spin) arm.rotation.z+=d*lift*(hop?1.05:.47);
    else if(dance||d===-1) arm.rotation.z+=d*lift*(1+.46*beat);
    if(dance||hop) boot.position.y+=lift*(hop?4:Math.max(0,beat*d*8));
  }
}
