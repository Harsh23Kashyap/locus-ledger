from pathlib import Path
import json,hashlib
inputs=json.loads(Path('inputs/loci.json').read_text());records=json.loads(Path('results/first/records.json').read_text());index=[]
for source,record in zip(inputs,records):
 body=(json.dumps({'input':source,'record':record},separators=(',',':'))+'\n').encode();name=f"loci/{source['id']:03}.json";Path('website',name).write_bytes(body);index.append({'id':source['id'],'family':source['ld_family'],'signals':source['signal_count'],'ratio':source['ratio'],'tau':source['tau'],'seed':source['seed'],'native_mass':record['arms']['native']['release_mass'],'native_size':record['arms']['native']['size'],'arms':record['arms'],'file':name,'sha256':hashlib.sha256(body).hexdigest()})
Path('website/index.json').write_text(json.dumps({'loci':index,'summary':json.loads(Path('results/first/summary.json').read_text()),'source_revision':'ee73afe9414fcd5e9791a58acab76601fbe3acc6'},separators=(',',':'))+'\n')
