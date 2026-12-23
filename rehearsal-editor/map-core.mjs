export const KINDS=['rehearsal','measure','tempo','meter','note','passage'];
export const roundTime=t=>Math.round(t*1000)/1000;
export const sorted=markers=>[...markers].sort((a,b)=>a.timeSeconds-b.timeSeconds||(a.measure||0)-(b.measure||0)||a.label.localeCompare(b.label));
const numberOrNull=x=>x===null||x===undefined||x===''?null:Number(x);
export function normalizeMarker(m,duration,idFactory){
 if(!m||typeof m!=='object')throw Error('Invalid marker entry.');
 let time=Number(m.timeSeconds??m.seconds??m.time??(m.timeMs!=null?m.timeMs/1000:NaN));
 if(!Number.isFinite(time)||time<0||time>duration+.001)throw Error('Marker time is outside the audio.');
 const kind=KINDS.includes(m.kind)?m.kind:'rehearsal',measure=numberOrNull(m.measure);
 if(measure!==null&&(!Number.isInteger(measure)||measure<1||measure>99999))throw Error('Measure must be a positive integer.');
 if(kind==='measure'&&measure===null)throw Error('A measure anchor needs a measure number.');
 const label=String(m.label??m.name??m.title??(measure?'m. '+measure:'')).trim().slice(0,100);
 if(!label)throw Error('Enter a marker label.');
 const result={id:typeof m.id==='string'&&m.id?m.id:idFactory(),kind,label,timeSeconds:roundTime(Math.min(time,duration)),measure,notes:String(m.notes??'').slice(0,3000),estimated:m.estimated===true};
 if(kind==='tempo'){const bpm=Number(m.tempoBpm);if(!Number.isFinite(bpm)||bpm<20||bpm>400)throw Error('Tempo must be 20–400 BPM.');result.tempoBpm=bpm;}
 if(kind==='meter'){const n=Number(m.numerator),d=Number(m.denominator);if(!Number.isInteger(n)||n<1||n>32||![2,4,8,16].includes(d))throw Error('Invalid meter.');result.numerator=n;result.denominator=d;}
 if(kind==='passage'){const end=Number(m.endTimeSeconds);if(!Number.isFinite(end)||end<=time||end>duration+.001)throw Error('Passage end must follow start and be inside the audio.');result.endTimeSeconds=roundTime(Math.min(end,duration));}
 return result;
}
export function importMarkers(json,duration,idFactory){
 const source=Array.isArray(json)?json:json?.markers;
 if(!Array.isArray(source))throw Error('Map must contain a markers array.');
 if(source.length>20000)throw Error('Map exceeds the 20,000-marker limit.');
 const seen=new Set();return sorted(source.map(m=>{const marker=normalizeMarker(m,duration,idFactory);if(seen.has(marker.id))marker.id=idFactory();seen.add(marker.id);return marker;}));
}
export function interpolateMeasures(markers,a,b,idFactory){
 if(!a||!b||a.estimated||b.estimated||!Number.isInteger(a.measure)||!Number.isInteger(b.measure)||a.measure>=b.measure||a.timeSeconds>=b.timeSeconds)throw Error('Choose increasing confirmed anchors in measure and time.');
 if(b.measure-a.measure>1000)throw Error('Select a smaller span (up to 1,000 measures).');
 // Honor every confirmed anchor between the endpoints, not merely the selected pair.
 const interior=markers.filter(m=>!m.estimated&&Number.isInteger(m.measure)&&m.measure>a.measure&&m.measure<b.measure).sort((x,y)=>x.measure-y.measure||x.timeSeconds-y.timeSeconds);
 const anchors=[a];for(const m of interior){const prior=anchors.at(-1);if(m.measure===prior.measure){if(Math.abs(m.timeSeconds-prior.timeSeconds)>.02)throw Error('Conflicting confirmed anchors for measure '+m.measure+'.');continue;}if(m.timeSeconds<=prior.timeSeconds||m.timeSeconds>=b.timeSeconds)throw Error('Confirmed anchors are out of time order.');anchors.push(m);}anchors.push(b);
 const blocked=new Set(markers.filter(m=>!m.estimated&&Number.isInteger(m.measure)).map(m=>m.measure)),generated=[];
 for(let i=1;i<anchors.length;i++){const prev=anchors[i-1],next=anchors[i],span=next.measure-prev.measure;for(let measure=prev.measure+1;measure<next.measure;measure++){if(blocked.has(measure))continue;generated.push({id:idFactory(),kind:'measure',label:'m. '+measure,timeSeconds:roundTime(prev.timeSeconds+(next.timeSeconds-prev.timeSeconds)*(measure-prev.measure)/span),measure,notes:'Interpolated — verify against recording.',estimated:true});}}
 return sorted([...markers.filter(m=>!(m.kind==='measure'&&m.estimated&&m.measure>a.measure&&m.measure<b.measure)),...generated]);
}
export function exportMap({title,ensemble,source,markers}){
 return {schema:'bths-rehearsal-map',schemaVersion:1,title,ensemble,source:{fileName:source.fileName,durationSeconds:roundTime(source.duration)},markers:sorted(markers).map(({id,...m})=>({id,...m}))};
}
export function exportName(fileName,title){return (String(fileName||title||'reference').replace(/\.[^.]+$/,'').replace(/[\\/:*?"<>|]+/g,'-').trim()||'reference')+'.json';}
