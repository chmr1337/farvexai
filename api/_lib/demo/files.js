'use strict';

// Check on an uploaded file that runs before a live reading is reserved: the bytes must match the claimed type.
// (The length is checked by the model's own token counter, see reading.countReadingTokens.)

const MAX_XML_BYTES = 512 * 1024;

class FileCheckError extends Error {
  // code: wrong_type
  constructor(code) {
    super(code);
    this.name = 'FileCheckError';
    this.code = code;
  }
}

const startsWith = (bytes, signature) => bytes.length >= signature.length && signature.every((b, i) => bytes[i] === b);

const PDF = [0x25, 0x50, 0x44, 0x46, 0x2d];
const JPEG = [0xff, 0xd8, 0xff];
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

function matchesType(mediaType, bytes) {
  switch (mediaType) {
    case 'application/pdf': return startsWith(bytes, PDF);
    case 'image/jpeg': return startsWith(bytes, JPEG);
    case 'image/png': return startsWith(bytes, PNG);
    // RIFF, a 4-byte size, then WEBP
    case 'image/webp': return startsWith(bytes, [0x52, 0x49, 0x46, 0x46]) && bytes.length >= 12 && bytes.toString('latin1', 8, 12) === 'WEBP';
    default: return true;
  }
}

/** Throws FileCheckError when the bytes are not the claimed type. */
function checkUpload(mediaType, bytes) {
  if (!matchesType(mediaType, bytes)) throw new FileCheckError('wrong_type');
}

module.exports = { MAX_XML_BYTES, FileCheckError, checkUpload };
