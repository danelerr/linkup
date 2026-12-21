UPDATE "saved_searches"
SET "query" = jsonb_set("query", '{tipo}', to_jsonb(CASE lower(btrim("query"->>'tipo'))
  WHEN 'trainee' THEN 'Pasantía'
  WHEN 'proyecto' THEN 'Voluntariado'
  WHEN 'programa' THEN 'Curso'
END))
WHERE lower(btrim("query"->>'tipo')) IN ('trainee', 'proyecto', 'programa');
