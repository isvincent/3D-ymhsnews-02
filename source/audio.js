let context,enabled=false,interval,beat=0
function tone(frequency,length,volume,type='sine',delay=0){
 if(!enabled)return
 const t=context.currentTime+delay,o=context.createOscillator(),g=context.createGain()
 o.type=type;o.frequency.value=frequency
 g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(volume,t+.013)
 g.gain.exponentialRampToValueAtTime(.00001,t+length)
 o.connect(g).connect(context.destination);o.start(t);o.stop(t+length)
}
export function click(kind){
 if(!enabled)return
 if(kind==='drawer'||kind==='paper'){
  const length=kind==='drawer'?.36:.21
  const buffer=context.createBuffer(1,context.sampleRate*length,context.sampleRate)
  let arr=buffer.getChannelData(0)
  for(let i=0;i<arr.length;i++)arr[i]=(Math.random()-.5)*Math.sin(Math.PI*i/arr.length)*.16
  const source=context.createBufferSource(),filter=context.createBiquadFilter()
  source.buffer=buffer;filter.type='bandpass';filter.frequency.value=kind==='drawer'?400:4200
  source.connect(filter).connect(context.destination);source.start()
  if(kind==='drawer')tone(115,.19,.15,'triangle',.28)
 }else tone(780,.093,.065)
}
export function playing(){return !!interval}
export function toggle(radio=false){
 if(!context)context=new AudioContext()
 context.resume()
 const wasPlaying=playing()
 if(radio||enabled){clearInterval(interval);interval=null}
 if(!radio)enabled=!enabled
 else if(!wasPlaying){
   enabled=true
   interval=setInterval(()=>{
    let chord=[[48,55,59,64],[45,52,55,60],[41,48,52,57],[43,50,53,59]][Math.floor(beat/8)%4]
    const key=chord[[0,2,1,3,1,2,3,2][beat++%8]]
    tone(440*2**((key-69)/12),1.52,.052,'triangle')
   },316)
 }
 click()
 return enabled
}
