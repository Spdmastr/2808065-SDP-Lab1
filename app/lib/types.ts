// types.ts
export type TaskStatus = 'Todo' | 'In-Progress' | 'Complete';

export interface Task {
  id: number;
  title: string;
  description: string | null;
  due_date: string;
  topic: string | null;
  status: TaskStatus;
  is_archived: number; // 0 or 1
  created_at: string;
}