class CaptureProcessor extends AudioWorkletProcessor {
  constructor(){super();this.active=false;this.start=0;this.end=0;this.buf=new Float32Array(4096);this.pos=0;this.port.onmessage=e=>{const d=e.data;if(d.type==='begin'){this.start=d.start;this.end=d.end;this.active=true;this.pos=0;}if(d.type==='stop'&&this.active){this.flush();this.active=false;this.port.postMessage({type:'done'});}};}
  flush(){if(this.pos){const data=this.buf.slice(0,this.pos);this.port.postMessage({type:'chunk',data},[data.buffer]);this.pos=0;}}
  process(inputs,outputs){const input=inputs[0]?.[0];if(!this.active||!input)return true;for(let i=0;i<input.length;i++){const t=currentFrame+i;if(t>=this.end){this.flush();this.active=false;this.port.postMessage({type:'done'});break;}if(t>=this.start){this.buf[this.pos++]=input[i];if(this.pos===this.buf.length)this.flush();}}return true;}
}
registerProcessor('capture',CaptureProcessor);
