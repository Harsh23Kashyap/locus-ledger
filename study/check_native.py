"""Additional artifact checks added after first collection; original checker unchanged."""
import json,itertools
from pathlib import Path
import numpy as np
rows=json.loads(Path('results/first/records.json').read_text());inputs=json.loads(Path('inputs/loci.json').read_text())
expected=set(itertools.product(range(3),(1,2,3),(1,4),(.52,2.),range(4)))
actual={(r['ld_family'],r['signal_count'],r['ratio'],r['tau'],r['seed']) for r in inputs};assert actual==expected
for source,row in zip(inputs,rows):
 p=Path('results/first')/f"locus-{source['id']:03}"
 for j in range(2):
  assert np.array_equal(np.loadtxt(p/f'ld{j}.txt'),source['R'][j]);z=[float(l.split()[1]) for l in (p/f'z{j}.txt').read_text().splitlines()];assert z==source['z'][j]
 mask=sum(1<<int(s[1:]) for s in (p/'native_set.txt').read_text().split());assert mask==row['arms']['native']['mask']
 weights=[float(l.split()[1]) for l in (p/'native_post.txt').read_text().splitlines()[1:]];assert np.max(abs(np.array(weights)-row['normalized_weights']))<2e-5
 assert np.max(abs(np.diag(source['R'][0])-1))<1e-12
 assert all(np.linalg.eigvalsh(r).min()>0 for r in source['R'])
print('All144 native artifacts and the complete fixed input grid checked')
