import assert from "node:assert/strict";
import test from "node:test";
import { opportunityTypes } from "../lib/catalog-types";
import { kindOf, kinds } from "../lib/kinds";
import {
  ageText,
  costText,
  deadlineGroup,
  parseSentence,
  parseView,
  placeText,
  sentenceHref,
  type SentenceItem,
} from "../lib/sentence";

const item = (change: Partial<SentenceItem> = {}): SentenceItem => ({
  slug: "taller",
  title: "Taller de oratoria",
  summary: "Tres sábados para aprender a hablar en público.",
  type: "Curso",
  modality: "Presencial",
  location: "Santa Cruz de la Sierra",
  compensation: "",
  compensationType: "No pagada",
  organization: "Fundación Semilla",
  isDemo: false,
  ...change,
});
const blank = { edad: null, ciudad: "", tipo: "" } as const;

test("the sentence reads its blanks from the URL and ignores anything else", () => {
  assert.deepEqual(
    parseSentence({ edad: "19", ciudad: "santa cruz", tipo: "pasantia" }),
    { edad: 19, ciudad: "Santa Cruz", tipo: "Pasantía" },
  );
  assert.deepEqual(
    parseSentence({ edad: "7", ciudad: "Lima", tipo: "Trainee" }),
    blank,
  );
  assert.deepEqual(parseSentence({ edad: ["19", "20"] }), blank);
  assert.equal(
    sentenceHref({ edad: 19, ciudad: "La Paz", tipo: "Beca" }, 2),
    "/?edad=19&ciudad=La+Paz&tipo=Beca&pagina=2",
  );
  assert.equal(sentenceHref(blank), "/");
});

test("deadlines group by how soon they close", () => {
  const today = "2026-10-31";
  assert.equal(deadlineGroup("2026-10-31", today), "week");
  assert.equal(deadlineGroup("2026-11-07", today), "week");
  assert.equal(deadlineGroup("2026-11-08", today), "weeks");
  assert.equal(deadlineGroup("2026-12-01", today), "weeks");
  assert.equal(deadlineGroup("2026-12-02", today), "later");
  assert.equal(deadlineGroup(undefined, today), "open");
});

test("cards say where and for whom in plain words", () => {
  assert.equal(placeText(item()), "en Santa Cruz de la Sierra");
  assert.equal(placeText(item({ modality: "Remoto" })), "en línea");
  assert.equal(placeText(item({ location: "" })), "");
  assert.equal(ageText({ ageMin: 16, ageMax: 24 }), "De 16 a 24 años");
  assert.equal(ageText({ ageMin: 18 }), "Desde los 18 años");
  assert.equal(ageText({ ageMax: 20 }), "Hasta los 20 años");
  assert.equal(ageText({}), "");
});

test("every type has a sticker and words, however it is typed", () => {
  for (const type of opportunityTypes) assert.ok(kinds[type].key);
  assert.equal(kindOf("pasantia"), kinds.Pasantía);
  assert.equal(kindOf("Trainee"), kinds.Empleo);
});

test("the URL keeps whether the results are cards or a calendar", () => {
  assert.equal(parseView("calendario"), "calendario");
  assert.equal(parseView("lista"), "tarjetas");
  assert.equal(parseView(undefined), "tarjetas");
  assert.equal(parseView(["calendario", "tarjetas"]), "tarjetas");
  assert.equal(
    sentenceHref({ edad: 19, ciudad: "", tipo: "" }, 2, "calendario"),
    "/?edad=19&vista=calendario&pagina=2",
  );
  assert.equal(sentenceHref(blank, 1, "calendario"), "/?vista=calendario");
});

test("a card only says gratis when the record itself says it", () => {
  const cost = (compensation: string, compensationType: SentenceItem["compensationType"]) =>
    costText({ compensation, compensationType });
  assert.equal(cost("CHF 94 por día", "Pagada"), "Te pagan");
  assert.equal(cost("Matrícula y estipendio", "Beca"), "Con beca");
  assert.equal(cost("Participación gratuita", "No pagada"), "Gratis");
  assert.equal(cost("La inscripción es gratis.", "No pagada"), "Gratis");
  assert.equal(cost("La inscripción no es gratis.", "No pagada"), "");
  assert.equal(cost("La inscripción no es gratuita.", "No pagada"), "");
  assert.equal(cost("Gratis; el certificado tiene costo", "No pagada"), "");
  assert.equal(cost("Certificado de participación", "No pagada"), "");
  assert.equal(cost("Cuesta Bs 890", "No pagada"), "De pago");
  assert.equal(cost("Beca parcial. Cuesta USD 400", "Beca"), "Con beca");
});
