import { poseShowcase } from "./showcase";
import { fallDuration } from "./constants";
import * as T from "three";
import { buildModel } from "./model";
import { skyPhase } from "./settings";

export function createCharacter(canvas){
  const options={alpha:true,antialias:true,powerPreference:"low-power"};
  const context=canvas.getContext("webgl2",options);
  if(!context) return null;
  const renderer=new T.WebGLRenderer({...options,context,canvas});
  const scene=new T.Scene();
  const camera=new T.OrthographicCamera(-64,64,114,-14,.1,500);
  camera.position.z=225;
  const sky=new T.HemisphereLight(0xe1f2ff,0x97baff,1.77);
  const key=new T.DirectionalLight(0xffeed4,2.15);
  key.position.set(-5,7,4);
  const rim=new T.DirectionalLight(0xc3ecff,2.6);
  rim.position.set(2,4,-6);
  scene.add(sky,key,rim);
  const grain=new Uint8Array(128*128);
  for(let i=0;i<grain.length;i++) grain[i]=Math.random()*255;
  const texture=new T.DataTexture(grain,128,128,T.RedFormat);
  texture.needsUpdate=true;
  texture.wrapS=texture.wrapT=T.RepeatWrapping;
  texture.repeat.set(4,2);
  const material=new T.MeshPhongMaterial({vertexColors:true,bumpMap:texture,bumpScale:.11,
    shininess:27,specular:0x22262e});
  const models=[];
  let active=null, resolution=0, previous=-1, lastPose=0;
  function draw(g,x,y,unit,lobby,transition){
    if(context.isContextLost()){canvas.style.display="none";return false;}
    if(active!==models[g.variant]||!active){
      if(active) scene.remove(active.root);
      active=models[g.variant]??=buildModel(g.variant,material);
      scene.add(active.root);
      previous=-1;
    }
    const size=128*unit;
    const pixels=lobby||transition>0?Math.min(768,Math.ceil(g.h*1.18)):Math.min(256,Math.ceil(128*g.scale*1.65));
    if(resolution!==pixels){
      renderer.setSize(pixels,pixels,false);
      resolution=pixels;
      previous=-1;
    }
    if(canvas.style.display!=="block") canvas.style.display="block";
    canvas.style.transform="translate3d("+(x-size/2)+"px,"+(y-unit*114)+"px,0) scale("+size/pixels+")";
    const drop=g.hole?g.death/fallDuration:0;
    canvas.style.opacity=1-drop*drop;
    // Only the idle portrait can reuse a frame. Gameplay tracks every physics step.
    if(lobby && !g.show.drag && !g.show.speed && !g.show.move && previous===g.settings && g.clock-lastPose<1/30) return true;
    lastPose=g.clock;
    previous=g.settings;
    const {root,torso,head,hat,lids,limbs,ribbon}=active;
    const t=g.clock,step=Math.cos(g.phase),air=Math.min(1,g.y/48);
    const idle=lobby?1:transition;
    const run=(1-idle)*(1-air)*(g.duck?0:1);
    const stride=Math.sin(g.phase), bounce=stride*stride;
    const rhythm=t*(1.85+.15*g.variant);
    const greeting=Math.max(0,Math.sin(Math.min(Math.PI,(t%7)*1.65)));
    const notice=g.flight>.28&&g.flight<.72?Math.sin((g.flight-.28)*Math.PI/.44):0;
    const wave=idle*greeting+run*notice;
    const blink=(t+g.variant*.54)%(3.3+g.variant*.29);
    const tilt=g.duck?.29:.074+run*(.048*g.speed/925+.018*Math.cos(2*g.phase))-air*g.vy*.00024;
    const squash=g.duck?.62:g.impact*.22-Math.max(0,g.vy)*.00018;
    root.scale.set(1+squash*.4,1-squash,1+squash*.32);
    root.rotation.set(0,1.02-idle*(.64+.14*Math.sin(t*.85))-run*notice*.44,-tilt*(1-idle),"ZXY");
    torso.position.y=idle*(1.45+1.45*Math.sin(rhythm))+run*bounce*4.3;
    torso.position.x=run*stride*1.45+idle*1.35*Math.sin(rhythm*.55);
    torso.rotation.y=idle*.09*Math.sin(rhythm*.58)+run*step*.17;
    torso.rotation.z=idle*.036*Math.sin(rhythm*.7)-run*stride*.041;
    torso.scale.y=1+.018*idle*Math.sin(rhythm)+run*(bounce-.5)*.065;
    head.position.y=65+run*1.45*Math.sin(2*g.phase-.7)+idle*.75*Math.sin(rhythm-.7);
    head.rotation.z=idle*(.075*Math.sin(rhythm*.8)-.04)+run*step*.065+wave*.095;
    head.rotation.y=-idle*(.15+.21*Math.sin(rhythm*.58))+run*(.065-step*.095)-wave*.29+run*notice*.39;
    head.rotation.x=idle*.055*Math.sin(rhythm)+air*g.vy*.0003+run*.047*Math.sin(2*g.phase-.6)-wave*.38+g.impact*.14;
    hat.rotation.z=(g.variant===3?0:.105)+run*.045*Math.sin(g.phase-.6)-idle*.027*Math.sin(rhythm);
    hat.position.y=g.variant===3?0:run*.96*Math.max(0,Math.sin(2*g.phase-1.3))+g.impact*2;
    lids.scale.y=(1-.94*Math.max(0,1-Math.abs(blink-.11)/.09))*(1+air*.17-g.impact*.48);
    ribbon.rotation.x=idle*(-.21+.07*Math.sin(rhythm*1.6))+(1-idle)*(1.86+.18*Math.sin(g.phase*2)+g.tail[5].y*.024);
    ribbon.rotation.z=-.31+.1*Math.sin(t*4);
    for(const {arm,boot,d} of limbs){
      const lift=Math.max(0,-stride*d);
      const raise=d===-1?wave:0;
      arm.rotation.y=run*Math.cos(g.phase-.17)*1.06*(1-raise)+air*.35-raise*.42;
      arm.rotation.z=d*(idle*(-.36+.13*Math.sin(rhythm+d))+(1-idle)*(-.42+air*.93+run*.19*stride*d)+raise*(1.03+.33*Math.sin(t*14)));
      boot.position.z=run*d*step*16+air*d*10;
      boot.position.y=5+run*lift*13+air*(7+d*3);
      boot.rotation.x=run*(d*step*.3+lift*.42)+d*air*.65;
    }
    if(g.hole){
      root.rotation.set(0,.84*Math.exp(-drop*9),Math.sin(drop*10)*.19);
      head.rotation.x=-.21;
      lids.scale.y=1.24;
      active.surprise.visible=true;
      active.smile.visible=false;
      for(const {arm,boot,d} of limbs){
        arm.rotation.set(0,0,d*(.76+.23*Math.sin(drop*31)));
        boot.position.y=8+d*4*Math.sin(drop*24);
      }
    }else{
      active.surprise.visible=false;
      active.smile.visible=true;
    }
    root.position.set(0,0,0);
    if(lobby) poseShowcase(active,g.show);
    else if(transition) root.rotation.y+=g.entryYaw*transition;
    const night=Math.max(0,1-Math.abs(skyPhase(g)-2));
    key.intensity=2.15-night*1.15;
    sky.intensity=1.77-night*.48;
    renderer.render(scene,camera);
    return true;
  }
  return {draw,hide(){canvas.style.display="none"},dispose(){
    for(const model of models) model?.root.traverse(o=>o.geometry?.dispose());
    texture.dispose(); material.dispose(); renderer.dispose();
  }};
}
