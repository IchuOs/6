/* Turns the microphone into small pieces of 16-bit sound, about three a second. */
registerProcessor('ear',class extends AudioWorkletProcessor{
 constructor(){super();this.b=new Int16Array(5120);this.n=0}
 process([i]){const c=i[0];if(c)for(const v of c){this.b[this.n++]=Math.max(-1,Math.min(1,v))*32767;if(this.n===this.b.length){this.port.postMessage(this.b.slice().buffer);this.n=0}}return true}
});
