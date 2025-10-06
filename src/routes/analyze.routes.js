import { Router } from 'express';
import multer from 'multer';
import { analyze } from '../controllers/analyze.controller.js';


const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });


// Accepts JSON or multipart/form-data with image under field name `file`
router.post('/analyze', upload.single('file'), analyze);


export default router;