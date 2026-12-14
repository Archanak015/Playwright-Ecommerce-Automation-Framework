import fs from 'fs';
import path from 'path';

/**
 * Filesystem utility encapsulating synchronous directory, JSON, text, and copy operations
 * with consistent error context.
 */
export class FileUtil {
  /**
   * Ensures a directory exists, creating parent directories recursively if needed.
   *
   * @param {string} dirPath
   */
  static ensureDir(dirPath) {
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
  }

  /**
   * Reads and parses a JSON file.
   *
   * @param {string} filePath
   * @returns {any}
   */
  static readJson(filePath) {
    try {
      const resolved = path.isAbsolute(filePath) ? filePath : path.resolve(process.cwd(), filePath);
      const raw = fs.readFileSync(resolved, 'utf-8');
      return JSON.parse(raw);
    } catch (error) {
      throw new Error(`Failed to read JSON file "${filePath}": ${error.message}`);
    }
  }

  /**
   * Serializes data as formatted JSON and writes it to disk.
   *
   * @param {string} filePath
   * @param {any} data
   */
  static writeJson(filePath, data) {
    this.ensureDir(path.dirname(filePath));
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
  }

  /**
   * Writes plain text content to disk, overwriting existing content.
   *
   * @param {string} filePath
   * @param {string} content
   */
  static writeText(filePath, content) {
    this.ensureDir(path.dirname(filePath));
    fs.writeFileSync(filePath, content, 'utf-8');
  }

  /**
   * Appends a line or chunk of text to a file.
   *
   * @param {string} filePath
   * @param {string} content
   */
  static appendText(filePath, content) {
    this.ensureDir(path.dirname(filePath));
    fs.appendFileSync(filePath, content, 'utf-8');
  }

  /**
   * Copies a file from source to destination, creating target parent folders if absent.
   *
   * @param {string} sourcePath
   * @param {string} destinationPath
   */
  static copyFile(sourcePath, destinationPath) {
    if (!this.fileExists(sourcePath)) {
      throw new Error(`Cannot copy missing source file: "${sourcePath}"`);
    }
    this.ensureDir(path.dirname(destinationPath));
    fs.copyFileSync(sourcePath, destinationPath);
  }

  /**
   * Checks whether a file or directory exists on disk.
   *
   * @param {string} targetPath
   * @returns {boolean}
   */
  static fileExists(targetPath) {
    return Boolean(targetPath) && fs.existsSync(targetPath);
  }

  /**
   * Converts arbitrary text (e.g., a test title) into a safe filename slug.
   *
   * @param {string} value
   * @returns {string}
   */
  static sanitizeFileName(value) {
    return String(value)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 100);
  }
}
