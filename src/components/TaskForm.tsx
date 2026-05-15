import { useState, useEffect } from 'react';
import type { Task, Priority } from '../types/task';

interface FormErrors {
  name?: string;
  deadline?: string;
}

interface TaskFormProps {
  onSubmit: (data: { name: string; description: string; deadline: string; type: 'homework' | 'study'; priority: Priority }) => void;
  editTask?: Task | null;
  onCancelEdit?: () => void;
}

const TaskForm: React.FC<TaskFormProps> = ({ onSubmit, editTask, onCancelEdit }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  const [type, setType] = useState<'homework' | 'study'>('homework');
  const [priority, setPriority] = useState<Priority>('medium');
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (editTask) {
      setName(editTask.name);
      setDescription(editTask.description);
      setDeadline(editTask.deadline);
      setType(editTask.type);
      setPriority(editTask.priority);
    } else {
      setName('');
      setDescription('');
      setDeadline('');
      setType('homework');
      setPriority('medium');
    }
  }, [editTask]);

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    
    if (!name.trim()) {
      newErrors.name = '任务名称不能为空';
    } else if (name.length > 100) {
      newErrors.name = '任务名称不能超过100个字符';
    }
    
    if (!deadline) {
      newErrors.deadline = '截止时间不能为空';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSubmit({ name, description, deadline, type, priority });
      if (!editTask) {
        setName('');
        setDescription('');
        setDeadline('');
        setType('homework');
        setPriority('medium');
      }
      setErrors({});
    }
  };

  const handleCancel = () => {
    setName('');
    setDescription('');
    setDeadline('');
    setType('homework');
    setPriority('medium');
    setErrors({});
    onCancelEdit?.();
  };

  const getPriorityColor = (p: Priority) => {
    switch (p) {
      case 'high': return 'bg-red-500 text-white';
      case 'medium': return 'bg-yellow-500 text-white';
      case 'low': return 'bg-green-500 text-white';
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-xl p-6 mb-8 animate-slide-in">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <span className="text-3xl">{editTask ? '✏️' : '📝'}</span>
        {editTask ? '编辑任务' : '添加新任务'}
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            任务类型
          </label>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setType('homework')}
              className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all duration-200 ${
                type === 'homework'
                  ? 'bg-blue-500 text-white shadow-md'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              📚 作业
            </button>
            <button
              type="button"
              onClick={() => setType('study')}
              className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all duration-200 ${
                type === 'study'
                  ? 'bg-green-500 text-white shadow-md'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              🎯 学习计划
            </button>
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            优先级
          </label>
          <div className="flex gap-3">
            {(['high', 'medium', 'low'] as Priority[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPriority(p)}
                className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all duration-200 ${
                  priority === p
                    ? getPriorityColor(p) + ' shadow-md'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {p === 'high' ? '🔴 高' : p === 'medium' ? '🟡 中' : '🟢 低'}
              </button>
            ))}
          </div>
        </div>
      </div>
      
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          任务名称 <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (errors.name) setErrors({ ...errors, name: undefined });
          }}
          placeholder="输入任务名称..."
          className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-200 ${
            errors.name ? 'border-red-400 bg-red-50' : 'border-gray-200'
          }`}
        />
        {errors.name && (
          <p className="text-red-500 text-sm mt-1 animate-fade-in">{errors.name}</p>
        )}
      </div>
      
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          截止时间 <span className="text-red-500">*</span>
        </label>
        <input
          type="datetime-local"
          value={deadline}
          onChange={(e) => {
            setDeadline(e.target.value);
            if (errors.deadline) setErrors({ ...errors, deadline: undefined });
          }}
          className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-200 ${
            errors.deadline ? 'border-red-400 bg-red-50' : 'border-gray-200'
          }`}
        />
        {errors.deadline && (
          <p className="text-red-500 text-sm mt-1 animate-fade-in">{errors.deadline}</p>
        )}
      </div>
      
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          任务描述
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="输入任务描述（可选）..."
          rows={3}
          className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-200 resize-none"
        />
      </div>
      
      <div className="flex gap-3">
        <button
          type="submit"
          className="flex-1 py-3 px-6 bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-bold rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 active:scale-98"
        >
          {editTask ? '💾 保存修改' : '✨ 添加任务'}
        </button>
        {editTask && (
          <button
            type="button"
            onClick={handleCancel}
            className="py-3 px-6 bg-gray-200 text-gray-700 font-bold rounded-lg shadow hover:bg-gray-300 transition-all duration-200"
          >
            取消
          </button>
        )}
      </div>
    </form>
  );
};

export default TaskForm;
