import numpy as np, os
from PIL import Image
from scipy import ndimage as nd
U='/mnt/user-data/uploads/';O='/home/claude/aztecgemcrush/app/src/main/assets/img/';os.makedirs(O,exist_ok=True)
load=lambda h:Image.open(U+h+'-image.png').convert('RGB')
def cut(im,seeds=(),soft=None,tol=232):
    a=np.array(im).astype(float)
    light=(a.min(2)>tol) if soft is None else ((a[:,:,0]>238)&(a[:,:,1]>soft))
    lab,_=nd.label(light)
    edge=set(np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]]))|{lab[y,x] for x,y in seeds}
    edge.discard(0);bg=np.isin(lab,list(edge))
    alpha=np.where(bg,0.,1.);rgb=a.copy()
    if soft is not None:   # cahaya lembut: warna putih jadi transparan
        al=np.clip((255-a.min(2))/255,0,1);al[al<.04]=0
        alpha=np.where(bg,al,1.);un=np.clip((a-255*(1-al[...,None]))/np.maximum(al[...,None],.01),0,255);rgb=np.where(bg[...,None],un,a)
    else:
        alpha=nd.uniform_filter(nd.grey_erosion(alpha,3),2)
    return Image.fromarray(np.dstack([rgb,alpha*255]).astype(np.uint8),'RGBA')
def parts(im,n):
    al=np.array(im)[:,:,3]>150;lab,k=nd.label(al);obj=nd.find_objects(lab)
    sizes=nd.sum(al,lab,range(1,k+1));best=sorted(np.argsort(sizes)[::-1][:n])
    out=[]
    for i in best:
        s=obj[i];cy=(s[0].start+s[0].stop)/2;cx=(s[1].start+s[1].stop)/2
        out.append((cy,cx,(s[1].start,s[0].start,s[1].stop,s[0].stop)))
    return out
def rows(p,H):  # urut baris lalu kolom
    return [b for _,_,b in sorted(p,key=lambda t:(round(t[0]/(H*.27)),t[1]))]
def save(im,name,w=None,q=88):
    if w and im.width>w: im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    im.save(O+name+'.webp',quality=q,method=6)
def pad(im,b,p=2): return im.crop((max(0,b[0]-p),max(0,b[1]-p),min(im.width,b[2]+p),min(im.height,b[3]+p)))

save(load('40bf0bf2'),'bg_home',941,82);save(load('f709cac5'),'bg_map1',941,82);save(load('a32aeebf'),'bg_game',941,80)
z=load('0db1906d');s=z.width/1672
save(z.crop((int(192*s),0,int(790*s),z.height)),'bg_map2',None,82);save(z.crop((int(884*s),0,int(1481*s),z.height)),'bg_map3',None,82)
im=cut(load('4bec32c2'));save(im.crop(im.getbbox()),'logo',900)
im=cut(load('044ddf2b'))
for i,b in enumerate(sorted([p[2] for p in parts(im,6)])):
    g=pad(im,b);m=max(g.size);c=Image.new('RGBA',(m,m));c.paste(g,((m-g.width)//2,(m-g.height)//2));save(c,f'gem{i}',160,92)
im=cut(load('22a5c6b3'))
for n,b in zip('play sound music hammer shuffle plus pause map redo next close'.split(),rows(parts(im,11),im.height)): save(pad(im,b),'b_'+n,200)
im=cut(load('3781462e' if False else 'de67235c'));save(im.crop(im.getbbox()),'b_home',200)
src=load('794d5e5a');im=cut(src,seeds=[(src.width//2,src.height//2)]);im=im.crop(im.getbbox());al=np.array(im)[:,:,3]
def thick(line):
    mid=len(line)//2;i=mid
    while i>0 and line[i]<128:i-=1
    return i+1
L=thick(al[int(al.shape[0]*.35)]);T=thick(al[:,int(al.shape[1]*.28)]);b=max(L,T);print('frame',im.size,L,T)
n=1000;d=104;W,H=im.size;res=Image.new('RGBA',(n,n))
xs=[0,b,W-b,W];ys=[0,b,H-b,H];ds=[0,d,n-d,n]
for i in range(3):
    for j in range(3):
        res.paste(im.crop((xs[i],ys[j],xs[i+1],ys[j+1])).resize((ds[i+1]-ds[i],ds[j+1]-ds[j]),Image.LANCZOS),(ds[i],ds[j]))
save(res,'frame',None,90)
im=cut(load('10759c70'));save(im.crop(im.getbbox()),'panel',800)
im=cut(load('cf83b567'));p=rows(parts(im,4),im.height)
p=sorted(p,key=lambda b:(b[1],b[0]));save(pad(im,p[0]),'medal',220);save(pad(im,p[2]),'plank',700);save(pad(im,p[3]),'bar',700)
im=cut(load('f9a1b65c'),soft=185);p=rows(parts(im,5),im.height)
for n_,bx in zip(['n_now','n_done','n_lock','star','star0'],p): save(pad(im,bx,14 if n_ in('n_now','star') else 2),n_,180,92)
sp=load('e176c61a');k=sp.width/2172
sun=cut(sp.crop((int(1455*k),0,sp.width,sp.height)));save(sun.crop(sun.getbbox()),'sun',200,92)
fire=cut(sp.crop((int(740*k),0,int(1440*k),sp.height)),soft=150);fire=fire.crop(fire.getbbox())
from PIL import ImageDraw
m=Image.new('L',fire.size,255);cx,cy=fire.width*.5,fire.height*.565;r=fire.width*.37;ImageDraw.Draw(m).polygon([(cx,cy-r*1.12),(cx+r*1.08,cy),(cx,cy+r*1.18),(cx-r*1.08,cy)],fill=0)
fa=np.array(fire);fa[:,:,3]=(fa[:,:,3]*(np.array(m)/255)).astype(np.uint8);save(Image.fromarray(fa),'fire',220,90)
im=cut(load('d8ac9440'));p=sorted(parts(im,2),key=lambda t:t[1]);save(pad(im,p[0][2],0),'stone',128,90);save(pad(im,p[1][2],0),'jade',128,90)
im=cut(load('dcc9d334'));save(im.crop(im.getbbox()),'plaque',600)
im=cut(load('6f2dd4ce'));mid=int(im.width*.52)
for n_,c in(('hero_win',im.crop((0,0,mid,im.height))),('hero_lose',im.crop((mid,0,im.width,im.height)))): save(c.crop(c.getbbox()),n_,360)
ic=load('3781462e');save(ic,'icon',256)
R='/home/claude/aztecgemcrush/app/src/main/res/'
os.makedirs(R+'mipmap-xxxhdpi',exist_ok=True);os.makedirs(R+'drawable-xxxhdpi',exist_ok=True)
c=cut(ic);c=c.crop(c.getbbox());c.resize((192,192),Image.LANCZOS).save(R+'mipmap-xxxhdpi/ic_launcher.png')
w=ic.width;inner=ic.crop((int(w*.065),int(w*.065),int(w*.935),int(w*.935)))
from PIL import ImageFilter
bg=inner.resize((432,432)).filter(ImageFilter.GaussianBlur(14));bg.paste(inner.resize((360,360),Image.LANCZOS),(36,36));bg.save(R+'drawable-xxxhdpi/ic_art.png')
rb=cut(sp.crop((0,0,int(722*k),sp.height)),soft=190);save(rb.crop(rb.getbbox()),'rainbow',200,92)
ob=cut(load('265644ab'));p=sorted(parts(ob,2),key=lambda t:t[1])
save(pad(ob,p[0][2],0).resize((160,160),Image.LANCZOS),'ice',None,92);save(pad(ob,p[1][2],0).resize((160,160),Image.LANCZOS),'brick',None,92)
