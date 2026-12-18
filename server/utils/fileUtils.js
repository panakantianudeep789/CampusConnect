const fs = require('fs');
const fsp = require('fs').promises;
const path = require('path');

/**
 * Ensure a directory exists using async fs.promises.mkdir.
 */
const ensureDirExists = async (dirPath) => {
    await fsp.mkdir(dirPath, { recursive: true });
};

/**
 * Check if a file exists asynchronously.
 */
const fileExists = async (filePath) => {
    try {
        await fsp.access(filePath, fs.constants.F_OK);
        return true;
    } catch {
        return false;
    }
};

/**
 * Delete a file asynchronously if it exists.
 */
const deleteFileIfExists = async (filePath) => {
    if (await fileExists(filePath)) {
        await fsp.unlink(filePath);
        return true;
    }
    return false;
};

/**
 * Rename or move a file asynchronously.
 */
const renameFileAsync = async (oldPath, newPath) => {
    await fsp.rename(oldPath, newPath);
};

/**
 * CALLBACK DEMONSTRATION (Module 6):
 * Reads a file using Node.js's traditional error-first callback pattern.
 */
const readFileWithCallback = (filePath, callback) => {
    fs.readFile(filePath, 'utf8', (err, data) => {
        if (err) {
            return callback(err, null);
        }
        return callback(null, data);
    });
};

/**
 * PROMISE DEMONSTRATION (Module 6):
 * Equivalent asynchronous file read using fs.promises.
 */
const readFileWithPromise = (filePath) => {
    return fsp.readFile(filePath, 'utf8');
};

/**
 * BUFFER DEMONSTRATION (Module 6):
 * Reads raw binary bytes into a Node.js Buffer and returns metadata.
 * A Buffer represents fixed-size raw binary data outside the V8 heap.
 */
const readFileAsBuffer = async (filePath) => {
    const buffer = await fsp.readFile(filePath);
    return {
        isBuffer: Buffer.isBuffer(buffer),
        byteLength: buffer.length,
        hexPreview: buffer.subarray(0, 16).toString('hex')
    };
};

module.exports = {
    ensureDirExists,
    fileExists,
    deleteFileIfExists,
    renameFileAsync,
    readFileWithCallback,
    readFileWithPromise,
    readFileAsBuffer
};
