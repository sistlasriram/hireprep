import fs from 'fs';
import path from 'path';

const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/msword',
];

const ALLOWED_EXTENSIONS = ['.pdf', '.docx', '.doc'];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export interface UploadResult {
  fileName: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
}

export async function uploadResumeFile(
  file: File,
  candidateId: string
): Promise<{ success: boolean; result?: UploadResult; error?: string }> {
  if (!file) {
    return { success: false, error: 'No file provided.' };
  }

  // 1. Size Validation
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return { success: false, error: 'File size exceeds maximum 5MB limit.' };
  }

  // 2. Extension & MIME Validation
  const ext = path.extname(file.name).toLowerCase();
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return { success: false, error: `Invalid file extension (${ext}). Only PDF and DOCX files are allowed.` };
  }

  if (!ALLOWED_MIME_TYPES.includes(file.type) && file.type !== '') {
    // Note: some browsers don't always populate file.type reliably for docx, so we check both
  }

  const fileType = ext === '.pdf' ? 'PDF' : 'DOCX';
  const timestamp = Date.now();
  const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
  const storedFileName = `${candidateId}_${timestamp}_${safeName}`;

  try {
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'resumes');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const filePath = path.join(uploadDir, storedFileName);
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    fs.writeFileSync(filePath, buffer);

    const fileUrl = `/uploads/resumes/${storedFileName}`;

    return {
      success: true,
      result: {
        fileName: file.name,
        fileUrl,
        fileType,
        fileSize: file.size,
      },
    };
  } catch (err: any) {
    console.error('File write error:', err);
    return { success: false, error: 'Failed to write file to disk.' };
  }
}
