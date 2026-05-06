import { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import { parseReceipt } from './services/openai.js';
import {
  saveReceipt,
  getReceipts,
  getReceiptById,
} from './services/storage.js';
import { SaveReceiptRequest } from './types.js';

const upload = multer({
  storage: multer.diskStorage({
    destination: path.join(process.cwd(), 'uploads'),
    filename: (_req, file, cb) => {
      const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      const ext = path.extname(file.originalname);
      cb(null, `${unique}${ext}`);
    },
  }),
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/jpg'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG and PNG images are allowed'));
    }
  },
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});

const router = Router();

// Parse a receipt image
router.post(
  '/parse-receipt',
  upload.single('image'),
  async (req: Request, res: Response): Promise<void> => {
    try {
      if (!req.file) {
        res.status(400).json({ error: 'No image file provided' });
        return;
      }

      const { buffer, mimetype } = req.file;
      // Re-read from disk since we're using diskStorage
      const fs = await import('fs');
      const fileBuffer = fs.readFileSync(req.file.path);

      const parsed = await parseReceipt(fileBuffer, mimetype);

      res.json({
        ...parsed,
        imageFilename: req.file.filename,
      });
    } catch (error) {
      console.error('[API] Parse receipt error:', error);

      const message =
        error instanceof Error ? error.message : 'Failed to parse receipt';
      res.status(422).json({
        error: message,
        partial: null,
      });
    }
  }
);

// Save a corrected receipt
router.post('/receipts', (req: Request, res: Response): void => {
  try {
    const body = req.body as SaveReceiptRequest;

    if (!body.imageFilename) {
      res.status(400).json({ error: 'imageFilename is required' });
      return;
    }

    const saved = saveReceipt(body);
    res.status(201).json(saved);
  } catch (error) {
    console.error('[API] Save receipt error:', error);
    res.status(500).json({ error: 'Failed to save receipt' });
  }
});

// List all saved receipts
router.get('/receipts', (_req: Request, res: Response): void => {
  try {
    const receipts = getReceipts();
    res.json({ receipts });
  } catch (error) {
    console.error('[API] List receipts error:', error);
    res.status(500).json({ error: 'Failed to load receipts' });
  }
});

// Get a single receipt
router.get('/receipts/:id', (req: Request, res: Response): void => {
  try {
    const receipt = getReceiptById(req.params.id);
    if (!receipt) {
      res.status(404).json({ error: 'Receipt not found' });
      return;
    }
    res.json(receipt);
  } catch (error) {
    console.error('[API] Get receipt error:', error);
    res.status(500).json({ error: 'Failed to load receipt' });
  }
});

export default router;
