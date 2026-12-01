import mongoose from 'mongoose';

const experienceSchema = new mongoose.Schema(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },
    batchYear: { type: Number, required: true, min: 2015, max: 2035 },
    department: {
      type: [String],
      default: ['All'],
    },
    jobRole: { type: String, required: true, trim: true },
    ctcLpa: { type: Number, min: 0 },
    roundsCount: { type: Number, min: 1 },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Medium',
    },
    resourceType: {
      type: String,
      enum: ['pdf', 'doc', 'folder'],
      required: true,
    },
    driveFileId: { type: String, required: true, unique: true, trim: true },
    driveUrl: { type: String, required: true, trim: true },
    previewUrl: { type: String, required: true, trim: true },
    tags: { type: [String], default: [] },
    authorName: { type: String, trim: true, default: 'Anonymous' },
    isAnonymous: { type: Boolean, default: true },
    brokenReportCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

// Compound index for filtering experiences by company, batch, and department
experienceSchema.index({ companyId: 1, batchYear: -1, department: 1 });
// Multikey index for topic tag filtering and $unwind trend aggregations
experienceSchema.index({ tags: 1 });

export default mongoose.model('Experience', experienceSchema);
