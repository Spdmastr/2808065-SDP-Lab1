import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import Database from 'better-sqlite3';

interface Task {
  id: number;
  title: string;
  description: string;
  dueDate: string;
  topic: string;
  status: string;
  isArchived: number;
}

let db: Database.Database;

describe('Todo Application Database Logic', () => {
  beforeEach(() => {
    db = new Database(':memory:'); 
    
    db.exec(`
      CREATE TABLE tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        dueDate TEXT NOT NULL,
        topic TEXT NOT NULL,
        status TEXT NOT NULL,
        isArchived INTEGER DEFAULT 0
      )
    `);
  });

  afterEach(() => {
    db.close();
  });
  //test 1
  it('should successfully create a task with all four required fields', () => {
    const insert = db.prepare(`
      INSERT INTO tasks (title, description, dueDate, topic, status) 
      VALUES (?, ?, ?, ?, ?)
    `);
    
    const info = insert.run(
      'Finish Lab', 
      'Complete COMS3011A documentation', 
      '2026-08-04', 
      'University', 
      'In-Progress'
    );

    const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(info.lastInsertRowid) as Task;;
    
    expect(task).toBeDefined();
    expect(task.title).toBe('Finish Lab');
    expect(task.topic).toBe('University');
    expect(task.status).toBe('In-Progress');
    expect(task.isArchived).toBe(0);
  });
  //test 2
  it('should archive a task by updating the flag, leaving it in the database', () => {
    const insert = db.prepare(`
      INSERT INTO tasks (title, description, dueDate, topic, status) 
      VALUES ('Old Task', 'Desc', '2026-08-01', 'Misc', 'Complete')
    `);
    const info = insert.run();
    const taskId = info.lastInsertRowid;

    const archiveStmt = db.prepare('UPDATE tasks SET isArchived = 1 WHERE id = ?');
    archiveStmt.run(taskId);

    const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(taskId) as Task;
    
    expect(task).toBeDefined(); // Asserts the task wasn't deleted
    expect(task.isArchived).toBe(1); // Asserts the archive flag was set
  });
  //test 3
  it('should correctly derive the overdue status without altering the database schema', () => {
    const pastDate = new Date();
    pastDate.setDate(pastDate.getDate() - 5);
    const pastDateString = pastDate.toISOString().split('T')[0];

    const insert = db.prepare(`
      INSERT INTO tasks (title, description, dueDate, topic, status) 
      VALUES ('Overdue Task', 'Desc', ?, 'Misc', 'Todo')
    `);
    const info = insert.run(pastDateString);
    const taskId = info.lastInsertRowid;

    const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(taskId) as Task;
    
    const isOverdue = new Date(task.dueDate) < new Date() && task.status !== 'Complete';

    expect(isOverdue).toBe(true);
    expect(task.status).toBe('Todo'); 
  });
});