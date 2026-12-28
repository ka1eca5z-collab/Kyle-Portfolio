-- Analysis queries on SYNTHETIC dataset
-- Coverage by planning zone
SELECT s.zone,COUNT(DISTINCT s.school_id) AS schools,COUNT(o.subject) AS offerings
FROM schools s LEFT JOIN offerings_clean o ON s.school_id=o.school_id
GROUP BY s.zone ORDER BY offerings DESC;

-- Commonest subjects
SELECT subject,COUNT(DISTINCT school_id) AS school_count
FROM offerings_clean GROUP BY subject ORDER BY school_count DESC LIMIT 15;

-- Data quality
SELECT COUNT(*) AS missing_mrt FROM schools WHERE nearest_mrt IS NULL OR TRIM(nearest_mrt)='';
SELECT school_id,subject,year,COUNT(*) AS copies FROM offerings_raw
GROUP BY school_id,subject,year HAVING COUNT(*)>1;
