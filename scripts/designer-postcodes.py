"""Build the offline zone index from the PL.zip postal code dataset.
GeoNames https://www.geonames.org/ (CC BY 4.0)
Source: https://download.geonames.org/export/zip/PL.zip
Changes: removed addresses, coordinates and unrelated administrative data,
assigned retail delivery areas and retained ambiguity within a postcode.
Usage: python scripts/designer-postcodes.py <PL.zip>
"""
import csv
import json
import re
import sys
import zipfile
from collections import defaultdict
from pathlib import Path

# source: https://www.merkurymarket.pl/koszty-dostawy/
regional = {
    'Lesser Poland': 'małopolskie',
    'Subcarpathia': 'podkarpackie',
    'Świętokrzyskie': 'świętokrzyskie',
}
local = {
    'Lesser Poland': ['Kraków', 'Chrzanów', 'Nowy Sącz', 'Nowy Targ', 'Tarnów'],
    'Silesia': ['Tychy', 'Bielsko-Biała', 'Cieszyn', 'Rybnik', 'Żywiec'],
    'Subcarpathia': ['Dębica', 'Jarosław', 'Jasło', 'Krosno', 'Mielec', 'Rzeszów', 'Sanok', 'Tarnobrzeg'],
    'Świętokrzyskie': ['Kielce'],
    'Lublin': ['Zamość'],
}
codes = defaultdict(set)
with zipfile.ZipFile(sys.argv[1]) as archive:
    for row in csv.reader(archive.read('PL.txt').decode('utf-8').splitlines(), delimiter='\t'):
        country, code, name, region = row[:4]
        if country != 'PL' or not re.fullmatch(r'\d{2}-\d{3}', code):
            raise ValueError('Invalid postal record')
        if name in local.get(region, []) and row[7] == name:
            zone = name
        else:
            zone = regional.get(region, 'inne')
        codes[code].add(zone)

groups = defaultdict(list)
for code in sorted(codes):
    groups['|'.join(sorted(codes[code]))].append(code.replace('-', ''))
if len(codes) < 19000 or codes.get('30-001') != {'Kraków'}:
    raise ValueError('Incomplete data, review source')
target = Path(__file__).resolve().parents[1] / 'artifacts/mobile/data/designer-postcodes.json'
target.write_text(json.dumps({area: ' '.join(v) for area, v in sorted(groups.items())},
                  ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(len(codes), 'postcodes,', sum(1 for v in codes.values() if len(v)>1), 'ambiguous,',
      sum(1 for v in codes.values() if 'inne' not in v and len(v)==1), 'in one named area')
