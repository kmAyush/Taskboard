'use client'

import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import { Plus, Trash2, Eye, Settings, Download, Search, Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'

interface Subsubtask {
  id: string
  title: string
  description: string | null
  completed: boolean
  subtaskId: string
}

interface Subtask {
  id: string
  title: string
  description: string | null
  completed: boolean
  taskId: string
  subsubtasks: Subsubtask[]
}

interface Task {
  id: string
  title: string
  description: string | null
  startTime: string
  endTime: string
  subtasks: Subtask[]
}

  // Helper function to get today's date in YYYY-MM-DD format
  const getTodayDate = (): string => {
    const today = new Date()
    const year = today.getFullYear()
    const month = String(today.getMonth() + 1).padStart(2, '0')
    const day = String(today.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  

  export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [selectedSubtask, setSelectedSubtask] = useState<Subtask | null>(null)
  const [loading, setLoading] = useState(true)
  const [darkMode, setDarkMode] = useState(false)

  // Search states
  const [taskSearch, setTaskSearch] = useState('')
  const [subtaskSearch, setSubtaskSearch] = useState('')
  const [subsubtaskSearch, setSubsubtaskSearch] = useState('')

  // Dialog states
  const [taskDialogOpen, setTaskDialogOpen] = useState(false)
  const [subtaskDialogOpen, setSubtaskDialogOpen] = useState(false)
  const [subsubtaskDialogOpen, setSubsubtaskDialogOpen] = useState(false)
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [viewData, setViewData] = useState<{ type: string; data: any }>({ type: '', data: null })
  const [settingsDialogOpen, setSettingsDialogOpen] = useState(false)

  // Form states
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    startDate: '',
    startTime: '',
    endDate: '',
    endTime: ''
  })
  const [subtaskForm, setSubtaskForm] = useState({ title: '', description: '' })
  const [subsubtaskForm, setSubsubtaskForm] = useState({ title: '', description: '' })
  const [databaseUrl, setDatabaseUrl] = useState('file:./dev.db')
  const [dbConfig, setDbConfig] = useState({
    host: 'localhost',
    port: '5432',
    database: 'taskboard',
    username: '',
    password: ''
  })
  const [exporting, setExporting] = useState(false)

  // Open task dialog with default values
  const openTaskDialog = () => {
    const today = getTodayDate()
    setTaskForm({
      title: '',
      description: '',
      startDate: today,
      startTime: '00:00',
      endDate: today,
      endTime: '08:00'
    })
    setTaskDialogOpen(true)
  }
  
  // Fetch tasks
  const fetchTasks = async () => {
    try {
      const response = await fetch('/api/tasks')
      const data = await response.json()
      setTasks(data)
      return data
    } catch (error) {
      console.error('Error fetching tasks:', error)
      return []
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTasks()
    // Load dark mode preference from localStorage
    const savedDarkMode = localStorage.getItem('darkMode') === 'true'
    setDarkMode(savedDarkMode)
    if (savedDarkMode) {
      document.documentElement.classList.add('dark')
    }
  }, [])

  // Toggle dark mode
  const toggleDarkMode = () => {
    const newDarkMode = !darkMode
    setDarkMode(newDarkMode)
    localStorage.setItem('darkMode', String(newDarkMode))
    if (newDarkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }

  // Export database
  const exportDatabase = async () => {
    setExporting(true)
    try {
      const response = await fetch('/api/export')
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `taskboard-export-${new Date().toISOString().split('T')[0]}.db`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
      alert('Database exported successfully!')
    } catch (error) {
      console.error('Error exporting database:', error)
      alert('Failed to export database')
    } finally {
      setExporting(false)
    }
  }

  // Update database configuration
  const updateDatabaseConfig = () => {
    alert('Database configuration will be updated. Note: This requires server restart to take effect.')
    // In a real app, this would update the .env file and restart the server
    localStorage.setItem('databaseUrl', databaseUrl)
  }

  // Update database configuration from detailed form
  const updateDatabaseConfigFromDetails = () => {
    const connectionString = `postgresql://${dbConfig.username}:${dbConfig.password}@${dbConfig.host}:${dbConfig.port}/${dbConfig.database}`
    setDatabaseUrl(connectionString)
    alert('Database configuration constructed. Note: This requires server restart to take effect.')
    localStorage.setItem('databaseUrl', connectionString)
  }

  // Create task
  const createTask = async () => {
    // Validate required fields
    if (!taskForm.title || !taskForm.startDate || !taskForm.startTime || !taskForm.endDate || !taskForm.endTime) {
      alert('Please fill in all required fields (title, start date/time, and end date/time)')
      return
    }

    try {
      // Combine date and time
      const startDateTime = `${taskForm.startDate}T${taskForm.startTime}`
      const endDateTime = `${taskForm.endDate}T${taskForm.endTime}`

      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: taskForm.title,
          description: taskForm.description,
          startTime: startDateTime,
          endTime: endDateTime
        })
      })

      if (!response.ok) {
        throw new Error('Failed to create task')
      }

      await response.json()
      setTaskForm({ title: '', description: '', startDate: '', startTime: '', endDate: '', endTime: '' })
      setTaskDialogOpen(false)
      // Refetch tasks to ensure we have the complete data
      await fetchTasks()
    } catch (error) {
      console.error('Error creating task:', error)
      alert('Error creating task. Please try again.')
    }
  }

  // Update task title inline
  const updateTaskTitle = async (id: string, title: string) => {
    try {
      await fetch(`/api/tasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title })
      })
      fetchTasks()
    } catch (error) {
      console.error('Error updating task:', error)
    }
  }

  // Delete task
  const deleteTask = async (id: string) => {
    try {
      await fetch(`/api/tasks/${id}`, { method: 'DELETE' })
      // Clear selected states if the deleted task was selected
      if (selectedTask?.id === id) {
        setSelectedTask(null)
        setSelectedSubtask(null)
      }
      // Fetch fresh data to ensure consistency
      await fetchTasks()
    } catch (error) {
      console.error('Error deleting task:', error)
    }
  }

  // Create subtask
  const createSubtask = async () => {
    if (!selectedTask) return

    // Validate required fields
    if (!subtaskForm.title) {
      alert('Please enter a title for the subtask')
      return
    }

    try {
      await fetch('/api/subtasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...subtaskForm, taskId: selectedTask.id })
      })
      setSubtaskForm({ title: '', description: '' })
      setSubtaskDialogOpen(false)
      // Fetch fresh data and update selected task
      const updatedTasks = await fetchTasks()
      const updatedSelectedTask = updatedTasks.find((t: Task) => t.id === selectedTask.id)
      if (updatedSelectedTask) {
        setSelectedTask(updatedSelectedTask)
      }
    } catch (error) {
      console.error('Error creating subtask:', error)
      alert('Error creating subtask. Please try again.')
    }
  }

  // Update subtask title inline
  const updateSubtaskTitle = async (id: string, title: string) => {
    try {
      await fetch(`/api/subtasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title })
      })
      fetchTasks()
    } catch (error) {
      console.error('Error updating subtask:', error)
    }
  }

  // Toggle subtask completion
  const toggleSubtaskComplete = async (id: string, completed: boolean) => {
    try {
      await fetch(`/api/subtasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !completed })
      })
      fetchTasks()
    } catch (error) {
      console.error('Error toggling subtask:', error)
    }
  }

  // Delete subtask
  const deleteSubtask = async (id: string) => {
    try {
      await fetch(`/api/subtasks/${id}`, { method: 'DELETE' })
      // Clear selected subtask if it was the one deleted
      if (selectedSubtask?.id === id) setSelectedSubtask(null)
      // Fetch fresh data and update selected task
      const updatedTasks = await fetchTasks()
      if (selectedTask) {
        const updatedSelectedTask = updatedTasks.find((t: Task) => t.id === selectedTask.id)
        if (updatedSelectedTask) {
          setSelectedTask(updatedSelectedTask)
        }
      }
    } catch (error) {
      console.error('Error deleting subtask:', error)
    }
  }

  // Create subsubtask
  const createSubsubtask = async () => {
    if (!selectedSubtask) return

    // Validate required fields
    if (!subsubtaskForm.title) {
      alert('Please enter a title for the sub-subtask')
      return
    }

    try {
      await fetch('/api/subsubtasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...subsubtaskForm, subtaskId: selectedSubtask.id })
      })
      setSubsubtaskForm({ title: '', description: '' })
      setSubsubtaskDialogOpen(false)
      // Fetch fresh data and update selected task and subtask
      const updatedTasks = await fetchTasks()
      const updatedSelectedTask = updatedTasks.find((t: Task) => t.id === selectedTask?.id)
      if (updatedSelectedTask) {
        setSelectedTask(updatedSelectedTask)
        const updatedSelectedSubtask = updatedSelectedTask.subtasks.find((s: Subtask) => s.id === selectedSubtask.id)
        if (updatedSelectedSubtask) {
          setSelectedSubtask(updatedSelectedSubtask)
        }
      }
    } catch (error) {
      console.error('Error creating subsubtask:', error)
      alert('Error creating sub-subtask. Please try again.')
    }
  }

  // Update subsubtask title inline
  const updateSubsubtaskTitle = async (id: string, title: string) => {
    try {
      await fetch(`/api/subsubtasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title })
      })
      fetchTasks()
    } catch (error) {
      console.error('Error updating subsubtask:', error)
    }
  }

  // Toggle subsubtask completion
  const toggleSubsubtaskComplete = async (id: string, completed: boolean) => {
    try {
      await fetch(`/api/subsubtasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !completed })
      })
      fetchTasks()
    } catch (error) {
      console.error('Error toggling subsubtask:', error)
    }
  }

  // Delete subsubtask
  const deleteSubsubtask = async (id: string) => {
    try {
      await fetch(`/api/subsubtasks/${id}`, { method: 'DELETE' })
      // Fetch fresh data and update selected task and subtask
      const updatedTasks = await fetchTasks()
      if (selectedTask) {
        const updatedSelectedTask = updatedTasks.find((t: Task) => t.id === selectedTask.id)
        if (updatedSelectedTask) {
          setSelectedTask(updatedSelectedTask)
          if (selectedSubtask) {
            const updatedSelectedSubtask = updatedSelectedTask.subtasks.find((s: Subtask) => s.id === selectedSubtask.id)
            if (updatedSelectedSubtask) {
              setSelectedSubtask(updatedSelectedSubtask)
            }
          }
        }
      }
    } catch (error) {
      console.error('Error deleting subsubtask:', error)
    }
  }

  // View details
  const viewDetails = (type: string, data: any) => {
    setViewData({ type, data })
    setViewDialogOpen(true)
  }

  if (loading) {
    return <div className="flex items-center justify-center h-screen bg-slate-50 dark:bg-slate-950 dark:text-white">Loading...</div>
  }

  // Filter functions
  const filteredTasks = tasks.filter(task =>
    task.title.toLowerCase().includes(taskSearch.toLowerCase())
  )

  const filteredSubtasks = selectedTask
    ? selectedTask.subtasks.filter(subtask =>
        subtask.title.toLowerCase().includes(subtaskSearch.toLowerCase())
      )
    : []

  const filteredSubsubtasks = selectedSubtask
    ? selectedSubtask.subsubtasks.filter(subsubtask =>
        subsubtask.title.toLowerCase().includes(subsubtaskSearch.toLowerCase())
      )
    : []

  return (
    <div className="h-screen flex flex-col bg-slate-50 dark:bg-slate-950 transition-colors">
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 py-3">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-slate-900 dark:text-white">Taskboard</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Hierarchical task management system</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setSettingsDialogOpen(true)}
              className="p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Settings"
            >
              <Settings className="w-5 h-5 text-slate-600 dark:text-slate-400" />
            </button>
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Toggle dark mode"
            >
              {darkMode ? (
                <Sun className="w-5 h-5 text-yellow-500" />
              ) : (
                <Moon className="w-5 h-5 text-slate-600" />
              )}
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-3 p-4 overflow-hidden md:overflow-hidden overflow-y-auto">
        {/* Column 1: Tasks */}
        <div className="bg-white dark:bg-slate-900 rounded border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden min-h-[300px] md:min-h-0">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between mb-3 h-8">
              <h2 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Tasks</h2>
              <Button
                size="sm"
                onClick={openTaskDialog}
                className="h-8 text-xs bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-700"
              >
                <Plus className="w-3 h-3 mr-1" />
                Add
              </Button>
            </div>
            <div className="relative">
              <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                type="text"
                placeholder="Search tasks..."
                value={taskSearch}
                onChange={(e) => setTaskSearch(e.target.value)}
                className="pl-8 h-8 text-xs bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {filteredTasks.map(task => (
                <div
                  key={task.id}
                  className={`px-4 py-3 cursor-pointer transition-colors ${
                    selectedTask?.id === task.id
                      ? 'bg-blue-50 dark:bg-blue-950/30 border-l-2 border-l-blue-600'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 border-l-2 border-l-transparent'
                  }`}
                  onClick={() => {
                    setSelectedTask(task)
                    setSelectedSubtask(null)
                  }}
                >
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <input
                      type="text"
                      value={task.title}
                      onChange={(e) => updateTaskTitle(task.id, e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      className="flex-1 text-base font-semibold bg-transparent border-none focus:outline-none focus:ring-1 focus:ring-blue-500 rounded px-1 -ml-1 text-slate-900 dark:text-white leading-tight"
                    />
                    <div className="flex gap-1 flex-shrink-0">
                      <button
                        onClick={(e) => { e.stopPropagation(); viewDetails('task', task) }}
                        className="text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); deleteTask(task.id) }}
                        className="text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                    {task.startTime && task.endTime ? (
                      <>
                        {format(new Date(task.startTime), 'MMM dd, yyyy HH:mm')} - {format(new Date(task.endTime), 'MMM dd, yyyy HH:mm')}
                      </>
                    ) : 'No time set'}
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                      {task.subtasks.length} subtasks
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Column 2: Subtasks */}
        <div className="bg-white dark:bg-slate-900 rounded border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden min-h-[300px] md:min-h-0">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between mb-3 h-8">
              <h2 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Subtasks</h2>
              {selectedTask ? (
                <Button
                  size="sm"
                  onClick={() => setSubtaskDialogOpen(true)}
                  className="h-8 text-xs bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-700"
                >
                  <Plus className="w-3 h-3 mr-1" />
                  Add
                </Button>
              ) : (
                <div className="h-8 w-16"></div>
              )}
            </div>
            <div className="relative">
              <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                type="text"
                placeholder="Search subtasks..."
                value={subtaskSearch}
                onChange={(e) => setSubtaskSearch(e.target.value)}
                className="pl-8 h-8 text-xs bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                disabled={!selectedTask}
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            {!selectedTask ? (
              <div className="flex items-center justify-center h-full">
                <p className="text-sm text-slate-400 dark:text-slate-500">Select a task to view subtasks</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {filteredSubtasks.map(subtask => (
                  <div
                    key={subtask.id}
                    className={`px-4 py-3 cursor-pointer transition-colors ${
                      selectedSubtask?.id === subtask.id
                        ? 'bg-emerald-50 dark:bg-emerald-950/30 border-l-2 border-l-emerald-600'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 border-l-2 border-l-transparent'
                    }`}
                    onClick={() => setSelectedSubtask(subtask)}
                  >
                    <div className="flex items-start gap-3 mb-1.5">
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          toggleSubtaskComplete(subtask.id, subtask.completed)
                        }}
                        className={`mt-0.5 flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
                          subtask.completed
                            ? 'bg-emerald-500 border-emerald-500 dark:bg-emerald-600 dark:border-emerald-600'
                            : 'border-slate-300 dark:border-slate-600 hover:border-emerald-400 dark:hover:border-emerald-500'
                        }`}
                      >
                        {subtask.completed && (
                          <svg className="w-3 h-3 text-white" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" viewBox="0 0 24 24" stroke="currentColor">
                            <path d="M5 13l4 4L19 7"></path>
                          </svg>
                        )}
                      </button>
                      <input
                        type="text"
                        value={subtask.title}
                        onChange={(e) => updateSubtaskTitle(subtask.id, e.target.value)}
                        onClick={(e) => e.stopPropagation()}
                        className={`flex-1 text-sm font-medium bg-transparent border-none focus:outline-none focus:ring-1 focus:ring-emerald-500 rounded px-1 -ml-1 leading-tight ${
                          subtask.completed ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-900 dark:text-white'
                        }`}
                      />
                      <div className="flex gap-1 flex-shrink-0">
                        <button
                          onClick={(e) => { e.stopPropagation(); viewDetails('subtask', subtask) }}
                          className="text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); deleteSubtask(subtask.id) }}
                          className="text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 ml-8">
                      {subtask.completed && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400">
                          Complete
                        </span>
                      )}
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                        {subtask.subsubtasks.length} sub-subtasks
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Column 3: Subsubtasks */}
        <div className="bg-white dark:bg-slate-900 rounded border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden min-h-[300px] md:min-h-0">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between mb-3 h-8">
              <h2 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Sub-subtasks</h2>
              {selectedSubtask ? (
                <Button
                  size="sm"
                  onClick={() => setSubsubtaskDialogOpen(true)}
                  className="h-8 text-xs bg-purple-600 hover:bg-purple-700 dark:bg-purple-600 dark:hover:bg-purple-700"
                >
                  <Plus className="w-3 h-3 mr-1" />
                  Add
                </Button>
              ) : (
                <div className="h-8 w-16"></div>
              )}
            </div>
            <div className="relative">
              <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                type="text"
                placeholder="Search sub-subtasks..."
                value={subsubtaskSearch}
                onChange={(e) => setSubsubtaskSearch(e.target.value)}
                className="pl-8 h-8 text-xs bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                disabled={!selectedSubtask}
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            {!selectedSubtask ? (
              <div className="flex items-center justify-center h-full">
                <p className="text-sm text-slate-400 dark:text-slate-500">Select a subtask to view sub-subtasks</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {filteredSubsubtasks.map(subsubtask => (
                  <div
                    key={subsubtask.id}
                    className="px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <div className="flex items-start gap-3 mb-1.5">
                      <button
                        onClick={() => toggleSubsubtaskComplete(subsubtask.id, subsubtask.completed)}
                        className={`mt-0.5 flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
                          subsubtask.completed
                            ? 'bg-purple-500 border-purple-500 dark:bg-purple-600 dark:border-purple-600'
                            : 'border-slate-300 dark:border-slate-600 hover:border-purple-400 dark:hover:border-purple-500'
                        }`}
                      >
                        {subsubtask.completed && (
                          <svg className="w-3 h-3 text-white" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" viewBox="0 0 24 24" stroke="currentColor">
                            <path d="M5 13l4 4L19 7"></path>
                          </svg>
                        )}
                      </button>
                      <input
                        type="text"
                        value={subsubtask.title}
                        onChange={(e) => updateSubsubtaskTitle(subsubtask.id, e.target.value)}
                        className={`flex-1 text-sm font-medium bg-transparent border-none focus:outline-none focus:ring-1 focus:ring-purple-500 rounded px-1 -ml-1 leading-tight ${
                          subsubtask.completed ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-900 dark:text-white'
                        }`}
                      />
                      <div className="flex gap-1 flex-shrink-0">
                        <button
                          onClick={() => viewDetails('subsubtask', subsubtask)}
                          className="text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteSubsubtask(subsubtask.id)}
                          className="text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 ml-8">
                      {subsubtask.completed && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400">
                          Complete
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Task Dialog */}
      <Dialog open={taskDialogOpen} onOpenChange={setTaskDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Task</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="task-title">Title <span className="text-red-500">*</span></Label>
              <Input
                id="task-title"
                value={taskForm.title}
                onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                placeholder="Task title"
                required
              />
            </div>
            <div>
              <Label htmlFor="task-description">Description</Label>
              <Textarea
                id="task-description"
                value={taskForm.description}
                onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                placeholder="Task description (optional)"
              />
            </div>
            <div className="space-y-3">
              <div>
                <Label className="mb-2 block">Start Date & Time <span className="text-red-500">*</span></Label>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    type="date"
                    value={taskForm.startDate}
                    onChange={(e) => setTaskForm({ ...taskForm, startDate: e.target.value })}
                    placeholder="Start Date"
                    required
                  />
                  <Input
                    type="time"
                    value={taskForm.startTime}
                    onChange={(e) => setTaskForm({ ...taskForm, startTime: e.target.value })}
                    placeholder="Start Time"
                    required
                  />
                </div>
              </div>
              <div>
                <Label className="mb-2 block">End Date & Time <span className="text-red-500">*</span></Label>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    type="date"
                    value={taskForm.endDate}
                    onChange={(e) => setTaskForm({ ...taskForm, endDate: e.target.value })}
                    placeholder="End Date"
                    required
                  />
                  <Input
                    type="time"
                    value={taskForm.endTime}
                    onChange={(e) => setTaskForm({ ...taskForm, endTime: e.target.value })}
                    placeholder="End Time"
                    required
                  />
                </div>
              </div>
            </div>
            <Button onClick={createTask} className="w-full">Create Task</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Subtask Dialog */}
      <Dialog open={subtaskDialogOpen} onOpenChange={setSubtaskDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Subtask</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="subtask-title">Title <span className="text-red-500">*</span></Label>
              <Input
                id="subtask-title"
                value={subtaskForm.title}
                onChange={(e) => setSubtaskForm({ ...subtaskForm, title: e.target.value })}
                placeholder="Subtask title"
                required
              />
            </div>
            <div>
              <Label htmlFor="subtask-description">Description</Label>
              <Textarea
                id="subtask-description"
                value={subtaskForm.description}
                onChange={(e) => setSubtaskForm({ ...subtaskForm, description: e.target.value })}
                placeholder="Subtask description"
              />
            </div>
            <Button onClick={createSubtask} className="w-full">Create Subtask</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Subsubtask Dialog */}
      <Dialog open={subsubtaskDialogOpen} onOpenChange={setSubsubtaskDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Sub-subtask</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="subsubtask-title">Title <span className="text-red-500">*</span></Label>
              <Input
                id="subsubtask-title"
                value={subsubtaskForm.title}
                onChange={(e) => setSubsubtaskForm({ ...subsubtaskForm, title: e.target.value })}
                placeholder="Sub-subtask title"
                required
              />
            </div>
            <div>
              <Label htmlFor="subsubtask-description">Description</Label>
              <Textarea
                id="subsubtask-description"
                value={subsubtaskForm.description}
                onChange={(e) => setSubsubtaskForm({ ...subsubtaskForm, description: e.target.value })}
                placeholder="Sub-subtask description"
              />
            </div>
            <Button onClick={createSubsubtask} className="w-full">Create Sub-subtask</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* View Details Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {viewData.type === 'task' && 'Task Details'}
              {viewData.type === 'subtask' && 'Subtask Details'}
              {viewData.type === 'subsubtask' && 'Sub-subtask Details'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label className="text-gray-600">Title</Label>
              <p className="font-medium">{viewData.data?.title}</p>
            </div>
            <div>
              <Label className="text-gray-600">Description</Label>
              <p className="text-gray-700">{viewData.data?.description || 'No description'}</p>
            </div>
            {viewData.type === 'task' && viewData.data && viewData.data.startTime && viewData.data.endTime && (
              <>
                <div>
                  <Label className="text-gray-600">Start Time</Label>
                  <p>{format(new Date(viewData.data.startTime), 'PPpp')}</p>
                </div>
                <div>
                  <Label className="text-gray-600">End Time</Label>
                  <p>{format(new Date(viewData.data.endTime), 'PPpp')}</p>
                </div>
              </>
            )}
            {(viewData.type === 'subtask' || viewData.type === 'subsubtask') && (
              <div>
                <Label className="text-gray-600">Status</Label>
                <p>{viewData.data?.completed ? '✓ Completed' : '○ Not completed'}</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Settings Dialog */}
      <Dialog open={settingsDialogOpen} onOpenChange={setSettingsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Settings</DialogTitle>
          </DialogHeader>
          <div className="space-y-6">
            {/* Database Configuration Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold dark:text-white">Database Configuration</h3>
              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                <p className="text-sm text-blue-800 dark:text-blue-200 mb-2">
                  <strong>Current Database:</strong> SQLite (Local File)
                </p>
                <p className="text-xs text-blue-700 dark:text-blue-300">
                  The application uses a local SQLite database for data persistence. All data is stored in a file within the project directory.
                </p>
              </div>

              <Tabs defaultValue="url" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="url">Connection URL</TabsTrigger>
                  <TabsTrigger value="details">Connection Details</TabsTrigger>
                </TabsList>

                <TabsContent value="url" className="space-y-4">
                  <div>
                    <Label htmlFor="db-url">Database URL</Label>
                    <Input
                      id="db-url"
                      value={databaseUrl}
                      onChange={(e) => setDatabaseUrl(e.target.value)}
                      placeholder="file:./dev.db"
                      className="font-mono text-sm"
                    />
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      Examples: <code className="bg-gray-100 dark:bg-gray-700 px-1 rounded">file:./dev.db</code> or <code className="bg-gray-100 dark:bg-gray-700 px-1 rounded">postgresql://user:pass@localhost:5432/db</code>
                    </p>
                  </div>

                  <Button onClick={updateDatabaseConfig} variant="outline" className="w-full">
                    Update Database Configuration
                  </Button>
                </TabsContent>

                <TabsContent value="details" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="db-host">Host / Server</Label>
                      <Input
                        id="db-host"
                        value={dbConfig.host}
                        onChange={(e) => setDbConfig({ ...dbConfig, host: e.target.value })}
                        placeholder="localhost"
                      />
                    </div>
                    <div>
                      <Label htmlFor="db-port">Port</Label>
                      <Input
                        id="db-port"
                        value={dbConfig.port}
                        onChange={(e) => setDbConfig({ ...dbConfig, port: e.target.value })}
                        placeholder="5432"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="db-name">Database Name</Label>
                    <Input
                      id="db-name"
                      value={dbConfig.database}
                      onChange={(e) => setDbConfig({ ...dbConfig, database: e.target.value })}
                      placeholder="taskboard"
                    />
                  </div>

                  <div>
                    <Label htmlFor="db-username">Username</Label>
                    <Input
                      id="db-username"
                      value={dbConfig.username}
                      onChange={(e) => setDbConfig({ ...dbConfig, username: e.target.value })}
                      placeholder="postgres"
                    />
                  </div>

                  <div>
                    <Label htmlFor="db-password">Password</Label>
                    <Input
                      id="db-password"
                      type="password"
                      value={dbConfig.password}
                      onChange={(e) => setDbConfig({ ...dbConfig, password: e.target.value })}
                      placeholder="••••••••"
                    />
                  </div>

                  <div className="bg-gray-50 dark:bg-gray-700/50 p-3 rounded border border-gray-200 dark:border-gray-600">
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-1 font-medium">Generated Connection String:</p>
                    <code className="text-xs text-gray-800 dark:text-gray-200 break-all">
                      {`postgresql://${dbConfig.username || 'user'}:${dbConfig.password ? '••••' : 'password'}@${dbConfig.host}:${dbConfig.port}/${dbConfig.database}`}
                    </code>
                  </div>

                  <Button onClick={updateDatabaseConfigFromDetails} variant="outline" className="w-full">
                    Update Database Configuration
                  </Button>
                </TabsContent>
              </Tabs>
            </div>

            {/* Database Schema Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold dark:text-white">Database Schema</h3>
              <Accordion type="single">
                <AccordionItem value="schema">
                  <AccordionTrigger className="text-left">
                    <span className="text-sm font-medium dark:text-white">View Database Schema</span>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg space-y-3 text-sm">
                <div>
                  <h4 className="font-semibold text-blue-600 dark:text-blue-400 mb-1">Task Table</h4>
                  <p className="text-gray-700 dark:text-gray-300 mb-2">Stores main tasks with scheduling information.</p>
                  <ul className="list-disc list-inside text-xs text-gray-600 dark:text-gray-400 space-y-1">
                    <li><code className="bg-gray-200 dark:bg-gray-600 px-1 rounded">id</code> - Unique identifier (String, CUID)</li>
                    <li><code className="bg-gray-200 dark:bg-gray-600 px-1 rounded">title</code> - Task title (String, required)</li>
                    <li><code className="bg-gray-200 dark:bg-gray-600 px-1 rounded">description</code> - Task description (String, optional)</li>
                    <li><code className="bg-gray-200 dark:bg-gray-600 px-1 rounded">startTime</code> - Task start time (DateTime, required)</li>
                    <li><code className="bg-gray-200 dark:bg-gray-600 px-1 rounded">endTime</code> - Task end time (DateTime, required)</li>
                    <li><code className="bg-gray-200 dark:bg-gray-600 px-1 rounded">createdAt</code> - Creation timestamp (DateTime, auto)</li>
                    <li><code className="bg-gray-200 dark:bg-gray-600 px-1 rounded">updatedAt</code> - Last update timestamp (DateTime, auto)</li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold text-green-600 dark:text-green-400 mb-1">Subtask Table</h4>
                  <p className="text-gray-700 dark:text-gray-300 mb-2">Stores subtasks linked to main tasks.</p>
                  <ul className="list-disc list-inside text-xs text-gray-600 dark:text-gray-400 space-y-1">
                    <li><code className="bg-gray-200 dark:bg-gray-600 px-1 rounded">id</code> - Unique identifier (String, CUID)</li>
                    <li><code className="bg-gray-200 dark:bg-gray-600 px-1 rounded">title</code> - Subtask title (String, required)</li>
                    <li><code className="bg-gray-200 dark:bg-gray-600 px-1 rounded">description</code> - Subtask description (String, optional)</li>
                    <li><code className="bg-gray-200 dark:bg-gray-600 px-1 rounded">completed</code> - Completion status (Boolean, default: false)</li>
                    <li><code className="bg-gray-200 dark:bg-gray-600 px-1 rounded">taskId</code> - Parent task ID (Foreign key, cascade delete)</li>
                    <li><code className="bg-gray-200 dark:bg-gray-600 px-1 rounded">createdAt</code> - Creation timestamp (DateTime, auto)</li>
                    <li><code className="bg-gray-200 dark:bg-gray-600 px-1 rounded">updatedAt</code> - Last update timestamp (DateTime, auto)</li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold text-purple-600 dark:text-purple-400 mb-1">Subsubtask Table</h4>
                  <p className="text-gray-700 dark:text-gray-300 mb-2">Stores sub-subtasks linked to subtasks.</p>
                  <ul className="list-disc list-inside text-xs text-gray-600 dark:text-gray-400 space-y-1">
                    <li><code className="bg-gray-200 dark:bg-gray-600 px-1 rounded">id</code> - Unique identifier (String, CUID)</li>
                    <li><code className="bg-gray-200 dark:bg-gray-600 px-1 rounded">title</code> - Sub-subtask title (String, required)</li>
                    <li><code className="bg-gray-200 dark:bg-gray-600 px-1 rounded">description</code> - Sub-subtask description (String, optional)</li>
                    <li><code className="bg-gray-200 dark:bg-gray-600 px-1 rounded">completed</code> - Completion status (Boolean, default: false)</li>
                    <li><code className="bg-gray-200 dark:bg-gray-600 px-1 rounded">subtaskId</code> - Parent subtask ID (Foreign key, cascade delete)</li>
                    <li><code className="bg-gray-200 dark:bg-gray-600 px-1 rounded">createdAt</code> - Creation timestamp (DateTime, auto)</li>
                    <li><code className="bg-gray-200 dark:bg-gray-600 px-1 rounded">updatedAt</code> - Last update timestamp (DateTime, auto)</li>
                  </ul>
                </div>

                      <div className="pt-2 border-t border-gray-300 dark:border-gray-600">
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                          <strong>Relationships:</strong> Tasks → Subtasks (one-to-many) → Subsubtasks (one-to-many).
                          Deleting a parent item cascades to all children.
                        </p>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>

            {/* Export Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold dark:text-white">Export Database</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Download a copy of your entire database including all tasks, subtasks, and sub-subtasks.
              </p>
              <Button
                onClick={exportDatabase}
                disabled={exporting}
                className="w-full"
              >
                <Download className="w-4 h-4 mr-2" />
                {exporting ? 'Exporting...' : 'Export Database File'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
