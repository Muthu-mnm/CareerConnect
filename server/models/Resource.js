import mongoose from 'mongoose';

const resourceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: '' },
    authorName: { type: String, trim: true, default: 'Senior Contributor' },
    category: {
      type: String,
      enum: ['prep_doc', 'cs_fundamentals', 'batch_archive'],
      required: true,
    },
    resourceType: {
      type: String,
      enum: ['pdf', 'doc', 'folder', 'sheet', 'link'],
      required: true,
    },
    batchYear: { type: Number, min: 2015, max: 2035 },
    department: {
      type: [String],
      default: ['All'],
    },
    driveFileId: { type: String, required: true, unique: true, trim: true },
    url: { type: String, required: true, trim: true },
    previewUrl: { type: String, required: true, trim: true },
    brokenReportCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

// Compound index for instant Prep & Batch Hub filtering
resourceSchema.index({ category: 1, batchYear: -1 });

export default mongoose.model('Resource', resourceSchema);
