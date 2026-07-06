import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');

import mammoth from 'mammoth';

/**
 * Extract raw text from a PDF buffer
 * @param {Buffer} buffer 
 * @returns {Promise<string>}
 */
const parsePDF = async (buffer) => {
  try {
    const data = await pdfParse(buffer);
    return data.text || '';
  } catch (error) {
    console.error('Error parsing PDF:', error);
    throw new Error('Failed to parse PDF document.');
  }
};

/**
 * Extract raw text from a DOCX buffer
 * @param {Buffer} buffer 
 * @returns {Promise<string>}
 */
const parseDOCX = async (buffer) => {
  try {
    const result = await mammoth.extractRawText({ buffer });
    return result.value || '';
  } catch (error) {
    console.error('Error parsing DOCX:', error);
    throw new Error('Failed to parse DOCX document.');
  }
};

/**
 * Parse document based on mime type
 * @param {Buffer} buffer 
 * @param {string} mimeType 
 * @returns {Promise<string>}
 */
export const parseDocument = async (buffer, mimeType) => {
  if (mimeType === 'application/pdf') {
    return await parsePDF(buffer);
  } else if (
    mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    mimeType === 'application/msword'
  ) {
    return await parseDOCX(buffer);
  } else {
    throw new Error('Unsupported file type. Only PDF and DOCX are allowed.');
  }
};
