import express from 'express';
import rateLimit from 'express-rate-limit';
import Resource from '../models/Resource.js';
import { normalizeDriveUrl } from '../utils/driveUrl.js';

const router = express.Router();

const submitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: { error: 'Too many submissions from this IP, please try again later.' },
});

// GET /api/resources?category=prep_doc&batchYear=2025&department=CSE
router.get('/', async (req, res) => {
  try {
    const { category, batchYear, department } = req.query;
    const filter = {};

    if (category) filter.category = category;
    if (batchYear) filter.batchYear = Number(batchYear);
    if (department && department !== 'All') filter.department = department;

    const resources = await Resource.find(filter)
      .sort({ batchYear: -1, createdAt: -1 })
      .lean();

    res.json(resources);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/resources
router.post('/', submitLimiter, async (req, res) => {
  try {
    if (req.body.website) {
      return res.status(400).json({ error: 'Spam detected.' });
    }

    const {
      title,
      authorName = 'Senior Contributor',
      category,
      batchYear,
      department = ['All'],
      url: rawUrl,
    } = req.body;

    if (!title || !category || !rawUrl) {
      return res.status(400).json({ error: 'title, category, and url are required.' });
    }

    const normalized = normalizeDriveUrl(rawUrl);

    const resource = await Resource.create({
      title: title.trim(),
      authorName: authorName.trim(),
      category,
      resourceType: normalized.resourceType,
      batchYear: batchYear ? Number(batchYear) : undefined,
      department: Array.isArray(department) ? department : [department],
      driveFileId: normalized.driveFileId,
      url: normalized.driveUrl,
      previewUrl: normalized.previewUrl,
    });

    res.status(201).json(resource);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'This Google Drive resource already exists.' });
    }
    res.status(400).json({ error: err.message });
  }
});

export default router;
