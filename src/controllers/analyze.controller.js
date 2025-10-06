import Submission from '../models/Submission.js';
import { ocrBufferToText, parseOcrText } from '../utils/ocr.js';
import { extractFactors, scoreRisk, recommendationsFromFactors } from '../utils/scoring.js';


function normalizeAnswers(obj = {}) {
// Accepts both booleans and strings like 'yes'/'no'
const smokerVal = typeof obj.smoker === 'string' ? /^(yes|true|1)$/i.test(obj.smoker) : obj.smoker;
const norm = {
age: (obj.age !== undefined && obj.age !== null) ? Number(obj.age) : undefined,
smoker: typeof smokerVal === 'boolean' ? smokerVal : undefined,
exercise: obj.exercise?.toLowerCase(),
diet: obj.diet?.toLowerCase(),
};
return norm;
}

function computeMissing(answers) {
const required = (process.env.REQUIRED_FIELDS || 'age,smoker,exercise,diet').split(',').map(s => s.trim());
const missing = required.filter(k => answers[k] === undefined || answers[k] === null || answers[k] === '');
return { required, missing };
}


export async function analyze(req, res) {
try {
const sourceType = req.file ? 'image' : 'text';


// --- STEP 1: OCR/Text Parsing ---
let answersFromInput = {};
let ocrText = undefined;


if (sourceType === 'image') {
const lang = process.env.OCR_LANGUAGE || 'eng';
ocrText = await ocrBufferToText(req.file.buffer, lang);
answersFromInput = parseOcrText(ocrText);
} else {
answersFromInput = req.body || {};
}


const answers = normalizeAnswers(answersFromInput);
const { missing } = computeMissing(answers);
const requiredCount = (process.env.REQUIRED_FIELDS || 'age,smoker,exercise,diet').split(',').length;
const missingRatio = missing.length / requiredCount;
const threshold = Number(process.env.MISSING_THRESHOLD || 0.5);


// Confidence heuristic for parsing (very naive): fewer missing => higher confidence
const step1Confidence = Math.max(0, 1 - missingRatio * 1.2);


const step1 = {
answers,
missing_fields: missing,
confidence: Number(step1Confidence.toFixed(2))
};


if (missingRatio > threshold) {
const guardrail = { status: 'incomplete_profile', reason: '>50% fields missing' };
const doc = await Submission.create({ sourceType, raw: req.body, ocrText, answers, missing_fields: missing, step1, step2: null, step3: null, step4: guardrail });
return res.status(200).json(guardrail);
}


// --- STEP 2: Factor Extraction ---
const factors = extractFactors(answers);
const step2 = { factors, confidence: Number((0.85 + (step1Confidence - 0.5) * 0.2).toFixed(2)) };


// --- STEP 3: Risk Classification ---
const { risk_level, score, rationale } = scoreRisk(answers);
const step3 = { risk_level, score, rationale };


// --- STEP 4: Recommendations ---
const recs = recommendationsFromFactors(factors);
const step4 = { risk_level, factors, recommendations: recs, status: 'ok' };


// Persist summary (optional)
await Submission.create({ sourceType, raw: req.body, ocrText, answers, missing_fields: missing, step1, step2, step3, step4 });


// Return ALL steps in one response (while keeping your expected JSONs compatible)
return res.status(200).json({ step1, step2, step3, step4 });
} catch (err) {
console.error(err);
return res.status(500).json({ error: 'internal_error', message: err.message });
}
}