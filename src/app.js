import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import analyzeRouter from './routes/analyze.routes.js';

// import analyzeRouter from './routes/analyze.routes.js';

dotenv.config();


const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));


// DB
mongoose.connect(process.env.MONGODB_URI, { dbName: 'health_risk_profiler' })
.then(() => console.log('MongoDB connected'))
.catch(err => console.error('MongoDB error', err));


app.use('/api', analyzeRouter);


// Health
app.get('/health', (_req, res) => res.json({ status: 'ok' }));


export default app;