/**
 * Validates and normalizes Google Drive / Google Docs URLs into embeddable preview URLs.
 * Supports:
 * - Drive files (PDFs): https://drive.google.com/file/d/<ID>/view or ?id=<ID>
 * - Drive folders:      https://drive.google.com/drive/folders/<ID>
 * - Google Docs:        https://docs.google.com/document/d/<ID>/edit
 *
 * @param {string} rawUrl
 * @returns {{ driveFileId: string, resourceType: 'pdf'|'doc'|'folder', driveUrl: string, previewUrl: string }}
 */
export function normalizeDriveUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') {
    throw new Error('Drive URL is required.');
  }

  let parsed;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new Error('Invalid URL format.');
  }

  const allowedHosts = ['drive.google.com', 'docs.google.com', 'tinyurl.com'];
  if (!allowedHosts.includes(parsed.hostname)) {
    throw new Error('URL must belong to drive.google.com, docs.google.com, or tinyurl.com.');
  }

  if (parsed.hostname === 'tinyurl.com') {
    return {
      driveFileId: `tinyurl-${parsed.pathname.replace(/\//g, '')}`,
      resourceType: 'link',
      driveUrl: parsed.toString(),
      previewUrl: parsed.toString(),
    };
  }

  const fullUrl = parsed.toString();

  // 1. Google Drive Folder: /drive/folders/<ID> or /drive/u/0/folders/<ID>
  const folderMatch = parsed.pathname.match(/\/folders\/([a-zA-Z0-9_-]+)/);
  if (folderMatch) {
    const id = folderMatch[1];
    return {
      driveFileId: id,
      resourceType: 'folder',
      driveUrl: `https://drive.google.com/drive/folders/${id}`,
      previewUrl: `https://drive.google.com/embeddedfolderview?id=${id}#list`,
    };
  }

  // 2. Google Doc or Google Sheet: docs.google.com/document/d/<ID> or /spreadsheets/d/<ID>
  if (parsed.hostname === 'docs.google.com') {
    const docMatch = parsed.pathname.match(/\/document\/d\/([a-zA-Z0-9_-]+)/);
    if (docMatch) {
      const id = docMatch[1];
      return {
        driveFileId: id,
        resourceType: 'doc',
        driveUrl: `https://docs.google.com/document/d/${id}/view`,
        previewUrl: `https://docs.google.com/document/d/${id}/preview`,
      };
    }
    const sheetMatch = parsed.pathname.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
    if (sheetMatch) {
      const id = sheetMatch[1];
      return {
        driveFileId: id,
        resourceType: 'sheet',
        driveUrl: `https://docs.google.com/spreadsheets/d/${id}/view`,
        previewUrl: `https://docs.google.com/spreadsheets/d/${id}/preview`,
      };
    }
    throw new Error('Only Google Docs and Sheets are supported on docs.google.com.');
  }

  // 3. Google Drive File (PDF): /file/d/<ID> or ?id=<ID>
  const fileMatch = parsed.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  const queryId = parsed.searchParams.get('id');
  const fileId = fileMatch?.[1] || queryId;

  if (fileId) {
    return {
      driveFileId: fileId,
      resourceType: 'pdf',
      driveUrl: `https://drive.google.com/file/d/${fileId}/view`,
      previewUrl: `https://drive.google.com/file/d/${fileId}/preview`,
    };
  }

  throw new Error('Could not extract a valid Google Drive file or folder ID from the URL.');
}
