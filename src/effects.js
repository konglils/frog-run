// Recorded Freesound clips only. See audio/SOURCES.md for the CC0 credits.
const fxClips=new Map(),playingFX=new Set();
let fxSamples,foleyBus,lastRing=-1,lastWoof=-3;
function mixEffects(){
  if(!foleyBus)return;
  const now=audioCtx.currentTime,level=foleyBus.gain;
  level.cancelScheduledValues(now);
  if(voiceUntil>now){
    level.setTargetAtTime(.51,now,.016);
    level.setTargetAtTime(1,voiceUntil,.08)
  }else level.setTargetAtTime(1,now,.025)
}
function clearEffects(){
  for(const source of playingFX){
    source.disconnect();source.stop()
  }
  playingFX.clear();
  lastRing=-1;lastWoof=-3
}
function sound(key,level,rate=1,spread=.05,delay=0){
  // 'fail': TaranP, horn_fail_wahwah_2 (CC0), trimmed and sped up 1.2x.
  // https://freesound.org/people/TaranP/sounds/362205/
  const phase=key==='fail'?'caught':'run';
  if(mode!==phase||muted||!output||!audioCtx)return;
  if(!foleyBus){
    foleyBus=audioCtx.createGain();foleyBus.connect(output);
    mixEffects()
  }
  if(!fxClips.has(key)){
    if(!fxSamples)fxSamples=decodePCM(fxPCM);
    const [offset,n]=fxRanges[key];
    const buffer=audioCtx.createBuffer(1,n,voiceRate);
    buffer.getChannelData(0).set(fxSamples.subarray(offset,offset+n));
    fxClips.set(key,buffer)
  }
  const source=audioCtx.createBufferSource(),volume=audioCtx.createGain();
  source.buffer=fxClips.get(key);
  source.playbackRate.value=rate*(1+spread*(Math.random()*2-1));
  volume.gain.value=level;
  source.connect(volume);volume.connect(foleyBus);
  playingFX.add(source);
  source.onended=()=>{playingFX.delete(source);source.disconnect();volume.disconnect()};
  source.start(audioCtx.currentTime+delay)
}
function jumpSound(again){
  if(again){
    sound('tap',.38,1.03);sound('wings',.38,1.22,.06,.023)
  }else{
    sound(jumpIndex%2?'pop':'click',.43,1.04,.07);
    sound('sweep',.24,1.16)
  }
}
function bellSound(){
  // Several bells can reach the phone in one frame.
  if(seconds-lastRing<.085)return;
  const chained=seconds-lastRing<.35;
  lastRing=seconds;
  sound('ring',chained?.30:.43,chained?1.09:.97,.035)
}
function toolSound(key){
  if(key==='id'){
    sound('snap',.64,1.02);sound('sparkle',.41,1.14,.04,.05)
  }else if(key==='umbrella'){
    sound('rustle',.57,1.09);sound('pop',.32,.91,.04,.06)
  }else{
    sound('glass',.51,1.14);sound('sweep',.42,1.17)
  }
}
