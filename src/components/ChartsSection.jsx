import React from 'react';
import Spinner from './Spinner';
import Card from './Card';

const ChartsSection = ({ charts, loading }) => {
  if (loading) {
    return (
      <div className="h-64 flex items-center justify-center bg-white rounded-[24px] border border-slate-100 mb-8 shadow-premium">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
      {charts.map((chart, index) => (
        <Card 
          key={index}
          title={chart.title}
          actions={chart.actions}
          className="h-full"
        >
          <div className="h-64 flex items-center justify-center bg-slate-50/50 rounded-2xl border border-dashed border-slate-200 text-text-light italic font-medium">
            {chart.component || 'Chart visualization placeholder'}
          </div>
        </Card>
      ))}
    </div>
  );
};

export default ChartsSection;
