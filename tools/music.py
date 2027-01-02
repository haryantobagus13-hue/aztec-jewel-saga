import numpy as np, subprocess, wave
SR=44100
OUT='/home/claude/aztecgemcrush/app/src/main/assets/music'
FILE={'Musik 1 Ceria':'m1','Musik 3 Sungai':'m2','Musik 2 Kuil Misterius':'m3','Musik 4 Obsidian':'m4','Musik 5 Puncak Dewa':'m5'}
rng=np.random.default_rng(7)
def hz(m): return 440*2**((m-69)/12)
def band(n,lo,hi):
    F=np.fft.rfft(rng.standard_normal(n));f=np.fft.rfftfreq(n,1/SR);F[(f<lo)|(f>hi)]=0;x=np.fft.irfft(F,n);return x/(np.abs(x).max()+1e-9)
t_=lambda d:np.arange(int(d*SR))/SR
def marimba(m,d=.9):
    t=t_(d);f=hz(m);x=np.sin(2*np.pi*f*t)*np.exp(-t*6)+.35*np.sin(2*np.pi*f*3.9*t)*np.exp(-t*18)+.12*np.sin(2*np.pi*f*9.2*t)*np.exp(-t*40)
    x[:300]+=band(300,800,5000)*.25*np.linspace(1,0,300);return x*np.minimum(1,t/.003)
def drum(f=90,d=.7,sl=.3):
    t=t_(d);fr=f*(1+1.2*np.exp(-t*30));x=np.sin(2*np.pi*np.cumsum(fr)/SR)*np.exp(-t*7)
    n=len(t);x+=band(n,150,2500)*np.exp(-t*45)*sl;return x
def shaker(acc): t=t_(.11);return band(len(t),5000,11000)*np.sin(np.pi*np.minimum(1,t/.11))**2*(1 if acc else .5)
def wood(): t=t_(.12);return (np.sin(2*np.pi*1150*t)+.5*np.sin(2*np.pi*1730*t))*np.exp(-t*55)
def flute(m,d):
    t=t_(d+.15);f=hz(m);vib=1+.006*np.sin(2*np.pi*5.2*t)*np.clip((t-.2)*3,0,1);ph=2*np.pi*np.cumsum(f*vib)/SR
    env=np.minimum(1,t/.07)*np.clip((d+.15-t)/.18,0,1)
    return (np.sin(ph)+.18*np.sin(2*ph)+.07*np.sin(3*ph)+band(len(t),f*.9,f*3.5)*.12)*env
def pad(ms,d):
    t=t_(d+.6);x=sum(np.sin(2*np.pi*hz(m)*(1+k)*t+rng.random()*6) for m in ms for k in(-.003,.003))
    return x/len(ms)*np.minimum(1,t/.8)*np.clip((d+.6-t)/.8,0,1)
def bass(m,d=.5): t=t_(d);f=hz(m);return (np.sin(2*np.pi*f*t)+.3*np.sin(4*np.pi*f*t))*np.exp(-t*4)*np.minimum(1,t/.008)
def bird():
    out=[]
    for i in range(3):
        t=t_(.08);f=2300+i*250+900*t/.08;out+= [np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*t/.08),np.zeros(int(.04*SR))]
    return np.concatenate(out)

def render(name,bpm,chords,mel,style):
    beat=60/bpm;bars=len(mel);L=int(bars*4*beat*SR);mix=np.zeros((L,2));send=np.zeros((L,2))
    def put(x,at,vol,pan=0,rev=.2):
        i=int(at*beat*SR)%L;g=np.array([np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4)])*vol
        idx=(i+np.arange(len(x)))%L
        np.add.at(mix,idx,x[:,None]*g);np.add.at(send,idx,x[:,None]*g*rev)
    for b in range(bars):
        s=b*4;root,tri=chords[b%len(chords)]
        put(pad(tri,4*beat),s,.07,0,.6)
        if style in('ceria','puncak'):
            if style=='puncak':
                for p in(0,.75,2,2.75): put(drum(60,.8,.4),s+p,.38,0,.3)
            for p,v in((0,.55),(1.5,.35),(2,.45),(3.5,.3)): put(drum(82),s+p,v,0,.15)
            for p in(1,2.5,3): put(drum(170,.35,.5),s+p,.2,.35,.2)
            for k in range(8): put(shaker(k%2==0),s+k*.5,.09,-.5,.1)
            for p in(.75,2.25): put(wood(),s+p,.09,.6,.3)
            for p,o in((0,0),(1.5,0),(2,7),(3,0)): put(bass(root+o),s+p,.3,0,.05)
            for k,n in enumerate([0,1,2,1,0,2,1,2]): put(marimba(tri[n]+12,.6),s+k*.5,.13 if k%2==0 else .09,.3 if k%2 else -.3,.25)
        elif style=='sungai':
            put(drum(95,.6,.2),s,.35,0,.2);put(drum(95,.5,.2),s+2.5,.2,0,.2)
            for k in range(16): put(marimba(tri[[0,1,2,1][k%4]]+(24 if k%8>3 else 12),.5),s+k*.25,.065,np.sin(k*.8)*.7,.45)
            for k in range(8): put(shaker(k%4==2),s+k*.5,.05,.5,.1)
            put(bass(root,1.4),s,.28,0,.05);put(bass(root+7,1.0),s+2,.2,0,.05)
        else:
            if style=='obsidian':
                for p,v in((1,.3),(1.5,.25),(3,.35),(3.25,.25),(3.5,.3)): put(drum(115,.5,.4),s+p,v,(p-2)*.4,.35)
            for p,v in((0,.5),(2.5,.25)): put(drum(70,1.0,.2),s+p,v,0,.35)
            put(drum(150,.4,.5),s+3,.12,.4,.4)
            for k in range(4): put(shaker(k==2),s+k+.5,.05,-.5,.2)
            put(bass(root,1.2),s,.28,0,.1);put(bass(root+7,.8),s+2.5,.18,0,.1)
            for k,n in enumerate([0,2,1,2]): put(marimba(tri[n]+12,1.2),s+k+ (0 if k%2==0 else .5)*0,.11,.35 if k%2 else -.35,.5)
        pos=0
        for m,d in mel[b]:
            if m:
                put(flute(m,d*beat*.95),s+pos,.17 if style in('ceria','puncak','sungai') else .15,.1,.45)
                if style in('ceria','puncak') and b>=8: put(marimba(m+12,.7),s+pos,.09,-.15,.3)
            pos+=d
        if b%4==2: put(bird(),s+2.7,.035,rng.uniform(-.8,.8),.8)
    # gema ruang kuil (melingkar, supaya bisa diulang mulus)
    for c in range(2):
        n=int(2.2*SR);ir=band(n,200,5000)*np.exp(-np.arange(n)/SR*3.2);ir/=np.sqrt((ir**2).sum())
        mix[:,c]+=np.fft.irfft(np.fft.rfft(send[:,c])*np.fft.rfft(ir,L),L)*.55
    mix=np.tanh(mix/np.abs(mix).max()*1.6);mix*=.89/np.abs(mix).max()
    with wave.open('/tmp/art/x.wav','wb') as w:
        w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mix*32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/art/x.wav','-c:a','libvorbis','-q:a','3',f'{OUT}/{FILE[name]}.ogg'],check=True)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/art/x.wav','-b:a','160k',f'/tmp/art/{name}.mp3'],check=True)
    print(name,round(L/SR,1),'s')

Dm=(38,[62,65,69]);C=(36,[60,64,67]);Bb=(34,[58,62,65]);Am=(33,[57,60,64]);F=(41,[60,65,69]);G=(31,[59,62,67])
D5,E5,F5,G5,A5,C6,D6,A4,C5=74,76,77,79,81,84,86,69,72
A=[[(D5,1),(F5,.5),(G5,.5),(A5,2)],[(G5,1),(E5,1),(C5,2)],[(D5,.5),(F5,.5),(A5,1),(C6,1),(A5,1)],[(G5,1.5),(E5,.5),(D5,2)]]
Bm=[[(A5,.5),(A5,.5),(C6,1),(D6,1),(C6,1)],[(A5,1),(G5,1),(F5,2)],[(G5,.5),(A5,.5),(G5,1),(F5,1),(E5,1)],[(D5,3),(0,1)]]
render('Musik 1 Ceria',112,[Dm,C,Bb,C,F,C,Bb,Am],A+A+Bm+Bm,'ceria')
M=[[(A4,2),(D5,2)],[(E5,1),(F5,1),(E5,2)],[(D5,1.5),(C5,.5),(A4,2)],[(0,4)],[(D5,2),(A5,2)],[(G5,1),(F5,1),(G5,2)],[(E5,1.5),(C5,.5),(D5,2)],[(0,4)]]
render('Musik 2 Kuil Misterius',84,[Dm,Dm,Bb,Am,Dm,G,Am,Dm],M+M,'misteri')

S=[[(G5,.75),(A5,.75),(D6,2.5)],[(C6,1),(A5,1),(G5,2)],[(E5,.75),(G5,.75),(A5,1.5),(G5,1)],[(E5,2),(D5,2)]]
T=[[(D5,1.5),(A5,.5),(G5,2)],[(A5,1),(C6,1),(D6,2)],[(C6,.5),(A5,.5),(G5,1),(A5,2)],[(D5,4)]]
render('Musik 3 Sungai',96,[G,(36,[60,64,67]),(33,[57,60,64]),D if False else (38,[62,66,69])],S+S+T+T,'sungai')
O=[[(D5-12,3),(0,1)],[(F5-12,1),(E5-12,1),(D5-12,2)],[(A4,1.5),(C5,.5),(D5-12,2)],[(0,4)]]
render('Musik 4 Obsidian',90,[(38,[62,65,69]),(36,[60,63,67]),(34,[58,62,65]),(38,[62,65,69])],O+A[:4]+O+M[:4],'obsidian')
P=[[(D6,1.5),(C6,.5),(A5,1),(D6,1)],[(E5+12,2),(D6,1),(C6,1)],[(A5,1),(C6,1),(D6,1),(E5+12,1)],[(D6,4)]]
render('Musik 5 Puncak Dewa',124,[Dm,Bb,F,C,Dm,Bb,G,Dm],P+P+Bm+P,'puncak')
