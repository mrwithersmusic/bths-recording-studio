import {stretchChannels} from './practice-audio.mjs';
self.onmessage=e=>{try{const d=e.data;const channels=stretchChannels(d.channels,d.sampleRate,d.rate);self.postMessage({channels},channels.map(c=>c.buffer));}catch(err){self.postMessage({error:err.message});}};
