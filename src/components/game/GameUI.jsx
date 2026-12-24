import ShareScore, { GitHubLink } from "./ShareScore";
import Button from "@/components/ui/Button";
import IceButton from "@/components/ui/IceButton";
import { choices } from "@/lib/game/settings";
import { levels, interval } from "@/lib/game/difficulty";
import { useEffect, useRef, useState } from "react";
import { variants } from "@/lib/game/constants";
import { snowman } from "@/lib/game/snowmen";

const icons = {
  help:"M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2.3Q12 12 12 14M12 17h.01",
  close:"M6 6L18 18M6 18L18 6",
  snow:"M12 1V23M3 6L21 18M3 18L21 6M9 3L12 6 15 3M9 21L12 18 15 21M3 10L7 9 6 5M18 19L17 15 21 14M18 5L17 9 21 10M3 14L7 15 6 19",
  weather:"M5 15a4 4 0 1 1 1-8 6 6 0 0 1 11.5 2 3.5 3.5 0 1 1 1 6H5ZM6 19v1M12 20v1M18 19v1",
  daylight:"M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2M12 21v2M1 12h2M21 12h2M4 4l2 2M18 18l2 2M20 4l-2 2M4 20l2-2",
  holiday:"M3 5H21V21H3ZM3 10H21M8 3V7M16 3V7M8 15H10M14 15H16",
  breeze:"M2 8H12a3 3 0 1 0-3-3M2 12H19a3 3 0 1 0-3-3M4 16H13a3 3 0 1 1-3 3",
  difficulty:"M4 19v-4h2v4zM11 19v-9h2v9zM18 19V5h2v14z",
  arrow:"M8 5l7 7-7 7",
  back:"M20 12H4M11 5l-7 7 7 7",
  play:"M6 4L20 12 6 20Z",
  pause:"M6 4H10V20H6ZM14 4H18V20H14Z",
  music:"M9 17V5L20 3V15M9 9L20 7M9 17a3 3 0 1 1-6 0a3 3 0 1 1 6 0M20 15a3 3 0 1 1-6 0a3 3 0 1 1 6 0",
  sfx:"M3 9H7L12 4V20L7 15H3ZM16 8Q20 12 16 16M19 5Q26 12 19 19",
  trophy:"M6 3H18V10Q18 16 12 16T6 10ZM6 5H2Q2 12 7 12M18 5H22Q22 12 17 12M12 16V20M7 21H17",
  check:"M4 12L10 18 21 6",
  jump:"M5 12L12 5 19 12M12 5V20",
  down:"M5 12L12 19 19 12M12 19V4",
};
function Icon({ name, muted }){
  return <svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24"
    fill={["play","pause"].includes(name)?"currentColor":"none"} stroke="currentColor"
    strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
    <path d={icons[name]}/>{muted && <path stroke="#ef8990" d="M3 3L21 21"/>}
  </svg>;
}

function Brand(){
  return <h1><img src="/cold-feet.svg" alt="" width="52" height="52"/>COLD FEET</h1>;
}

function Portrait({id}){
  const ref=useRef(null);
  useEffect(()=>{
    const c=ref.current.getContext("2d");
    const motion=matchMedia("(prefers-reduced-motion: reduce)");
    function paint(){
      if(document.hidden) return;
      c.setTransform(1,0,0,1,0,0);
      c.clearRect(0,0,200,200);
      c.setTransform(2.47,0,0,2.47,94,277);
      snowman(c,id,null,performance.now()/1000);
    }
    paint();
    if(motion.matches) return;
    const timer=setInterval(paint,1000/16);
    return ()=>clearInterval(timer);
  },[id]);
  return <canvas ref={ref} width="200" height="200" aria-hidden="true"/>;
}

function Picker({ui,act}){
  return <div className="picker">
    <div className="choices flex items-center justify-center" role="group" aria-label="Choose your snowman">
      {variants.map(({name},i)=><Button key={name} title={name} aria-label={name}
        aria-pressed={ui.variant===i} onClick={()=>act("variant",i)}>
        <Portrait id={i}/>
        {ui.variant===i && <span><Icon name="check"/></span>}
      </Button>)}
    </div>
    <div className="name" aria-live="polite">{variants[ui.variant].name}</div>
  </div>;
}

const labels={weather:"Weather",daylight:"Time",holiday:"Day",breeze:"Wind",difficulty:"Difficulty"};

function Option({setting,ui,act}){
  const [open,setOpen]=useState(false);
  const trigger=useRef(null);
  const ref=useRef(null);
  useEffect(()=>{
    if(!open) return;
    const close=e=>{
      if(e.key==="Escape") trigger.current?.focus();
      if(!ref.current?.contains(e.target)||e.key==="Escape") setOpen(false);
    };
    window.addEventListener("pointerdown",close);
    window.addEventListener("keydown",close);
    return ()=>{
      window.removeEventListener("pointerdown",close);
      window.removeEventListener("keydown",close);
    };
  },[open]);
  const index=ui.settings[setting];
  return <div ref={ref} className={"option "+setting}>
    <Button ref={trigger} aria-label={labels[setting]+", "+choices[setting][index]} className="setting" aria-haspopup="dialog" onClick={()=>setOpen(!open)} aria-expanded={open}>
      {setting==="difficulty"?<span className="bars">{choices.difficulty.map((name,i)=><i key={name} data-lit={i<=index}/>)}</span>:<Icon name={setting}/>}<span><small>{labels[setting]}</small>{choices[setting][index]}</span><Icon name="arrow"/>
    </Button>
    {open&&<div role="dialog" aria-label={labels[setting]} className="options">
      {choices[setting].map((name,i)=><Button variant="ghost" key={name} aria-pressed={index===i}
        onClick={()=>{act(setting,i);setOpen(false);trigger.current?.focus({preventScroll:true})}}>
        {setting==="difficulty"&&<b>0{i+1}</b>}{name}{i===index&&<Icon name="check"/>}
      </Button>)}
    </div>}
  </div>;
}

function Trick({name}){
  const arms={
    hop:"M14 26L5 17M26 26L35 17M4 20L5 17 8 17M32 17H35L36 20",
    dance:"M14 26L7 29 3 24M26 26L35 21 32 16",
    spin:"M15 26L5 24M25 26L35 24M6 32Q19 39 34 31L30 30M34 31L32 35",
    wave:"M14 26L7 19 8 13M26 26L34 30M6 15L8 17 11 14M3 15Q1 19 4 22",
  };
  return <svg aria-hidden="true" className="trick" viewBox="0 0 40 40">
    <g transform={name==="dance"?"rotate(16 20 25)":name==="hop"?"translate(0 -3)":""} fill="currentColor">
      <path d={arms[name]} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
      <ellipse cx="20" cy="27" rx="8" ry="7"/>
      <circle cx="20" cy="15" r="6.5"/>
      <path d="M11 11V9H15V4H25V9H29V11Z"/>
      <path d="M14 20H26L25 23H18L16 27L13 26Z" fill="#e75a62"/>
      <g fill="#193740"><circle cx="18" cy="15" r="1"/><circle cx="23" cy="15" r="1"/><circle cx="20" cy="26" r="1"/><circle cx="20" cy="30" r="1"/></g>
    </g>
    {name==="hop"&&<ellipse cx="20" cy="36" rx="7" ry="1" fill="currentColor"/>}
  </svg>;
}

function Help(){
  const dialog=useRef(null);
  return <>
    <Button aria-label="How to play" onClick={()=>dialog.current.showModal()}><Icon name="help"/></Button>
    <dialog ref={dialog} className="guide" onClick={e=>{if(e.target===dialog.current) dialog.current.close()}}>
      <div>
        <h2>How to play</h2>
        <button aria-label="Close" onClick={()=>dialog.current.close()}><Icon name="close"/></button>
        <p>Jump over obstacles and gaps. Duck under flying hazards. Hold your jump to go higher.</p>
        <dl>
          <dt>Jump</dt><dd>Tap, Space, ↑ or W</dd>
          <dt>Duck</dt><dd>Swipe down, ↓ or S</dd>
          <dt>Pause</dt><dd>Pause button, P or Esc</dd>
          <dt>Restart</dt><dd>Play Again, R or Space</dd>
        </dl>
        <p>In the lobby, drag or use the left and right arrows on the snowman to turn. Tap for a trick.</p>
      </div>
    </dialog>
  </>;
}

function Lobby({ui,act}){
  return <section className="lobby">
    <Brand/>
    <aside aria-label="Character selection">
      <h2>Characters</h2>
      {variants.map(({name},id)=><Button key={name} aria-label={name} title={name}
        aria-pressed={id===ui.variant} onClick={()=>act("variant",id)}>
        <span className="portrait"><Portrait id={id}/></span><span className="outfitName">{name}</span>{id===ui.variant&&<Icon name="check"/>}
      </Button>)}
    </aside>
    <section className="conditions" aria-label="Environment">
      {["weather","daylight","holiday","breeze"].map(setting=><Option key={setting} {...{setting,ui,act}}/>)}
    </section>
    <div className="identity">
      <span aria-live="polite">{variants[ui.variant].name}</span>
    </div>
    <nav className="tricks" aria-label="Snowman actions">
      {["wave","hop","spin","dance"].map(name=><Button key={name} aria-label={name} onClick={()=>act("perform",name)}>
        <Trick name={name}/><span>{name}</span>
      </Button>)}
    </nav>
    <div className="launch">
      <Option setting="difficulty" ui={ui} act={act}/>
      <IceButton className="go" onClick={()=>act("start")}>Start <svg viewBox="0 0 40 28" aria-hidden="true"><path fill="currentColor" d="M0 0h10l10 14-10 14H0l10-14zm16 0h10l10 14-10 14H16l10-14z"/></svg></IceButton>
    </div>
  </section>;
}

export default function GameUI({ui,act}){
  const menu=ui.mode==="menu",over=ui.mode==="over",paused=ui.mode==="paused",running=ui.mode==="play";
  const start=<IceButton className="start" onClick={()=>act(paused?"pause":"start")}>
    <Icon name="play"/>{paused?"Resume":over?"Play Again":"Start"}
  </IceButton>;
  return <div data-night={ui.settings.daylight===3} className="ui absolute inset-0 pointer-events-none">
    <header className={menu?"lobbyHeader":"runHeader"}>
      <div className="scores">
        {!menu&&<div className="runScore">
          <small>Score</small>
          <b key={Math.floor(ui.score/100)} className={ui.score>=100?"pulse":""}>{String(ui.score).padStart(5,"0")}</b>
        </div>}
        <div className="best" aria-label={"Personal best "+ui.best}><Icon name="trophy"/><div><small>Personal best</small><b>{String(ui.best).padStart(5,"0")}</b></div></div>
        {menu&&<ShareScore variant={ui.variant} best score={ui.best}/>}
      </div>
      {!menu&&<div className="pace">
        <i className="rank" aria-label={"Level "+(ui.level+1)}>{ui.level+1}</i><strong>{levels[ui.level]}</strong><span>{ui.speed}×</span>
        <div className="meter"><i style={{transform:"scaleX("+(ui.level===levels.length-1?1:ui.score%interval/interval)+")"}}/></div>
      </div>}
      <div className="utilities">
        {menu&&<><GitHubLink/><Help/></>}
        {["music","sfx"].map(key=><Button key={key} aria-label={key==="music"?"Music":"Sound effects"}
          aria-pressed={ui[key]} onClick={()=>act(key)}><Icon name={key} muted={!ui[key]}/></Button>)}
        {running&&<Button aria-label="Pause" onClick={()=>act("pause")}><Icon name="pause"/></Button>}
      </div>
    </header>
    {menu && <Lobby ui={ui} act={act}/>}
    {ui.mode==="crash" && <div className={"quip "+(ui.hole?"hole":"")} role="status">
      {ui.message}
    </div>}

    {(paused||over) && <div className="backdrop absolute inset-0 grid place-items-center pointer-events-auto">
      <section className="card glass flex flex-col items-center">
        <div className="summaryMark"><Icon name="snow"/></div>
        <h2>{paused?"Paused":"Game Over"}</h2>
        {over&&ui.record&&<strong className="record">NEW BEST</strong>}
        <div className="results">
          <div><small>Score</small>{ui.score}</div>
          <div><small><Icon name="trophy"/>Best</small>{ui.best}</div>
          <div><small>Level {ui.level+1}</small>{levels[ui.level]}</div>
        </div>
        {over && <Picker ui={ui} act={act}/>}
        {start}
        <div className="resultActions">
          {over&&<ShareScore variant={ui.variant} score={ui.score}/>}
          <Button variant="outline" className="return" onClick={()=>act("lobby")}><Icon name="back"/>Lobby</Button>
        </div>
      </section>
    </div>}
    {running && <div className="thumbs">
      {["down","jump"].map(key=><Button key={key} className="glass"
        onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);act(key,true)}}
        onLostPointerCapture={()=>act(key,false)}>
        <Icon name={key}/>{key==="down"?"Duck":"Jump"}
      </Button>)}
    </div>}
  </div>;
}
