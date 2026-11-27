import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CHEM_TOPICS } from '../src/utils/topics.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const CHUNKS_DIR = path.join(ROOT, 'src', 'data', 'chunks');
const OUT_FILE = path.join(ROOT, 'src', 'data', 'vsatBank.json');

const CHUNK_MAP = {
  part1: [
    'chem_p1_d07.json',
    'chem_p1_d08.json',
    'chem_p1_d09.json',
    'chem_p1_new_1.json',
    'chem_p1_new_2.json',
    'chem_p1_new_3.json',
    'chem_p1_new_4.json',
  ],
  part2: [
    'chem_p2_extracted.json',
    'chem_p2_new_1.json',
    'chem_p2_new_2.json',
    'chem_p2_new_3.json',
  ],
  part3: [
    'chem_p3_extracted.json',
    'chem_p3_new_1.json',
    'chem_p3_new_2.json',
    'chem_p3_new_3.json',
    'chem_p3_new_4.json',
  ],
  part4: [
    'chem_p4_extracted.json',
    'chem_p4_new_1.json',
    'chem_p4_new_2.json',
  ],
};

const EXPECTED_COUNTS = {
  part1: 75,
  part2: 35,
  part3: 55,
  part4: 35,
};

const VALID_TOPICS = new Set(Object.keys(CHEM_TOPICS));

const FORBIDDEN_RAW_PATTERNS = [
  { re: /[A-Za-z0-9)\]]_[0-9]/, label: 'raw underscore subscript (e.g. H_2)' },
  { re: /\^[0-9+\-°]/, label: 'raw caret superscript (e.g. Fe^3+)' },
  { re: /Delta_/, label: 'raw Delta_ notation' },
  { re: /<=>|<->|->/, label: 'raw ASCII arrow (-> or <=>)' },
  {
    re: /(?<![A-Za-z0-9])(H2SO4|H2O|CO2|SO2|NH3|CaCO3|NaHCO3|Na2CO3|Al2O3|Fe2O3|Fe3O4|Ca\(OH\)2|Cu\(OH\)2|AgNO3|KMnO4|CH3COOH|C2H5OH|C6H12O6|C6H10O5|H3PO4|HNO3|AlCl3|CuSO4|ZnSO4|NH4Cl|FeS2|CaSO4|Na3AlF6|KAl\(SO4\)2|Ca\(HCO3\)2|NH4HCO3|O2|H2|N2|Cl2|Br2|NO2|H2S|CH4|C2H4|C2H2)(?![A-Za-z0-9])/,
    label: 'un-subscripted chemical formula',
  },
  {
    re: /(?<![A-Za-z0-9])(Fe2\+|Fe3\+|Cu2\+|Zn2\+|Al3\+|Ca2\+|Mg2\+|Ag\+|Na\+|K\+|H\+|OH-|Cl-|SO42-|CO32-|HCO3-|NO3-|MnO4-|NH4\+)(?![A-Za-z0-9])/,
    label: 'un-superscripted ion formula',
  },
];

function assert(cond, msg) {
  if (!cond) {
    throw new Error(msg);
  }
}

function isNonEmptyStr(val) {
  return typeof val === 'string' && val.trim().length > 0;
}

function checkUnicodeStrings(obj, ctx, keyPath = '') {
  if (typeof obj === 'string') {
    const leafKey = keyPath.split('.').pop();
    if (leafKey === 'id' || leafKey === 'topic' || leafKey === 'source') return;
    for (const { re, label } of FORBIDDEN_RAW_PATTERNS) {
      const m = obj.match(re);
      assert(!m, `${ctx} (${keyPath}) contains ${label}: "${m?.[0]}" in "${obj.slice(0, 120)}"`);
    }
    return;
  }
  if (Array.isArray(obj)) {
    obj.forEach((el, i) => checkUnicodeStrings(el, ctx, `${keyPath}[${i}]`));
    return;
  }
  if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) {
      checkUnicodeStrings(v, ctx, keyPath ? `${keyPath}.${k}` : k);
    }
  }
}

function validateOptionalTable(table, ctx) {
  if (table === undefined || table === null) return;
  assert(typeof table === 'object' && !Array.isArray(table), `${ctx} table must be an object`);
  if (table.caption !== undefined) {
    assert(typeof table.caption === 'string', `${ctx} table.caption must be a string`);
  }
  assert(Array.isArray(table.headers) && table.headers.length > 0, `${ctx} table.headers must be non-empty array`);
  table.headers.forEach((h, idx) => {
    assert(isNonEmptyStr(h), `${ctx} table.headers[${idx}] must be non-empty string`);
  });
  assert(Array.isArray(table.rows) && table.rows.length > 0, `${ctx} table.rows must be non-empty array`);
  table.rows.forEach((row, rIdx) => {
    assert(Array.isArray(row) && row.length === table.headers.length, `${ctx} table.rows[${rIdx}] length mismatch`);
    row.forEach((cell, cIdx) => {
      assert(typeof cell === 'string', `${ctx} table.rows[${rIdx}][${cIdx}] must be string`);
    });
  });
}

function validateCommonFields(item, ctx, seenIds) {
  assert(item && typeof item === 'object', `${ctx} Item must be an object`);
  assert(isNonEmptyStr(item.id), `${ctx} Missing id`);
  assert(!seenIds.has(item.id), `${ctx} Duplicate id: ${item.id}`);
  seenIds.add(item.id);

  assert(isNonEmptyStr(item.source), `${ctx} Missing source`);
  assert(VALID_TOPICS.has(item.topic), `${ctx} Invalid topic: ${item.topic}`);
  assert(isNonEmptyStr(item.title), `${ctx} Missing title`);
  validateOptionalTable(item.table, ctx);
  checkUnicodeStrings(item, ctx);
}

function validatePart1Item(item, seenIds) {
  const ctx = `[Part 1 | ${item?.id ?? 'unknown'}]`;
  validateCommonFields(item, ctx, seenIds);
  assert(isNonEmptyStr(item.context), `${ctx} Missing context`);
  assert(Array.isArray(item.statements) && item.statements.length === 4, `${ctx} Must have 4 statements`);

  const expectedIds = ['a', 'b', 'c', 'd'];
  item.statements.forEach((st, idx) => {
    const sCtx = `${ctx} statement #${idx + 1}`;
    assert(st.id === expectedIds[idx], `${sCtx} Expected id "${expectedIds[idx]}", got "${st.id}"`);
    assert(isNonEmptyStr(st.text), `${sCtx} Missing text`);
    assert(st.answer === 'T' || st.answer === 'F', `${sCtx} Invalid answer: ${st.answer}`);
    assert(isNonEmptyStr(st.hint), `${sCtx} Missing hint`);
    assert(isNonEmptyStr(st.explanation), `${sCtx} Missing explanation`);
  });
}

function validatePart2Item(item, seenIds) {
  const ctx = `[Part 2 | ${item?.id ?? 'unknown'}]`;
  validateCommonFields(item, ctx, seenIds);
  assert(isNonEmptyStr(item.context), `${ctx} Missing context`);
  assert(Array.isArray(item.questions) && item.questions.length === 3, `${ctx} Must have 3 questions`);

  item.questions.forEach((q, idx) => {
    const qCtx = `${ctx} question #${idx + 1}`;
    assert(q.id === idx + 1, `${qCtx} Expected id ${idx + 1}, got ${q.id}`);
    assert(isNonEmptyStr(q.question), `${qCtx} Missing question text`);
    assert(q.options && typeof q.options === 'object', `${qCtx} Missing options`);
    for (const key of ['A', 'B', 'C', 'D']) {
      assert(isNonEmptyStr(q.options[key]), `${qCtx} Missing option ${key}`);
    }
    assert(['A', 'B', 'C', 'D'].includes(q.answer), `${qCtx} Invalid answer: ${q.answer}`);
    assert(isNonEmptyStr(q.hint), `${qCtx} Missing hint`);
    assert(isNonEmptyStr(q.explanation), `${qCtx} Missing explanation`);
  });
}

function validatePart3Item(item, seenIds) {
  const ctx = `[Part 3 | ${item?.id ?? 'unknown'}]`;
  validateCommonFields(item, ctx, seenIds);
  assert(isNonEmptyStr(item.instruction), `${ctx} Missing instruction`);
  assert(item.options && typeof item.options === 'object', `${ctx} Missing options`);

  const optKeys = ['A', 'B', 'C', 'D', 'E', 'F'];
  for (const key of optKeys) {
    assert(isNonEmptyStr(item.options[key]), `${ctx} Missing option ${key}`);
  }

  assert(Array.isArray(item.prompts) && item.prompts.length === 4, `${ctx} Must have 4 prompts`);
  const usedAnswers = new Set();
  item.prompts.forEach((p, idx) => {
    const pCtx = `${ctx} prompt #${idx + 1}`;
    assert(p.id === idx + 1, `${pCtx} Expected id ${idx + 1}, got ${p.id}`);
    assert(isNonEmptyStr(p.text), `${pCtx} Missing text`);
    assert(optKeys.includes(p.answer), `${pCtx} Invalid answer: ${p.answer}`);
    assert(!usedAnswers.has(p.answer), `${pCtx} Duplicate answer letter: ${p.answer}`);
    usedAnswers.add(p.answer);
    assert(isNonEmptyStr(p.hint), `${pCtx} Missing hint`);
    assert(isNonEmptyStr(p.explanation), `${pCtx} Missing explanation`);
  });

  assert(isNonEmptyStr(item.distractors), `${ctx} Missing distractors explanation`);
}

function normalizeShortToken(val) {
  return String(val ?? '')
    .trim()
    .replace(/\s+/g, '')
    .replace(/[−–]/g, '-')
    .replace(/,/g, '.')
    .toLowerCase();
}

function validatePart4Item(item, seenIds) {
  const ctx = `[Part 4 | ${item?.id ?? 'unknown'}]`;
  validateCommonFields(item, ctx, seenIds);
  assert(isNonEmptyStr(item.question), `${ctx} Missing question`);
  assert(typeof item.unit === 'string', `${ctx} unit must be a string`);
  assert(isNonEmptyStr(item.answer), `${ctx} Missing answer`);
  assert(Array.isArray(item.accept) && item.accept.length >= 1, `${ctx} accept must be non-empty array`);
  const normAns = normalizeShortToken(item.answer);
  const normAccept = item.accept.map((a) => normalizeShortToken(a));
  assert(normAccept.includes(normAns), `${ctx} accept must include normalized answer "${normAns}"`);
  assert(typeof item.tolerance === 'number' && Number.isFinite(item.tolerance) && item.tolerance >= 0, `${ctx} tolerance must be number >= 0`);
  assert(isNonEmptyStr(item.hint), `${ctx} Missing hint`);
  assert(isNonEmptyStr(item.explanation), `${ctx} Missing explanation`);
}

function validateBank(bank) {
  const seenIds = new Set();

  for (const partKey of ['part1', 'part2', 'part3', 'part4']) {
    assert(Array.isArray(bank[partKey]), `${partKey} must be an array`);
    assert(
      bank[partKey].length === EXPECTED_COUNTS[partKey],
      `${partKey} has ${bank[partKey].length} items (expected exactly ${EXPECTED_COUNTS[partKey]})`
    );
  }

  bank.part1.forEach((item) => validatePart1Item(item, seenIds));
  bank.part2.forEach((item) => validatePart2Item(item, seenIds));
  bank.part3.forEach((item) => validatePart3Item(item, seenIds));
  bank.part4.forEach((item) => validatePart4Item(item, seenIds));
}

function main() {
  const checkOnly = process.argv.includes('--check');

  if (checkOnly) {
    assert(fs.existsSync(OUT_FILE), `Cannot find ${OUT_FILE}`);
    const bank = JSON.parse(fs.readFileSync(OUT_FILE, 'utf8'));
    validateBank(bank);
    console.log('Validated existing vsatBank.json:', bank.meta?.counts);
    return;
  }

  const bankData = {
    meta: {
      version: '2.0.0-chemistry',
      counts: {},
    },
    part1: [],
    part2: [],
    part3: [],
    part4: [],
  };

  for (const [partKey, files] of Object.entries(CHUNK_MAP)) {
    for (const file of files) {
      const filePath = path.join(CHUNKS_DIR, file);
      assert(fs.existsSync(filePath), `Missing chunk file: ${filePath}`);
      const items = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      assert(Array.isArray(items), `Chunk ${file} must contain a JSON array`);
      bankData[partKey].push(...items);
    }
    bankData.meta.counts[partKey] = bankData[partKey].length;
  }

  validateBank(bankData);
  fs.writeFileSync(OUT_FILE, JSON.stringify(bankData, null, 2) + '\n', 'utf8');
  console.log('Successfully built and validated src/data/vsatBank.json');
  console.log('Counts:', bankData.meta.counts);
}

main();
