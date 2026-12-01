# Placement Experience Platform — MERN Architecture & Implementation Guidelines

**An unrestricted MERN hub organizing senior Google Drive PDFs, Docs, Sheets, and batch folders.**

Seniors share placement experiences as Google Drive links—individual PDFs in their Drive, batch folders (2018–2027), Google Docs, and DSA Sheets. Built on free MongoDB Atlas (M0), Express.js, React, and Node.js with unrestricted initial access, this platform indexes those Drive links by company, batch, and department so juniors can find relevant experiences in seconds.

| Metric | Value | Detail |
| :--- | :--- | :--- |
| **Storage Model** | **Drive Links** | Seniors share Google Drive PDFs, Docs, Sheets, and folders directly |
| **Database Cost** | **$0 / mo** | Free MongoDB Atlas M0 stores lightweight metadata with zero file bloat |
| **Access Policy** | **Unrestricted** | Open access for juniors to browse, filter, and preview without login walls |

---

## 1. Solving the Real-World Link Maze
### Two views replace scattered chat messages before every placement drive

Right now, juniors have to dig through 2018–2027 batch folders, CSE/ECE department drives, and shared docs just to prepare for one visiting company. Keeping files in Google Drive is convenient for seniors, so the platform embraces Drive links rather than forcing re-uploads.

By storing only the Google Drive URL alongside structured metadata (company, batch, department, role, resource type) in MongoDB, the React frontend delivers both a fast **Company Experience Finder** and a clean **Prep & Batch Hub** with unrestricted access.

#### 1. Company Experience Finder
- **Company-first search:** Search any company (`⌘K` / `/`) to see all senior Drive PDFs, Docs, Sheets, and folders across batches (2018–2027) and departments, with sorting (`Newest Batch`, `A–Z`, `Recently Added`) and numbered pagination.
- **Simple Drive-link submission:** Seniors paste their Google Drive link, enter company, batch, department, and role, and submit without logging in.
- **Automatic preview URL:** Express converts `/view` or `?id=` Drive file, Doc, and Sheet links into embeddable `/preview` URLs for inline `<iframe>` reading, while folders open via `embeddedfolderview` or a direct Drive link.
- **Optional senior attribution:** Seniors can include their name and batch or post anonymously.

#### 2. Curated Prep & Batch Hub
- **Prep Docs & DSA:** Dedicated sub-tab for senior-authored topic guides, revision notes, and DSA pattern sheets.
- **CS Fundamentals:** Semester-wise study material drives and batch study bundles.
- **Legacy Batch Archives (2018–2027):** Cleanly organized batch folders and department drives (CSE, ECE) so nothing is buried.
- **Unrestricted browsing:** Juniors preview any PDF, Doc, Sheet, or Folder inline or open it directly in Google Drive (`↗`) with zero sign-up barrier.

---

## 2. MERN Stack & Drive Resource Mapping
### MERN stack components tailored for Drive-link indexing and inline previews

Because files stay hosted in each senior's Google Drive, you skip Multer, GridFS, S3, and Cloudinary completely. Your Express server stays lightweight and your 512 MB free MongoDB Atlas database can hold tens of thousands of records.

| Layer | Packages & Tools | Core Responsibility | Hosting Target |
| :--- | :--- | :--- | :--- |
| **Frontend (React)** | React (Vite), Tailwind CSS, `lucide-react` | Company Finder, Prep & Batch Hub, Drive-link submission modal, inline Drive preview modal with loading skeleton | Vercel or Netlify (Free) |
| **Backend (Node + Express)** | Express.js, `express-rate-limit`, `cors`, `helmet`, `node-cache` | REST APIs, Drive URL validation & `/preview` normalization, trend aggregation, `/health` check | Render or Railway (Free) |
| **Database (MongoDB)** | MongoDB Atlas (M0 Free Tier), Mongoose ODM | Stores `companies`, `experiences`, and `resources` metadata with fast compound and partial indexes | MongoDB Atlas M0 (512 MB) |

---

## 3. MongoDB Collections
### Three lightweight Mongoose collections index companies, Drive PDFs, and prep docs

Separating company-specific `experiences` from general `resources` (Prep Docs, DSA Sheets, CS Fundamentals, and Batch Folders) keeps company search results focused while preserving all shared study links. Using a **partial unique index** on `driveFileId` (`partialFilterExpression: { driveFileId: { $type: "string" } }`) prevents `E11000` duplicate-key errors when external shortlinks have no Drive ID.

| Collection | Purpose | Key Mongoose Fields | Indexes & Validation |
| :--- | :--- | :--- | :--- |
| `companies` | Normalized company directory | `name`, `slug`, `aliases[]`, `industry`, `typicalCgpaCutoff` | Unique index on `slug`; text/alias index for abbreviations (e.g., TCS) |
| `experiences` | Senior Drive PDFs, Docs, Sheets & folders | `companyId`, `batchYear`, `department[]`, `jobRole`, `ctcLpa`, `roundsCount`, `difficulty`, `resourceType` (`pdf`, `doc`, `sheet`, `folder`), `driveFileId`, `driveUrl`, `previewUrl`, `tags[]`, `authorName`, `isAnonymous`, `brokenReportCount` | Compound index on `{ companyId, batchYear, department }`; partial unique index on `driveFileId` (strings only); multikey index on `tags` |
| `resources` | Prep docs, DSA sheets, CS fundamentals & batch drives | `title`, `description`, `authorName`, `category` (`prep_doc`, `dsa_sheet`, `cs_fundamentals`, `batch_archive`), `resourceType` (`pdf`, `doc`, `folder`, `sheet`, `link`), `batchYear`, `department[]`, `driveFileId`, `url`, `previewUrl` | Indexed on `{ category, batchYear }` for instant Prep Hub filtering; partial unique index on `driveFileId` (strings only) |

---

## 4. Placement Trend Analytics
### MongoDB Aggregation Pipelines surface batch and department coverage from Drive-linked posts

A single cached Express endpoint (`GET /api/trends`) runs parallel MongoDB `$match` → `$group` / `$unwind` aggregation pipelines over `experiences` so juniors can see live batch-year and department coverage—and click any bar in the sticky sidebar to filter experiences immediately.

```text
Senior / Seed Script ──▶ Express (normalizeDriveUrl + Mongoose) ──▶ MongoDB Atlas M0
                                                                        │
React Sticky Sidebar ◀── GET /api/trends (5-min node-cache) ◀── $match + $group / $unwind
```

---

## 5. Unrestricted Access Guardrails
### Simple URL validation, CSP headers, and rate limits keep an unrestricted platform clean

With unrestricted open access initially, a few lightweight checks in Express and your frontend hosting config prevent broken Drive links, blocked iframe previews, and automated spam without adding any friction for students.

- **Drive Link Normalization & CSP:** Validate that submitted URLs belong to `drive.google.com` or `docs.google.com`, extract the file/folder ID, generate a clean `/preview` link (or `embeddedfolderview` for folders), and allow `frame-src https://drive.google.com https://docs.google.com` in your **frontend hosting headers** (Vercel/Netlify) as well as Express `helmet`.
- **Sharing Permission & Broken Reports:** Remind seniors on the submission modal to set Drive access to *"Anyone with the link can view"*, and let juniors flag dead or private links via `brokenReportCount` (`PATCH /api/experiences/:id/report-broken`) without logging in.
- **Anti-Spam & Legacy Seed:** Combine `express-rate-limit` with a hidden honeypot field (`website`) on open `POST` endpoints, and use `seed.js` + `autoIndexDrive.js` to import existing 2018–2027 Drive folders, Docs, and Sheets.

> *"Keep PDFs in the senior's Google Drive and store only validated links and metadata in free MongoDB Atlas—unrestricted for juniors, zero storage cost, and ready from Day 1."*
