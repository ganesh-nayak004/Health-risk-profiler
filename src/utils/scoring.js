export function extractFactors(answers) {
const factors = [];
if (answers.smoker === true) factors.push('smoking');
if (answers.diet && /high sugar|poor|junk|processed/.test(answers.diet)) factors.push('poor diet');
if (answers.exercise && /(rarely|never|low|sedentary)/.test(answers.exercise)) factors.push('low exercise');
return factors;
}


export function scoreRisk(answers) {
let score = 0;
const rationale = [];


if (answers.smoker === true) { score += 40; rationale.push('smoking'); }
if (answers.diet && /high sugar|poor|junk|processed/.test(answers.diet)) { score += 20; rationale.push('high sugar diet'); }
if (answers.exercise && /(rarely|never|low|sedentary)/.test(answers.exercise)) { score += 20; rationale.push('low activity'); }
if (typeof answers.age === 'number' && answers.age >= 45) { score += 10; rationale.push('age ≥ 45'); }


let risk_level = 'low';
if (score >= 60) risk_level = 'high';
else if (score >= 30) risk_level = 'moderate';


return { risk_level, score, rationale };
}


export function recommendationsFromFactors(factors) {
const recs = new Set();
if (factors.includes('smoking')) recs.add('Quit smoking (seek cessation support)');
if (factors.includes('poor diet')) recs.add('Reduce added sugar and ultra-processed foods');
if (factors.includes('low exercise')) recs.add('Walk 30 minutes daily, 5 days/week');
// Always include general, safe non-diagnostic tips
recs.add('Prioritize sleep (7–9 hours)');
recs.add('Stay hydrated and monitor portion sizes');
return Array.from(recs);
}