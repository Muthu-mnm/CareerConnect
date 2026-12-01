import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Company from './models/Company.js';
import Experience from './models/Experience.js';
import Resource from './models/Resource.js';

dotenv.config();

const API_KEY = process.env.GOOGLE_DRIVE_API_KEY;

async function listDriveChildren(folderId) {
  const url = `https://www.googleapis.com/drive/v3/files?q='${folderId}'+in+parents+and+trashed=false&fields=files(id,name,mimeType)&pageSize=100&key=${API_KEY}`;
  const res = await fetch(url);
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Drive API error (${res.status}): ${errText}`);
  }
  const data = await res.json();
  return data.files || [];
}

function toSlug(name) {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

async function runAutoIndex() {
  if (!process.env.MONGO_URI) {
    console.error('MONGO_URI is missing in server/.env');
    process.exit(1);
  }
  if (!API_KEY) {
    console.error('GOOGLE_DRIVE_API_KEY is missing in server/.env');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB Atlas...');

  // Fetch all batch_archive folder resources we seeded
  const batchFolders = await Resource.find({
    category: 'batch_archive',
    resourceType: 'folder',
  }).lean();

  let totalInserted = 0;

  for (const folder of batchFolders) {
    console.log(`Scanning: ${folder.title} (${folder.driveFileId})...`);
    const children = await listDriveChildren(folder.driveFileId);

    for (const item of children) {
      // Skip spreadsheets/excel files
      if (
        item.mimeType === 'application/vnd.google-apps.spreadsheet' ||
        item.name.endsWith('.xlsx') ||
        item.name.endsWith('.xls')
      ) {
        continue;
      }

      const isFolder = item.mimeType === 'application/vnd.google-apps.folder';
      const isDoc = item.mimeType === 'application/vnd.google-apps.document';
      const resourceType = isFolder ? 'folder' : isDoc ? 'doc' : 'pdf';

      // Clean company name from file/folder name
      const cleanName = item.name.replace(/\.(pdf|docx?)$/i, '').trim();
      const slug = toSlug(cleanName);
      if (!slug) continue;

      let company = await Company.findOne({ slug });
      if (!company) {
        company = await Company.create({ name: cleanName, slug });
      }

      const exists = await Experience.findOne({ driveFileId: item.id });
      if (!exists) {
        const driveUrl = isFolder
          ? `https://drive.google.com/drive/folders/${item.id}`
          : isDoc
          ? `https://docs.google.com/document/d/${item.id}/view`
          : `https://drive.google.com/file/d/${item.id}/view`;

        const previewUrl = isFolder
          ? `https://drive.google.com/embeddedfolderview?id=${item.id}#list`
          : isDoc
          ? `https://docs.google.com/document/d/${item.id}/preview`
          : `https://drive.google.com/file/d/${item.id}/preview`;

        await Experience.create({
          companyId: company._id,
          batchYear: folder.batchYear || 2025,
          department: folder.department || ['All'],
          jobRole: 'Placement Experience',
          resourceType,
          driveFileId: item.id,
          driveUrl,
          previewUrl,
          tags: [],
          authorName: folder.authorName || 'Senior',
          isAnonymous: false,
        });
        totalInserted++;
      }
    }
  }

  console.log(`Auto-indexing complete! Inserted ${totalInserted} company experiences.`);
  await mongoose.disconnect();
}

runAutoIndex().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
