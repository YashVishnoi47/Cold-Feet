export const choices = {
  difficulty:["Flurry","Snowfall","Whiteout","Blizzard","Polar Storm"],
  weather:["Snow","Clear","Blizzard","Mist"],
  daylight:["Dynamic","Daylight","Sunset","Aurora"],
  holiday:["Christmas","New Year","Winter"],
  breeze:["Gentle","Still","Gusty"],
};

export const defaults=Object.fromEntries(Object.keys(choices).map(key=>[key,0]));
export const challenge=g=>g.score+125*g.settings.difficulty;
export const skyPhase=g=>g.settings.daylight?g.settings.daylight-1:g.sky;
