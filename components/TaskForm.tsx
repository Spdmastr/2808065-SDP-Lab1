'use client'

import { useRef } from 'react';
import { createTask } from '@/app/actions';

export default function TaskForm() {
  // We use a ref to clear the form inputs after a successful submission
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto 40px auto', padding: '20px', border: '1px solid #ccc', borderRadius: '8px' }}>
      <h2 style={{ marginTop: 0 }}>Create a New Task</h2>
      
      <form 
        ref={formRef}
        action={async (formData) => {
          await createTask(formData);
          formRef.current?.reset();
        }}
        style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}
      >
        <div>
          <label htmlFor="title" style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Title *</label>
          <input type="text" id="title" name="title" required style={{ width: '100%', padding: '8px' }} />
        </div>

        <div>
          <label htmlFor="description" style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Description</label>
          <textarea id="description" name="description" rows={3} style={{ width: '100%', padding: '8px' }} />
        </div>

        <div style={{ display: 'flex', gap: '20px' }}>
          <div style={{ flex: 1 }}>
            <label htmlFor="due_date" style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Due Date *</label>
            <input type="date" id="due_date" name="due_date" required style={{ width: '100%', padding: '8px' }} />
          </div>

          <div style={{ flex: 1 }}>
            <label htmlFor="topic" style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Topic</label>
            <input type="text" id="topic" name="topic" placeholder="e.g., Work, Personal" style={{ width: '100%', padding: '8px' }} />
          </div>
        </div>

        <button 
          type="submit" 
          style={{ 
            padding: '10px 15px', 
            backgroundColor: '#0070f3', 
            color: 'white', 
            border: 'none', 
            borderRadius: '5px', 
            cursor: 'pointer',
            fontWeight: 'bold',
            marginTop: '10px'
          }}
        >
          Add Task
        </button>
      </form>
    </div>
  );
}