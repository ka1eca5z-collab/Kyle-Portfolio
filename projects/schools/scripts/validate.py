"""Acceptance checks for the synthetic demonstration dataset."""
import csv,pathlib,collections
root=pathlib.Path(__file__).resolve().parents[1]/'data'
def load(n):
 with (root/n).open(newline='') as f:return list(csv.DictReader(f))
s=load('schools.csv');raw=load('offerings_raw.csv');clean=load('offerings_clean.csv')
assert len(s)==161 and len(raw)==6772 and len(clean)==6766
assert len({(x['school_id'],x['subject'],x['year']) for x in raw})==6766
assert len({x['subject'] for x in clean})==288
assert set(x['school_id'] for x in clean)<=set(x['school_id'] for x in s)
print('ALL TESTS PASS: 161 schools, 6772 raw rows, 6766 deduplicated, 288 subjects, 0 orphaned keys')
