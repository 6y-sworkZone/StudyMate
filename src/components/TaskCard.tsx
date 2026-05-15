import type { Task } from '../types/task';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface TaskCardProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (task: Task) => void;
  isDark: boolean;
}

const TaskCard: React.FC<TaskCardProps> = ({ task, onToggle, onDelete, onEdit, isDark }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 50 : 'auto',
  };

  const formatDeadline = (deadline: string) => {
    const date = new Date(deadline);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const isOverdue = !task.completed && new Date(task.deadline) < new Date();
  const isUrgent = !task.completed && 
    new Date(task.deadline).getTime() - new Date().getTime() < 24 * 60 * 60 * 1000;

  const getTypeLabel = () => {
    return task.type === 'homework' ? '📚 作业' : '🎯 学习计划';
  };

  const getTypeColor = () => {
    return task.type === 'homework' 
      ? 'bg-blue-100 text-blue-700 border-blue-200' 
      : 'bg-green-100 text-green-700 border-green-200';
  };

  const getPriorityLabel = () => {
    switch (task.priority) {
      case 'high': return '🔴 高';
      case 'medium': return '🟡 中';
      case 'low': return '🟢 低';
    }
  };

  const getPriorityColor = () => {
    switch (task.priority) {
      case 'high': return 'bg-red-100 text-red-700 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-700 border-green-200';
    }
  };

  const getTagColor = (index: number) => {
    const colors = [
      'bg-purple-100 text-purple-700',
      'bg-blue-100 text-blue-700',
      'bg-green-100 text-green-700',
      'bg-yellow-100 text-yellow-700',
      'bg-pink-100 text-pink-700',
      'bg-cyan-100 text-cyan-700',
    ];
    return colors[index % colors.length];
  };

  if (task.completed) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className={`${isDark ? 'bg-gray-700' : 'bg-gray-100'} rounded-xl p-5 mb-4 opacity-60 transition-all duration-300 hover:opacity-70`}
      >
        <div className="flex items-start gap-4">
          <div {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing mt-1">
            <span className="text-gray-400">⋮⋮</span>
          </div>
          <button
            onClick={() => onToggle(task.id)}
            className="mt-1 w-6 h-6 rounded-full bg-green-500 flex items-center justify-center text-white text-sm flex-shrink-0"
          >
            ✓
          </button>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className={`text-xs px-2 py-1 rounded-full border ${getTypeColor()}`}>
                {getTypeLabel()}
              </span>
              <span className={`text-xs px-2 py-1 rounded-full border ${getPriorityColor()}`}>
                {getPriorityLabel()}
              </span>
              {task.tags && task.tags.length > 0 && task.tags.map((tag, index) => (
                <span key={index} className={`text-xs px-2 py-1 rounded-full ${getTagColor(index)}`}>
                  {tag}
                </span>
              ))}
            </div>
            <h3 className={`text-lg font-semibold ${isDark ? 'text-gray-300' : 'text-gray-500'} line-through mb-2`}>
              {task.name}
            </h3>
            {task.description && (
              <p className={`${isDark ? 'text-gray-400' : 'text-gray-400'} text-sm mb-3 line-through`}>
                {task.description}
              </p>
            )}
            <div className="flex items-center justify-between">
              <span className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-400'}`}>
                📅 {formatDeadline(task.deadline)}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => onEdit(task)}
                  className={`${isDark ? 'text-gray-400 hover:text-blue-400' : 'text-gray-400 hover:text-blue-500'} transition-colors text-sm`}
                >
                  ✏️ 编辑
                </button>
                <button
                  onClick={() => onDelete(task.id)}
                  className={`${isDark ? 'text-gray-400 hover:text-red-400' : 'text-gray-400 hover:text-red-500'} transition-colors text-sm`}
                >
                  🗑️ 删除
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`rounded-xl p-5 mb-4 shadow-lg transition-all duration-300 hover:shadow-xl animate-slide-in cursor-pointer ${
        isOverdue 
          ? `${isDark ? 'bg-red-900/30 border-red-700' : 'bg-gradient-to-r from-red-50 to-orange-50 border-red-300'} border-2` 
          : isUrgent 
            ? `${isDark ? 'bg-yellow-900/30 border-yellow-700' : 'bg-gradient-to-r from-yellow-50 to-amber-50 border-yellow-300'} border-2` 
            : isDark ? 'bg-gray-800 border-2 border-transparent' : 'bg-white border-2 border-transparent'
      } ${isDragging ? 'shadow-2xl scale-102' : ''}`}
      onClick={() => onEdit(task)}
    >
      <div className="flex items-start gap-4" onClick={(e) => e.stopPropagation()}>
        <div {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing mt-1">
          <span className={isDark ? 'text-gray-500' : 'text-gray-300'}>⋮⋮</span>
        </div>
        <button
          onClick={() => onToggle(task.id)}
          className="mt-1 w-6 h-6 rounded-full border-2 border-gray-300 hover:border-green-500 hover:bg-green-50 flex items-center justify-center transition-all duration-200 flex-shrink-0"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className={`text-xs px-2 py-1 rounded-full border ${getTypeColor()}`}>
              {getTypeLabel()}
            </span>
            <span className={`text-xs px-2 py-1 rounded-full border ${getPriorityColor()}`}>
              {getPriorityLabel()}
            </span>
            {task.tags && task.tags.length > 0 && task.tags.map((tag, index) => (
              <span key={index} className={`text-xs px-2 py-1 rounded-full ${getTagColor(index)}`}>
                {tag}
              </span>
            ))}
            {isOverdue && (
              <span className="text-xs px-2 py-1 rounded-full bg-red-500 text-white animate-pulse-custom">
                ⚠️ 已逾期
              </span>
            )}
            {isUrgent && !isOverdue && (
              <span className="text-xs px-2 py-1 rounded-full bg-yellow-500 text-white">
                🔥 即将到期
              </span>
            )}
          </div>
          <h3 className={`text-lg font-bold mb-2 ${
            isOverdue 
              ? isDark ? 'text-red-400' : 'text-red-700' 
              : isUrgent 
                ? isDark ? 'text-yellow-400' : 'text-amber-700' 
                : isDark ? 'text-white' : 'text-gray-800'
          }`}>
            {task.name}
          </h3>
          {task.description && (
            <p className={`${isDark ? 'text-gray-300' : 'text-gray-600'} text-sm mb-3`}>
              {task.description}
            </p>
          )}
          <div className="flex items-center justify-between">
            <span className={`text-sm font-medium ${
              isOverdue 
                ? isDark ? 'text-red-400' : 'text-red-600' 
                : isUrgent 
                  ? isDark ? 'text-yellow-400' : 'text-amber-600' 
                  : isDark ? 'text-gray-400' : 'text-gray-500'
            }`}>
              📅 {formatDeadline(task.deadline)}
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => onEdit(task)}
                className={`${isDark ? 'text-gray-400 hover:text-blue-400' : 'text-gray-400 hover:text-blue-500'} transition-colors text-sm`}
              >
                ✏️ 编辑
              </button>
              <button
                onClick={() => onDelete(task.id)}
                className={`${isDark ? 'text-gray-400 hover:text-red-400' : 'text-gray-400 hover:text-red-500'} transition-colors text-sm`}
              >
                🗑️ 删除
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
