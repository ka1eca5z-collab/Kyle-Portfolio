"""Reproducible SQLite import for the synthetic school data. stdlib only."""
import csv,sqlite3,pathlib
ROOT=pathlib.Path(__file__).resolve().parents[1]
DB=ROOT/'data'/'schools_demo.sqlite3'
con=sqlite3.connect(DB)
con.executescript((ROOT/'sql'/'schema.sql').read_text())
for table,filename in [('schools','schools.csv'),('offerings_raw','offerings_raw.csv'),('offerings_clean','offerings_clean.csv')]:
    with (ROOT/'data'/filename).open(newline='') as file:
        reader=csv.DictReader(file); cols=reader.fieldnames
        values=[[None if value=='' else value for value in row.values()] for row in reader]
    con.executemany(f"INSERT INTO {table} ({','.join(cols)}) VALUES ({','.join('?' for _ in cols)})",values)
con.commit()
for table in ('schools','offerings_raw','offerings_clean'):
    print(table,con.execute(f'SELECT count(*) FROM {table}').fetchone()[0])
print('unique subjects:',con.execute('SELECT count(DISTINCT subject) FROM offerings_clean').fetchone()[0])
print('unmatched school ids:',con.execute('SELECT COUNT(*) FROM offerings_clean o LEFT JOIN schools s ON o.school_id=s.school_id WHERE s.school_id IS NULL').fetchone()[0])
con.close()
