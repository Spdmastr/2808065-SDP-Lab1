'use client'

import { useState } from 'react';
import { Task } from '@/app/lib/types';
import { updateTaskStatus, archiveTask } from '@/app/actions';

interface TaskPageProps {
  initialTasks: Task[];
}

type SortOption = 'due_date' | 'topic' | 'status';

export default function TaskPage({ initialTasks }: TaskPageProps) {
  const [sortBy, setSortBy] = useState<SortOption>('due_date');

  // Sort tasks dynamically based on the selected dropdown value
  const sortedTasks = [...initialTasks].sort((a, b) => {
    if (sortBy === 'due_date') {
      return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
    }
    if (sortBy === 'topic') {
      return (a.topic || '').localeCompare(b.topic || '');
    }
    if (sortBy === 'status') {
      return a.status.localeCompare(b.status);
    }
    return 0;
  });

  // Helper function to check if a task is overdue
  const checkIsOverdue = (dueDateStr: string, status: string) => {
    if (status === 'Complete') return false;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Reset time to midnight for an accurate day comparison
    
    const dueDate = new Date(dueDateStr);
    return dueDate < today;
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>My Tasks</h2>
        
        {/* Sorting Controls */}
        <div>
          <label htmlFor="sort" style={{ marginRight: '10px' }}>Sort by: </label>
          <select 
            id="sort" 
            value={sortBy} 
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            style={{ padding: '5px' }}
          >
            <option value="due_date">Due Date</option>
            <option value="topic">Topic</option>
            <option value="status">Status</option>
          </select>
        </div>
      </div>

      {/* Task List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        {sortedTasks.length === 0 ? (
          <p>No active tasks. You're all caught up!</p>
        ) : (
          sortedTasks.map((task) => {
            const isOverdue = checkIsOverdue(task.due_date, task.status);

            return (
              <div 
                key={task.id} 
                style={{ 
                  border: `1px solid ${isOverdue ? 'red' : '#ccc'}`, 
                  borderRadius: '8px', 
                  padding: '15px',
                  backgroundColor: isOverdue ? '#fff0f0' : '#fff'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <h3 style={{ margin: 0, color: isOverdue ? 'red' : 'inherit' }}>
                    {task.title} {isOverdue && ' (OVERDUE)'}
                  </h3>
                  <span style={{ fontWeight: 'bold', fontSize: '0.9em' }}>
                    {task.topic || 'No Topic'}
                  </span>
                </div>
                
                <p style={{ margin: '10px 0', color: '#555' }}>{task.description}</p>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.9em' }}>
                  <span>Due: {new Date(task.due_date).toLocaleDateString()}</span>
                  
                  {/* Status Dropdown (Triggers Database Update) */}
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <select 
                      value={task.status}
                      onChange={(e) => updateTaskStatus(task.id, e.target.value as Task['status'])}
                      style={{ padding: '5px' }}
                    >
                      <option value="Todo">Todo</option>
                      <option value="In-Progress">In-Progress</option>
                      <option value="Complete">Complete</option>
                    </select>

                    <button 
                      onClick={() => archiveTask(task.id)}
                      style={{ padding: '5px 10px', cursor: 'pointer' }}
                    >
                      Archive
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}