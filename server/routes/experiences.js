import express from 'express';
import rateLimit from 'express-rate-limit';
import Company from '../models/Company.js';
import Experience from '../models/Experience.js';
import { normalizeDriveUrl } from '../utils/driveUrl.js';

const router = express.Router();

const submitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 15,
  message: { error: 'Too many submissions from this IP, please try again later.' },
});

// GET /api/experiences?companyId=...&batchYear=2025&department=CSE&q=zoho&sort=newest&page=1&limit=20
router.get('/', async (req, res) => {
  try {
    const { companyId, batchYear, department, tag, q, sort = 'newest', page = 1, limit = 20 } = req.query;
    const filter = {};

    if (companyId) {
      filter.companyId = companyId;
    } else if (q && q.trim()) {
      const regex = new RegExp(q.trim(), 'i');
      const matchedCompanies = await Company.find({
        $or: [{ name: regex }, { aliases: regex }],
      })
        .select('_id')
        .lean();
      filter.companyId = { $in: matchedCompanies.map((c) => c._id) };
    }

    if (batchYear) filter.batchYear = Number(batchYear);
    if (department && department !== 'All') filter.department = department;
    if (tag) filter.tags = tag;

    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.max(1, Number(limit));
    const skip = (pageNum - 1) * limitNum;

    if (sort === 'az') {
      const allItems = await Experience.find(filter)
        .populate('companyId', 'name slug')
        .lean();
      allItems.sort((a, b) =>
        (a.companyId?.name || '').localeCompare(b.companyId?.name || '', undefined, {
          sensitivity: 'base',
        })
      );
      const paged = allItems.slice(skip, skip + limitNum);
      return res.json({ items: paged, total: allItems.length, page: pageNum, limit: limitNum });
    }

    const sortSpec = sort === 'recent' ? { createdAt: -1 } : { batchYear: -1, createdAt: -1 };

    const [items, total] = await Promise.all([
      Experience.find(filter)
        .populate('companyId', 'name slug')
        .sort(sortSpec)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Experience.countDocuments(filter),
    ]);

    res.json({ items, total, page: pageNum, limit: limitNum });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/experiences
router.post('/', submitLimiter, async (req, res) => {
  try {
    // Honeypot check: bots often fill hidden 'website' fields
    if (req.body.website) {
      return res.status(400).json({ error: 'Spam detected.' });
    }

    const {
      companyId,
      companyName,
      batchYear,
      department = ['All'],
      jobRole,
      ctcLpa,
      roundsCount,
      difficulty = 'Medium',
      driveUrl: rawUrl,
      tags = [],
      authorName = 'Anonymous',
      isAnonymous = true,
    } = req.body;

    if (!batchYear || !jobRole || !rawUrl) {
      return res.status(400).json({ error: 'batchYear, jobRole, and driveUrl are required.' });
    }

    const normalized = normalizeDriveUrl(rawUrl);

    // Resolve companyId or create company on the fly if companyName is provided
    let resolvedCompanyId = companyId;
    if (!resolvedCompanyId && companyName) {
      const slug = companyName
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      let company = await Company.findOne({ slug });
      if (!company) {
        company = await Company.create({ name: companyName.trim(), slug });
      }
      resolvedCompanyId = company._id;
    }

    if (!resolvedCompanyId) {
      return res.status(400).json({ error: 'companyId or companyName is required.' });
    }

    const experience = await Experience.create({
      companyId: resolvedCompanyId,
      batchYear: Number(batchYear),
      department: Array.isArray(department) ? department : [department],
      jobRole: jobRole.trim(),
      ctcLpa: ctcLpa ? Number(ctcLpa) : undefined,
      roundsCount: roundsCount ? Number(roundsCount) : undefined,
      difficulty,
      resourceType: normalized.resourceType,
      driveFileId: normalized.driveFileId,
      driveUrl: normalized.driveUrl,
      previewUrl: normalized.previewUrl,
      tags: Array.isArray(tags) ? tags.map((t) => t.trim()).filter(Boolean) : [],
      authorName: isAnonymous ? 'Anonymous' : authorName.trim() || 'Senior',
      isAnonymous: Boolean(isAnonymous),
    });

    res.status(201).json(experience);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'This Google Drive link has already been submitted.' });
    }
    res.status(400).json({ error: err.message });
  }
});

// PATCH /api/experiences/:id/report-broken
router.patch('/:id/report-broken', async (req, res) => {
  try {
    const updated = await Experience.findByIdAndUpdate(
      req.params.id,
      { $inc: { brokenReportCount: 1 } },
      { new: true }
    ).lean();

    if (!updated) {
      return res.status(404).json({ error: 'Experience not found.' });
    }

    res.json({ brokenReportCount: updated.brokenReportCount });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
