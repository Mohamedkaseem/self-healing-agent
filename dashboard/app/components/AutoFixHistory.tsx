'use client';

import { AutoFixResult } from '@/lib/types';
import { cn, getStatusColor, formatRelativeTime, formatDuration } from '@/lib/utils';
import { 
  Wrench, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Loader2,
  ExternalLink,
  AlertTriangle
} from 'lucide-react';

interface AutoFixHistoryProps {
  fixes: AutoFixResult[];
}

const statusIcons: Record<string, React.ReactNode> = {
  pending: <Clock className="w-4 h-4" />,
  in_progress: <Loader2 className="w-4 h-4 animate-spin" />,
  success: <CheckCircle className="w-4 h-4" />,
  failed: <XCircle className="w-4 h-4" />,
  requires_review: <AlertTriangle className="w-4 h-4" />,
};

export function AutoFixHistory({ fixes }: AutoFixHistoryProps) {
  const sortedFixes = [...fixes].sort(
    (a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
  );

  const stats = {
    total: fixes.length,
    success: fixes.filter(f => f.status === 'success').length,
    failed: fixes.filter(f => f.status === 'failed').length,
    inProgress: fixes.filter(f => f.status === 'in_progress').length,
  };

  const successRate = stats.total > 0 
    ? Math.round((stats.success / stats.total) * 100) 
    : 0;

  return (
    <div className="bg-slate-800/50 backdrop-blur border border-slate-700/50 rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-500/20 rounded-lg">
            <Wrench className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">Auto-Fix History</h2>
            <p className="text-slate-400 text-sm">
              {successRate}% success rate • {stats.total} total fixes
            </p>
          </div>
        </div>
        
        {stats.inProgress > 0 && (
          <span className="flex items-center gap-2 text-blue-400 text-sm bg-blue-500/10 px-3 py-1.5 rounded-full">
            <Loader2 className="w-3 h-3 animate-spin" />
            {stats.inProgress} in progress
          </span>
        )}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-3 text-center">
          <p className="text-emerald-400 text-2xl font-bold">{stats.success}</p>
          <p className="text-emerald-400/70 text-xs">Successful</p>
        </div>
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 text-center">
          <p className="text-red-400 text-2xl font-bold">{stats.failed}</p>
          <p className="text-red-400/70 text-xs">Failed</p>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-3 text-center">
          <p className="text-blue-400 text-2xl font-bold">{stats.inProgress}</p>
          <p className="text-blue-400/70 text-xs">In Progress</p>
        </div>
      </div>

      <div className="space-y-2 max-h-[280px] overflow-y-auto">
        {sortedFixes.map((fix) => {
          const duration = fix.completedAt
            ? Math.round((new Date(fix.completedAt).getTime() - new Date(fix.startedAt).getTime()) / 1000)
            : null;

          return (
            <div
              key={fix.id}
              className="flex items-center gap-3 p-3 bg-slate-700/30 hover:bg-slate-700/50 rounded-lg transition-colors"
            >
              <span className={cn(
                'flex items-center justify-center w-8 h-8 rounded-full',
                getStatusColor(fix.status)
              )}>
                {statusIcons[fix.status]}
              </span>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-slate-300 text-sm font-medium">
                    PR #{fix.pullRequestNumber}
                  </span>
                  {fix.fixPullRequestNumber && (
                    <a
                      href={`https://github.com/${fix.repository}/pull/${fix.fixPullRequestNumber}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-blue-400 text-xs hover:text-blue-300"
                    >
                      Fix PR #{fix.fixPullRequestNumber}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-500">
                  <span>{formatRelativeTime(fix.startedAt)}</span>
                  {duration && <span>• {formatDuration(duration)}</span>}
                </div>
                {fix.error && (
                  <p className="text-red-400 text-xs mt-1 truncate">{fix.error}</p>
                )}
              </div>

              <span className={cn(
                'text-xs px-2 py-1 rounded-full capitalize',
                getStatusColor(fix.status)
              )}>
                {fix.status.replace('_', ' ')}
              </span>
            </div>
          );
        })}

        {fixes.length === 0 && (
          <div className="text-center py-8 text-slate-400">
            <Wrench className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No auto-fixes yet</p>
            <p className="text-sm text-slate-500">
              Fixes will be triggered automatically for critical issues.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
