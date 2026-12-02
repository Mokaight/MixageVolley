import {Player,level} from "./audio-engine.js";
import {records} from "./storage.js";
import {icon} from "./icons.js";
const $=id=>document.getElementById(id);
const clips=new Map(),pads=new Map();
let ready=false,draft=null,revision=0,busy=false,warning="";
const defaultName=pos=>"Personnalisé "+(pos-7);
const player=new Player((key,fraction)=>{
  for(const [pos,pad] of pads){
    pad.classList.toggle("active",pos===key);
    pad.lastElementChild.style.transform="scaleX("+(pos===key?fraction:0)+")"
  }
});
function volume(v,persist){
  $("volume").value=v;$("percent").textContent=v+" %";player.setVolume(v/100);
  if(persist)try{localStorage.setItem("volume",v)}catch{$("status").textContent="Volume appliqué pour cette session."}
}
let pref=null;try{pref=localStorage.getItem("volume")}catch{}
volume(pref!==null&&Number.isFinite(+pref)?Math.max(0,Math.min(100,+pref)):80,false);
$("volume").oninput=e=>volume(+e.target.value,true);
for(const id of ["full","settings","speaker"])$(id).innerHTML=icon(id);
$("full").onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$("status").textContent="Plein écran indisponible sur ce navigateur."}};
function refresh(){
  for(const [pos,pad] of pads){
    const clip=clips.get(pos);pad.disabled=!ready||(pos!==5&&!clip);
    if(pos>7)pad.querySelector("span").textContent=clip?.label||defaultName(pos)
  }
}
function makePads(config){
  pads.clear();$("grid").replaceChildren();
  for(let pos=1;pos<=9;pos++){
    const entry=config.find(s=>s.position===pos),pad=document.createElement("button");
    pad.className="pad"+(pos===5?" stop":pos>7?" custom":"");
    pad.innerHTML=icon(entry?.icon||(pos===5?"stop":"plus"))+"<span></span><i class='bar'></i>";
    pad.querySelector("span").textContent=entry?.label||(pos===5?"STOP":defaultName(pos));
    pad.disabled=true;pad.onclick=()=>pos===5?player.stop():player.play(pos,clips.get(pos)).catch(()=>{$("status").textContent="Lecture impossible. Touchez à nouveau le bouton."});
    pads.set(pos,pad);$("grid").append(pad)
  }
}
async function load(){
  ready=false;refresh();$("retry").hidden=true;$("status").textContent="Préparation des sons…";
  try{
    player.init();const response=await fetch("config.json");if(!response.ok)throw Error("Configuration indisponible.");
    const config=await response.json();makePads(config);
    const prepared=await Promise.all(config.map(async s=>{
      try{const response=await fetch(s.file);if(!response.ok)throw Error();
        const buffer=await player.ctx.decodeAudioData(await response.arrayBuffer());return [s.position,{...s,buffer,gain:level(buffer)}]
      }catch{throw Error("Chargement impossible pour "+s.label+".")}
    }));
    clips.clear();for(const [pos,s] of prepared)clips.set(pos,s);
    warning="";
    try{for(const r of await records("getAll")){
      try{const buffer=player.ctx.createBuffer(r.channels.length,r.channels[0].length,r.rate);
        r.channels.forEach((v,i)=>buffer.copyToChannel(v,i));clips.set(r.slot,{label:r.label,buffer,gain:level(buffer)})
      }catch{warning="Extrait personnel illisible. Remplacez-le dans les paramètres."}
    }}catch{warning="Stockage local indisponible."}
    ready=true;refresh();$("status").textContent=warning||"6 sons prêts"
  }catch(e){$("status").textContent=e.message;$("retry").hidden=false}
}
$("retry").onclick=load;
function slot(){return +$("slot").value}
function waveform(){
  const c=$("wave"),g=c.getContext("2d");g.clearRect(0,0,c.width,c.height);if(!draft)return;
  const data=draft.getChannelData(0),scale=c.width/draft.duration;
  g.fillStyle="#543765";g.fillRect(+$("start").value*scale,0,(+$("end").value-+$("start").value)*scale,c.height);
  g.fillStyle="#debaff";
  for(let x=0;x<c.width;x++){
    let max=0;const begin=Math.floor(x*data.length/c.width),end=Math.min(data.length,Math.ceil((x+1)*data.length/c.width));
    for(let i=begin;i<end;i+=Math.max(1,Math.floor((end-begin)/80)))max=Math.max(max,Math.abs(data[i]));
    g.fillRect(x,33-max*32,1,Math.max(1,max*64))
  }
}
function setDraft(buffer){
  draft=buffer;$("duration").textContent=buffer?"Durée du fichier · "+buffer.duration.toFixed(2)+" s":"Emplacement vide";
  $("start").value=0;$("end").value=buffer?Math.min(buffer.duration,60):0;
  waveform()
}
function edit(){
  revision++;player.stop();$("notice").textContent="";$("file").value="";
  const entry=clips.get(slot());$("label").value=entry?.label||defaultName(slot());setDraft(entry?.buffer||null)
}
$("settings").onclick=()=>{edit();$("dialog").showModal()};
$("dialog").onclose=()=>{revision++;player.stop()};
$("dialog").oncancel=e=>{if(busy)e.preventDefault()};
$("slot").onchange=edit;
$("file").onchange=async e=>{
  const file=e.target.files[0];if(!file)return;const token=++revision;player.stop();setDraft(null);
  try{
    if(file.size>30000000)throw Error("Le fichier dépasse 30 Mo.");
    if(!/\.(mp3|wav|m4a|ogg)$/i.test(file.name))throw Error("Format incompatible. Choisissez un MP3, WAV, M4A ou OGG.");
    $("notice").textContent="Décodage…";player.init();
    const buffer=await player.ctx.decodeAudioData(await file.arrayBuffer());if(token!==revision)return;
    setDraft(buffer);$("notice").textContent=""
  }catch(e){if(token===revision)$("notice").textContent=e.name==="EncodingError"?"Décodage impossible. Fichier corrompu ou codec incompatible.":e.message}
};
function selection(){
  if(!draft)throw Error("Importez d’abord un fichier audio.");
  const a=$("start").valueAsNumber,b=$("end").valueAsNumber;
  if(!(a>=0&&b>a&&b<=draft.duration&&Math.round(b*draft.sampleRate)>Math.round(a*draft.sampleRate)))throw Error("Vérifiez les bornes de l’extrait.");
  if(b-a>60)throw Error("L’extrait dépasse 60 secondes.");return [a,b]
}
for(const id of ["start","end"])$(id).oninput=()=>{player.stop();waveform()};
$("preview").onclick=async()=>{try{const [a,b]=selection();await player.play("preview",{buffer:draft,gain:level(draft,a,b)},a,b);$("notice").textContent=""}catch(e){$("notice").textContent=e.message}};
$("halt").onclick=()=>player.stop();
function action(id,fn){$(id).onclick=async()=>{
  if(busy)return;busy=true;revision++;$("editor").disabled=true;$("reset").disabled=true;document.querySelector(".close").disabled=true;player.stop();
  try{await fn();refresh()}catch(e){$("notice").textContent=e.name==="QuotaExceededError"?"Espace de stockage insuffisant.":e.name.endsWith("Error")&&e.name!=="Error"?"Sauvegarde locale impossible. "+e.message:e.message}
  finally{busy=false;$("editor").disabled=false;$("reset").disabled=false;document.querySelector(".close").disabled=false}
}}
action("save",async()=>{
  const [a,b]=selection(),rate=draft.sampleRate,first=Math.round(a*rate),length=Math.round(b*rate)-first;
  const buffer=player.ctx.createBuffer(draft.numberOfChannels,length,rate),channels=[];
  for(let i=0;i<draft.numberOfChannels;i++){const data=draft.getChannelData(i).slice(first,first+length);channels.push(data);buffer.copyToChannel(data,i)}
  const label=$("label").value.trim()||defaultName(slot());await records("put",{slot:slot(),label,rate,channels});
  clips.set(slot(),{label,buffer,gain:level(buffer)});edit();$("notice").textContent="Extrait enregistré."
});
action("remove",async()=>{if(!confirm("Supprimer cet extrait personnalisé ?"))return;await records("delete",slot());clips.delete(slot());edit();$("notice").textContent="Emplacement libéré."});
action("reset",async()=>{if(!confirm("Supprimer les deux extraits personnels et rétablir le volume à 80 % ?"))return;
  await records("clear");clips.delete(8);clips.delete(9);volume(80,true);edit();$("notice").textContent="Régie réinitialisée."
});
load();
