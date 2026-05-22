'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Legend
} from 'recharts';
import { Users, BookOpen, TrendingUp, Award, Activity, CheckCircle } from 'lucide-react';
import { formatDate } from '@/lib/utils';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const COLORS = ['#f97316', '#3b82f6', '#22c55e', '#a855f7', '#f59e0b', '#06b6d4'];

export default function AdminAnalyticsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/analytics/dashboard').then(({ data }) => {
      if (data.success) setData(data);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="space-y-6">
      {[1, 2, 3].map(i => (
        <div key={i} className="h-64 bg-muted rounded-2xl shimmer" />
      ))}
    </div>
  );

  const completionPieData = [
    { name: 'Completed', value: data?.completedCourses || 0 },
    { name: 'In Progress', value: Math.max(0, (data?.totalEnrollments || 0) - (data?.completedCourses || 0)) },
  ];

  const STATS = [
    { icon: Users, label: 'Total Students', value: data?.totalStudents ?? 0, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { icon: BookOpen, label: 'Total Courses', value: data?.totalCourses ?? 0, color: 'text-orange-500', bg: 'bg-orange-500/10' },
    { icon: CheckCircle, label: 'Courses Completed', value: data?.completedCourses ?? 0, color: 'text-green-500', bg: 'bg-green-500/10' },
    { icon: Activity, label: 'Total Enrollments', value: data?.totalEnrollments ?? 0, color: 'text-purple-500', bg: 'bg-purple-500/10' },
    { icon: Award, label: 'Completion Rate', value: `${data?.completionRate ?? 0}%`, color: 'text-teal-500', bg: 'bg-teal-500/10' },
    { icon: TrendingUp, label: 'Recent Logs', value: (data?.recentActivity || []).length, color: 'text-pink-500', bg: 'bg-pink-500/10' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-2xl font-bold">Platform Analytics</h1>
        <p className="text-muted-foreground text-sm mt-1">Comprehensive insights into platform usage and performance</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {STATS.map(({ icon: Icon, label, value, color, bg }) => (
          <div key={label} className="stat-card">
            <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center`}>
              <Icon className={`w-5 h-5 ${color}`} />
            </div>
            <div>
              <p className="text-2xl font-bold">{value ?? 0}</p>
              <p className="text-xs text-muted-foreground leading-tight">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Enrollment vs Completion Chart */}
      <div className="bg-card border border-border rounded-2xl p-5">
        <h3 className="font-semibold mb-4">Enrollment vs Completion</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={[
            { label: 'Total Enrolled', count: data?.totalEnrollments ?? 0 },
            { label: 'Completed', count: data?.completedCourses ?? 0 },
            { label: 'Students', count: data?.totalStudents ?? 0 },
            { label: 'Courses', count: data?.totalCourses ?? 0 },
          ]}>
            <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
            <XAxis dataKey="label" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="count" radius={[4, 4, 0, 0]} fill="#f97316" name="Count" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Completion Pie */}
        <div className="bg-card border border-border rounded-2xl p-5">
          <h3 className="font-semibold mb-3">Course Completion</h3>
          <div className="flex items-center gap-4">
            <ResponsiveContainer width={120} height={120}>
              <PieChart>
                <Pie data={completionPieData} cx="50%" cy="50%" innerRadius={30} outerRadius={50} dataKey="value">
                  {completionPieData.map((_, i) => (
                    <Cell key={i} fill={i === 0 ? '#22c55e' : '#f97316'} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <span className="w-3 h-3 bg-green-500 rounded-full inline-block" />
                <span>Completed: <strong>{completionPieData[0].value}</strong></span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <span className="w-3 h-3 bg-orange-500 rounded-full inline-block" />
                <span>In Progress: <strong>{completionPieData[1].value}</strong></span>
              </div>
              <div className="text-xs text-muted-foreground">
                Rate: <strong>{data?.completionRate ?? 0}%</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Platform Summary */}
        <div className="bg-card border border-border rounded-2xl p-5">
          <h3 className="font-semibold mb-4">Platform Summary</h3>
          <div className="space-y-3 pt-1">
            {[
              { label: 'Total Students', value: data?.totalStudents ?? 0, color: 'bg-blue-500' },
              { label: 'Total Courses', value: data?.totalCourses ?? 0, color: 'bg-orange-500' },
              { label: 'Total Enrollments', value: data?.totalEnrollments ?? 0, color: 'bg-purple-500' },
              { label: 'Completions', value: data?.completedCourses ?? 0, color: 'bg-green-500' },
            ].map(({ label, value, color }) => (
              <div key={label}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-muted-foreground">{label}</span>
                  <span className="font-semibold">{value}</span>
                </div>
                <div className="w-full h-2 bg-muted rounded-full">
                  <div className={`h-2 rounded-full ${color}`} style={{ width: `${Math.min(100, value * 10)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity Table */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-border">
          <h3 className="font-semibold">Recent Platform Activity</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left px-5 py-3 font-medium text-muted-foreground">Student</th>
                <th className="text-left px-5 py-3 font-medium text-muted-foreground">Action</th>
                <th className="text-left px-5 py-3 font-medium text-muted-foreground">Date</th>
              </tr>
            </thead>
            <tbody>
              {(data?.recentActivity || []).map((log: any, i: number) => (
                <tr key={log._id} className={i % 2 === 0 ? '' : 'bg-muted/20'}>
                  <td className="px-5 py-3">
                    <p className="font-medium">{log.studentId?.name || 'Unknown'}</p>
                    <p className="text-xs text-muted-foreground">{log.studentId?.email}</p>
                  </td>
                  <td className="px-5 py-3 capitalize text-muted-foreground">
                    {log.action.replace(/_/g, ' ')}
                  </td>
                  <td className="px-5 py-3 text-muted-foreground">{formatDate(log.date)}</td>
                </tr>
              ))}
              {(!data?.recentActivity || data.recentActivity.length === 0) && (
                <tr>
                  <td colSpan={3} className="px-5 py-8 text-center text-muted-foreground">No activity data</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
