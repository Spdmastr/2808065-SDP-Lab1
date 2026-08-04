'use server'

import db from './lib/db';
import { Task } from './lib/types';
import { revalidatePath } from 'next/cache';

export async function getTasks(fetchAll = false): Promise<Task[]> {
  if (fetchAll) {
    const stmt = db.prepare('SELECT * FROM tasks ORDER BY due_date ASC');
    return stmt.all() as Task[];
  } else {
    // Old UI fallback: Fetch only active tasks
    const stmt = db.prepare('SELECT * FROM tasks WHERE is_archived = 0 ORDER BY due_date ASC');
    return stmt.all() as Task[];
  }
}

export async function createTask(formData: FormData) {
  const stmt = db.prepare(`
    INSERT INTO tasks (title, description, due_date, topic, status)
    VALUES (?, ?, ?, ?, ?)
  `);
  
  stmt.run(
    formData.get('title'),
    formData.get('description'),
    formData.get('due_date'),
    formData.get('topic'),
    formData.get('status') || 'Todo' // Now accepts status from the new modal
  );

  const { revalidatePath } = await import('next/cache');
  revalidatePath('/');
}

export async function archiveTask(id: number) {
  const stmt = db.prepare('UPDATE tasks SET is_archived = 1 WHERE id = ?');
  stmt.run(id);
  
  revalidatePath('/');
}

export async function updateTaskStatus(id: number, status: Task['status']) {
  // The database CHECK constraint will automatically reject invalid statuses
  const stmt = db.prepare('UPDATE tasks SET status = ? WHERE id = ?');
  stmt.run(status, id);
  
  revalidatePath('/');
}

export async function updateTaskDetails(id: number, formData: FormData) {
  const stmt = db.prepare(`
    UPDATE tasks 
    SET title = ?, description = ?, due_date = ?, topic = ?
    WHERE id = ?
  `);
  
  stmt.run(
    formData.get('title'),
    formData.get('description'),
    formData.get('due_date'),
    formData.get('topic'),
    id
  );
  
  revalidatePath('/');
}

export async function unarchiveTask(id: number) {
  const stmt = db.prepare('UPDATE tasks SET is_archived = 0 WHERE id = ?');
  stmt.run(id);
  
  import('next/cache').then(({ revalidatePath }) => revalidatePath('/'));
}