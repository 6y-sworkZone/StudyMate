import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import type { Task } from '../types/task';

interface DashboardProps {
  tasks: Task[];
  isDark: boolean;
}

const Dashboard: React.FC<DashboardProps> = ({ tasks, isDark }) => {
  const weekData = useMemo(() => {
    const days: { [key: string]: number } = {};
    const dayNames = ['日', '一', '二', '三', '四', '五', '六'];
    const today = new Date();

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dayKey = date.toISOString().split('T')[0];
      days[dayKey] = 0;
    }

    tasks.forEach(task => {
      if (task.completed) {
        const completedDate = new Date(task.createdAt).toISOString().split('T')[0];
        if (days.hasOwnProperty(completedDate)) {
          days[completedDate]++;
        }
      }
    });

    return Object.entries(days).map(([date, count]) => {
      const dayName = `周${dayNames[new Date(date).getDay()]}`;
      return { name: dayName, 完成数: count };
    });
  }, [tasks]);

  const typeData = useMemo(() => {
    const homework = tasks.filter(t => t.type === 'homework').length;
    const study = tasks.filter(t => t.type === 'study').length;

    return [
      { name: '作业', value: homework, color: '#3B82F6' },
      { name: '学习计划', value: study, color: '#10B981' },
    ].filter(d => d.value > 0);
  }, [tasks]);

  const priorityData = useMemo(() => {
    const high = tasks.filter(t => t.priority === 'high').length;
    const medium = tasks.filter(t => t.priority === 'medium').length;
    const low = tasks.filter(t => t.priority === 'low').length;

    return [
      { name: '高优先级', value: high, color: '#EF4444' },
      { name: '中优先级', value: medium, color: '#F59E0B' },
      { name: '低优先级', value: low, color: '#10B981' },
    ].filter(d => d.value > 0);
  }, [tasks]);

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.completed).length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const textColor = isDark ? 'text-white' : 'text-gray-800';
  const subTextColor = isDark ? 'text-white/70' : 'text-gray-600';
  const bgColor = isDark ? 'bg-gray-800' : 'bg-white';
  const gridColor = isDark ? '#374151' : '#E5E7EB';
  const tickColor = isDark ? '#9CA3AF' : '#6B7280';

  return (
    <div className={`${bgColor} rounded-2xl shadow-xl p-6 mb-8`}>
      <h2 className={`text-2xl font-bold ${textColor} mb-6 flex items-center gap-2`}>
        <span className="text-3xl">📊</span>
        数据统计
      </h2>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className={`${isDark ? 'bg-gray-700' : 'bg-purple-50'} rounded-xl p-4 text-center`}>
          <div className={`text-3xl font-bold ${textColor}`}>{totalTasks}</div>
          <div className={`text-sm ${subTextColor}`}>总任务数</div>
        </div>
        <div className={`${isDark ? 'bg-gray-700' : 'bg-green-50'} rounded-xl p-4 text-center`}>
          <div className={`text-3xl font-bold ${textColor}`}>{completedTasks}</div>
          <div className={`text-sm ${subTextColor}`}>已完成</div>
        </div>
        <div className={`${isDark ? 'bg-gray-700' : 'bg-orange-50'} rounded-xl p-4 text-center`}>
          <div className={`text-3xl font-bold ${textColor}`}>{totalTasks - completedTasks}</div>
          <div className={`text-sm ${subTextColor}`}>待完成</div>
        </div>
        <div className={`${isDark ? 'bg-gray-700' : 'bg-blue-50'} rounded-xl p-4 text-center`}>
          <div className={`text-3xl font-bold ${textColor}`}>{completionRate}%</div>
          <div className={`text-sm ${subTextColor}`}>完成率</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <h3 className={`text-lg font-semibold ${textColor} mb-4`}>📈 本周每日完成量</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekData}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="name" tick={{ fill: tickColor, fontSize: 12 }} />
                <YAxis tick={{ fill: tickColor, fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? '#1F2937' : '#FFFFFF',
                    border: `1px solid ${gridColor}`,
                    borderRadius: '8px',
                    color: isDark ? '#FFFFFF' : '#000000',
                  }}
                />
                <Bar dataKey="完成数" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div>
          <h3 className={`text-lg font-semibold ${textColor} mb-4`}>🥧 任务类型分布</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={typeData}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                  labelLine={{ stroke: tickColor }}
                >
                  {typeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? '#1F2937' : '#FFFFFF',
                    border: `1px solid ${gridColor}`,
                    borderRadius: '8px',
                    color: isDark ? '#FFFFFF' : '#000000',
                  }}
                />
                <Legend
                  wrapperStyle={{ color: isDark ? '#FFFFFF' : '#000000' }}
                  formatter={(value) => <span style={{ color: tickColor }}>{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {priorityData.length > 0 && (
        <div className="mt-6">
          <h3 className={`text-lg font-semibold ${textColor} mb-4`}>🎯 优先级分布</h3>
          <div className="flex gap-4 flex-wrap">
            {priorityData.map((item, index) => (
              <div
                key={index}
                className="flex items-center gap-2 px-4 py-2 rounded-lg"
                style={{ backgroundColor: `${item.color}20` }}
              >
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className={textColor}>{item.name}: {item.value}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
