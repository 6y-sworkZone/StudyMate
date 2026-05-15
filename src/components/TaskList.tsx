import { useEffect, useRef, useState, useMemo } from 'react';
import type { Task, Priority } from '../types/task';
import TaskCard from './TaskCard';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';

type FilterType = 'all' | 'homework' | 'study';

interface TaskListProps {
  tasks: Task[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (task: Task) => void;
  onReorder: (tasks: Task[]) => void;
  isDark: boolean;
}

const priorityOrder: Record<Priority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

const TaskList: React.FC<TaskListProps> = ({ tasks, onToggle, onDelete, onEdit, onReorder, isDark }) => {
  const [displayTasks, setDisplayTasks] = useState<Task[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const loaderRef = useRef<HTMLDivElement>(null);

  const pageSize = 10;

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    tasks.forEach(task => {
      task.tags?.forEach(tag => tagSet.add(tag));
    });
    return Array.from(tagSet);
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    let result = [...tasks];

    if (filterType !== 'all') {
      result = result.filter(t => t.type === filterType);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(t => 
        t.name.toLowerCase().includes(query) ||
        t.description.toLowerCase().includes(query) ||
        t.tags?.some(tag => tag.toLowerCase().includes(query))
      );
    }

    if (selectedTags.length > 0) {
      result = result.filter(t => 
        selectedTags.some(tag => t.tags?.includes(tag))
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
  }, [tasks, filterType, searchQuery, selectedTags]);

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

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = displayTasks.findIndex(t => t.id === active.id);
    const newIndex = displayTasks.findIndex(t => t.id === over.id);
    
    if (oldIndex !== -1 && newIndex !== -1) {
      const newTasks = arrayMove(displayTasks, oldIndex, newIndex);
      newTasks.forEach((task, index) => {
        task.order = index;
      });
      setDisplayTasks(newTasks);
      onReorder(newTasks);
    }
  };

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag)
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  const pendingTasks = displayTasks.filter(t => !t.completed);
  const completedTasks = displayTasks.filter(t => t.completed);

  const bgColor = isDark ? 'bg-gray-800' : 'bg-white';
  const textColor = isDark ? 'text-white' : 'text-gray-800';
  const inputBg = isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-200';
  const btnBg = isDark ? 'bg-gray-700 text-white hover:bg-gray-600' : 'bg-gray-100 text-gray-600 hover:bg-gray-200';

  if (tasks.length === 0) {
    return (
      <div className={`${bgColor} rounded-2xl shadow-xl p-12 text-center`}>
        <div className="text-6xl mb-4">📭</div>
        <h3 className={`text-xl font-bold ${textColor} mb-2`}>暂无任务</h3>
        <p className={isDark ? 'text-gray-400' : 'text-gray-500'}>添加你的第一个学习任务吧！</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className={`${bgColor} rounded-2xl shadow-xl p-4`}>
        <div className="flex flex-col md:flex-row gap-4 mb-4">
          <div className="flex-1">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索任务名称、描述或标签..."
                className={`w-full pl-10 pr-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-200 ${inputBg}`}
              />
            </div>
          </div>
        </div>
        
        <div className="flex gap-2 flex-wrap mb-3">
          {(['all', 'homework', 'study'] as FilterType[]).map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                filterType === type
                  ? 'bg-purple-500 text-white shadow-md'
                  : btnBg
              }`}
            >
              {type === 'all' ? '📋 全部' : type === 'homework' ? '📚 作业' : '🎯 学习计划'}
            </button>
          ))}
          <div className="ml-auto text-sm flex items-center gap-2">
            <span className={isDark ? 'text-gray-400' : 'text-gray-500'}>
              共 {filteredTasks.length} 个任务
            </span>
          </div>
        </div>

        {allTags.length > 0 && (
          <div className="flex flex-wrap gap-2 items-center border-t border-gray-200 pt-3">
            <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'} mr-2`}>按标签筛选：</span>
            {allTags.map((tag) => (
              <button
                key={tag}
                onClick={() => toggleTag(tag)}
                className={`px-3 py-1 text-sm rounded-full transition-all duration-200 ${
                  selectedTags.includes(tag)
                    ? 'bg-purple-500 text-white shadow-md'
                    : isDark ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {tag}
              </button>
            ))}
            {selectedTags.length > 0 && (
              <button
                onClick={() => setSelectedTags([])}
                className="text-sm text-red-500 hover:text-red-600"
              >
                清除筛选
              </button>
            )}
          </div>
        )}
      </div>

      {filteredTasks.length === 0 ? (
        <div className={`${bgColor} rounded-2xl shadow-xl p-12 text-center`}>
          <div className="text-6xl mb-4">🔍</div>
          <h3 className={`text-xl font-bold ${textColor} mb-2`}>没有找到匹配的任务</h3>
          <p className={isDark ? 'text-gray-400' : 'text-gray-500'}>尝试更换搜索关键词或筛选条件</p>
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          {pendingTasks.length > 0 && (
            <div>
              <h3 className={`text-lg font-bold ${textColor} mb-4 flex items-center gap-2`}>
                <span className="text-2xl">⏳</span>
                待完成 ({pendingTasks.length})
              </h3>
              <SortableContext items={pendingTasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
                {pendingTasks.map(task => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onToggle={onToggle}
                    onDelete={onDelete}
                    onEdit={onEdit}
                    isDark={isDark}
                  />
                ))}
              </SortableContext>
            </div>
          )}

          {completedTasks.length > 0 && (
            <div>
              <h3 className={`text-lg font-bold ${isDark ? 'text-white/80' : 'text-gray-700'} mb-4 flex items-center gap-2`}>
                <span className="text-2xl">✅</span>
                已完成 ({completedTasks.length})
              </h3>
              <SortableContext items={completedTasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
                {completedTasks.map(task => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onToggle={onToggle}
                    onDelete={onDelete}
                    onEdit={onEdit}
                    isDark={isDark}
                  />
                ))}
              </SortableContext>
            </div>
          )}

          {hasMore && (
            <div ref={loaderRef} className="text-center py-8">
              {loading ? (
                <div className={`flex items-center justify-center gap-2`}>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span className={textColor}>加载更多...</span>
                </div>
              ) : (
                <div className={`${isDark ? 'text-white/60' : 'text-gray-500'} text-sm`}>
                  滚动加载更多历史任务
                </div>
              )}
            </div>
          )}
        </DndContext>
      )}
    </div>
  );
};

export default TaskList;
