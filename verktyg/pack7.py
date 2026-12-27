import numpy as np,base64,json,sys,os
LIM=int(sys.argv[1]) if len(sys.argv)>1 else 6
o={}
for i in range(7):
    a=np.fromfile(f'/tmp/f{i}.bin' if os.path.exists(f'/tmp/f{i}.bin') and i<9 else f'/tmp/out{i}.bin',np.float32).reshape(-1,6)
    s=np.array([6,6,6,3,1,6],np.float32);q=np.cbrt(np.clip(a/s,0,1));q[:,4]=np.clip(a[:,4],0,1)
    q=(q*255+.5).astype(np.uint8);o[f'c{i}']=base64.b64encode(q.T.tobytes()).decode()
json.dump(o,open('site/light.json','w'));print(sum(map(len,o.values()))/1e6,'MB')
