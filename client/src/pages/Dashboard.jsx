import { useEffect, useState } from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import axios from 'axios';

export default function Dashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  const [masteryData, setMasteryData] = useState(null);
  const [predictionData, setPredictionData] = useState(null);
  const [weakTopics, setWeakTopics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const [dashboardRes, masteryRes, predictionRes, weakRes] = await Promise.all([
          axios.get('/api/dashboard'),
          axios.get('/api/mastery'),
          axios.get('/api/prediction'),
          axios.get('/api/weak-topics'),
        ]);

        setDashboardData(dashboardRes.data);
        setMasteryData(masteryRes.data);
        setPredictionData(predictionRes.data);
        setWeakTopics(weakRes.data);
      } catch (err) {
        setError('Failed to load dashboard data. Please try again later.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-lg text-slate-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="bg-white p-8 rounded-lg shadow-lg">
          <div className="text-lg text-red-600 font-semibold mb-2">Error</div>
          <p className="text-slate-600">{error}</p>
        </div>
      </div>
    );
  }

  const getTopicColor = (status) => {
    switch (status) {
      case 'focus':
        return 'bg-red-50 border-l-4 border-red-500';
      case 'revision':
        return 'bg-yellow-50 border-l-4 border-yellow-500';
      case 'strong':
        return 'bg-green-50 border-l-4 border-green-500';
      default:
        return 'bg-slate-50 border-l-4 border-slate-500';
    }
  };

  const getStatusBadge = (status) => {
    const badgeConfig = {
      focus: { bg: 'bg-red-100', text: 'text-red-700', label: 'FOCUS REQUIRED' },
      revision: { bg: 'bg-yellow-100', text: 'text-yellow-700', label: 'NEEDS REVISION' },
      strong: { bg: 'bg-green-100', text: 'text-green-700', label: 'STRONG' },
      default: { bg: 'bg-slate-100', text: 'text-slate-700', label: 'STANDARD' },
    };

    const config = badgeConfig[status] || badgeConfig.default;
    return (
      <span className={`text-xs font-semibold ${config.bg} ${config.text} px-3 py-1 rounded-full`}>
        {config.label}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Learning Dashboard</h1>
          <p className="text-slate-600">Track your progress and improve your learning outcomes</p>
        </div>

        {/* Prediction Card */}
        {predictionData && (
          <div className="bg-white rounded-lg shadow-md p-8 mb-8 border-t-4 border-blue-500 hover:shadow-lg transition-shadow">
            <h2 className="text-2xl font-bold text-slate-800 mb-6">Predicted Exam Score</h2>
            <div className="flex flex-col md:flex-row items-center justify-between">
              <div className="text-center md:text-left mb-6 md:mb-0">
                <div className="text-7xl font-bold text-blue-600 mb-2">
                  {predictionData.score || 0}%
                </div>
                <p className="text-slate-600">Based on your current performance</p>
              </div>
              <div className="flex-1 md:ml-12">
                <div className="mb-6">
                  <p className="text-slate-600 mb-2">Confidence Level</p>
                  <div className="flex items-center">
                    <div className="flex-1 bg-slate-200 rounded-full h-3 mr-4">
                      <div
                        className="bg-blue-600 h-3 rounded-full transition-all"
                        style={{ width: `${predictionData.confidence || 0}%` }}
                      ></div>
                    </div>
                    <span className="font-semibold text-blue-600">{predictionData.confidence || 0}%</span>
                  </div>
                </div>
                <div>
                  <p className="text-slate-600 mb-2">Recommendation</p>
                  <p className="font-semibold text-blue-600 text-lg">{predictionData.recommendation || 'Keep up the good work!'}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Daily Study Time */}
          {dashboardData?.dailyStudyTime && (
            <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
              <h2 className="text-xl font-bold text-slate-800 mb-4">Daily Study Time (Last 7 Days)</h2>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={dashboardData.dailyStudyTime}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="day" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                    formatter={(value) => `${value} hours`}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="hours"
                    name="Study Hours"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    dot={{ fill: '#3b82f6', r: 5 }}
                    activeDot={{ r: 7 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Study Time per Subject */}
          {dashboardData?.subjectStudyTime && (
            <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
              <h2 className="text-xl font-bold text-slate-800 mb-4">Study Time Per Subject</h2>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={dashboardData.subjectStudyTime}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="subject" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                    formatter={(value) => `${value} hours`}
                  />
                  <Legend />
                  <Bar dataKey="hours" name="Hours" fill="#10b981" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Mastery Per Topic */}
          {masteryData?.topics && (
            <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
              <h2 className="text-xl font-bold text-slate-800 mb-4">Topic Mastery Levels</h2>
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={masteryData.topics}>
                  <PolarGrid stroke="#e2e8f0" />
                  <PolarAngleAxis dataKey="topic" stroke="#64748b" />
                  <PolarRadiusAxis stroke="#94a3b8" />
                  <Radar 
                    name="Mastery %" 
                    dataKey="mastery" 
                    stroke="#8b5cf6" 
                    fill="#8b5cf6" 
                    fillOpacity={0.6}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                    formatter={(value) => `${value}%`}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Weak Topics Panel */}
          {weakTopics && (
            <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
              <h2 className="text-xl font-bold text-slate-800 mb-4">Topics Needing Attention</h2>
              <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                {weakTopics && weakTopics.length > 0 ? (
                  weakTopics.map((topic, idx) => (
                    <div
                      key={idx}
                      className={`p-4 rounded-lg ${getTopicColor(topic.status)} hover:shadow-sm transition-shadow`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold text-slate-800">{topic.name}</h3>
                        {getStatusBadge(topic.status)}
                      </div>
                      <p className="text-sm text-slate-600 mb-3">{topic.description}</p>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-slate-600">Mastery</span>
                          <span className="text-xs font-semibold text-slate-700">{topic.mastery}%</span>
                        </div>
                        <div className="w-full bg-slate-300 rounded-full h-2 overflow-hidden">
                          <div
                            className={`h-2 rounded-full transition-all ${
                              topic.status === 'focus'
                                ? 'bg-red-500'
                                : topic.status === 'revision'
                                ? 'bg-yellow-500'
                                : 'bg-green-500'
                            }`}
                            style={{ width: `${topic.mastery}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12">
                    <p className="text-slate-600 font-semibold mb-2">🎉 Excellent Progress!</p>
                    <p className="text-slate-500 text-sm">No weak topics identified. Keep up the great work!</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow-md p-4 text-center">
            <p className="text-slate-600 text-sm mb-2">Total Study Hours</p>
            <p className="text-2xl font-bold text-blue-600">{dashboardData?.totalHours || 0}</p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-4 text-center">
            <p className="text-slate-600 text-sm mb-2">Subjects</p>
            <p className="text-2xl font-bold text-green-600">{dashboardData?.subjectCount || 0}</p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-4 text-center">
            <p className="text-slate-600 text-sm mb-2">Avg. Mastery</p>
            <p className="text-2xl font-bold text-purple-600">{masteryData?.avgMastery || 0}%</p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-4 text-center">
            <p className="text-slate-600 text-sm mb-2">Study Streak</p>
            <p className="text-2xl font-bold text-orange-600">{dashboardData?.streak || 0} days</p>
          </div>
        </div>
      </div>
    </div>
  );
}
