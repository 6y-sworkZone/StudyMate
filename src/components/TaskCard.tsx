import type { Task } from '../types/task';

interface TaskCardProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (task: Task) => void;
}

const TaskCard: React.FC<TaskCardProps> = ({ task, onToggle, onDelete, onEdit }) => {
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
      case 'high': return '🔴 高优先级';
      case 'medium': return '🟡 中优先级';
      case 'low': return '🟢 低优先级';
    }
  };

  const getPriorityColor = () => {
    switch (task.priority) {
      case 'high': return 'bg-red-100 text-red-700 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-700 border-green-200';
    }
  };

  if (task.completed) {
    return (
      <div className="bg-gray-100 rounded-xl p-5 mb-4 opacity-60 grayscale transition-all duration-300 hover:opacity-70 hover:grayscale-0">
        <div className="flex items-start gap-4">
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
              <span className="text-xs text-gray-500">已完成</span>
            </div>
            <h3 className="text-lg font-semibold text-gray-500 line-through mb-2">
              {task.name}
            </h3>
            {task.description && (
              <p className="text-gray-400 text-sm mb-3 line-through">
                {task.description}
              </p>
            )}
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-400">
                📅 {formatDeadline(task.deadline)}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => onEdit(task)}
                  className="text-gray-400 hover:text-blue-500 transition-colors text-sm"
                >
                  ✏️ 编辑
                </button>
                <button
                  onClick={() => onDelete(task.id)}
                  className="text-gray-400 hover:text-red-500 transition-colors text-sm"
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
    <div className={`rounded-xl p-5 mb-4 shadow-lg transition-all duration-300 hover:shadow-xl hover:-translate-y-1 animate-slide-in cursor-pointer ${
      isOverdue 
        ? 'bg-gradient-to-r from-red-50 to-orange-50 border-2 border-red-300' 
        : isUrgent 
          ? 'bg-gradient-to-r from-yellow-50 to-amber-50 border-2 border-yellow-300' 
          : 'bg-white border-2 border-transparent'
    }`} onClick={() => onEdit(task)}>
      <div className="flex items-start gap-4" onClick={(e) => e.stopPropagation()}>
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
            isOverdue ? 'text-red-700' : isUrgent ? 'text-amber-700' : 'text-gray-800'
          }`}>
            {task.name}
          </h3>
          {task.description && (
            <p className="text-gray-600 text-sm mb-3">
              {task.description}
            </p>
          )}
          <div className="flex items-center justify-between">
            <span className={`text-sm font-medium ${
              isOverdue ? 'text-red-600' : isUrgent ? 'text-amber-600' : 'text-gray-500'
            }`}>
              📅 {formatDeadline(task.deadline)}
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => onEdit(task)}
                className="text-gray-400 hover:text-blue-500 transition-colors text-sm"
              >
                ✏️ 编辑
              </button>
              <button
                onClick={() => onDelete(task.id)}
                className="text-gray-400 hover:text-red-500 transition-colors text-sm"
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
