'use client';

import { FeedbackLearning } from '@/lib/types';
import { cn, getProgressColor } from '@/lib/utils';
import { Brain, CheckCircle, XCircle, Zap, TrendingUp } from 'lucide-react';

interface FeedbackLoopProps {
  learnings: FeedbackLearning[];
}

export function FeedbackLoop({ learnings }: FeedbackLoopProps) {
  const sortedLearnings = [...learnings].sort((a, b) => b.successRate - a.successRate);
  
  const autoFixEnabled = learnings.filter(l => l.autoFixEnabled).length;
  const avgSuccessRate = learnings.length > 0
    ? Math.round(learnings.reduce((sum, l) => sum + l.successRate, 0) / learnings.length)
    : 0;

  return (
    <div className="bg-slate-800/50 backdrop-blur border border-slate-700/50 rounded-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-500/20 rounded-lg">
            <Brain className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">Learning Feedback Loop</h2>
            <p className="text-slate-400 text-sm">
              AI learns from fix outcomes to improve auto-fix decisions
            </p>
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="bg-gradient-to-br from-purple-500/20 to-blue-500/20 border border-purple-500/20 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-1">
            <Zap className="w-4 h-4 text-purple-400" />
            <span className="text-slate-400 text-sm">Auto-Fix Enabled</span>
          </div>
          <p className="text-2xl font-bold text-white">
            {autoFixEnabled}/{learnings.length}
          </p>
          <p className="text-slate-500 text-xs">issue types</p>
        </div>
        <div className="bg-gradient-to-br from-emerald-500/20 to-blue-500/20 border border-emerald-500/20 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            <span className="text-slate-400 text-sm">Avg Success Rate</span>
          </div>
          <p className="text-2xl font-bold text-white">{avgSuccessRate}%</p>
          <p className="text-slate-500 text-xs">across all types</p>
        </div>
      </div>

      {/* Learning Items */}
      <div className="space-y-3 max-h-[300px] overflow-y-auto">
        {sortedLearnings.map((learning) => (
          <div
            key={learning.issueType}
            className="p-4 bg-slate-700/30 rounded-lg"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-slate-200 font-medium capitalize">
                  {learning.issueType.replace(/_/g, ' ')}
                </span>
                {learning.autoFixEnabled ? (
                  <span className="flex items-center gap-1 text-xs px-2 py-0.5 bg-emerald-500/20 text-emerald-400 rounded-full">
                    <CheckCircle className="w-3 h-3" />
                    Auto-fix ON
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-xs px-2 py-0.5 bg-slate-600/50 text-slate-400 rounded-full">
                    <XCircle className="w-3 h-3" />
                    Manual
                  </span>
                )}
              </div>
              <span className={cn(
                'text-lg font-bold',
                learning.successRate >= 80 ? 'text-emerald-400' :
                learning.successRate >= 60 ? 'text-yellow-400' : 'text-red-400'
              )}>
                {learning.successRate.toFixed(0)}%
              </span>
            </div>

            <div className="mb-2">
              <div className="h-2 bg-slate-600 rounded-full overflow-hidden">
                <div
                  className={cn(
                    'h-full rounded-full bg-gradient-to-r transition-all duration-500',
                    getProgressColor(learning.successRate)
                  )}
                  style={{ width: `${learning.successRate}%` }}
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>
                {learning.successfulFixes}/{learning.totalAttempts} successful fixes
              </span>
              <span>Avg: {learning.averageFixTime}s</span>
            </div>

            {/* Auto-fix threshold indicator */}
            {!learning.autoFixEnabled && learning.totalAttempts < 5 && (
              <p className="text-xs text-slate-400 mt-2 italic">
                ⏳ Need {5 - learning.totalAttempts} more attempts to enable auto-fix
              </p>
            )}
            {!learning.autoFixEnabled && learning.totalAttempts >= 5 && learning.successRate < 80 && (
              <p className="text-xs text-yellow-400/70 mt-2 italic">
                ⚠️ Success rate needs to be ≥80% for auto-fix (currently {learning.successRate.toFixed(1)}%)
              </p>
            )}
          </div>
        ))}

        {learnings.length === 0 && (
          <div className="text-center py-8 text-slate-400">
            <Brain className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No learnings yet</p>
            <p className="text-sm text-slate-500">
              The system will learn from fix outcomes over time.
            </p>
          </div>
        )}
      </div>

      {/* How it works */}
      <div className="mt-4 p-4 bg-purple-500/10 border border-purple-500/20 rounded-lg">
        <h4 className="text-purple-300 font-medium mb-2 text-sm">How it works</h4>
        <ul className="text-slate-400 text-xs space-y-1">
          <li>• Tracks success rate of auto-fixes by issue type</li>
          <li>• Auto-fix enabled when success rate ≥80% with 5+ attempts</li>
          <li>• Regressions automatically disable auto-fix</li>
          <li>• Confidence grows with more data points</li>
        </ul>
      </div>
    </div>
  );
}
