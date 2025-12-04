const CHUNK_SIZE = parseInt(process.env.CHUNK_SIZE) || 1000;
const CHUNK_OVERLAP = parseInt(process.env.CHUNK_OVERLAP) || 200;

/**
 * Split text into overlapping chunks
 * @param {string} text - The text to chunk
 * @param {number} chunkSize - Size of each chunk
 * @param {number} overlap - Overlap between chunks
 * @returns {string[]} Array of text chunks
 */
export function chunkText(text, chunkSize = CHUNK_SIZE, overlap = CHUNK_OVERLAP) {
  if (!text || typeof text !== 'string') {
    return [];
  }

  // Clean the text
  const cleanedText = text
    .replace(/\s+/g, ' ')
    .replace(/\n+/g, '\n')
    .trim();

  if (cleanedText.length <= chunkSize) {
    return [cleanedText];
  }

  const chunks = [];
  let startIndex = 0;

  while (startIndex < cleanedText.length) {
    let endIndex = startIndex + chunkSize;

    // Try to break at sentence boundary
    if (endIndex < cleanedText.length) {
      const lastPeriod = cleanedText.lastIndexOf('.', endIndex);
      const lastNewline = cleanedText.lastIndexOf('\n', endIndex);
      const breakPoint = Math.max(lastPeriod, lastNewline);

      if (breakPoint > startIndex + chunkSize / 2) {
        endIndex = breakPoint + 1;
      }
    }

    const chunk = cleanedText.slice(startIndex, endIndex).trim();
    
    if (chunk.length > 0) {
      chunks.push(chunk);
    }

    // Move start index with overlap
    startIndex = endIndex - overlap;

    // Prevent infinite loop
    if (startIndex >= cleanedText.length - overlap) {
      break;
    }
  }

  return chunks;
}

/**
 * Split text by paragraphs first, then chunk
 * @param {string} text - The text to chunk
 * @returns {string[]} Array of text chunks
 */
export function chunkByParagraph(text) {
  if (!text || typeof text !== 'string') {
    return [];
  }

  const paragraphs = text.split(/\n\n+/);
  const chunks = [];
  let currentChunk = '';

  for (const paragraph of paragraphs) {
    const trimmed = paragraph.trim();
    
    if (!trimmed) continue;

    if (currentChunk.length + trimmed.length + 2 <= CHUNK_SIZE) {
      currentChunk += (currentChunk ? '\n\n' : '') + trimmed;
    } else {
      if (currentChunk) {
        chunks.push(currentChunk);
      }
      
      if (trimmed.length > CHUNK_SIZE) {
        // Paragraph too large, use regular chunking
        chunks.push(...chunkText(trimmed));
        currentChunk = '';
      } else {
        currentChunk = trimmed;
      }
    }
  }

  if (currentChunk) {
    chunks.push(currentChunk);
  }

  return chunks;
}

export default chunkText;