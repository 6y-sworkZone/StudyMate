import React, { useEffect, useRef, useState } from 'react';
import type { Task } from '../types/task';
import TaskCard from './TaskCard';
import { getTasksByPage } from '../utils/storage';

interface TaskListProps {
  tasks: Task[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

const TaskList: React.FC<TaskListProps> = ({ tasks, onToggle, onDelete }) => {
  const [displayTasks, setDisplayTasks] = useState<Task[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const loaderRef = useRef<HTMLDivElement>(null);

  const pageSize = 10;

  useEffect(() => {
    setPage(1);
    const { tasks: initialTasks, hasMore: more } = getTasksByPage(1, pageSize);
    setDisplayTasks(initialTasks);
    setHasMore(more);
  }, [tasks]);

  useEffect(() => {
    if (page > 1) {
      setLoading(true);
      setTimeout(() => {
        const { tasks: newTasks, hasMore: more } = getTasksByPage(page, pageSize);
        setDisplayTasks(prev => [...prev, ...newTasks.slice((page - 1) * pageSize)]);
        setHasMore(more);
        setLoading(false);
      }, 300);
    }
  }, [page]);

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
    </div>
  );
};

export default TaskList;
