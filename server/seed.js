import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Resource from './models/Resource.js';
import { normalizeDriveUrl } from './utils/driveUrl.js';

dotenv.config();

const SEED_RESOURCES = [
  {
    title: 'Prep Document (Important Topics)',
    description: 'High-priority placement preparation checklist covering core CS concepts, coding patterns, and HR tips.',
    authorName: 'Gurucharan',
    category: 'prep_doc',
    department: ['All'],
    rawUrl: 'https://docs.google.com/document/d/1o8lfonpQ-ob_h9G7ndfBm1uWY9lglBaTDGNFey3tVDM/edit?usp=sharing',
  },
  {
    title: 'Prep Notes Drive',
    description: 'Curated folder of handwritten & typed revision notes for technical interviews and online assessments.',
    authorName: 'Gurucharan',
    category: 'prep_doc',
    department: ['All'],
    rawUrl: 'https://drive.google.com/drive/folders/1fvOKEBa-Nd7iktcIxFD1D0lrjLPIBlEk?usp=sharing',
  },
  {
    title: 'DSA Patterns Sheet',
    description: 'Structured problem tracker organized by sliding window, trees, graphs, and dynamic programming patterns.',
    authorName: 'Senior Contributor',
    category: 'prep_doc',
    department: ['All'],
    rawUrl: 'https://docs.google.com/spreadsheets/d/1GBAUb8NVHj0kCNJd66_uwDPyXLgc3PHl/edit?gid=610848801#gid=610848801',
  },
  {
    title: "Placement Study Materials (by batch '26)",
    description: 'Comprehensive placement prep bundle shared by Batch 2026 covering aptitude, coding, and core subjects.',
    authorName: "Batch '26",
    category: 'cs_fundamentals',
    batchYear: 2026,
    department: ['All'],
    rawUrl: 'https://drive.google.com/drive/folders/1jkb7UNGQfmD8wmI5kT_IUaIgfgAtpGDX',
  },
  {
    title: 'CS Fundamentals Semester-wise Study Material Drive',
    description: 'Semester-by-semester collection of OS, DBMS, Computer Networks, and OOPs notes & lab resources.',
    authorName: 'Aswin',
    category: 'cs_fundamentals',
    department: ['All'],
    rawUrl: 'https://drive.google.com/drive/folders/1ejx9u-ZNYDA5CME96YXY1aIqUB05Qh_6?usp=sharing',
  },
  {
    title: '2018 Batch Placement Experience Drive',
    description: 'Legacy archive of interview write-ups and round breakdowns submitted by the 2018 graduating batch.',
    authorName: '2018 Batch',
    category: 'batch_archive',
    batchYear: 2018,
    department: ['All'],
    rawUrl: 'https://drive.google.com/drive/folders/0B7KUhSeOmuKVfnNIbks4S0stZkZBcTZkZzNsaHp1U2ctMF9xNmFBS3p5NVI5a083SFRLSG8?resourcekey=0-iMORsIKlK9tDjcMTh3ijJg',
  },
  {
    title: '2019 Batch Placement Experience Drive',
    description: 'Company-wise interview experiences and OA question sets compiled by Batch 2019 seniors.',
    authorName: '2019 Batch',
    category: 'batch_archive',
    batchYear: 2019,
    department: ['All'],
    rawUrl: 'https://drive.google.com/drive/folders/137IqgTg5JJTIk6Bb4VtnWMLHQ8TwadI9',
  },
  {
    title: '2020 Batch Placement Experience Drive',
    description: 'Student-contributed placement PDFs and technical round notes from the 2020 placement season.',
    authorName: '2020 Batch',
    category: 'batch_archive',
    batchYear: 2020,
    department: ['All'],
    rawUrl: 'https://drive.google.com/drive/folders/0B7KUhSeOmuKVfmRjMzhDWURXLXpZSEhfZnMzeEM0RXp6WmdvQ000SG43Zk0yV2htaE5obHc?resourcekey=0-mllQkIrD_J70Xr9OWKjoIw',
  },
  {
    title: '2021 Batch Placement Experience Drive',
    description: 'Full collection of 2021 batch interview reports across product, service, and core companies.',
    authorName: '2021 Batch',
    category: 'batch_archive',
    batchYear: 2021,
    department: ['All'],
    rawUrl: 'https://drive.google.com/drive/folders/1UhkUoRSrx7w196NeBSzRs3OnKJMN0u5V',
  },
  {
    title: '2022 Batch Placement Experience Sheet',
    description: 'Central spreadsheet tracking company rounds, eligibility cutoffs, and offers for Batch 2022.',
    authorName: '2022 Batch',
    category: 'batch_archive',
    batchYear: 2022,
    department: ['All'],
    rawUrl: 'https://docs.google.com/spreadsheets/d/1XC_jx63rjLuB-epsV91X8KjVf6yLvkpq3sm4JZ_C3Q4/edit#gid=0',
  },
  {
    title: 'Overall Experience Drive (2025)',
    description: 'Master Google Drive repository of 2025 batch placement experiences sorted by visiting company.',
    authorName: '2025 Batch',
    category: 'batch_archive',
    batchYear: 2025,
    department: ['All'],
    rawUrl: 'https://drive.google.com/drive/folders/1tGpF73ogxmJYOugH85Nyt41JioBg8tHn',
  },
  {
    title: 'Interview Experience Drive (2026)',
    description: 'Company-wise interview folders with technical & HR transcripts from the 2026 placement drive.',
    authorName: '2026 Batch',
    category: 'batch_archive',
    batchYear: 2026,
    department: ['All'],
    rawUrl: 'https://drive.google.com/drive/folders/1XcSdUQI9MwDZ9HW_xKLy9gvWFtLIfIqW?usp=sharing',
  },
  {
    title: 'Interview Experience Sheet (2027)',
    description: 'Live tracking sheet of visiting companies, interview rounds, and senior feedback for Batch 2027.',
    authorName: '2027 Batch',
    category: 'batch_archive',
    batchYear: 2027,
    department: ['All'],
    rawUrl: 'https://docs.google.com/spreadsheets/d/1bzUAHtpViEADXqwtk64TgSbaZGLXRnpi/edit?usp=sharing&ouid=113356181774085111955&rtpof=true&sd=true',
  },
  {
    title: 'Interview Experience Drive (2027)',
    description: 'Latest company folders (Zoho, TCS, Caterpillar, Fidelity, etc.) contributed by Batch 2027.',
    authorName: '2027 Batch',
    category: 'batch_archive',
    batchYear: 2027,
    department: ['All'],
    rawUrl: 'https://drive.google.com/drive/folders/1T1fOn-KgOp7G_g87ePZ_GoZtf4FtTKHo?usp=sharing',
  },
  {
    title: 'CSE 2026 Interview Experience Drive',
    description: 'Department-specific CSE folder with software engineering & full-stack interview experiences.',
    authorName: 'CSE 2026',
    category: 'batch_archive',
    batchYear: 2026,
    department: ['CSE'],
    rawUrl: 'https://drive.google.com/drive/folders/1Lk0tHzKb_0TGzK73K7qopm3vogFC0gdO',
  },
  {
    title: 'ECE 2026 Interview Experience Drive',
    description: 'Department-specific ECE folder covering both core electronics and software placement rounds.',
    authorName: 'ECE 2026',
    category: 'batch_archive',
    batchYear: 2026,
    department: ['ECE'],
    rawUrl: 'https://drive.google.com/drive/folders/1w5aQVhb1ieVFLuIOo2OmKOVRRNNsxVJY',
  },
];

async function runSeed() {
  if (!process.env.MONGO_URI) {
    console.error('MONGO_URI is missing in server/.env');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB Atlas...');

  let upserted = 0;
  for (const item of SEED_RESOURCES) {
    const normalized = normalizeDriveUrl(item.rawUrl);
    await Resource.findOneAndUpdate(
      { $or: [{ driveFileId: normalized.driveFileId }, { title: item.title }] },
      {
        $set: {
          title: item.title,
          description: item.description,
          authorName: item.authorName,
          category: item.category,
          resourceType: normalized.resourceType,
          batchYear: item.batchYear,
          department: item.department,
          driveFileId: normalized.driveFileId,
          url: normalized.driveUrl,
          previewUrl: normalized.previewUrl,
        },
      },
      { upsert: true, returnDocument: 'after' }
    );
    upserted++;
  }

  console.log(`Seed complete! Synced ${upserted} resources.`);
  await mongoose.disconnect();
}

runSeed().catch((err) => {
  console.error(err);
  process.exit(1);
});
