"""Optional: download the linked illustrative photographs for offline use.
Requires internet access and Python 3; run from any directory.
Sources and licence information are listed in PHOTO_CREDITS.html.
"""
from pathlib import Path
import json, urllib.request, time
root=Path(__file__).resolve().parent
cars=json.loads((root/'data/vehicles-data.js').read_text(encoding='utf-8').split('=',1)[1].strip().rstrip(';'))
ids=sorted({40084253,*(c['photo'] for c in cars),*(x for c in cars for x in c.get('gallery',[]))}-{0})
folder=root/'assets/images/vehicles/photos';folder.mkdir(parents=True,exist_ok=True)
ok=[]
for i in ids:
 path=folder/f'{i}.jpg'
 try:
  if not path.exists():
   url='https://commons.wikimedia.org/wiki/Special:FilePath/A_Porsche_Taycan.jpg?width=1000' if i==-1 else f'https://images.pexels.com/photos/{i}/pexels-photo-{i}.jpeg?auto=compress&cs=tinysrgb&w=1000'
   req=urllib.request.Request(url,headers={'User-Agent':'AutoNova educational project/2.0 (manual asset download)'})
   with urllib.request.urlopen(req,timeout=20) as response: data=response.read()
   if not data.startswith(b'\xff\xd8'): raise ValueError('Response is not a JPEG')
   path.write_bytes(data);time.sleep(.2)
  ok.append(i);print('OK',i)
 except Exception as e: print('Skipped',i,e)
(root/'data/local-photos.js').write_text('window.NOVA_LOCAL_PHOTOS = '+json.dumps(ok)+';\n',encoding='utf-8')
print(f'{len(ok)}/{len(ids)} photos available locally.')
