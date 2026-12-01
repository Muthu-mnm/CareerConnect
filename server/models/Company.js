import mongoose from 'mongoose';

const companySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    aliases: { type: [String], default: [] },
    industry: { type: String, trim: true, default: '' },
    typicalCgpaCutoff: { type: Number, min: 0, max: 10 },
  },
  { timestamps: true }
);

// Text index on name and aliases for fast company-first search
companySchema.index({ name: 'text', aliases: 'text' });

export default mongoose.model('Company', companySchema);
