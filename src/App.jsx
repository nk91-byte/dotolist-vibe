import { useState, useEffect, useRef } from 'react'
import './App.css'

const FILTERS = ['All', 'Active', 'Completed']

function useTodos() {
  const [todos, setTodos] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('dotolist-todos')) || []
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem('dotolist-todos', JSON.stringify(todos))
  }, [todos])

  const addTodo = (text, priority) => {
    if (!text.trim()) return
    setTodos(prev => [
      { id: Date.now(), text: text.trim(), done: false, priority, createdAt: Date.now() },
      ...prev,
    ])
  }

  const toggleTodo = id =>
    setTodos(prev => prev.map(t => (t.id === id ? { ...t, done: !t.done } : t)))

  const deleteTodo = id =>
    setTodos(prev => prev.filter(t => t.id !== id))

  const editTodo = (id, text) =>
    setTodos(prev => prev.map(t => (t.id === id ? { ...t, text } : t)))

  const clearCompleted = () =>
    setTodos(prev => prev.filter(t => !t.done))

  return { todos, addTodo, toggleTodo, deleteTodo, editTodo, clearCompleted }
}

function AddTodo({ onAdd }) {
  const [text, setText] = useState('')
  const [priority, setPriority] = useState('medium')
  const inputRef = useRef(null)

  const handleSubmit = e => {
    e.preventDefault()
    onAdd(text, priority)
    setText('')
    inputRef.current?.focus()
  }

  return (
    <form className="add-form" onSubmit={handleSubmit}>
      <div className="add-input-row">
        <input
          ref={inputRef}
          className="add-input"
          type="text"
          placeholder="What needs to be done?"
          value={text}
          onChange={e => setText(e.target.value)}
          autoFocus
        />
        <button className="add-btn" type="submit" disabled={!text.trim()} aria-label="Add todo">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </button>
      </div>
      <div className="priority-row">
        {['low', 'medium', 'high'].map(p => (
          <button
            key={p}
            type="button"
            className={`priority-chip priority-${p}${priority === p ? ' active' : ''}`}
            onClick={() => setPriority(p)}
          >
            {p}
          </button>
        ))}
      </div>
    </form>
  )
}

function TodoItem({ todo, onToggle, onDelete, onEdit }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(todo.text)
  const editRef = useRef(null)

  const commitEdit = () => {
    const trimmed = draft.trim()
    if (trimmed && trimmed !== todo.text) onEdit(todo.id, trimmed)
    else setDraft(todo.text)
    setEditing(false)
  }

  const handleKeyDown = e => {
    if (e.key === 'Enter') commitEdit()
    if (e.key === 'Escape') { setDraft(todo.text); setEditing(false) }
  }

  useEffect(() => {
    if (editing) editRef.current?.select()
  }, [editing])

  return (
    <li className={`todo-item${todo.done ? ' done' : ''}`}>
      <button
        className="todo-check"
        onClick={() => onToggle(todo.id)}
        aria-label={todo.done ? 'Mark incomplete' : 'Mark complete'}
      >
        {todo.done && (
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="2,6 5,9 10,3" />
          </svg>
        )}
      </button>

      <span className={`priority-dot priority-dot-${todo.priority}`} title={`${todo.priority} priority`} />

      {editing ? (
        <input
          ref={editRef}
          className="todo-edit-input"
          value={draft}
          onChange={e => setDraft(e.target.value)}
          onBlur={commitEdit}
          onKeyDown={handleKeyDown}
        />
      ) : (
        <span
          className="todo-text"
          onDoubleClick={() => { if (!todo.done) setEditing(true) }}
          title={todo.done ? '' : 'Double-click to edit'}
        >
          {todo.text}
        </span>
      )}

      <button
        className="todo-delete"
        onClick={() => onDelete(todo.id)}
        aria-label="Delete todo"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>
    </li>
  )
}

function App() {
  const { todos, addTodo, toggleTodo, deleteTodo, editTodo, clearCompleted } = useTodos()
  const [filter, setFilter] = useState('All')
  const [darkMode, setDarkMode] = useState(() =>
    window.matchMedia('(prefers-color-scheme: dark)').matches
  )

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light')
  }, [darkMode])

  const filtered = todos.filter(t => {
    if (filter === 'Active') return !t.done
    if (filter === 'Completed') return t.done
    return true
  })

  const activeCount = todos.filter(t => !t.done).length
  const completedCount = todos.filter(t => t.done).length

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-top">
          <div className="app-brand">
            <span className="app-logo">✓</span>
            <h1 className="app-title">dotolist</h1>
            <span className="app-tagline">vibe</span>
          </div>
          <button
            className="theme-toggle"
            onClick={() => setDarkMode(d => !d)}
            aria-label="Toggle theme"
          >
            {darkMode ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
              </svg>
            )}
          </button>
        </div>

        <div className="stats-row">
          <span className="stat"><strong>{activeCount}</strong> active</span>
          <span className="stat-divider" />
          <span className="stat"><strong>{completedCount}</strong> done</span>
        </div>
      </header>

      <main className="app-main">
        <AddTodo onAdd={addTodo} />

        <div className="filter-bar">
          {FILTERS.map(f => (
            <button
              key={f}
              className={`filter-btn${filter === f ? ' active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            {filter === 'All'
              ? <><p className="empty-icon">🎉</p><p>Nothing to do — you're all clear!</p></>
              : filter === 'Active'
              ? <><p className="empty-icon">✨</p><p>No active tasks right now.</p></>
              : <><p className="empty-icon">📭</p><p>Nothing completed yet.</p></>
            }
          </div>
        ) : (
          <ul className="todo-list">
            {filtered.map(todo => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onToggle={toggleTodo}
                onDelete={deleteTodo}
                onEdit={editTodo}
              />
            ))}
          </ul>
        )}

        {completedCount > 0 && (
          <div className="list-footer">
            <button className="clear-btn" onClick={clearCompleted}>
              Clear completed ({completedCount})
            </button>
          </div>
        )}
      </main>
    </div>
  )
}

export default App
