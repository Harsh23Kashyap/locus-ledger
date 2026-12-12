import hashlib,json,math,itertools
from pathlib import Path
import numpy as np
rows=[]
for ld,signals,ratio,tau,seed in itertools.product(range(3),range(3),(1,4),(.52,2.),range(4)):
 matrices=[];zs=[];causal=((0,),(0,4),(0,3,6))[signals]
 for study in range(2):
  if ld==0:R=np.eye(8)
  elif ld==1:R=np.fromfunction(lambda i,j:(.35,.65)[study]**abs(i-j),(8,8))
  else:R=np.array([[1. if i==j else ((.7,.9)[study] if i//4==j//4 else 0.) for j in range(8)] for i in range(8)])
  key=f'joint-audit-v1:{ld}:{signals}:{ratio}:{tau}:{seed}:{study}';rng=np.random.Generator(np.random.PCG64(int.from_bytes(hashlib.sha256(key.encode()).digest()[:8],'big')))
  effect=np.zeros(8);effect[list(causal)]=5.2*math.sqrt(ratio if study else 1);z=R@effect+np.linalg.cholesky(R)@rng.standard_normal(8)
  matrices.append(R.tolist());zs.append(z.tolist())
 rows.append({'id':len(rows),'ld_family':ld,'signal_count':signals+1,'ratio':ratio,'tau':tau,'seed':seed,'sample_sizes':[10000,10000*ratio],'R':matrices,'z':zs,'planted':list(causal)})
Path('inputs/loci.json').write_text(json.dumps(rows,indent=2)+'\n');assert len(rows)==144
