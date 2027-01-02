// Semua suara dibuat langsung oleh kode: marimba kayu, gendang, seruling okarina, bas, gema kuil, kicau burung
const Sfx=(()=>{let ac,master,echo,mus,fx,timer,next=0,step=0;
  const pref={sound:true,music:true};
  function init(){if(ac){if(ac.state==='suspended')ac.resume();return}
    ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createDynamicsCompressor();master.connect(ac.destination);
    fx=ac.createGain();fx.gain.value=pref.sound?.9:0;fx.connect(master);mus=ac.createGain();mus.gain.value=pref.music?.35:0;mus.connect(master);
    // gema ruang kuil
    echo=ac.createConvolver();const len=ac.sampleRate*1.6|0,ir=ac.createBuffer(2,len,ac.sampleRate);for(let c=0;c<2;c++){const a=ir.getChannelData(c);for(let i=0;i<len;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/len,3)}
    echo.buffer=ir;const wet=ac.createGain();wet.gain.value=.22;echo.connect(wet).connect(master);mus.connect(echo);fx.connect(echo);
    next=ac.currentTime+.1;timer=setInterval(schedule,100)}
  function tone(out,f,t,d,v,type,to){const o=ac.createOscillator(),g=ac.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(out);o.start(t);o.stop(t+d+.02)}
  let nb;function noise(out,t,d,v,freq,q){if(!nb){nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const a=nb.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
    const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;f.type='bandpass';f.frequency.value=freq;f.Q.value=q||1;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f).connect(g).connect(out);s.start(t,Math.random()*.5);s.stop(t+d)}
  const marimba=(out,f,t,v)=>{tone(out,f,t,.35,v);tone(out,f*4,t,.08,v*.35)};
  const drum=(out,t,v,f)=>{tone(out,f||150,t,.32,v,'sine',45);noise(out,t,.06,v*.4,900)};
  const flute=(out,f,t,d,v)=>{const o=ac.createOscillator(),g=ac.createGain(),l=ac.createOscillator(),lg=ac.createGain();o.type='triangle';o.frequency.value=f;l.frequency.value=5.5;lg.gain.value=f*.012;l.connect(lg).connect(o.frequency);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.09);g.gain.linearRampToValueAtTime(.0001,t+d);o.connect(g).connect(out);o.start(t);l.start(t);o.stop(t+d);l.stop(t+d);noise(out,t,d*.6,v*.12,f*2,8)};
  const P=[220,261.6,293.7,329.6,392,440,523.3,587.3,659.3,784,880];
  const MEL=[5,0,7,6,5,0,4,0, 3,0,4,5,3,0,0,0, 5,0,7,8,9,0,8,7, 6,0,7,5,5,0,0,0,
    8,0,8,9,10,0,9,8, 7,0,6,7,8,0,0,0, 9,0,8,7,6,0,7,5, 4,0,3,4,5,0,0,0];
  const ROOT=[110,110,146.8,130.8];
  const chirp=t=>{const f=2200+Math.random()*900;for(let i=0;i<3;i++)tone(mus,f,t+i*.09,.08,.07,'sine',f*(i%2?.7:1.45))};
  function schedule(){if(!ac||ac.state!=='running')return;if(next<ac.currentTime)next=ac.currentTime+.05;
    while(next<ac.currentTime+.35){const s=step%16,m=MEL[step%64],root=ROOT[(step>>4)%4];if(s===0||s===8||s===11)tone(mus,root,next,.4,.4,'triangle');if(s===0)[2,3,4].forEach(k=>tone(mus,root*k,next,2.6,.035));if(step%48===20)chirp(next);
      if(s===0||s===6||s===8)drum(mus,next,.6,120);if(s===11||s===14)drum(mus,next,.3,230);if(s%2===0)noise(mus,next,.07,s%4?.09:.16,6000,2);
      if(s%4===0)marimba(mus,P[[0,0,1,3][(step>>4)%4]]/2,next,.35);if(s%2)marimba(mus,P[[5,7,8,7][(s>>1)%4]],next,.09);
      if(m&&(step>>6)%3!==2)flute(mus,P[m],next,.5,.22);step++;next+=.17}}
  const now=()=>ac.currentTime;
  const play=fn=>{if(ac&&pref.sound)fn(now())};
  return{pref,init,
    set(k,v){pref[k]=v;if(!ac)return;if(k==='sound')fx.gain.value=v?.9:0;else mus.gain.value=v?.35:0},
    pause(){if(ac)ac.suspend()},resume(){if(ac)ac.resume()},
    tap:()=>play(t=>{tone(fx,700,t,.07,.25,'triangle',400);noise(fx,t,.04,.2,2000,4)}),
    swap:()=>play(t=>{marimba(fx,330,t,.3);marimba(fx,440,t+.05,.25)}),
    bad:()=>play(t=>{drum(fx,t,.5,100);drum(fx,t+.1,.4,80)}),
    match:c=>play(t=>{const b=Math.min(c-1,5);[0,2,4].forEach((k,i)=>marimba(fx,P[b+k]*2,t+i*.045,.3));noise(fx,t,.12,.25,3000,1)}),
    boom:()=>play(t=>{drum(fx,t,1,180);noise(fx,t,.5,.6,500,.7);noise(fx,t,.25,.35,2500,1)}),
    zap:()=>play(t=>{tone(fx,200,t,.4,.25,'sawtooth',1600);[0,2,4,6,8].forEach((k,i)=>marimba(fx,P[k]*2,t+i*.05,.25))}),
    star:i=>play(t=>{marimba(fx,P[5+i*2]*2,t,.5);tone(fx,P[5+i*2]*3,t,.4,.12)}),
    win:()=>play(t=>{[5,7,8,10].forEach((k,i)=>flute(fx,P[k],t+i*.17,i===3?.9:.22,.35));[0,.17,.34,.51,.6,.68].forEach(d=>drum(fx,t+d,.6,160))}),
    lose:()=>play(t=>{[5,3,1,0].forEach((k,i)=>flute(fx,P[k],t+i*.25,.4,.3));drum(fx,t+1,.8,90)})}})();
