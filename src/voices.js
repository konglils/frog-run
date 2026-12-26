// Each cue refers to one or more regions of the cleaned, mono recording.
let samples, voiceUntil=0, previewVoice=null;
const clips=new Map(), speaking=new Set();
function decodePCM(encoded){
  const data=atob(encoded),pcm=new Float32Array(data.length/2);
  for(let i=0;i<pcm.length;i++){
    let n=data.charCodeAt(i*2)+256*data.charCodeAt(i*2+1);
    pcm[i]=(n>=32768?n-65536:n)/32768
  }
  return pcm
}
function getClip(name){
  if(clips.has(name))return clips.get(name);
  if(!samples)samples=decodePCM(voicePCM);
  const parts=voiceRanges[name].map(([a,b])=>samples.subarray(round(a*voiceRate),round(b*voiceRate)));
  const len=parts.reduce((n,part)=>n+part.length,0);
  const clip=audioCtx.createBuffer(1,len,voiceRate);
  let dest=clip.getChannelData(0),cursor=0;
  for(const part of parts){
    dest.set(part,cursor);
    // Fade at edit points, including the join between “大狗” and “叫”.
    for(const [start,step,sec] of [[cursor,1,.008],[cursor+part.length-1,-1,.024]]){
      const count=round(voiceRate*sec);
      for(let i=0;i<count;i++)dest[start+step*i]*=sin(PI*.5*i/count)**2
    }
    cursor+=part.length
  }
  clips.set(name,clip);
  return clip
}
function setPreview(voice){
  previewVoice=voice;
  const b=buttons.listen;
  b.title=voice?'停止试听':'点奶蛙试听完整原声';
  b.setAttribute('aria-label',b.title);
  b.setAttribute('aria-pressed',String(!!voice))
}
function stopVoices(){
  if(previewVoice)setPreview(null);
  for(const v of speaking){
    const t=audioCtx.currentTime;
    v.gain.gain.setTargetAtTime(0,t,.004);
    v.source.stop(t+.022)
  }
  speaking.clear();
  voiceUntil=0;
  mixEffects()
}
// A jump can follow the end of a call. Never stack voices on a double tap.
function say(name,wait=0,priority=false){
  if(muted||!audioCtx||!output)return false;
  let now=audioCtx.currentTime;
  if(voiceUntil>now+wait){
    if(!priority)return false;
    stopVoices();
    now+=.022
  }
  const clip=getClip(name),start=max(now,voiceUntil);
  const source=audioCtx.createBufferSource(),gain=audioCtx.createGain();
  source.buffer=clip;
  source.connect(gain);gain.connect(output);
  const line={source,gain,start};
  speaking.add(line);
  if(name==='full')setPreview(line);
  source.onended=()=>{
    speaking.delete(line);
    if(line===previewVoice)setPreview(null);
    source.disconnect();gain.disconnect()
  };
  source.start(start);
  voiceUntil=start+clip.duration;
  mixEffects();
  return true
}
function listen(){
  if(previewVoice){stopVoices();return}
  if(muted)toggleSound();
  say('full')
}
function voiceLevel(){
  if(!previewVoice)return 0;
  const at=floor((audioCtx.currentTime-previewVoice.start)*voiceRate);
  let sum=0;
  for(let i=max(0,at-960);i<min(at,samples.length);i+=8)sum+=samples[i]**2;
  return min(1,sqrt(sum/120)*5)
}
