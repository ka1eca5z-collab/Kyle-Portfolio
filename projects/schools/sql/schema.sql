-- Synthetic demo schools dataset; compatible with SQLite 3
CREATE TABLE schools (school_id TEXT PRIMARY KEY,school_name TEXT NOT NULL,zone TEXT NOT NULL,level TEXT NOT NULL,nearest_mrt TEXT,students INTEGER);
CREATE TABLE offerings_raw (school_id TEXT NOT NULL,subject TEXT NOT NULL,level TEXT,year INTEGER);
CREATE TABLE offerings_clean (school_id TEXT NOT NULL,subject TEXT NOT NULL,level TEXT,year INTEGER,PRIMARY KEY (school_id,subject,year));
CREATE INDEX idx_offerings_school ON offerings_clean(school_id);
CREATE INDEX idx_schools_zone ON schools(zone);
