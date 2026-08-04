'use server'

import db from './lib/db';
import { Task } from './lib/types';
import { revalidatePath } from 'next/cache';

export async function getTasks(showArchived = false): Promise<Task[]> {
  const is_archived = showArchived ? 1 : 0;
  const stmt = db.prepare('SELECT * FROM tasks WHERE is_archived = ? ORDER BY due_date ASC');
  return stmt.all(is_archived) as Task[];
}

export async function createTask(formData: FormData) {
  const stmt = db.prepare(`
    INSERT INTO tasks (title, description, due_date, topic)
    VALUES (?, ?, ?, ?)
  `);
  
  stmt.run(
    formData.get('title'),
    formData.get('description'),
    formData.get('due_date'),
    formData.get('topic')
  );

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