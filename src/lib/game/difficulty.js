import { hazards, physics } from "./constants";

import { challenge, choices } from "./settings";
export const levels=choices.difficulty;
export const interval = 125;
export const rank = score => Math.min(levels.length-1, Math.floor(score/interval));
export const pace = score => 1 + .85 * Math.min(1, score/800);

const easy = ["pine","gifts","pile","stump","ice","candy","hole"];
const hard = ["tree","pair","hole"];
const flying = ["owl","bauble","icicle"];
const pick = items => items[Math.floor(Math.random()*items.length)];

export function spawn(g){
  const level=rank(challenge(g)), intensity=Math.min(1,challenge(g)/650);
  const air=level>=2 && !g.lastAir && Math.random()<.25+.055*level;
  const pool=air?flying:level && Math.random()<.23+.1*level?hard:easy;
  const kind=g.steps?pick(pool.filter(k=>k!==g.lastKind)):"pine";
  const [width,h]=hazards[kind];
  const w=kind==="hole"?Math.min(width+75*intensity,g.speed*.44):width;
  g.objects.push({kind,x:g.width+w/2,w,h,air,bottom:air?53:0});
  g.steps++;
  g.lastAir=air;
  g.lastKind=kind;
  // Keep a full jump and landing available between consecutive ground hazards.
  const recovery=air?.72:physics.airTime+.10;
  g.next=recovery+(1-intensity)*.42+Math.random()*(.51-.38*intensity)+w/g.speed;
}
