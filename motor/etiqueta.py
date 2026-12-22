import sys, numpy as np
from PIL import Image, ImageFilter
def render(art_path, out_path, W=2400, H=1600, frac=0.56, seed=7):
    rng=np.random.default_rng(seed)
    art=Image.open(art_path).convert('RGB')
    lw=int(W*frac); lh=round(lw*art.height/art.width)
    a=np.asarray(art.resize((lw,lh),Image.LANCZOS)).astype(np.float32)/255
    lum=a.mean(2); bg=np.median(lum); m=np.clip((lum-bg)/(lum.max()-bg+1e-6),0,1)  # máscara del texto, tal cual el arte
    y,x=np.mgrid[0:lh,0:lw].astype(np.float32)
    # fondo: sarga negra, cordoncillo diagonal fino
    p=6.2; rib=0.5+0.5*np.sin(2*np.pi*(x+y)/p)
    warp=0.5+0.5*np.sin(2*np.pi*(x-y)/(p*0.5))
    n=np.asarray(Image.fromarray((rng.random((lh//2+1,lw//2+1))*255).astype(np.uint8)).resize((lw,lh),Image.BICUBIC)).astype(np.float32)/255
    g=0.085+0.075*rib**1.6+0.018*warp+0.03*(n-0.5)
    ground=np.stack([g*1.00,g*0.99,g*0.97],2)
    # texto: hilo claro con pasadas horizontales
    weft=0.5+0.5*np.sin(2*np.pi*y/3.4+0.6*np.sin(x/9.0))
    t=0.74+0.16*weft+0.06*(n-0.5)
    thread=np.stack([t*0.93,t*0.88,t*0.80],2)
    ms=np.asarray(Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))).astype(np.float32)/255
    # relieve: sombra del hilo sobre el fondo
    sh=np.roll(np.roll(ms,2,0),2,1); sh=np.asarray(Image.fromarray((sh*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.6))).astype(np.float32)/255
    lab=ground*(1-0.55*sh[...,None]); lab=lab*(1-ms[...,None])+thread*ms[...,None]
    # dobleces en los extremos
    fw=int(lw*0.035); f=np.ones(lw,np.float32); f[:fw]=0.82; f[-fw:]=0.82; f[fw-2:fw+1]=1.25; f[-fw-1:-fw+2]=1.25
    lab*=f[None,:,None]
    # luz suave desde la izquierda y borde
    lab*=(1.06-0.12*(x/lw))[...,None]
    e=np.minimum.reduce([y,lh-1-y]); lab*=np.clip(0.80+e/6,0,1)[...,None]
    lab=np.clip(lab,0,1)
    # lienzo crema #F0E9DF con sombra
    canvas=np.ones((H,W,3),np.float32)*np.array([240,233,223],np.float32)/255
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32); canvas*=(1.012-0.03*(xx/W))[...,None]
    canvas+=((rng.random((H,W,1))-0.5)*0.008)
    ox=(W-lw)//2; oy=(H-lh)//2
    s=np.zeros((H,W),np.float32); s[oy+10:oy+lh+10, ox+9:ox+lw+9]=1
    s=np.asarray(Image.fromarray((s*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(14))).astype(np.float32)/255
    canvas*=(1-0.30*s)[...,None]
    canvas[oy:oy+lh, ox:ox+lw]=lab
    Image.fromarray((np.clip(canvas,0,1)*255).astype(np.uint8)).save(out_path,quality=93)
if __name__=='__main__': render(sys.argv[1],sys.argv[2])
