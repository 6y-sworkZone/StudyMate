import { useEffect, useRef, useState, useMemo } from 'react';
import type { Task, Priority } from '../types/task';
import TaskCard from './TaskCard';

type FilterType = 'all' | 'homework' | 'study';

interface TaskListProps {
  tasks: Task[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (task: Task) => void;
}

const priorityOrder: Record<Priority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

const TaskList: React.FC<TaskListProps> = ({ tasks, onToggle, onDelete, onEdit }) => {
  const [displayTasks, setDisplayTasks] = useState<Task[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const loaderRef = useRef<HTMLDivElement>(null);

  const pageSize = 10;

  const filteredTasks = useMemo(() => {
    let result = [...tasks];

    if (filterType !== 'all') {
      result = result.filter(t => t.type === filterType);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(t => 
        t.name.toLowerCase().includes(query) ||
        t.description.toLowerCase().includes(query)
      );
    }

    result.sort((a, b) => {
      if (a.completed !== b.completed) {
        return a.completed ? 1 : -1;
      }
      if (a.completed) return 0;
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });

    return result;
  }, [tasks, filterType, searchQuery]);

  useEffect(() => {
    setPage(1);
    const paginatedTasks = filteredTasks.slice(0, pageSize);
    setDisplayTasks(paginatedTasks);
    setHasMore(filteredTasks.length > pageSize);
  }, [filteredTasks]);

  useEffect(() => {
    if (page > 1) {
      setLoading(true);
      setTimeout(() => {
        const start = (page - 1) * pageSize;
        const end = start + pageSize;
        const newTasks = filteredTasks.slice(0, end);
        setDisplayTasks(newTasks);
        setHasMore(end < filteredTasks.length);
        setLoading(false);
      }, 300);
    }
  }, [page, filteredTasks]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          setPage(prev => prev + 1);
        }
      },
      { threshold: 0.1 }
    );

    if (loaderRef.current) {
      observer.observe(loaderRef.current);
    }

    return () => observer.disconnect();
  }, [hasMore, loading]);

  const pendingTasks = displayTasks.filter(t => !t.completed);
  const completedTasks = displayTasks.filter(t => t.completed);

  if (tasks.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
        <div className="text-6xl mb-4">📭</div>
        <h3 className="text-xl font-bold text-gray-700 mb-2">暂无任务</h3>
        <p className="text-gray-500">添加你的第一个学习任务吧！</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-xl p-4">
        <div className="flex flex-col md:flex-row gap-4 mb-4">
          <div className="flex-1">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索任务名称或描述..."
                className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-200"
              />
            </div>
          </div>
        </div>
        
        <div className="flex gap-2 flex-wrap">
          {(['all', 'homework', 'study'] as FilterType[]).map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                filterType === type
                  ? 'bg-purple-500 text-white shadow-md'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {type === 'all' ? '📋 全部' : type === 'homework' ? '📚 作业' : '🎯 学习计划'}
            </button>
          ))}
          <div className="ml-auto text-sm text-gray-500 flex items-center">
            共 {filteredTasks.length} 个任务
          </div>
        </div>
      </div>

      {filteredTasks.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="text-xl font-bold text-gray-700 mb-2">没有找到匹配的任务</h3>
          <p className="text-gray-500">尝试更换搜索关键词或筛选条件</p>
        </div>
      ) : (
        <>
          {pendingTasks.length > 0 && (
            <div>
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <span className="text-2xl">⏳</span>
                待完成 ({pendingTasks.length})
              </h3>
              {pendingTasks.map(task => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onToggle={onToggle}
                  onDelete={onDelete}
                  onEdit={onEdit}
                />
              ))}
            </div>
          )}

          {completedTasks.length > 0 && (
            <div>
              <h3 className="text-lg font-bold text-white/80 mb-4 flex items-center gap-2">
                <span className="text-2xl">✅</span>
                已完成 ({completedTasks.length})
              </h3>
              {completedTasks.map(task => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onToggle={onToggle}
                  onDelete={onDelete}
                  onEdit={onEdit}
                />
              ))}
            </div>
          )}

          {hasMore && (
            <div ref={loaderRef} className="text-center py-8">
              {loading ? (
                <div className="flex items-center justify-center gap-2 text-white">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>加载更多...</span>
                </div>
              ) : (
                <div className="text-white/60 text-sm">
                  滚动加载更多历史任务
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default TaskList;
