"""Download candidate model photos and existing catalog photos to local storage.
Run with Python 3 on an internet-connected computer. No packages are required.
Candidates are selected by filename metadata, NOT visually verified.
"""
import csv
import html
import json
import re
import time
import unicodedata
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / 'data'
PHOTOS = ROOT / 'assets/images/vehicles/photos'
PHOTOS.mkdir(parents=True, exist_ok=True)
USER_AGENT = 'AutoNovaStudentProject/1.0 (educational vehicle illustration downloader)'


def read_js(name):
    return json.loads((DATA / name).read_text(encoding='utf-8').split('=', 1)[1].strip().rstrip(';'))


def fetch(url):
    with urlopen(Request(url, headers={'User-Agent': USER_AGENT}), timeout=15) as response:
        return response.read(15_000_000)


def normalize(value):
    text = unicodedata.normalize('NFD', str(value)).encode('ascii', 'ignore').decode().lower()
    return ' '.join(re.findall(r'[a-z0-9]+', text))


def contains(text, term):
    return f' {normalize(term)} ' in f' {normalize(text)} '


def score(page, query):
    info = page.get('imageinfo', [{}])[0]
    title = page.get('title', '')
    license_name = info.get('extmetadata', {}).get('LicenseShortName', {}).get('value', '')
    if not info.get('thumburl') or not re.match(r'CC BY(?:-SA)?\s|CC0|Public domain', license_name, re.I):
        return -1
    if not any(contains(title, name) for name in [query['model'], *query.get('aliases', [])]):
        return -1
    if re.search(r'interior|dashboard|engine|logo|badge|wheel|drawing|render|concept|chassis|brochure|rear seat', title, re.I):
        return -1
    if query['variant'] and not any(contains(title, term) for term in query['variant']):
        return -1
    exact = contains(title, query['year'])
    generation = any(len(term) > 1 and contains(title, term) for term in query['generation'])
    if not exact and not generation:
        return -1
    return 20 * exact + 15 * generation + 5 * bool(re.search(r'front|3/4|three.quarter', title, re.I))


def candidates(query):
    names = [query['model'], *query.get('aliases', [])]
    searches = [f'"{name}" {marker} {query["variant"][0] if query["variant"] else ""} filetype:bitmap'
                for name in names for marker in [query['year'], query['generation'][0]]]
    for search in dict.fromkeys(searches):
        params = dict(action='query', generator='search', gsrnamespace=6,
                      gsrsearch=search, gsrlimit=16, prop='imageinfo',
                      iiprop='url|extmetadata', iiurlwidth=800,
                      iiextmetadatafilter='LicenseShortName|Artist|LicenseUrl', format='json')
        try:
            result = json.loads(fetch('https://commons.wikimedia.org/w/api.php?' + urlencode(params)))
            pages = result.get('query', {}).get('pages', {}).values()
            for page in sorted(pages, key=lambda item: score(item, query), reverse=True):
                if score(page, query) < 0:
                    continue
                info = page['imageinfo'][0]
                metadata = info.get('extmetadata', {})
                yield dict(url=info['thumburl'], source=info['descriptionurl'], title=page['title'],
                           author=html.unescape(re.sub('<[^>]*>', ' ', metadata.get('Artist', {}).get('value', ''))),
                           license=metadata.get('LicenseShortName', {}).get('value', ''),
                           licenseUrl=metadata.get('LicenseUrl', {}).get('value', ''))
        except Exception as error:
            print('  Kerkimi deshtoi:', error)
        time.sleep(0.5)


def original(photo_id):
    if photo_id == -1:
        return dict(url='https://commons.wikimedia.org/wiki/Special:FilePath/A_Porsche_Taycan.jpg?width=1000',
                    source='https://commons.wikimedia.org/wiki/File:A_Porsche_Taycan.jpg',
                    title='Existing illustrative photograph', license='Verify original file license')
    return dict(url=f'https://images.pexels.com/photos/{photo_id}/pexels-photo-{photo_id}.jpeg?auto=compress&cs=tinysrgb&w=1000',
                source=f'https://www.pexels.com/photo/{photo_id}/', title='Existing illustrative photograph',
                license='Pexels License', licenseUrl='https://www.pexels.com/license/')


def save_photo(photo_id, entry):
    try:
        content = fetch(entry['url'])
        if not content.startswith(b'\xff\xd8\xff') or not content.endswith(b'\xff\xd9'):
            return False
        destination = PHOTOS / f'{photo_id}.jpg'
        temporary = destination.with_suffix('.tmp')
        temporary.write_bytes(content)
        temporary.replace(destination)
        return True
    except Exception as error:
        print('  Shkarkimi deshtoi:', error)
        return False


def write_manifest(credits):
    ids = sorted(int(path.stem) for path in PHOTOS.glob('*.jpg') if re.fullmatch(r'-?\d+', path.stem) and str(path.stem) in credits)
    (DATA / 'local-photos.js').write_text('window.NOVA_LOCAL_PHOTOS = ' + json.dumps(ids, indent=4) + ';\n\nwindow.NOVA_PHOTO_CREDITS = ' + json.dumps(credits, indent=4, ensure_ascii=False) + ';\n', encoding='utf-8')
    return ids


def main():
    queries = read_js('photo-queries.js')
    cars = read_js('vehicles-data.js')
    try:
        credits = json.loads((DATA / 'photo-credits.json').read_text(encoding='utf-8'))
    except (FileNotFoundError, ValueError):
        credits = {}
    extras = {photo for car in cars for photo in car.get('gallery', [])} | {17197777, 35736785, 9031691, 25857424, 9702396}
    targets = [(int(key), query) for key, query in queries.items()] + [(photo, None) for photo in sorted(extras) if str(photo) not in queries]
    try:
        for index, (photo_id, query) in enumerate(targets, 1):
            print(f'[{index}/{len(targets)}] {query["name"] if query else photo_id}', flush=True)
            key = str(photo_id)
            if (PHOTOS / f'{photo_id}.jpg').exists() and key in credits:
                print('  Fotoja eshte ruajtur me pare.')
                continue
            options = []
            if query is None or query['original']:
                options.append(original(photo_id))
            success = False
            for entry in options:
                if save_photo(photo_id, entry):
                    credits[key] = entry
                    success = True
                    break
            if not success and query:
                for entry in candidates(query):
                    if save_photo(photo_id, entry):
                        credits[key] = entry
                        success = True
                        break
            if success:
                (DATA / 'photo-credits.json').write_text(json.dumps(credits, indent=4, ensure_ascii=False), encoding='utf-8')
                write_manifest(credits)
                print('  OK - kontrollo perputhjen vizuale para publikimit.')
            else:
                print('  Nuk u gjet foto e pershtatshme.')
            time.sleep(0.4)
    except KeyboardInterrupt:
        print('\nU ndalua. Fotot e ruajtura mbeten ne projekt.')
    finally:
        ids = write_manifest(credits)
        with (ROOT / 'PHOTO_DOWNLOAD_REPORT.csv').open('w', newline='', encoding='utf-8-sig') as file:
            writer = csv.writer(file)
            writer.writerow(['ID automjeti', 'Model', 'Viti', 'Statusi', 'Burimi', 'Autori', 'Licenca', 'Kontrolli vizual'])
            for key, query in queries.items():
                entry = credits.get(key, {})
                writer.writerow([query['id'], query['name'], query['year'], 'Downloaded' if int(key) in ids else 'Missing', entry.get('source', ''), entry.get('author', ''), entry.get('license', ''), 'Pending'])
        count = sum(int(key) in ids for key in queries)
        print(f'\nFoto kryesore te ruajtura: {count}/{len(queries)}. Shiko PHOTO_DOWNLOAD_REPORT.csv.')
        print('Hap PHOTO_REVIEW.html per kontroll vizual dhe burimet.')


if __name__ == '__main__':
    main()
