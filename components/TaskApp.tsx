'use client'

import { useState, useEffect, useRef } from 'react'
import { Task, TaskStatus } from '@/app/lib/types'
import { createTask, updateTaskStatus, updateTaskDetails, archiveTask, unarchiveTask } from '@/app/actions'

// ─── Types ────────────────────────────────────────────────────────────────────
type SortKey = 'due_date' | 'status' | 'topic'
type View = 'all' | 'active' | 'archived'

// ─── Constants ────────────────────────────────────────────────────────────────
const STATUSES: TaskStatus[] = ['Todo', 'In-Progress', 'Complete']

const STATUS_STYLE: Record<TaskStatus, { pill: string; ring: string; dot: string }> = {
  'Todo':        { pill: 'bg-stone-100 text-stone-600',    ring: 'border-stone-300',   dot: 'bg-stone-400' },
  'In-Progress': { pill: 'bg-violet-50 text-violet-700',   ring: 'border-violet-400',  dot: 'bg-violet-500' },
  'Complete':    { pill: 'bg-emerald-50 text-emerald-700', ring: 'border-emerald-400', dot: 'bg-emerald-500' },
}

const STATUS_ORDER: Record<TaskStatus, number> = { 'Todo': 0, 'In-Progress': 1, 'Complete': 2 }
const EMPTY_FORM = { title: '', description: '', due_date: '', topic: '', status: 'Todo' as TaskStatus }

// ─── Helpers ─────────────────────────────────────────────────────────────────
function isOverdue(task: Task): boolean {
  if (!task.due_date || task.status === 'Complete') return false
  const today = new Date(); today.setHours(0, 0, 0, 0)
  return new Date(task.due_date + 'T00:00:00') < today
}

function formatDate(iso: string): string {
  if (!iso) return '—'
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

// ─── App ──────────────────────────────────────────────────────────────────────
export default function TaskApp({ initialTasks }: { initialTasks: Task[] }) {
  // We use the server-provided tasks as our source of truth
  const tasks = initialTasks;
  
  const [view, setView] = useState<View>('all')
  const [sortKey, setSortKey] = useState<SortKey>('due_date')
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [modal, setModal] = useState<null | { mode: 'create' } | { mode: 'edit'; id: number }>(null)

  const active   = tasks.filter(t => t.is_archived === 0)
  const archived = tasks.filter(t => t.is_archived === 1)
  const overdueCt = active.filter(isOverdue).length
  const doneCt    = active.filter(t => t.status === 'Complete').length
  const pct       = active.length ? Math.round((doneCt / active.length) * 100) : 0

  function sorted(list: Task[]): Task[] {
    return [...list].sort((a, b) => {
      if (sortKey === 'due_date') {
        if (!a.due_date && !b.due_date) return 0
        if (!a.due_date) return 1
        if (!b.due_date) return -1
        return a.due_date.localeCompare(b.due_date)
      }
      if (sortKey === 'status') return STATUS_ORDER[a.status] - STATUS_ORDER[b.status]
      if (sortKey === 'topic')  return (a.topic || '').localeCompare(b.topic || '')
      return 0
    })
  }

  const visibleTasks = sorted(
    view === 'archived' ? archived
    : view === 'active' ? active.filter(t => t.status !== 'Complete')
    : active
  )

  // Server Action Handlers
  async function handleArchive(id: number) {
    await archiveTask(id)
    if (selectedId === id) setSelectedId(null)
  }

  // Unique topics from active tasks for sidebar listing
  const topicList = Array.from(new Set(active.map(t => t.topic).filter(Boolean) as string[])).sort()
  const selectedTask = selectedId ? tasks.find(t => t.id === selectedId) ?? null : null

  return (
    <div className="flex h-screen overflow-hidden" style={{ fontFamily: "'Outfit', sans-serif", background: '#f5f2ee' }}>

      {/* ── Sidebar ──────────────────────────────────────────────────────── */}
      <aside className="w-56 shrink-0 flex flex-col border-r border-stone-200 bg-white h-screen">
        <div className="px-5 py-5 border-b border-stone-100">
          <h1 className="text-lg font-semibold text-stone-800 leading-none">Tasks</h1>
          <p className="text-xs text-stone-400 mt-1 leading-none">
            {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
        </div>

        <div className="px-5 py-4 border-b border-stone-100">
          <div className="flex justify-between text-xs text-stone-400 mb-1.5">
            <span>Progress</span>
            <span className="tabular-nums">{doneCt}/{active.length}</span>
          </div>
          <div className="h-1 bg-stone-100 rounded-full overflow-hidden">
            <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: 'linear-gradient(90deg,#a78bfa,#34d399)' }} />
          </div>
        </div>

        <nav className="flex-1 px-3 py-3 space-y-0.5 overflow-y-auto">
          <NavItem label="All tasks" count={active.length}                                  active={view === 'all'}      onClick={() => { setView('all');      setSelectedId(null) }}><IconAll /></NavItem>
          <NavItem label="Active"    count={active.filter(t => t.status !== 'Complete').length}    active={view === 'active'}   onClick={() => { setView('active');   setSelectedId(null) }}><IconActive /></NavItem>
          <NavItem label="Archived"  count={archived.length}                                  active={view === 'archived'} onClick={() => { setView('archived'); setSelectedId(null) }}><IconArchive /></NavItem>

          {overdueCt > 0 && (
            <div className="flex items-center gap-2 px-2.5 py-1.5 mt-2">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse" />
              <span className="text-xs text-rose-500 font-medium">{overdueCt} overdue</span>
            </div>
          )}

          {topicList.length > 0 && (
            <>
              <div className="pt-3 pb-1 px-2">
                <p className="text-xs text-stone-300 uppercase tracking-widest font-medium">Topics</p>
              </div>
              {topicList.map(topic => (
                <div key={topic} className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm text-stone-500">
                  <span className="w-1.5 h-1.5 rounded-full bg-stone-300" />
                  <span className="flex-1 truncate">{topic}</span>
                  <span className="text-xs text-stone-300 tabular-nums">{active.filter(t => t.topic === topic).length}</span>
                </div>
              ))}
            </>
          )}
        </nav>

        <div className="px-3 py-4 border-t border-stone-100">
          <button
            onClick={() => setModal({ mode: 'create' })}
            className="w-full flex items-center justify-center gap-2 py-2.5 bg-stone-800 text-white text-sm font-medium rounded-xl hover:bg-stone-700 active:scale-95 transition-all shadow-sm"
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M6 1v10M1 6h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
            </svg>
            New task
          </button>
        </div>
      </aside>

      {/* ── Main ─────────────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="shrink-0 h-14 flex items-center justify-between px-6 border-b border-stone-200 bg-white/80 backdrop-blur-sm">
          <div className="flex items-center gap-1">
            <span className="text-sm text-stone-400 mr-2">Sort by</span>
            {(['due_date', 'status', 'topic'] as SortKey[]).map(k => (
              <button
                key={k}
                onClick={() => setSortKey(k)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                  sortKey === k ? 'bg-stone-800 text-white border-stone-800' : 'border-stone-200 text-stone-500 hover:border-stone-400 bg-white'
                }`}
              >
                {k === 'due_date' ? 'Due date' : k === 'status' ? 'Status' : 'Topic'}
              </button>
            ))}
          </div>
          <p className="text-sm text-stone-400">{visibleTasks.length} {visibleTasks.length === 1 ? 'task' : 'tasks'}</p>
        </header>

        <div className="flex-1 flex overflow-hidden">
          <div className="flex-1 overflow-y-auto">
            {visibleTasks.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-stone-300">
                <svg width="48" height="48" viewBox="0 0 48 48" fill="none" className="mb-3 opacity-40">
                  <rect x="10" y="12" width="28" height="3.5" rx="1.75" fill="currentColor"/>
                  <rect x="10" y="22" width="20" height="3.5" rx="1.75" fill="currentColor"/>
                  <rect x="10" y="32" width="24" height="3.5" rx="1.75" fill="currentColor"/>
                </svg>
                <p className="text-sm">No tasks here</p>
              </div>
            ) : (
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-stone-200">
                    <th className="w-8 px-5 py-3" />
                    <th className="text-left text-xs font-medium text-stone-400 uppercase tracking-widest px-4 py-3">Title</th>
                    <th className="text-left text-xs font-medium text-stone-400 uppercase tracking-widest px-4 py-3 w-32">Status</th>
                    <th className="text-left text-xs font-medium text-stone-400 uppercase tracking-widest px-4 py-3 w-28">Topic</th>
                    <th className="text-left text-xs font-medium text-stone-400 uppercase tracking-widest px-4 py-3 w-32">Due date</th>
                    <th className="w-10 px-4 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {visibleTasks.map(task => (
                    <TaskRow
                      key={task.id}
                      task={task}
                      selected={selectedId === task.id}
                      onSelect={() => setSelectedId(selectedId === task.id ? null : task.id)}
                      onStatusChange={s => updateTaskStatus(task.id, s)}
                      onArchive={task.is_archived === 0 ? () => handleArchive(task.id) : undefined}
                      onUnarchive={task.is_archived === 1 ? () => unarchiveTask(task.id) : undefined}
                    />
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {selectedTask && (
            <DetailPanel
              task={selectedTask}
              onClose={() => setSelectedId(null)}
              onEdit={() => setModal({ mode: 'edit', id: selectedTask.id })}
              onArchive={() => handleArchive(selectedTask.id)}
              onUnarchive={() => unarchiveTask(selectedTask.id)}
              onStatusChange={s => updateTaskStatus(selectedTask.id, s)}
            />
          )}
        </div>
      </div>

      {modal && (
        <TaskModal
          mode={modal.mode}
          initialData={modal.mode === 'edit' ? tasks.find(t => t.id === modal.id) : undefined}
          onSave={async (form) => {
            const formData = new FormData();
            formData.append('title', form.title);
            formData.append('description', form.description);
            formData.append('due_date', form.due_date);
            formData.append('topic', form.topic);
            formData.append('status', form.status);
            if (modal.mode === 'create') {
              await createTask(formData);
            } else {
              await updateTaskDetails(modal.id, formData);
              await updateTaskStatus(modal.id, form.status); // Make sure status matches
            }
            setModal(null)
          }}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  )
}

// ─── Subcomponents ────────────────────────────────────────────────────────────

function NavItem({ label, count, active, onClick, children }: {
  label: string; count: number; active: boolean; onClick: () => void; children: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm transition-all ${
        active ? 'bg-stone-800 text-white' : 'text-stone-500 hover:bg-stone-50 hover:text-stone-800'
      }`}
    >
      <span className="flex-shrink-0 flex items-center justify-center w-4">{children}</span>
      <span className="flex-1 text-left truncate">{label}</span>
      <span className={`text-xs tabular-nums ${active ? 'text-stone-400' : 'text-stone-300'}`}>{count}</span>
    </button>
  )
}

function TaskRow({ task, selected, onSelect, onStatusChange, onArchive, onUnarchive }: {
  task: Task; selected: boolean; onSelect: () => void
  onStatusChange: (s: TaskStatus) => void
  onArchive?: () => void; onUnarchive?: () => void
}) {
  const [hovered, setHovered] = useState(false)
  const overdue = isOverdue(task)
  const st = STATUS_STYLE[task.status]

  return (
    <tr
      className={`border-b border-stone-100 cursor-pointer transition-colors ${selected ? 'bg-violet-50' : hovered ? 'bg-stone-50' : 'bg-white'}`}
      onClick={onSelect}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <td className="pl-5 pr-1 py-3.5">
        {overdue && <span className="block w-1.5 h-1.5 rounded-full bg-rose-400 mx-auto" title="Overdue" />}
      </td>
      <td className="px-4 py-3.5">
        <div className="flex items-center gap-2">
          <span className={`text-sm font-medium ${task.status === 'Complete' ? 'line-through text-stone-400' : 'text-stone-800'}`}>
            {task.title}
          </span>
          {overdue && (
            <span className="inline-flex items-center text-xs font-medium text-rose-500 bg-rose-50 px-1.5 py-0.5 rounded-md whitespace-nowrap">Overdue</span>
          )}
        </div>
        {task.description && <p className="text-xs text-stone-400 truncate max-w-xs mt-0.5">{task.description}</p>}
      </td>
      <td className="px-4 py-3.5">
        <button
          onClick={e => { e.stopPropagation(); const i = STATUSES.indexOf(task.status); onStatusChange(STATUSES[(i + 1) % STATUSES.length]) }}
          title="Click to advance status"
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-all hover:opacity-80 ${st.pill} ${st.ring}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
          {task.status}
        </button>
      </td>
      <td className="px-4 py-3.5">
        <span className="text-sm text-stone-500">{task.topic || <span className="text-stone-300">—</span>}</span>
      </td>
      <td className="px-4 py-3.5">
        <span className={`text-sm tabular-nums ${overdue ? 'text-rose-500 font-medium' : 'text-stone-500'}`}>
          {task.due_date ? formatDate(task.due_date) : <span className="text-stone-300">—</span>}
        </span>
      </td>
      <td className="px-4 py-3.5">
        <div className={`flex items-center justify-end transition-opacity ${hovered || selected ? 'opacity-100' : 'opacity-0'}`}>
          {onArchive && (
            <button onClick={e => { e.stopPropagation(); onArchive() }} title="Archive" className="p-1.5 rounded-lg text-stone-300 hover:text-amber-500 hover:bg-amber-50 transition-colors">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <rect x="1" y="2" width="12" height="2.5" rx="1" stroke="currentColor" strokeWidth="1.3"/>
                <path d="M2.5 4.5v6.5a1 1 0 001 1h7a1 1 0 001-1V4.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
                <path d="M5 7.5h4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
              </svg>
            </button>
          )}
          {onUnarchive && (
            <button onClick={e => { e.stopPropagation(); onUnarchive() }} title="Restore" className="p-1.5 rounded-lg text-stone-300 hover:text-violet-500 hover:bg-violet-50 transition-colors">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M7 9.5V4M4.5 6.5L7 4l2.5 2.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M2 9.5v1.5a1 1 0 001 1h8a1 1 0 001-1V9.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
              </svg>
            </button>
          )}
        </div>
      </td>
    </tr>
  )
}

function DetailPanel({ task, onClose, onEdit, onArchive, onUnarchive, onStatusChange }: {
  task: Task; onClose: () => void; onEdit: () => void
  onArchive: () => void; onUnarchive: () => void
  onStatusChange: (s: TaskStatus) => void
}) {
  const overdue = isOverdue(task)

  return (
    <aside className="w-72 xl:w-80 shrink-0 border-l border-stone-200 bg-white flex flex-col overflow-y-auto">
      <div className="flex items-center justify-between px-5 py-4 border-b border-stone-100">
        <span className="text-xs font-medium text-stone-400 uppercase tracking-widest">Detail</span>
        <button onClick={onClose} className="p-1.5 rounded-lg text-stone-400 hover:text-stone-600 hover:bg-stone-100 transition-colors">
          <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
            <path d="M1.5 1.5l10 10M11.5 1.5l-10 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </button>
      </div>

      <div className="flex-1 px-5 py-5 space-y-5">
        <div>
          {overdue && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-500 bg-rose-50 px-2 py-0.5 rounded-md mb-2">
              <svg width="9" height="9" viewBox="0 0 9 9" fill="none"><path d="M4.5 1v3.5M4.5 6.5v.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>
              Overdue
            </span>
          )}
          <h2 className={`text-lg leading-snug text-stone-800 ${task.status === 'Complete' ? 'line-through text-stone-400' : ''}`}>
            {task.title}
          </h2>
        </div>

        <div>
          <p className="text-xs text-stone-400 uppercase tracking-widest mb-2">Status</p>
          <div className="flex gap-1.5">
            {STATUSES.map(s => {
              const st = STATUS_STYLE[s]
              return (
                <button key={s} onClick={() => onStatusChange(s)} className={`flex-1 py-1.5 rounded-lg text-xs font-medium border transition-all ${task.status === s ? `${st.pill} ${st.ring}` : 'border-stone-200 text-stone-400 hover:border-stone-300'}`}>
                  {s}
                </button>
              )
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-stone-400 uppercase tracking-widest mb-1">Topic</p>
            <p className="text-sm font-medium text-stone-700">{task.topic || '—'}</p>
          </div>
          <div>
            <p className="text-xs text-stone-400 uppercase tracking-widest mb-1">Due date</p>
            <p className={`text-sm font-medium ${overdue ? 'text-rose-500' : 'text-stone-700'}`}>
              {task.due_date ? formatDate(task.due_date) : '—'}
            </p>
          </div>
        </div>

        {task.description && (
          <div>
            <p className="text-xs text-stone-400 uppercase tracking-widest mb-2">Description</p>
            <p className="text-sm text-stone-600 leading-relaxed whitespace-pre-wrap">{task.description}</p>
          </div>
        )}

        <div>
          <p className="text-xs text-stone-400 uppercase tracking-widest mb-1">Created</p>
          <p className="text-xs text-stone-400">{new Date(task.created_at).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
        </div>
      </div>

      <div className="px-5 py-4 border-t border-stone-100 space-y-2">
        <button onClick={onEdit} className="w-full py-2 bg-stone-800 text-white text-sm font-medium rounded-xl hover:bg-stone-700 active:scale-95 transition-all">Edit task</button>
        {task.is_archived === 1
          ? <button onClick={onUnarchive} className="w-full py-2 border border-stone-200 text-stone-500 text-sm font-medium rounded-xl hover:border-violet-300 hover:text-violet-600 hover:bg-violet-50 transition-all">Restore from archive</button>
          : <button onClick={onArchive}   className="w-full py-2 border border-stone-200 text-stone-500 text-sm font-medium rounded-xl hover:border-amber-300 hover:text-amber-600 hover:bg-amber-50 transition-all">Archive task</button>
        }
      </div>
    </aside>
  )
}

function TaskModal({ mode, initialData, onSave, onClose }: {
  mode: 'create' | 'edit'; initialData?: Task
  onSave: (form: typeof EMPTY_FORM) => void; onClose: () => void
}) {
  const [form, setForm] = useState(
    initialData
      ? { title: initialData.title, description: initialData.description || '', due_date: initialData.due_date, topic: initialData.topic || '', status: initialData.status }
      : { ...EMPTY_FORM }
  )
  const [errors, setErrors] = useState<Record<string, string>>({})
  const titleRef = useRef<HTMLInputElement>(null)

  useEffect(() => { titleRef.current?.focus() }, [])

  const set = (k: string, v: string) => { setForm(f => ({ ...f, [k]: v })); setErrors(e => ({ ...e, [k]: '' })) }

  const submit = () => {
    const errs: Record<string, string> = {}
    if (!form.title.trim()) errs.title = 'Title is required'
    if (Object.keys(errs).length) { setErrors(errs); return }
    onSave(form)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.25)', backdropFilter: 'blur(6px)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="w-[480px] bg-white rounded-2xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-5 border-b border-stone-100">
          <h2 className="text-base font-semibold text-stone-800">
            {mode === 'create' ? 'New task' : 'Edit task'}
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg text-stone-400 hover:text-stone-600 hover:bg-stone-100 transition-colors">
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
              <path d="M1.5 1.5l10 10M11.5 1.5l-10 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        <div className="px-6 py-5 space-y-4">
          <div>
            <label className="text-xs font-medium text-stone-400 uppercase tracking-widest block mb-1.5">Title <span className="text-rose-400">*</span></label>
            <input
              ref={titleRef}
              value={form.title}
              onChange={e => set('title', e.target.value)}
              onKeyDown={e => e.key === 'Enter' && submit()}
              placeholder="What needs to be done?"
              className={`w-full text-sm text-stone-800 placeholder-stone-300 outline-none rounded-xl px-3.5 py-2.5 border transition-colors ${errors.title ? 'border-rose-400 bg-rose-50' : 'border-stone-200 bg-stone-50 focus:border-violet-400 focus:bg-white'}`}
            />
            {errors.title && <p className="text-xs text-rose-500 mt-1">{errors.title}</p>}
          </div>

          <div>
            <label className="text-xs font-medium text-stone-400 uppercase tracking-widest block mb-1.5">Description</label>
            <textarea
              value={form.description}
              onChange={e => set('description', e.target.value)}
              placeholder="Add more context…"
              rows={3}
              className="w-full text-sm text-stone-800 placeholder-stone-300 outline-none rounded-xl px-3.5 py-2.5 border border-stone-200 bg-stone-50 focus:border-violet-400 focus:bg-white transition-colors resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-stone-400 uppercase tracking-widest block mb-1.5">Topic</label>
              <input
                value={form.topic}
                onChange={e => set('topic', e.target.value)}
                placeholder="e.g. Work"
                className="w-full text-sm text-stone-800 placeholder-stone-300 outline-none rounded-xl px-3.5 py-2.5 border border-stone-200 bg-stone-50 focus:border-violet-400 focus:bg-white transition-colors"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-stone-400 uppercase tracking-widest block mb-1.5">Due date</label>
              <input
                type="date"
                value={form.due_date}
                onChange={e => set('due_date', e.target.value)}
                className="w-full text-sm text-stone-700 outline-none rounded-xl px-3.5 py-2.5 border border-stone-200 bg-stone-50 focus:border-violet-400 focus:bg-white transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-stone-400 uppercase tracking-widest block mb-1.5">Status</label>
            <div className="flex gap-2">
              {STATUSES.map(s => {
                const st = STATUS_STYLE[s]
                return (
                  <button key={s} type="button" onClick={() => set('status', s)}
                    className={`flex-1 py-2 rounded-xl text-xs font-medium border transition-all ${form.status === s ? `${st.pill} ${st.ring}` : 'border-stone-200 text-stone-400 hover:border-stone-300 bg-white'}`}
                  >
                    {s}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-stone-100 bg-stone-50/50">
          <button onClick={onClose} className="px-4 py-2 text-sm text-stone-500 hover:text-stone-700 rounded-xl hover:bg-stone-100 transition-colors">Cancel</button>
          <button onClick={submit} className="px-5 py-2 bg-stone-800 text-white text-sm font-medium rounded-xl hover:bg-stone-700 active:scale-95 transition-all shadow-sm">
            {mode === 'create' ? 'Create task' : 'Save changes'}
          </button>
        </div>
      </div>
    </div>
  )
}

function IconAll() {
  return <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><rect x="1.5" y="2.5" width="11" height="1.5" rx=".75" fill="currentColor"/><rect x="1.5" y="6.25" width="8" height="1.5" rx=".75" fill="currentColor"/><rect x="1.5" y="10" width="9.5" height="1.5" rx=".75" fill="currentColor"/></svg>
}
function IconActive() {
  return <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.3"/><circle cx="7" cy="7" r="2.5" fill="currentColor"/></svg>
}
function IconArchive() {
  return <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><rect x="1" y="2" width="12" height="2.5" rx="1" stroke="currentColor" strokeWidth="1.3"/><path d="M2.5 4.5v6.5a1 1 0 001 1h7a1 1 0 001-1V4.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/><path d="M5 7.5h4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>
}