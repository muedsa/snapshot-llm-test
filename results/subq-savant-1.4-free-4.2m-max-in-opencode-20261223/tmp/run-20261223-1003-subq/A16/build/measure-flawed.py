import json, numpy as np
from PIL import Image
im = np.asarray(Image.open('tasks/A16-visual-data-forensics/inputs/flawed-report.png').convert('RGB')).astype(int)
R,G,B = im[...,0], im[...,1], im[...,2]
blue = (B>180)&(B-R>80)&(B-G>40)
orange = (R>200)&(G>120)&(G<190)&(B<80)
gray = (np.abs(R-G)<10)&(np.abs(G-B)<10)&(R>220)&(R<245)
rows=[]
for y in range(280,580):
    if gray[y, 150:1150].sum() > 500: rows.append(y)
def bars(mask):
    col = mask[300:570,:].any(axis=0)
    runs=[];start=None
    for x in range(100,1200):
        if col[x]:
            if start is None:start=x
        else:
            if start is not None:runs.append([start,x-1]);start=None
    out=[]
    for a,b in runs:
        sub=mask[250:580,a:b+1]; ys,xs=np.where(sub)
        out.append([a,int(ys.min()+250),b,int(ys.max()+250)])
    return out
print(json.dumps({'gridline_rows':rows,'blue_bars':bars(blue),'orange_bars':bars(orange)},indent=1))
