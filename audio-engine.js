export function level(buffer,from=0,to=buffer.duration){
  let sum=0,count=0,peak=0;
  for(let ch=0;ch<buffer.numberOfChannels;ch++){
    const data=buffer.getChannelData(ch);
    for(let i=Math.round(from*buffer.sampleRate);i<Math.min(data.length,Math.round(to*buffer.sampleRate));i++){
      const amplitude=Math.abs(data[i]); peak=Math.max(peak,amplitude);
      if(amplitude>0.008){sum+=amplitude*amplitude;count++}
    }
  }
  return count?Math.min(4,0.15/Math.sqrt(sum/count),0.94/peak):1;
}
export class Player{
  constructor(onFrame){this.onFrame=onFrame;this.ticket=0;this.volume=.8}
  init(){
    if(this.ctx)return;
    const Context=window.AudioContext||window.webkitAudioContext;
    if(!Context)throw Error("Ce navigateur ne prend pas en charge Web Audio.");
    this.ctx=new Context({latencyHint:"interactive"});
    this.master=this.ctx.createGain();this.master.gain.value=this.volume;this.master.connect(this.ctx.destination);
  }
  setVolume(value){this.volume=value;if(this.master)this.master.gain.value=value}
  stop(){
    this.ticket++;cancelAnimationFrame(this.frame);
    if(this.source){this.source.onended=null;this.source.stop();this.source.disconnect();this.gain.disconnect();this.source=null}
    this.onFrame(null,0)
  }
  async play(key,clip,from=0,to=clip.buffer.duration){
    this.stop();const token=this.ticket;
    if(this.ctx.state!=="running")await this.ctx.resume();
    if(token!==this.ticket)return;
    const source=this.ctx.createBufferSource(), gain=this.ctx.createGain();
    source.buffer=clip.buffer;gain.gain.value=clip.gain;source.connect(gain);gain.connect(this.master);
    this.source=source;this.gain=gain;
    source.onended=()=>{if(token===this.ticket)this.stop()};
    const now=this.ctx.currentTime,length=to-from;
    source.start(0,from,length);
    const tick=()=>{if(token!==this.ticket)return;this.onFrame(key,Math.min(1,(this.ctx.currentTime-now)/length));this.frame=requestAnimationFrame(tick)};
    tick()
  }
}
