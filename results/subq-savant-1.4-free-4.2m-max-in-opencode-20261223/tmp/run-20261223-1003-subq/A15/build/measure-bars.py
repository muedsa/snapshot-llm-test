import json, numpy as np
from PIL import Image
im = np.asarray(Image.open('tasks/A15-reference-reconstruction/inputs/reference.png').convert('RGB')).astype(int)
R,G,B = im[...,0], im[...,1], im[...,2]
blue = (B>150)&(B-R>70)&(B-G>30)
# columns with blue inside the chart plot
col = blue[380:552, :].any(axis=0)
runs=[]; start=None
for x in range(240, 1010):
    if col[x]:
        if start is None: start=x
    else:
        if start is not None: runs.append([start,x-1]); start=None
bars=[]
for a,b in runs:
    sub = blue[300:560, a:b+1]
    ys,xs = np.where(sub)
    bars.append([a, int(ys.min()+300), b, int(ys.max()+300)])
# gridline horizontal extent at y=549
row = im[549]
gray = (np.abs(row[:,0]-row[:,1])<12)&(np.abs(row[:,1]-row[:,2])<14)&(row[:,0]>200)&(row[:,0]<245)
xs=[x for x in range(300,1050) if gray[x]]
print(json.dumps({"bars": bars, "zero_line_extent": [min(xs), max(xs)] if xs else None}, indent=2))
