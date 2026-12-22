// Marker parsing uses original source time in seconds (never slowed playback time).
export function normalizeMarkers(data,duration){
 const list=Array.isArray(data)?data:Array.isArray(data?.markers)?data.markers:Array.isArray(data?.chapters)?data.chapters:Array.isArray(data?.rehearsalMarkers)?data.rehearsalMarkers:[];
 return list.map(m=>({label:String(m.label??m.name??m.title??(m.measure!=null?'m. '+m.measure:'Marker')).slice(0,90),time:Number(m.timeSeconds??m.seconds??m.time??m.startTime??(m.timeMs!=null?m.timeMs/1000:m.startMs!=null?m.startMs/1000:NaN))})).filter(m=>Number.isFinite(m.time)&&m.time>=0&&m.time<=duration).sort((a,b)=>a.time-b.time).filter((m,i,a)=>i===0||m.time!==a[i-1].time||m.label!==a[i-1].label);
}
export function embeddedMarkers(buffer){
 const v=new DataView(buffer),u=new Uint8Array(buffer),n=u.length;
 const str=(o,len)=>String.fromCharCode(...u.subarray(o,o+len));
 const ascii=(o,len)=>new TextDecoder().decode(u.subarray(o,o+len)).replace(/\0.*$/s,'').trim();
 if(n>=12&&str(0,4)==='RIFF'&&str(8,4)==='WAVE'){
  let rate=0;const cues=[],labels=new Map();
  for(let o=12;o+8<=n;){const id=str(o,4),size=v.getUint32(o+4,true),p=o+8,end=p+size;if(end>n)break;
   if(id==='fmt '&&size>=8)rate=v.getUint32(p+4,true);
   if(id==='cue '&&size>=4){const count=Math.min(v.getUint32(p,true),Math.floor((size-4)/24));for(let i=0;i<count;i++){const q=p+4+i*24;cues.push({id:v.getUint32(q,true),sample:v.getUint32(q+20,true)});}}
   if(id==='LIST'&&size>=4&&str(p,4)==='adtl'){for(let q=p+4;q+8<=end;){const sub=str(q,4),len=v.getUint32(q+4,true),a=q+8;if(a+len>end)break;if(sub==='labl'&&len>=4)labels.set(v.getUint32(a,true),ascii(a+4,len-4));q=a+len+(len%2);}}
   o=end+(size%2);
  }
  return rate?cues.map(c=>({label:labels.get(c.id)||'Cue '+c.id,time:c.sample/rate})):[];
 }
 // ID3v2.3/2.4 CHAP frames with optional TIT2 sub-frame labels.
 if(n>=10&&str(0,3)==='ID3'&&[3,4].includes(u[3])&&!(u[5]&0xc0)){
  const sync=o=>((u[o]&127)<<21)|((u[o+1]&127)<<14)|((u[o+2]&127)<<7)|(u[o+3]&127);
  const sizeAt=o=>u[3]===4?sync(o):v.getUint32(o,false);const end=Math.min(n,10+sync(6)),out=[];
  for(let o=10;o+10<=end;){const id=str(o,4),size=sizeAt(o+4),p=o+10;if(!size||p+size>end)break;
   if(id==='CHAP'&&u[o+9]===0){let z=p;while(z<p+size&&u[z]!==0)z++;if(z+17<=p+size){let label=ascii(p,z-p),time=v.getUint32(z+1,false)/1000;for(let q=z+17;q+10<=p+size;){const fid=str(q,4),len=sizeAt(q+4),a=q+10;if(!len||a+len>p+size)break;if(fid==='TIT2'&&len>1){const enc=u[a];try{label=new TextDecoder(enc===1?'utf-16':enc===2?'utf-16be':enc===0?'iso-8859-1':'utf-8').decode(u.subarray(a+1,a+len)).replace(/\0+$/,'').trim()||label;}catch{}}q=a+len;}out.push({label:label||'Chapter',time});}}
   o=p+size;
  }
  return out;
 }
 return [];
}
// Waveform-similarity overlap-add: keep source sample rate and select nearby grain
// phases for each synthesis hop. Original-rate playback bypasses this processing.
export function stretchChannels(channels,sampleRate,rate){
 if(!Number.isFinite(rate)||rate<0.5||rate>1.25||!channels.length||!channels[0].length)throw Error('Invalid practice speed or source audio.');
 const length=channels[0].length,outputLength=Math.max(1,Math.round(length/rate));
 if(rate===1)return channels.map(c=>c.slice());
 const hop=Math.max(8,Math.round(sampleRate*.025)),grain=2*hop,search=Math.round(sampleRate*.012),stride=Math.max(1,Math.round(sampleRate/8000)),candidateStep=Math.max(1,Math.round(sampleRate/3500)),out=channels.map(()=>new Float32Array(outputLength));
 const source=channels[0],reference=out[0];let previous=0;
 for(let pos=0;pos<outputLength;pos+=hop){
  const expected=Math.round(pos*rate),limit=Math.max(0,length-grain),nominal=Math.min(limit,Math.max(0,expected));let chosen=nominal;
  if(pos>0 && grain<length){
   let best=-Infinity;const lo=Math.max(0,nominal-search),hi=Math.min(limit,nominal+search);
   for(let candidate=lo;candidate<=hi;candidate+=candidateStep){let cross=0,aa=0,bb=0;const overlap=Math.min(hop,outputLength-pos);
    for(let i=0;i<overlap;i+=stride){const a=reference[pos+i],b=source[candidate+i];cross+=a*b;aa+=a*a;bb+=b*b;}
    const score=cross/Math.sqrt(aa*bb+1e-12)-.018*Math.abs(candidate-nominal)/Math.max(1,search);
    if(score>best){best=score;chosen=candidate;}
   }
  }
  for(let c=0;c<out.length;c++){const dest=out[c],src=channels[c];for(let i=0;i<grain&&pos+i<outputLength;i++){const x=src[Math.min(length-1,chosen+i)]||0;const w=pos!==0&&i<hop?i/hop:1;dest[pos+i]=dest[pos+i]*(1-w)+x*w;}}
  previous=chosen;
 }
 // Fade the final few milliseconds to avoid hard discontinuities from cropping.
 const tail=Math.min(outputLength,Math.round(sampleRate*.004));for(const c of out)for(let i=0;i<tail;i++)c[outputLength-1-i]*=i/tail;
 return out;
}
export function makeTakeFilename(s,id){
 const safe=x=>String(x||'').normalize('NFKD').replace(/[^a-zA-Z0-9_-]+/g,'-').replace(/^-+|-+$/g,'').slice(0,65);
 const tokens=[safe(s.assignmentId),safe(s.assignmentTitle||s.trackName||'BTHS'),safe(s.passageLabel),s.mode==='track'?'speed'+Math.round(s.speed*100)+'pct':safe(s.bpm)+'BPM','Take'+String(id).padStart(2,'0')].filter(Boolean);
 return tokens.join('_')+'.wav';
}
