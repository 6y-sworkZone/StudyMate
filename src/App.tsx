import { useState, useEffect } from 'react';
import TaskForm from './components/TaskForm';
import TaskList from './components/TaskList';
import Toast from './components/Toast';
import Dashboard from './components/Dashboard';
import type { Task, Priority } from './types/task';
import { getTasks, addTask, updateTask, deleteTask, getTheme, saveTheme, saveTasks } from './utils/storage';

type ToastType = 'success' | 'error' | 'info';

function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' as ToastType });
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setTasks(getTasks());
    setIsDark(getTheme() === 'dark');
  }, []);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    saveTheme(isDark ? 'dark' : 'light');
  }, [isDark]);

  const showToast = (message: string, type: ToastType = 'success') => {
    setToast({ visible: true, message, type });
  };

  const hideToast = () => {
    setToast(prev => ({ ...prev, visible: false }));
  };

  const handleAddTask = (data: { name: string; description: string; deadline: string; type: 'homework' | 'study'; priority: Priority; tags: string[] }) => {
    const newTask = addTask(data);
    setTasks(prev => [newTask, ...prev.filter(t => t.id !== newTask.id)]);
    showToast('任务添加成功！🎉');
  };

  const handleUpdateTask = (data: { name: string; description: string; deadline: string; type: 'homework' | 'study'; priority: Priority; tags: string[] }) => {
    if (editingTask) {
      const updated = updateTask(editingTask.id, data);
      if (updated) {
        setTasks(prev => prev.map(t => t.id === editingTask.id ? updated : t));
        setEditingTask(null);
        showToast('任务修改成功！💾');
      }
    }
  };

  const handleSubmitTask = (data: { name: string; description: string; deadline: string; type: 'homework' | 'study'; priority: Priority; tags: string[] }) => {
    if (editingTask) {
      handleUpdateTask(data);
    } else {
      handleAddTask(data);
    }
  };

  const handleToggleTask = (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (task) {
      const updated = updateTask(id, { completed: !task.completed });
      if (updated) {
        setTasks(prev => prev.map(t => t.id === id ? updated : t));
        showToast(updated.completed ? '任务已完成！👏' : '任务已恢复');
      }
    }
  };

  const handleDeleteTask = (id: string) => {
    if (deleteTask(id)) {
      setTasks(prev => prev.filter(t => t.id !== id));
      if (editingTask?.id === id) {
        setEditingTask(null);
      }
      showToast('任务已删除', 'info');
    }
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingTask(null);
  };

  const handleReorder = (reorderedTasks: Task[]) => {
    const taskMap = new Map(tasks.map(t => [t.id, t]));
    reorderedTasks.forEach(t => {
      if (taskMap.has(t.id)) {
        taskMap.set(t.id, t);
      }
    });
    const newTasks = Array.from(taskMap.values());
    setTasks(newTasks);
    saveTasks(newTasks);
  };

  const pendingCount = tasks.filter(t => !t.completed).length;
  const completedCount = tasks.filter(t => t.completed).length;

  return (
    <div className={`min-h-screen py-8 px-4 transition-all duration-300 ${
      isDark 
        ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900' 
        : 'bg-gradient-to-br from-purple-600 via-blue-600 to-blue-700'
    }`}>
      <div className="max-w-3xl mx-auto">
        <header className="text-center mb-10">
          <div className="flex items-center justify-center gap-4 mb-4">
            <h1 className={`text-4xl md:text-5xl font-bold text-white flex items-center gap-3`}>
              <span className="text-5xl">📚</span>
              StudyMate
            </h1>
            <button
              onClick={() => setIsDark(!isDark)}
              className="p-3 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-sm transition-all duration-300 text-white text-2xl"
              title={isDark ? '切换到亮色模式' : '切换到暗色模式'}
            >
              {isDark ? '☀️' : '🌙'}
            </button>
          </div>
          <p className="text-white/80 text-lg">你的专属学习计划与作业管理助手</p>
          
          <div className="flex justify-center gap-6 mt-6 flex-wrap">
            <div className="bg-white/20 backdrop-blur-sm rounded-xl px-6 py-3 text-center min-w-24">
              <div className="text-3xl font-bold text-white">{pendingCount}</div>
              <div className="text-white/80 text-sm">待完成</div>
            </div>
            <div className="bg-white/20 backdrop-blur-sm rounded-xl px-6 py-3 text-center min-w-24">
              <div className="text-3xl font-bold text-white">{completedCount}</div>
              <div className="text-white/80 text-sm">已完成</div>
            </div>
            <div className="bg-white/20 backdrop-blur-sm rounded-xl px-6 py-3 text-center min-w-24">
              <div className="text-3xl font-bold text-white">
                {tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0}%
              </div>
              <div className="text-white/80 text-sm">完成率</div>
            </div>
          </div>
        </header>

        {tasks.length > 0 && (
          <Dashboard tasks={tasks} isDark={isDark} />
        )}

        <TaskForm 
          onSubmit={handleSubmitTask} 
          editTask={editingTask}
          onCancelEdit={handleCancelEdit}
          isDark={isDark}
        />

        <TaskList
          tasks={tasks}
          onToggle={handleToggleTask}
          onDelete={handleDeleteTask}
          onEdit={handleEditTask}
          onReorder={handleReorder}
          isDark={isDark}
        />

        <footer className="text-center mt-12 text-white/60 text-sm">
          <p>💡 数据自动保存在浏览器本地，刷新页面不会丢失 | 点击任务卡片可编辑 | 拖拽左侧手柄调整顺序</p>
        </footer>
      </div>

      <Toast
        message={toast.message}
        type={toast.type}
        visible={toast.visible}
        onClose={hideToast}
      />
    </div>
  );
}

export default App;
