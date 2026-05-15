import type { Task, Theme } from '../types/task';

const STORAGE_KEY = 'studymate_tasks';
const THEME_KEY = 'studymate_theme';

export const getTasks = (): Task[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

export const saveTasks = (tasks: Task[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error('Failed to save tasks:', error);
  }
};

export const addTask = (task: Omit<Task, 'id' | 'createdAt' | 'completed' | 'order'>): Task => {
  const tasks = getTasks();
  const maxOrder = tasks.length > 0 ? Math.max(...tasks.map(t => t.order || 0)) : 0;
  const newTask: Task = {
    ...task,
    completed: false,
    priority: task.priority || 'medium',
    tags: task.tags || [],
    order: maxOrder + 1,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
  };
  tasks.unshift(newTask);
  saveTasks(tasks);
  return newTask;
};

export const getTheme = (): Theme => {
  try {
    return (localStorage.getItem(THEME_KEY) as Theme) || 'light';
  } catch {
    return 'light';
  }
};

export const saveTheme = (theme: Theme): void => {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch (error) {
    console.error('Failed to save theme:', error);
  }
};

export const updateTask = (id: string, updates: Partial<Task>): Task | null => {
  const tasks = getTasks();
  const index = tasks.findIndex(t => t.id === id);
  if (index === -1) return null;
  tasks[index] = { ...tasks[index], ...updates };
  saveTasks(tasks);
  return tasks[index];
};

export const deleteTask = (id: string): boolean => {
  const tasks = getTasks();
  const filteredTasks = tasks.filter(t => t.id !== id);
  if (filteredTasks.length === tasks.length) return false;
  saveTasks(filteredTasks);
  return true;
};

export const getTasksByPage = (page: number, pageSize: number = 10): { tasks: Task[]; hasMore: boolean } => {
  const allTasks = getTasks();
  const start = (page - 1) * pageSize;
  const end = start + pageSize;
  const tasks = allTasks.slice(start, end);
  const hasMore = end < allTasks.length;
  return { tasks, hasMore };
};
