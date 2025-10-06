import mongoose from 'mongoose';


const SubmissionSchema = new mongoose.Schema({
sourceType: { type: String, enum: ['text', 'image'], required: true },
raw: { type: Object },
ocrText: { type: String },
answers: {
age: Number,
smoker: Boolean,
exercise: String,
diet: String,
},
missing_fields: [String],
step1: Object,
step2: Object,
step3: Object,
step4: Object,
}, { timestamps: true });


export default mongoose.model('Submission', SubmissionSchema);