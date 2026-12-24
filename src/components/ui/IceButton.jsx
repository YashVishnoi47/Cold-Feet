"use client";

import { iceImpact } from "./iceImpact";

const VEINS = [
  "M0 0 L26 14 L40 12 M26 14 L34 28 M18 8 L20 -2 M30 17 L44 24",
  "M200 60 L172 44 L158 47 M172 44 L164 30 M180 50 L176 62 M166 46 L152 38",
  "M200 4 L180 12 L170 8 M180 12 L186 24",
  "M0 56 L18 46 L30 50 M18 46 L14 34",
];

function follow(e){
  const button=e.currentTarget;
  const bounds=button.getBoundingClientRect();
  button.style.setProperty("--ice-x",e.clientX-bounds.left+"px");
  button.style.setProperty("--ice-y",e.clientY-bounds.top+"px");
}

export default function IceButton({className,children,onClick}){
  return <button type="button" className={"iceButton "+className}
    onPointerEnter={follow} onPointerMove={follow}
    onPointerDown={e=>{
      if(e.button!==0) return;
      follow(e);
      iceImpact(e.currentTarget,e.clientX,e.clientY);
    }}
    onClick={e=>{
      if(e.detail===0) iceImpact(e.currentTarget);
      onClick(e);
    }}>
    <span className="iceFace" aria-hidden="true">
      <i className="icePatch"/>
      <svg viewBox="0 0 200 60" preserveAspectRatio="none">
        {VEINS.map(d=><path key={d} d={d}/>)}
      </svg>
      <i className="iceSheen"/>
      <i className="iceStars">✦</i>
    </span>
    {children}
  </button>;
}
