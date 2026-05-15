import { useState, useEffect } from 'react';
import TaskForm from './components/TaskForm';
import TaskList from './components/TaskList';
import Toast from './components/Toast';
import type { Task, Priority } from './types/task';
import { getTasks, addTask, updateTask, deleteTask } from './utils/storage';

type ToastType = 'success' | 'error' | 'info';

function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' as ToastType });
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  useEffect(() => {
    setTasks(getTasks());
  }, []);

  const showToast = (message: string, type: ToastType = 'success') => {
    setToast({ visible: true, message, type });
  };

  const hideToast = () => {
    setToast(prev => ({ ...prev, visible: false }));
  };

  const handleAddTask = (data: { name: string; description: string; deadline: string; type: 'homework' | 'study'; priority: Priority }) => {
    const newTask = addTask(data);
    setTasks(prev => [newTask, ...prev.filter(t => t.id !== newTask.id)]);
    showToast('任务添加成功！🎉');
  };

  const handleUpdateTask = (data: { name: string; description: string; deadline: string; type: 'homework' | 'study'; priority: Priority }) => {
    if (editingTask) {
      const updated = updateTask(editingTask.id, data);
      if (updated) {
        setTasks(prev => prev.map(t => t.id === editingTask.id ? updated : t));
        setEditingTask(null);
        showToast('任务修改成功！💾');
      }
    }
  };

  const handleSubmitTask = (data: { name: string; description: string; deadline: string; type: 'homework' | 'study'; priority: Priority }) => {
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

  const pendingCount = tasks.filter(t => !t.completed).length;
  const completedCount = tasks.filter(t => t.completed).length;

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <header className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 flex items-center justify-center gap-3">
            <span className="text-5xl">📚</span>
            StudyMate
          </h1>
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

        <TaskForm 
          onSubmit={handleSubmitTask} 
          editTask={editingTask}
          onCancelEdit={handleCancelEdit}
        />

        <TaskList
          tasks={tasks}
          onToggle={handleToggleTask}
          onDelete={handleDeleteTask}
          onEdit={handleEditTask}
        />

        <footer className="text-center mt-12 text-white/60 text-sm">
          <p>💡 数据自动保存在浏览器本地，刷新页面不会丢失 | 点击任务卡片可编辑</p>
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
