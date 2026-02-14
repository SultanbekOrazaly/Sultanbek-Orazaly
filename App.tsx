
import React, { useState, useEffect, useMemo } from 'react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  ScatterChart, Scatter, ZAxis
} from 'recharts';
import DashboardHeader from './components/DashboardHeader';
import KpiCard from './components/KpiCard';
import { generateReportData } from './data/mockData';
import { generateAIInsight } from './services/geminiService';
import { SchoolData, ReportSummary, ClusterName } from './types';

const COLORS = {
  'Лидеры': '#4f46e5',
  'Устойчивая середина': '#10b981',
  'Требующие внимания': '#ef4444'
};

const App: React.FC = () => {
  const [data] = useState(() => generateReportData());
  const [aiConclusion, setAiConclusion] = useState<string>('Загрузка анализа...');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: keyof SchoolData, direction: 'asc' | 'desc' }>({ key: 'School_Name', direction: 'asc' });

  useEffect(() => {
    generateAIInsight(data.summary).then(setAiConclusion);
  }, [data.summary]);

  const filteredAndSortedSchools = useMemo(() => {
    let result = data.schools.filter(s => 
      s.School_Name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.Region.toLowerCase().includes(searchTerm.toLowerCase())
    );

    result.sort((a, b) => {
      if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'asc' ? -1 : 1;
      if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [data.schools, searchTerm, sortConfig]);

  const requestSort = (key: keyof SchoolData) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  return (
    <div className="min-h-screen pb-12">
      <DashboardHeader />

      <main className="max-w-7xl mx-auto px-4 space-y-8">
        {/* Intro Section */}
        <div className="bg-white p-8 rounded-2xl border-l-8 border-teal-500 shadow-sm">
          <h2 className="text-xl font-bold text-slate-800 mb-3">Обзор Образовательной Сети</h2>
          <p className="text-slate-600 leading-relaxed max-w-4xl">
            Данный дашборд представляет собой комплексный анализ 182 школ региона. 
            На основе машинного обучения (кластеризация) школы разделены на три группы для выявления точек роста и лидеров. 
            Анализ базируется на квалификации педагогов и кадровом потенциале в STEM-дисциплинах.
          </p>
        </div>

        {/* KPI Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <KpiCard 
            label="Всего Школ" 
            value={data.summary.totalSchools} 
            borderColor="border-blue-500" 
          />
          <KpiCard 
            label="Средний % Высоких Категорий" 
            value={`${data.summary.avgQuality.toFixed(1)}%`} 
            subtext="Исследователи + Мастера"
            borderColor="border-green-500" 
          />
          <KpiCard 
            label="Средний % STEM Мастеров" 
            value={`${data.summary.avgStem.toFixed(1)}%`} 
            borderColor="border-purple-500" 
          />
          <KpiCard 
            label="Средняя Нагрузка" 
            value={data.summary.avgLoad.toFixed(1)} 
            subtext="Учеников на 1 педагога"
            borderColor="border-orange-500" 
          />
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Distribution Pie */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-[450px] flex flex-col">
            <h3 className="font-bold text-lg text-slate-700 mb-6 px-2">Распределение школ по кластерам</h3>
            <div className="flex-grow">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.summary.pieData}
                    innerRadius={80}
                    outerRadius={120}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {data.summary.pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                  />
                  <Legend verticalAlign="bottom" height={36}/>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <p className="text-xs text-center text-slate-400 mt-4">Сегментация на основе квалификации и STEM-потенциала</p>
          </div>

          {/* STEM vs General Bar */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-[450px] flex flex-col">
            <h3 className="font-bold text-lg text-slate-700 mb-6 px-2">Качество состава: STEM vs Общее</h3>
            <div className="flex-grow">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.summary.comparisonData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} unit="%" />
                  <Tooltip 
                    cursor={{fill: '#f8fafc'}}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                  />
                  <Legend verticalAlign="top" align="right" />
                  <Bar dataKey="total" name="Всего выс. кат." fill="#6366f1" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="stem" name="STEM мастера" fill="#ec4899" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Location Bar */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-[450px] flex flex-col">
            <h3 className="font-bold text-lg text-slate-700 mb-6 px-2">География кластеров (Город/Село)</h3>
            <div className="flex-grow">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.summary.locationData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                  <XAxis type="number" axisLine={false} tickLine={false} />
                  <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 11}} width={80} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                  />
                  <Legend />
                  <Bar dataKey="urban" name="Город" fill="#3b82f6" stackId="a" radius={[0, 4, 4, 0]} />
                  <Bar dataKey="rural" name="Село" fill="#f59e0b" stackId="a" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Scatter Load vs Quality */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-[450px] flex flex-col">
            <h3 className="font-bold text-lg text-slate-700 mb-6 px-2">Корреляция: Нагрузка vs Качество</h3>
            <div className="flex-grow">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis type="number" dataKey="x" name="Учеников" unit="" label={{ value: 'Кол-во учеников', position: 'bottom', offset: 0, fontSize: 12 }} />
                  <YAxis type="number" dataKey="y" name="Качество" unit="%" label={{ value: '% Выс. Кат.', angle: -90, position: 'insideLeft', fontSize: 12 }} />
                  <ZAxis type="number" range={[50, 400]} />
                  <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                  {Object.keys(COLORS).map(cluster => (
                    <Scatter 
                      key={cluster}
                      name={cluster} 
                      data={data.summary.scatterData.filter(d => d.cluster === cluster)} 
                      fill={COLORS[cluster as ClusterName]} 
                    />
                  ))}
                  <Legend />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Analytical Portraits */}
        <section>
          <h2 className="text-2xl font-bold text-slate-800 mb-6 px-2">Аналитический Портрет Кластеров</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {data.summary.clusterProfiles.map(profile => (
              <div key={profile.name} className={`bg-white rounded-2xl shadow-sm border-t-8 flex flex-col overflow-hidden transition-all hover:shadow-md ${
                profile.name === 'Лидеры' ? 'border-indigo-500' : profile.name === 'Устойчивая середина' ? 'border-emerald-500' : 'border-red-500'
              }`}>
                <div className={`p-5 ${
                  profile.name === 'Лидеры' ? 'bg-indigo-50' : profile.name === 'Устойчивая середина' ? 'bg-emerald-50' : 'bg-red-50'
                } border-b border-slate-100`}>
                  <h3 className="font-bold text-lg text-slate-800">{profile.name}</h3>
                  <div className="text-xs text-slate-500 uppercase font-semibold tracking-wider">Типичный профиль</div>
                </div>
                <div className="p-6 flex-grow space-y-4">
                  {[
                    { label: 'Выс. Категории', value: `${profile.avgHighCat}%` },
                    { label: 'STEM Мастера', value: `${profile.avgStemMasters}%` },
                    { label: 'Нагрузка', value: profile.avgLoad.toFixed(1) },
                    { label: 'Локация', value: profile.mainLocation },
                  ].map(item => (
                    <div key={item.label} className="flex justify-between items-center border-b border-slate-50 pb-2">
                      <span className="text-slate-500 text-sm">{item.label}:</span>
                      <span className="font-bold text-slate-700">{item.value}</span>
                    </div>
                  ))}
                  <div className="pt-4">
                    <div className="text-xs font-bold text-teal-600 uppercase mb-1">Сильная сторона:</div>
                    <p className="text-sm italic text-slate-600 leading-snug">"{profile.strength}"</p>
                  </div>
                  <div className="pt-2">
                    <div className="text-xs font-bold text-red-400 uppercase mb-1">Риски:</div>
                    <p className="text-sm italic text-slate-600 leading-snug">"{profile.weakness}"</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* AI Insight / Conclusion */}
        <div className="bg-slate-800 text-white p-8 rounded-2xl shadow-lg border border-slate-700 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4">
            <div className="bg-teal-500/20 text-teal-400 text-[10px] font-bold px-2 py-1 rounded uppercase tracking-widest border border-teal-500/30">AI Generated Insight</div>
          </div>
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            <svg className="w-6 h-6 text-teal-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path>
            </svg>
            Общий Аналитический Вывод
          </h3>
          <p className="text-slate-300 leading-relaxed text-lg italic">
            {aiConclusion}
          </p>
        </div>

        {/* Top 5 Table */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 border-l-8 border-indigo-600">
          <h3 className="font-bold text-xl mb-6 flex items-center gap-3">
            <span className="bg-yellow-100 text-yellow-600 p-2 rounded-lg">★</span> ТОП-5 Школ кластера "Лидеры"
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600 uppercase">
                <tr>
                  <th className="px-6 py-4 rounded-l-xl">Название</th>
                  <th className="px-6 py-4">Регион</th>
                  <th className="px-6 py-4 text-right">% Выс. Кат.</th>
                  <th className="px-6 py-4 text-right">% STEM Мастеров</th>
                  <th className="px-6 py-4 text-right rounded-r-xl">Нагрузка</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.summary.top5.map((school, i) => (
                  <tr key={i} className="group hover:bg-indigo-50/30 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-800">{school.School_Name}</td>
                    <td className="px-6 py-4 text-slate-500">{school.Region}</td>
                    <td className="px-6 py-4 text-right font-bold text-indigo-600">{school.Pct_High_Cat}%</td>
                    <td className="px-6 py-4 text-right text-slate-600">{school.Pct_STEM_Masters}%</td>
                    <td className="px-6 py-4 text-right text-slate-600">{school.Load}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Full Data Table */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-6">
            <div>
              <h3 className="font-bold text-2xl text-slate-800">Полный список школ</h3>
              <p className="text-slate-400 text-sm">Интерактивная таблица кадровых данных</p>
            </div>
            <div className="relative w-full md:w-96">
              <input 
                type="text" 
                placeholder="Поиск по названию или региону..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              />
              <svg className="w-5 h-5 absolute left-3 top-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
              </svg>
            </div>
          </div>
          
          <div className="overflow-auto max-h-[600px] border border-slate-100 rounded-xl scrollbar-thin scrollbar-thumb-slate-200">
            <table className="w-full text-sm text-left border-collapse">
              <thead className="bg-slate-50 sticky top-0 shadow-sm z-10">
                <tr>
                  {[
                    { key: 'School_Name', label: 'Название' },
                    { key: 'Region', label: 'Регион' },
                    { key: 'Cluster_Name', label: 'Кластер' },
                    { key: 'Pct_High_Cat', label: '% Выс. Кат.', align: 'right' },
                    { key: 'Pct_STEM_Masters', label: '% STEM Маст.', align: 'right' },
                    { key: 'Load', label: 'Нагрузка', align: 'right' }
                  ].map(col => (
                    <th 
                      key={col.key}
                      onClick={() => requestSort(col.key as keyof SchoolData)}
                      className={`px-6 py-4 font-bold text-slate-600 cursor-pointer hover:bg-slate-100 transition-colors ${col.align === 'right' ? 'text-right' : ''}`}
                    >
                      <div className={`flex items-center gap-2 ${col.align === 'right' ? 'justify-end' : ''}`}>
                        {col.label}
                        {sortConfig.key === col.key && (
                          <span>{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>
                        )}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAndSortedSchools.map(school => (
                  <tr key={school.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-700 truncate max-w-xs">{school.School_Name}</td>
                    <td className="px-6 py-4 text-slate-500">{school.Region}</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        school.Cluster_Name === 'Лидеры' ? 'bg-indigo-50 text-indigo-600' :
                        school.Cluster_Name === 'Устойчивая середина' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
                      }`}>
                        {school.Cluster_Name}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right font-medium text-slate-700">{school.Pct_High_Cat}%</td>
                    <td className="px-6 py-4 text-right text-slate-600">{school.Pct_STEM_Masters}%</td>
                    <td className="px-6 py-4 text-right text-slate-600 font-mono">{school.Load}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <footer className="max-w-7xl mx-auto mt-16 px-4 pb-8 border-t border-slate-200">
        <div className="flex flex-col md:flex-row justify-between items-center pt-8 gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center text-teal-400 font-bold">A</div>
            <span className="text-slate-400 text-sm">EduAnalytics Dashboard</span>
          </div>
          <div className="text-slate-400 text-xs text-center">
            Сгенерировано AI-ассистентом на основе предоставленных данных • 2026 • © Все права защищены
          </div>
          <div className="flex gap-4">
            <button className="text-slate-400 hover:text-indigo-600 transition-colors text-xs font-medium">Экспорт PDF</button>
            <button className="text-slate-400 hover:text-indigo-600 transition-colors text-xs font-medium">Экспорт Excel</button>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
