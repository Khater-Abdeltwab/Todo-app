

import { useRef, useState } from 'react'
import usePersistTasks from './hooks/usePrsistTasks';
import type { Task } from './types/Task';

function App() {
  const { tasks, setTasks } = usePersistTasks();
  const newTaskref = useRef<HTMLInputElement>(null);
  const [editingTaskId, setEditingTaskId] = useState<number | null>(null);
  const [editingText, setEditingText] = useState<string>('');
  const [deletedTask, setDeletedTask] = useState<Task | null>(null);
  const [restoredTask, setRestoredTask] = useState<Task | null>(null);

  const addTask = () => {
    const text = newTaskref.current?.value;
    if (!text) return;
    setTasks(prev => [...prev, { id: Date.now(), completed: false, text }]);
    newTaskref.current!.value = '';
    setRestoredTask(null);
  };
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      addTask();
    }
  };
  const handleDelete = (id: number) => {
    const taskToDelete = tasks.find(task => task.id === id);
    if (taskToDelete) {
      setDeletedTask(taskToDelete);
      setRestoredTask(null);
    }
    setTasks(prev => prev.filter((task) => task.id !== id));
  };
  const handleComplete = (id: number) => {
    setTasks(prev => prev.map((task) => task.id === id ? { ...task, completed: !task.completed } : task));
    setRestoredTask(null);
  };
  const startEdit = (id: number, text: string) => {
    setEditingTaskId(id);
    setEditingText(text);
  };
  const saveTask = (id: number) => {
    if (editingText.trim() === '') return;
    setTasks(prev => prev.map((task) => task.id === id ? { ...task, text: editingText } : task));
    setEditingTaskId(null);
    setRestoredTask(null);
  };
  const cancelEdit = () => {
    setEditingTaskId(null);
  };
  const handleReply = () => {
    if (deletedTask) {
      setTasks(prev => [...prev, deletedTask]);
      setRestoredTask(deletedTask);
      setDeletedTask(null);
    }
  };
  const handleForward = () => {
    if (restoredTask) {
      setTasks(prev => prev.filter((task) => task.id !== restoredTask.id));
      setDeletedTask(restoredTask);
      setRestoredTask(null);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="max-w-xl w-full flex flex-col gap-2 p-4">
        <div className="flex flex-row items-center gap-2 justify-between">
          <h1 className="text-2xl font-bold text-gray-700">Todo List</h1>
          <div className="flex gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"
              viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
              className={`lucide lucide-reply-icon lucide-reply transition-opacity duration-200 ${
                deletedTask 
                  ? 'cursor-pointer hover:text-gray-900 text-gray-600' 
                  : 'opacity-30 cursor-not-allowed text-gray-400'
              }`}
              onClick={deletedTask ? handleReply : undefined}>
              <path d="M20 18v-2a4 4 0 0 0-4-4H4" /><path d="m9 17-5-5 5-5" />
            </svg>
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"
              viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
              className={`lucide lucide-forward-icon lucide-forward transition-opacity duration-200 ${
                restoredTask 
                  ? 'cursor-pointer hover:text-gray-900 text-gray-600' 
                  : 'opacity-30 cursor-not-allowed text-gray-400'
              }`}
              onClick={restoredTask ? handleForward : undefined}>
              <path d="m15 17 5-5-5-5" /><path d="M4 18v-2a4 4 0 0 1 4-4h12" />
            </svg>
          </div>
        </div>
        <div className='w-full flex gap-2'>
          <div className="relative flex-1 group">
            <input onKeyDown={handleKeyDown} ref={newTaskref}
              type="text" placeholder='Add a new task'
              className='w-full px-4 py-2 focus:outline-none text-gray-700 placeholder-gray-400' />
            <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-gray-300" />
            <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-gray-700 scale-x-0 transition-transform duration-300 ease-out group-hover:scale-x-100 group-focus-within:scale-x-100" />
          </div>
          <button onClick={addTask}
            className="bg-gray-700 text-white py-2 px-4 rounded-md text-2xl cursor-pointer hover:bg-gray-800">+</button>
        </div>
        <div className="flex flex-col gap-2">
          {tasks.map((task) => (
            <div className="border-2 border-gray-300 p-2 rounded-md flex items-center justify-between" key={task.id}>
              <div className="flex items-center gap-2 flex-1 mr-2">
                <div
                  onClick={() => handleComplete(task.id)}
                  className={`cursor-pointer w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all duration-200 flex-shrink-0 ${task.completed
                    ? 'bg-gray-700 border-gray-700 text-white scale-100'
                    : 'bg-white border-gray-300 hover:border-gray-400'
                    }`}
                >
                  {task.completed && (
                    <svg className="w-3 h-3 fill-current" viewBox="0 0 20 20">
                      <path d="M0 11l2-2 5 5L18 3l2 2L7 18z" />
                    </svg>
                  )}
                </div>
                {editingTaskId === task.id ? (
                  <input
                    type="text"
                    value={editingText}
                    onChange={(e) => setEditingText(e.target.value)}
                    onBlur={() => saveTask(task.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        saveTask(task.id);
                      } else if (e.key === 'Escape') {
                        cancelEdit();
                      }
                    }}
                    className="flex-1 px-2 py-0.5 border border-gray-400 rounded focus:outline-none text-gray-700"
                    autoFocus
                  />
                ) : (
                  <span
                    className={`${task.completed ? 'line-through text-gray-400' : 'text-gray-700'}select-none flex-1`}
                  >
                    {task.text}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1">
                {editingTaskId !== task.id && (
                  <button
                    onClick={() => startEdit(task.id, task.text)}
                    className="text-gray-500 hover:text-gray-700 p-1 cursor-pointer"
                    title="Edit task"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                )}
                <button onClick={() => handleDelete(task.id)} className="text-gray-500 hover:text-red-600 text-2xl font-medium px-2 cursor-pointer">x</button>
              </div>
            </div>
          ))}
        </div>
        <div className="flex justify-between items-center">
          <span>Remaining: {tasks.filter((task) => !task.completed).length}</span>
          {deletedTask && (
            <span className="text-sm text-gray-500">Last deleted: {deletedTask.text}</span>
          )}
        </div>
      </div>
    </div>
  )
}

export default App
