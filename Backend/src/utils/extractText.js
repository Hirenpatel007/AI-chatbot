/**
 * Clean extracted text
 * @param {string} text - Raw extracted text
 * @returns {string} Cleaned text
 */
export function cleanText(text) {
  if (!text) return '';

  return text
    // Remove excessive whitespace
    .replace(/\s+/g, ' ')
    // Remove excessive newlines
    .replace(/\n{3,}/g, '\n\n')
    // Remove non-printable characters
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    // Trim
    .trim();
}

/**
 * Extract metadata from text
 * @param {string} text - Document text
 * @returns {object} Extracted metadata
 */
export function extractMetadata(text) {
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  const charCount = text.length;
  const lineCount = text.split('\n').length;
  
  // Simple language detection
  const language = detectLanguage(text);

  return {
    wordCount,
    charCount,
    lineCount,
    language,
  };
}

/**
 * Simple language detection
 * @param {string} text - Text to analyze
 * @returns {string} Detected language code
 */
function detectLanguage(text) {
  // Simple heuristic based on character patterns
  const sample = text.slice(0, 1000).toLowerCase();
  
  // Check for Gujarati characters
  if (/[\u0A80-\u0AFF]/.test(sample)) return 'gu';
  
  // Check for Hindi characters
  if (/[\u0900-\u097F]/.test(sample)) return 'hi';
  
  // Default to English
  return 'en';
}

export default { cleanText, extractMetadata };