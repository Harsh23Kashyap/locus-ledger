import json,itertools,math
from pathlib import Path
import numpy as np
from scipy.linalg import block_diag
from scipy.stats import multivariate_normal
from scipy.special import softmax

def main():
 inputs=json.loads(Path('inputs/loci.json').read_text());rows=json.loads(Path('results/first/records.json').read_text());assert len(inputs)==len(rows)==144
 for source,row in zip(inputs,rows):
  assert source['id']==row['id'];R=block_diag(*source['R']);n=np.sqrt(np.array(source['sample_sizes'])/min(source['sample_sizes']));B=5.2*np.outer(n,n)+source['tau']*np.eye(2);z=np.ravel(source['z']);scores=[]
  for mask in row['masks']:
   chosen=np.array([int(bool(mask&(1<<i))) for i in range(8)]);cov=R+R@np.kron(B,np.diag(chosen))@R;scores.append(multivariate_normal.logpdf(z,cov=cov)+sum(chosen)*np.log(.01)+(8-sum(chosen))*np.log(.99))
  paper=softmax(scores);scores[0]+=.5*np.linalg.slogdet(R)[1]-np.sqrt(np.linalg.det(R));released=softmax(scores);assert np.max(abs(paper-row['paper_posterior']))<1e-9;assert np.max(abs(released-row['release_posterior']))<1e-9
  masses={m:float(sum(p for c,p in zip(row['masks'],released) if all(not(c&(1<<i)) or m&(1<<i) for i in range(8)))) for m in range(256)}
  for arm in row['arms'].values():assert abs(masses[arm['mask']]-arm['release_mass'])<1e-9
  optimum=min((m for m,v in masses.items() if v>=.95),key=lambda m:(m.bit_count(),m));assert optimum==row['arms']['optimal']['mask'];assert masses[row['arms']['joint_prefix']['mask']]>=.95-1e-12;assert masses[row['arms']['union_bound']['mask']]>=.95-1e-12
 Path('results/independent-check.json').write_text(json.dumps({'state':'pass','loci':144,'full_covariance_configurations':144*93},indent=2)+'\n');print('Independent covariance and set-membership checks passed')
if __name__=='__main__':main()
