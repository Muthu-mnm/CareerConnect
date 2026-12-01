import express from 'express';
import Company from '../models/Company.js';

const router = express.Router();

// GET /api/companies?q=tcs
router.get('/', async (req, res) => {
  try {
    const { q } = req.query;
    const filter = {};

    if (q && q.trim()) {
      const regex = new RegExp(q.trim(), 'i');
      filter.$or = [{ name: regex }, { aliases: regex }];
    }

    const companies = await Company.find(filter).sort({ name: 1 }).lean();
    res.json(companies);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/companies
router.post('/', async (req, res) => {
  try {
    const { name, aliases = [], industry = '', typicalCgpaCutoff } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Company name is required.' });
    }

    const slug = name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    let company = await Company.findOne({ slug });
    if (company) {
      return res.status(200).json(company);
    }

    company = await Company.create({
      name: name.trim(),
      slug,
      aliases,
      industry,
      typicalCgpaCutoff,
    });

    res.status(201).json(company);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
