import { useRef, useState } from "react";
import Button from "@/components/ui/Button";

export const repository="https://github.com/YashVishnoi47/Cold-Feet";

export function GitHubLink(){
  return <a className="github" href={repository} target="_blank" rel="noopener noreferrer" aria-label="Cold Feet on GitHub" title="View on GitHub">
    <svg viewBox="0 0 24 24" width="23" height="23" fill="currentColor" aria-hidden="true">
      <path d="M12 .7a11.6 11.6 0 0 0-3.67 22.6c.58.1.8-.26.8-.57v-2.17c-3.24.7-3.92-1.38-3.92-1.38-.53-1.34-1.29-1.7-1.29-1.7-1.06-.73.08-.71.08-.71 1.17.08 1.79 1.2 1.79 1.2 1.04 1.79 2.73 1.28 3.4.98.1-.75.41-1.27.74-1.56-2.58-.29-5.3-1.29-5.3-5.74 0-1.27.45-2.31 1.2-3.13-.12-.3-.52-1.48.12-3.09 0 0 .98-.31 3.2 1.19a11.2 11.2 0 0 1 5.82 0c2.22-1.5 3.19-1.19 3.19-1.19.64 1.61.24 2.79.12 3.09.75.82 1.2 1.86 1.2 3.13 0 4.46-2.73 5.44-5.32 5.73.42.37.79 1.07.79 2.16v3.19c0 .31.21.68.8.57A11.6 11.6 0 0 0 12 .7Z"/>
    </svg>
  </a>;
}

function shareUrl(){
  const {origin,protocol,hostname,pathname}=window.location;
  const local=/^(localhost|127\.|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.|\[|.*\.local$)/i;
  return protocol==="https:" && !local.test(hostname)?origin+pathname:repository;
}

export default function ShareScore({score,best=false}){
  const dialog=useRef(null), field=useRef(null);
  const [url,setUrl]=useState(repository);
  const [native,setNative]=useState(false);
  const [message,setMessage]=useState("");
  const label=best?"Share personal best":"Share score";
  const points=score+(score===1?" point":" points");
  const text=(best?"My personal best in Cold Feet is "+points:"I scored "+points+" in Cold Feet")+"! Can you beat it? ⛄";
  const full=text+"\n"+url;

  function open(){
    setUrl(shareUrl());
    setNative(typeof navigator.share==="function");
    setMessage("");
    dialog.current.showModal();
  }

  async function share(){
    try{
      await navigator.share({title:"Cold Feet",text,url});
      dialog.current.close();
    }catch(error){
      if(error.name!=="AbortError") setMessage("Try WhatsApp or copy the score below.");
    }
  }

  async function copy(){
    try{
      await navigator.clipboard.writeText(full);
      setMessage("Score copied!");
    }catch{
      field.current.focus();
      field.current.select();
      setMessage("Use your device’s Copy command on the selected text.");
    }
  }

  return <>
    <Button className={best?"shareBest":"return"} variant={best?"secondary":"outline"} aria-label={label} title={label} onClick={open}>
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="6" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4"/>
      </svg>
      {!best&&"Share"}
    </Button>
    <dialog ref={dialog} className="guide shareDialog" aria-label={label} onClick={e=>{if(e.target===dialog.current) dialog.current.close()}}>
      <div>
        <button className="closeShare" aria-label="Close sharing" onClick={()=>dialog.current.close()}>×</button>
        <h2>{label}</h2>
        <textarea ref={field} aria-label="Score message" readOnly value={full} onFocus={e=>e.target.select()}/>
        <div className="shareActions">
          <a href={"https://wa.me/?text="+encodeURIComponent(full)} target="_blank" rel="noopener noreferrer">WhatsApp</a>
          <button onClick={copy}>Copy score</button>
          {native&&<button onClick={share}>More apps…</button>}
        </div>
        <output aria-live="polite">{message}</output>
      </div>
    </dialog>
  </>;
}
