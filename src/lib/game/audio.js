export function createSound(){
  let ctx, bus, volume, loop, noise, track, started=0, offset=0, loading=false;
  const abort=new AbortController();

  const clips=new Map();
  let reaction;

  async function preload(name){
    if(clips.has(name)) return;
    clips.set(name,null);
    try {
      const response=await fetch("/"+name+".wav",{signal:abort.signal});
      const buffer=await ctx.decodeAudioData(await response.arrayBuffer());
      if(!abort.signal.aborted) clips.set(name,buffer);
    }catch{
      // Leave the synthesized impact audible and retry on the next gesture.
      clips.delete(name);
    }
  }

  function cry(name){
    const buffer=clips.get(name);
    if(!buffer) return;
    const source=ctx.createBufferSource();
    const gain=ctx.createGain();
    const t=ctx.currentTime;
    source.buffer=buffer;
    source.connect(gain);
    gain.connect(bus);
    if(name==="plunge"){
      source.playbackRate.setValueAtTime(1.09,t);
      source.playbackRate.linearRampToValueAtTime(.71,t+1.65);
      gain.gain.setValueAtTime(1.65,t);
      gain.gain.exponentialRampToValueAtTime(.05,t+2);
    }else{
      gain.gain.value=1.24;
    }
    reaction=source;
    source.onended=()=>{if(reaction===source) reaction=null;};
    source.start(t);
  }

  async function load(g){
    loading=true;
    try {
      const response=await fetch("/winter.wav",{signal:abort.signal});
      const buffer=await ctx.decodeAudioData(await response.arrayBuffer());
      if(abort.signal.aborted) return;
      // Smooth the waveform at the wrap point.
      for(let n=0;n<buffer.numberOfChannels;n++){
        const data=buffer.getChannelData(n);
        for(let i=0;i<240;i++){
          data[i]*=i/240;
          data[data.length-1-i]*=i/240;
        }
      }
      track=buffer;
      sync(g);
    } catch { loading=false; }
  }

  function sync(g){
    if(!ctx) return;
    bus.gain.value=g.sfx?.65:0;
    if(reaction && (!g.sfx || g.mode!=="crash")){
      reaction.stop();
      reaction=null;
    }
    const level=g.mode==="crash"&&g.sfx?.095:g.mode==="over"?.19:.42;
    volume.gain.setTargetAtTime(g.music?level:0,ctx.currentTime,.05);
    if(g.music&&!loading) load(g);
    const active=g.music && g.mode!=="paused" && !document.hidden;
    if(track && active && !loop){
      loop=ctx.createBufferSource();
      loop.buffer=track;
      loop.loop=true;
      loop.connect(volume);
      started=ctx.currentTime;
      loop.start(0,offset);
    }else if(loop && !active){
      offset=(offset+ctx.currentTime-started)%track.duration;
      loop.stop();
      loop=null;
    }
    if(document.hidden) ctx.suspend().catch(()=>{});
    else if(ctx.state!=="running") ctx.resume().catch(()=>{});
  }

  function unlock(g){
    if(!ctx){
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio) return;
      ctx=new Audio();
      bus=ctx.createGain();
      volume=ctx.createGain();
      bus.connect(ctx.destination);
      volume.connect(ctx.destination);
      const silent=ctx.createBufferSource();
      silent.buffer=ctx.createBuffer(1,1,ctx.sampleRate);
      silent.connect(ctx.destination);
      silent.start();
      noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
      const samples=noise.getChannelData(0);
      for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
    }
    preload("plunge");
    preload("burst");
    sync(g);
  }

  // Filtered snow noise and short pitch sweeps, all on the effects bus.
  function burst(start,end,length,level,delay=0,type="noise"){
    const t=ctx.currentTime+delay;
    const gain=ctx.createGain();
    gain.connect(bus);
    gain.gain.setValueAtTime(.0001,t);
    gain.gain.linearRampToValueAtTime(level,t+.008);
    gain.gain.exponentialRampToValueAtTime(.0001,t+length);
    let source,pitch;
    if(type==="noise"){
      source=ctx.createBufferSource();
      source.buffer=noise;
      const filter=ctx.createBiquadFilter();
      filter.type="bandpass";
      filter.Q.value=.8;
      source.connect(filter);
      filter.connect(gain);
      pitch=filter.frequency;
    }else{
      source=ctx.createOscillator();
      source.type=type;
      source.connect(gain);
      pitch=source.frequency;
    }
    pitch.setValueAtTime(start,t);
    pitch.exponentialRampToValueAtTime(end,t+length);
    source.start(t);
    source.stop(t+length);
  }

  function fx(name,power=1){
    if(!ctx||!bus.gain.value) return;
    switch(name){
      case "step":
        burst(1800+Math.random()*900,330,.12,.19);
        burst(470,120,.09,.28,.018);break;
      case "click":
        burst(2450,850,.085,.18,0,"sine");
        burst(5500,1600,.095,.2);
        break;
      case "jump":
        burst(125,56,.125,.29,0,"triangle");
        burst(5600,2200,.135,.2,.014);
        burst(260,870,.21,.21,0,"sine");
        burst(850,4200,.25,.16);break;
      case "land":
        burst(160,44,.16,.32*power,0,"sine");
        burst(3100,420,.29,.42*power);break;
      case "slide": burst(4700,240,.57,.32);break;
      case "plunge":
        cry("plunge");
        burst(2400,130,1.1,.18);
        burst(1320,88,1.05,clips.get("plunge")?.035:.19,0,"sine");
        break;
      case "crash":
        cry("burst");
        burst(180,38,.32,.35,.055,"triangle");
        for(let i=0;i<5;i++) burst(4800,260,.18,.33/(i+1),.075+i*.06);
        break;
      case "start":
      case "record":
      case "bell":
        if(name!=="bell") burst(360,5100,.57,.27);
        for(let i=0;i<(name==="record"?15:7);i++){
          const f=1600+Math.random()*4200;
          burst(f,f*.97,.27,.055,i*.027,"sine");
        }
        break;
      case "variant": burst(410,990,.115,.23,0,"sine");break;
      default: burst(780,350,.08,.16,0,"sine");
    }
  }
  return {unlock,sync,fx,close(){abort.abort();ctx?.close()}};
}
