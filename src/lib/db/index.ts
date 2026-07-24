import fs from 'fs/promises';
import path from 'path';

// Define the database path pointing to data.json
const DB_FILE = path.join(process.cwd(), 'src', 'lib', 'db', 'data.json');

export async function readDb(): Promise<any> {
  try {
    const data = await fs.readFile(DB_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading local JSON database, returning default mock object.', error);
    return {
      users: [],
      students: [],
      faculty: [],
      attendance: [],
      files: [],
      exams: [],
      attempts: [],
      internalMarks: [],
      semesterResults: []
    };
  }
}

export async function writeDb(data: any): Promise<void> {
  try {
    // Write atomically by serializing first
    const content = JSON.stringify(data, null, 2);
    await fs.writeFile(DB_FILE, content, 'utf-8');
  } catch (error) {
    console.error('Error writing to local JSON database.', error);
    throw new Error('Database write operation failed.');
  }
}
