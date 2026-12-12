from pathlib import Path
import json,hashlib
s=json.loads(Path('EVIDENCE_SEAL.json').read_text())
for p,h in s['sha256'].items():assert hashlib.sha256(Path(p).read_bytes()).hexdigest()==h,p
print('All sealed research files unchanged')
