import Tesseract from 'tesseract.js';
import sharp from 'sharp';


export async function ocrBufferToText(buffer, lang = 'eng') {
// Simple denoise/resize to help OCR
const processed = await sharp(buffer)
.grayscale()
.normalize()
.sharpen()
.toBuffer();


const { data: { text } } = await Tesseract.recognize(processed, lang);
return text;
}


export function parseOcrText(txt) {
// Very simple regex-based parser for sample forms
// Examples: "Age: 42", "Smoker: yes", "Exercise: rarely", "Diet: high sugar"
const get = (re) => {
const m = txt.match(re);
return m ? m[1].trim() : undefined;
};


const ageStr = get(/Age\s*[:\-]?\s*(\d{1,3})/i);
const smokerStr = get(/Smoker\s*[:\-]?\s*(yes|no|true|false)/i);
const exercise = get(/Exercise\s*[:\-]?\s*([\w\s]+)/i);
const diet = get(/Diet\s*[:\-]?\s*([\w\s]+)/i);


return {
age: ageStr ? Number(ageStr) : undefined,
smoker: smokerStr ? /^(yes|true)$/i.test(smokerStr) : undefined,
exercise: exercise?.toLowerCase(),
diet: diet?.toLowerCase(),
};
}