'use client';

import { ReviewScore } from '@/lib/types';
import { cn, getGradeColor, getProgressColor } from '@/lib/utils';
import { Target, CheckSquare, Zap, Clock } from 'lucide-react';

interface ReviewScoreBreakdownProps {
  score: ReviewScore;
  title?: string;
}

const breakdownIcons = {
  thoroughness: <Target className="w-4 h-4" />,
  accuracy: <CheckSquare className="w-4 h-4" />,
  actionability: <Zap className="w-4 h-4" />,
  timeliness: <Clock className="w-4 h-4" />,
};

const breakdownDescriptions = {
  thoroughness: 'How well the review covered all code changes',
  accuracy: 'How many suggestions were accepted',
  actionability: 'How useful and clear the suggestions were',
  timeliness: 'How quickly the review was completed',
};

export function ReviewScoreBreakdown({ score, title = 'Review Quality Score' }: ReviewScoreBreakdownProps) {
  return (
    <div className="bg-slate-800/50 backdrop-blur border border-slate-700/50 rounded-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-white">{title}</h2>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-slate-400 text-xs">Overall</p>
            <p className="text-2xl font-bold text-white">{score.overall}%</p>
          </div>
          <div className={cn(
            'w-14 h-14 flex items-center justify-center rounded-xl text-3xl font-bold',
            score.grade === 'A' && 'bg-emerald-500/20',
            score.grade === 'B' && 'bg-blue-500/20',
            score.grade === 'C' && 'bg-yellow-500/20',
            score.grade === 'D' && 'bg-orange-500/20',
            score.grade === 'F' && 'bg-red-500/20',
            getGradeColor(score.grade)
          )}>
            {score.grade}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {(Object.entries(score.breakdown) as [keyof typeof score.breakdown, number][]).map(([key, value]) => (
          <div key={key}>
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <span className="text-slate-400">
                  {breakdownIcons[key]}
                </span>
                <span className="text-slate-300 text-sm capitalize">{key}</span>
              </div>
              <span className={cn('font-semibold text-sm', 
                value >= 80 ? 'text-emerald-400' :
                value >= 60 ? 'text-yellow-400' : 'text-red-400'
              )}>
                {value}%
              </span>
            </div>
            <div className="h-2 bg-slate-700 rounded-full overflow-hidden mb-1">
              <div
                className={cn(
                  'h-full rounded-full bg-gradient-to-r transition-all duration-500',
                  getProgressColor(value)
                )}
                style={{ width: `${value}%` }}
              />
            </div>
            <p className="text-slate-500 text-xs">{breakdownDescriptions[key]}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
