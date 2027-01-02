// Efek suara dibuat oleh kode; musik dari file (dibuat dengan tools/music.py)
const Sfx=(()=>{let ac,master,echo,fx;
  const pref={sound:true,music:true};
  // musik: satu lagu per wilayah peta (folder music/)
  const bgm=new Audio();bgm.loop=true;bgm.volume=.5;let cur=-1;
  const sing=()=>{if(pref.music&&cur>=0&&!document.hidden)bgm.play().catch(()=>{})};
  function track(n){if(n!==cur){cur=n;bgm.src=`music/m${n+1}.ogg`}sing()}
  function init(){sing();if(ac){if(ac.state==='suspended')ac.resume();return}
    ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createDynamicsCompressor();master.connect(ac.destination);
    fx=ac.createGain();fx.gain.value=pref.sound?.9:0;fx.connect(master);
    // gema ruang kuil
    echo=ac.createConvolver();const len=ac.sampleRate*1.6|0,ir=ac.createBuffer(2,len,ac.sampleRate);for(let c=0;c<2;c++){const a=ir.getChannelData(c);for(let i=0;i<len;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/len,3)}
    echo.buffer=ir;const wet=ac.createGain();wet.gain.value=.22;echo.connect(wet).connect(master);fx.connect(echo)}
  function tone(out,f,t,d,v,type,to){const o=ac.createOscillator(),g=ac.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(out);o.start(t);o.stop(t+d+.02)}
  let nb;function noise(out,t,d,v,freq,q){if(!nb){nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const a=nb.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
    const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;f.type='bandpass';f.frequency.value=freq;f.Q.value=q||1;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f).connect(g).connect(out);s.start(t,Math.random()*.5);s.stop(t+d)}
  const marimba=(out,f,t,v)=>{tone(out,f,t,.35,v);tone(out,f*4,t,.08,v*.35)};
  const drum=(out,t,v,f)=>{tone(out,f||150,t,.32,v,'sine',45);noise(out,t,.06,v*.4,900)};
  const flute=(out,f,t,d,v)=>{const o=ac.createOscillator(),g=ac.createGain(),l=ac.createOscillator(),lg=ac.createGain();o.type='triangle';o.frequency.value=f;l.frequency.value=5.5;lg.gain.value=f*.012;l.connect(lg).connect(o.frequency);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.09);g.gain.linearRampToValueAtTime(.0001,t+d);o.connect(g).connect(out);o.start(t);l.start(t);o.stop(t+d);l.stop(t+d);noise(out,t,d*.6,v*.12,f*2,8)};
  const P=[220,261.6,293.7,329.6,392,440,523.3,587.3,659.3,784,880];
  const now=()=>ac.currentTime;
  const play=fn=>{if(ac&&pref.sound)fn(now())};
  return{pref,init,track,
    set(k,v){pref[k]=v;if(k==='music'){v?sing():bgm.pause()}else if(ac)fx.gain.value=v?.9:0},
    pause(){bgm.pause();if(ac)ac.suspend()},resume(){if(ac)ac.resume();sing()},
    tap:()=>play(t=>{tone(fx,700,t,.07,.25,'triangle',400);noise(fx,t,.04,.2,2000,4)}),
    swap:()=>play(t=>{marimba(fx,330,t,.3);marimba(fx,440,t+.05,.25)}),
    bad:()=>play(t=>{drum(fx,t,.5,100);drum(fx,t+.1,.4,80)}),
    match:c=>play(t=>{const b=Math.min(c-1,5);[0,2,4].forEach((k,i)=>marimba(fx,P[b+k]*2,t+i*.045,.3));noise(fx,t,.12,.25,3000,1)}),
    boom:()=>play(t=>{drum(fx,t,1,180);noise(fx,t,.5,.6,500,.7);noise(fx,t,.25,.35,2500,1)}),
    zap:()=>play(t=>{tone(fx,200,t,.4,.25,'sawtooth',1600);[0,2,4,6,8].forEach((k,i)=>marimba(fx,P[k]*2,t+i*.05,.25))}),
    star:i=>play(t=>{marimba(fx,P[5+i*2]*2,t,.5);tone(fx,P[5+i*2]*3,t,.4,.12)}),
    win:()=>play(t=>{[5,7,8,10].forEach((k,i)=>flute(fx,P[k],t+i*.17,i===3?.9:.22,.35));[0,.17,.34,.51,.6,.68].forEach(d=>drum(fx,t+d,.6,160))}),
    lose:()=>play(t=>{[5,3,1,0].forEach((k,i)=>flute(fx,P[k],t+i*.25,.4,.3));drum(fx,t+1,.8,90)})}})();
