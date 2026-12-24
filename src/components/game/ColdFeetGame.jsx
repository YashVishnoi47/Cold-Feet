"use client";

import { bindShowcase, perform } from "@/lib/game/showcase";

import { useEffect, useRef, useState } from "react";
import { action, advance, createGame, resize, status } from "@/lib/game/engine";
import { defaults } from "@/lib/game/settings";
import { makeRenderer } from "@/lib/game/renderer";
import { createSound } from "@/lib/game/audio";
import GameUI from "./GameUI";

export default function ColdFeetGame(){
  const canvas=useRef(null);
  const stage=useRef(null);
  const actor=useRef(null);
  const game=useRef(null);
  const [ui,setUI]=useState({mode:"menu",settings:defaults,variant:0,best:0,music:true,sfx:true});

  useEffect(()=>{
    const el=canvas.current;
    const sound=createSound();
    const g=createGame(sound,setUI);
    game.current=g;
    setUI(status(g));
    let character,disposed=false;
    const render=makeRenderer(el.getContext("2d",{alpha:false}),{
      draw:(...args)=>character?.draw(...args),hide:()=>character?.hide(),
    });
    import("@/lib/game/character").then(({createCharacter})=>{
      if(!disposed) character=createCharacter(actor.current);
    }).catch(()=>{ /* The Canvas snowman stays playable without WebGL. */ });
    function fit(){
      const {width,height}=el.getBoundingClientRect();
      if(!width||!height) return;
      const ratio=Math.min(window.devicePixelRatio||1,2);
      el.width=Math.round(width*ratio);
      el.height=Math.round(height*ratio);
      resize(g,width,height);
      render(g);
    }
    fit();
    const observer=new ResizeObserver(fit);
    observer.observe(el);
    const controller=new AbortController();
    function listen(target,event,fn){
      target?.addEventListener(event,fn,{signal:controller.signal});
    }
    bindShowcase(g,stage.current,listen);
    listen(window.visualViewport,"resize",fit);
    listen(window,"resize",fit);

    const jumps=["Space","ArrowUp","KeyW"], ducks=["ArrowDown","KeyS"];
    listen(window,"keydown",e=>{
      if(document.querySelector("dialog[open]")) return;
      if(e.metaKey||e.ctrlKey||e.altKey) return;
      if(e.code==="Space" && e.target.closest("button:focus-visible") && g.mode!=="play") return;
      if(e.target.tagName==="SELECT"||e.target.closest("[role=dialog]")) return;
      const key=e.code;
      if(![...jumps,...ducks,"KeyP","Escape","KeyR"].includes(key)) return;
      e.preventDefault();
      if(e.repeat) return;
      sound.unlock(g);
      if(key==="Escape"||key==="KeyP") action(g,"pause");
      else if(key==="Space"||(key==="KeyR"&&["over","crash"].includes(g.mode))){
        if(g.mode==="play") action(g,"jump",true);
        else action(g,"start");
      }else if(jumps.includes(key)) action(g,"jump",true);
      else if(ducks.includes(key)) action(g,"down",true);
    });
    listen(window,"keyup",e=>{
      if(jumps.includes(e.code)) action(g,"jump",false);
      if(ducks.includes(e.code)) action(g,"down",false);
    });
    let touch=null;
    function clearTouch(){
      if(touch) clearTimeout(touch.timer);
      touch=null;
      action(g,"jump",false);
    }
    listen(el,"pointerdown",e=>{
      sound.unlock(g);
      if(g.mode!=="play"||touch||e.button!==0) return;
      el.setPointerCapture(e.pointerId);
      touch={id:e.pointerId,y:e.clientY};
      const press=()=>{
        touch.jumped=true;
        action(g,"jump",true);
      };
      // Reserve a short gesture window before committing a touch to a jump.
      if(e.pointerType==="mouse") press();
      else touch.timer=setTimeout(press,76);
    });
    listen(el,"pointermove",e=>{
      if(touch?.id!==e.pointerId||touch.swipe||e.clientY-touch.y<24) return;
      clearTimeout(touch.timer);
      touch.swipe=true;
      action(g,"jump",false);
      action(g,"swipe");
    });
    listen(el,"pointerup",e=>{
      if(touch?.id!==e.pointerId) return;
      if(!touch.jumped&&!touch.swipe) action(g,"jump",true);
      clearTouch();
    });
    listen(el,"pointercancel",clearTouch);
    listen(document,"visibilitychange",()=>{
      if(document.hidden){
        clearTouch();
        if(g.mode==="play") action(g,"pause");
      }
      sound.sync(g);
    });
    let frame,last=performance.now();
    function tick(now){
      if(!document.hidden && g.mode!=="paused"){
        advance(g,Math.max(0,now-last)/1000);
        render(g);
      }
      last=now;
      frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
    return ()=>{
      disposed=true;
      character?.dispose();
      controller.abort();
      observer.disconnect();
      cancelAnimationFrame(frame);
      clearTouch();
      sound.close();
      game.current=null;
    };
  },[]);

  function clickSnow(e){
    const g=game.current;
    if(!g||e.button!==0) return;
    g.sound.unlock(g);
    if(e.target.closest(".stage")) return;
    g.sound.fx("click");
    if(e.target.closest(".iceButton") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const burst=document.createElement("div");
    burst.className="clickSnow";
    burst.style.left=e.clientX+"px";
    burst.style.top=e.clientY+"px";
    for(let i=0;i<20;i++){
      const flake=document.createElement("i");
      const angle=i*2.4, radius=34+Math.random()*58;
      flake.style.setProperty("--x",Math.cos(angle)*radius+"px");
      flake.style.setProperty("--y",Math.sin(angle)*radius-5+"px");
      burst.appendChild(flake);
    }
    e.currentTarget.appendChild(burst);
    setTimeout(()=>burst.remove(),780);
  }

  function act(key,value){
    const g=game.current;
    if(!g) return;
    g.sound.unlock(g);
    if(key==="perform") return perform(g,value);
    action(g,key,value);
  }
  return <main onPointerDownCapture={clickSnow} className="fixed inset-0 overflow-hidden select-none" onContextMenu={e=>e.preventDefault()}>
    <canvas ref={canvas} className="block w-full h-full" aria-label="Cold Feet winter runner"/>
    <canvas ref={actor} aria-hidden="true" className="actor"/>
    <button type="button" ref={stage} hidden={ui.mode!=="menu"} className="stage" aria-label="Snowman. Drag or use arrow keys to rotate. Tap to perform a trick."/>
    <GameUI ui={ui} act={act}/>
  </main>;
}
