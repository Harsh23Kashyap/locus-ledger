import argparse,itertools,json,os,subprocess,math
from pathlib import Path
import numpy as np

MASKS=[m for k in range(4) for combo in itertools.combinations(range(8),k) for m in [sum(1<<i for i in combo)]]
def compute(row):
 R=np.zeros((16,16));R[:8,:8]=row['R'][0];R[8:,8:]=row['R'][1];z=np.array(row['z']).reshape(16);ratio=np.array(row['sample_sizes'])/min(row['sample_sizes']);D=5.2*np.sqrt(np.outer(ratio,ratio))+row['tau']*np.eye(2);weights=[]
 for mask in MASKS:
  C=np.kron(D,np.diag([int(bool(mask&(1<<i))) for i in range(8)]));V=R+R@C@R;sign,logdet=np.linalg.slogdet(V);assert sign>0;w=-.5*(logdet+z@np.linalg.inv(V)@z);k=mask.bit_count();weights.append(w+k*math.log(.01)+(8-k)*math.log(.99))
 def normalize(ws):
  p=np.exp(np.array(ws)-max(ws));return p/p.sum()
 paper=normalize(weights);released=weights.copy();released[0]+=.5*np.linalg.slogdet(R)[1]-math.sqrt(np.linalg.det(R));release=normalize(released)
 return release,paper

def mass(ps,mask):return float(sum(p for c,p in zip(MASKS,ps) if c&~mask==0))
def sets(ps,order,native):
 repair=native
 for i in order:
  if mass(ps,repair)>=.95:break
  repair|=1<<i
 pip=[sum(p for c,p in zip(MASKS,ps) if c&(1<<i)) for i in range(8)];bound=0
 for i in order:
  if sum(pip[j] for j in range(8) if not bound&(1<<j))<=.05:break
  bound|=1<<i
 optimal=min((m for m in range(256) if mass(ps,m)>=.95),key=lambda m:(m.bit_count(),m))
 return {'native':native,'joint_prefix':repair,'union_bound':bound,'optimal':optimal}
def main():
 parser=argparse.ArgumentParser();parser.add_argument('--directory',default='results/first');args=parser.parse_args();root=Path(args.directory);root.mkdir(parents=True,exist_ok=False);rows=json.loads(Path('inputs/loci.json').read_text());binary=Path('build/MsCAVIAR').resolve();records=[]
 for row in rows:
  p=root/f"locus-{row['id']:03}";p.mkdir()
  for j in range(2):
   np.savetxt(p/f'ld{j}.txt',row['R'][j],fmt='%.17g');(p/f'z{j}.txt').write_text(''.join(f'v{i}\t{z:.17g}\n' for i,z in enumerate(row['z'][j])))
  for name in ('ld','z'):(p/f'{name}files.txt').write_text(''.join(str((p/f'{name}{j}.txt').resolve())+'\n' for j in range(2)))
  cmd=[str(binary),'-l',str(p/'ldfiles.txt'),'-z',str(p/'zfiles.txt'),'-n',','.join(map(str,row['sample_sizes'])),'-o',str(p/'native'),'-t',str(row['tau']),'-c','3','-r','.95'];env=os.environ.copy();env.update(OMP_NUM_THREADS='1',OPENBLAS_NUM_THREADS='1');r=subprocess.run(cmd,env=env,capture_output=True,text=True,timeout=30);(p/'stdout.txt').write_text(r.stdout);(p/'stderr.txt').write_text(r.stderr)
  if r.returncode:raise RuntimeError((row['id'],r.returncode,r.stderr))
  native=sum(1<<int(s[1:]) for s in (p/'native_set.txt').read_text().split());release,paper=compute(row);pip=np.array([sum(v for c,v in zip(MASKS,release) if c&(1<<i)) for i in range(8)]);expected=pip/pip.sum();actual=[float(line.split()[1]) for line in (p/'native_post.txt').read_text().splitlines()[1:]];error=max(abs(np.array(actual)-expected));assert error<2e-5,(row['id'],error)
  order=sorted(range(8),key=lambda i:(-expected[i],i));arms=sets(release,order,native);records.append({'id':row['id'],'masks':MASKS,'release_posterior':release.tolist(),'paper_posterior':paper.tolist(),'native_weight_error':float(error),'normalized_weights':expected.tolist(),'arms':{name:{'mask':m,'size':m.bit_count(),'release_mass':mass(release,m),'paper_mass':mass(paper,m)} for name,m in arms.items()}})
  print(json.dumps({'completed':len(records),'expected':144}),flush=True)
 (root/'records.json').write_text(json.dumps(records,indent=2)+'\n');summary={'loci':len(records),'native_below_target':sum(r['arms']['native']['release_mass']<.95-1e-9 for r in records),'repair_below_target':sum(r['arms']['joint_prefix']['release_mass']<.95-1e-9 for r in records),'max_native_weight_error':max(r['native_weight_error'] for r in records)};(root/'summary.json').write_text(json.dumps(summary,indent=2)+'\n')
if __name__=='__main__':main()
