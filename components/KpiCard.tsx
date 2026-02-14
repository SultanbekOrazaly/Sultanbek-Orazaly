
import React from 'react';

interface KpiCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  borderColor: string;
}

const KpiCard: React.FC<KpiCardProps> = ({ label, value, subtext, borderColor }) => {
  return (
    <div className={`bg-white p-6 rounded-xl shadow-sm border-t-4 ${borderColor} transition-transform hover:scale-[1.02]`}>
      <div className="text-sm font-medium text-slate-500 mb-1">{label}</div>
      <div className="text-3xl font-bold text-slate-800">{value}</div>
      {subtext && <div className="text-xs text-slate-400 mt-2 font-medium">{subtext}</div>}
    </div>
  );
};

export default KpiCard;
