-- D-034: Trainee, Proyecto and Programa are no longer opportunity types.
-- Trainee becomes Pasantía, Proyecto becomes Voluntariado and Programa becomes
-- Curso; a curator can move a Programa to Liderazgo from the editor.
UPDATE "catalog_opportunities"
SET
  "type" = CASE "type"
    WHEN 'Trainee' THEN 'Pasantía'
    WHEN 'Proyecto' THEN 'Voluntariado'
    ELSE 'Curso'
  END,
  "data" = jsonb_set("data", '{type}', to_jsonb(CASE "type"
    WHEN 'Trainee' THEN 'Pasantía'
    WHEN 'Proyecto' THEN 'Voluntariado'
    ELSE 'Curso'
  END)),
  "search_text" = "search_text" || CASE "type"
    WHEN 'Trainee' THEN ' pasantia'
    WHEN 'Proyecto' THEN ' voluntariado'
    ELSE ' curso'
  END
WHERE "type" IN ('Trainee', 'Proyecto', 'Programa');--> statement-breakpoint
-- Pending proposals keep the type someone suggested; map it the same way.
UPDATE "submissions"
SET "payload" = jsonb_set("payload", '{opportunityType}', to_jsonb(CASE "payload"->>'opportunityType'
  WHEN 'Trainee' THEN 'Pasantía'
  WHEN 'Proyecto' THEN 'Voluntariado'
  ELSE 'Curso'
END))
WHERE "payload"->>'opportunityType' IN ('Trainee', 'Proyecto', 'Programa');
