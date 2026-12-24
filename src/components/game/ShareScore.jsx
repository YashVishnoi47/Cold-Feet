import { useEffect, useRef, useState } from "react";
import { scoreImage } from "@/lib/game/scoreImage";
import Button from "@/components/ui/Button";

export const repository="https://github.com/YashVishnoi47/Cold-Feet";

export function GitHubLink(){
  return <a className="github" href={repository} target="_blank" rel="noopener noreferrer" aria-label="Cold Feet on GitHub" title="View on GitHub">
    <svg viewBox="0 0 24 24" width="23" height="23" fill="currentColor" aria-hidden="true">
      <path d="M12 .7a11.6 11.6 0 0 0-3.67 22.6c.58.1.8-.26.8-.57v-2.17c-3.24.7-3.92-1.38-3.92-1.38-.53-1.34-1.29-1.7-1.29-1.7-1.06-.73.08-.71.08-.71 1.17.08 1.79 1.2 1.79 1.2 1.04 1.79 2.73 1.28 3.4.98.1-.75.41-1.27.74-1.56-2.58-.29-5.3-1.29-5.3-5.74 0-1.27.45-2.31 1.2-3.13-.12-.3-.52-1.48.12-3.09 0 0 .98-.31 3.2 1.19a11.2 11.2 0 0 1 5.82 0c2.22-1.5 3.19-1.19 3.19-1.19.64 1.61.24 2.79.12 3.09.75.82 1.2 1.86 1.2 3.13 0 4.46-2.73 5.44-5.32 5.73.42.37.79 1.07.79 2.16v3.19c0 .31.21.68.8.57A11.6 11.6 0 0 0 12 .7Z"/>
    </svg>
  </a>;
}

export default function ShareScore({score,best=false,variant}){
  const dialog=useRef(null);
  const [open,setOpen]=useState(false);
  const [image,setImage]=useState(null);
  const [message,setMessage]=useState("");
  const label=best?"Share personal best":"Share score";

  // Prepare the file before the next tap so sharing retains user activation.
  useEffect(()=>{
    if(!open) return;
    let cancelled=false,url;
    scoreImage(score,best,variant).then(file=>{
      if(cancelled) return;
      url=URL.createObjectURL(file);
      const native=!!navigator.share && !!navigator.canShare?.({files:[file]});
      setImage({file,url,native});
    }).catch(()=>{
      if(!cancelled) setMessage("Couldn’t create the image. Close and try again.");
    });
    return ()=>{
      cancelled=true;
      if(url) URL.revokeObjectURL(url);
    };
  },[open,score,best,variant]);

  function show(){
    setMessage("");
    setOpen(true);
    dialog.current.showModal();
  }

  async function share(){
    try{
      await navigator.share({files:[image.file]});
      dialog.current?.close();
    }catch(error){
      if(error.name!=="AbortError") setMessage("Download the PNG and attach it in your app.");
    }
  }

  return <>
    <Button className={best?"shareBest":"return"} variant={best?"secondary":"outline"} aria-label={label} title={label} onClick={show}>
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="6" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4"/>
      </svg>
      {!best&&"Share"}
    </Button>
    <dialog ref={dialog} onClose={()=>{setOpen(false);setImage(null)}} className="guide shareDialog" aria-label={label} onClick={e=>{if(e.target===dialog.current) dialog.current.close()}}>
      <div>
        <button className="closeShare" aria-label="Close sharing" onClick={()=>dialog.current.close()}>×</button>
        <h2>{label}</h2>
        {image?<img className="scorePreview" src={image.url} alt={"Cold Feet "+(best?"personal best":"score")+" of "+score+" points"}/>:!message&&<p role="status">Creating image…</p>}
        {image&&<div className="shareActions">
          {image.native&&<button onClick={share}>Share image</button>}
          <a download={image.file.name} href={image.url}>Download PNG</a>
        </div>}
        <output aria-live="polite">{message||(image&&!image.native?"Attach the downloaded image to your post or message.":"")}</output>
      </div>
    </dialog>
  </>;
}
