import { snowman } from "./snowmen";

async function asset(src){
  const image=new Image();
  image.src=src;
  await image.decode();
  return image;
}

export async function scoreImage(score,best,variant){
  const [landscape,logo]=await Promise.all([
    asset("/alpine.webp"),asset("/cold-feet.svg"),
    document.fonts.load("italic 800 80px BarlowCond"),
    document.fonts.load("700 48px BarlowCond"),
  ]);
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=1080;
  const c=canvas.getContext("2d");
  const side=Math.min(landscape.width,landscape.height);
  c.drawImage(landscape,(landscape.width-side)/2,(landscape.height-side)/2,side,side,0,0,1080,1080);
  const sky=c.createLinearGradient(0,0,0,840);
  sky.addColorStop(0,"#041e42ed");
  sky.addColorStop(.52,"#093e77ad");
  sky.addColorStop(1,"#123c6600");
  c.fillStyle=sky;
  c.fillRect(0,0,1080,840);
  for(let i=1;i<90;i++){
    const x=i*349%1080,y=i*i*157%1010;
    if(x>175&&x<905&&y<510) continue;
    c.fillStyle=i%3?"#ffffff94":"#ffffffcc";
    c.beginPath();
    c.arc(x,y,2+i%6,0,2*Math.PI);
    c.fill();
  }
  c.drawImage(logo,343,56,90,90);
  c.fillStyle="white";
  c.font="italic 800 78px BarlowCond";
  c.fillText("COLD FEET",452,128);
  c.textAlign="center";
  c.font="700 48px BarlowCond";
  c.fillStyle="#ffe19a";
  c.fillText(best?"PERSONAL BEST":"RUN SCORE",540,237);
  c.font="italic 800 280px BarlowCond";
  c.shadowColor="#08234b99";
  c.shadowBlur=22;
  c.shadowOffsetY=12;
  c.fillStyle="white";
  c.fillText(score.toLocaleString("en-US"),530,475,900);
  c.shadowColor="transparent";
  c.fillStyle="#16356855";
  c.beginPath();
  c.ellipse(540,970,180,24,0,0,2*Math.PI);
  c.fill();
  c.translate(540,972);
  c.scale(4,4);
  snowman(c,variant,null,.58);

  const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/png"));
  if(!blob) throw new Error("PNG export failed");
  return new File([blob],"cold-feet-"+(best?"best-":"score-")+score+".png",{type:blob.type});
}
