import express from 'express';
import mongoose from 'mongoose';
import NodeCache from 'node-cache';
import Experience from '../models/Experience.js';

const router = express.Router();
const trendsCache = new NodeCache({ stdTTL: 300 }); // Cache for 5 minutes

// GET /api/trends?companyId=...&batchYear=...&department=...
router.get('/', async (req, res) => {
  try {
    const { companyId, batchYear, department } = req.query;
    const cacheKey = `trends:${companyId || 'all'}:${batchYear || 'all'}:${department || 'all'}`;

    const cached = trendsCache.get(cacheKey);
    if (cached) {
      return res.json(cached);
    }

    const matchStage = {};
    if (companyId && mongoose.Types.ObjectId.isValid(companyId)) {
      matchStage.companyId = new mongoose.Types.ObjectId(companyId);
    }
    if (batchYear) {
      matchStage.batchYear = Number(batchYear);
    }
    if (department && department !== 'All') {
      matchStage.department = department;
    }

    const [totalExperiences, byBatch, byDepartment] = await Promise.all([
      Experience.countDocuments(matchStage),
      Experience.aggregate([
        { $match: matchStage },
        { $group: { _id: '$batchYear', count: { $sum: 1 } } },
        { $sort: { _id: -1 } },
        { $project: { _id: 0, batchYear: '$_id', count: 1 } },
      ]),
      Experience.aggregate([
        { $match: matchStage },
        { $unwind: '$department' },
        { $group: { _id: '$department', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $project: { _id: 0, department: '$_id', count: 1 } },
      ]),
    ]);

    const result = { totalExperiences, byBatch, byDepartment };
    trendsCache.set(cacheKey, result);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
