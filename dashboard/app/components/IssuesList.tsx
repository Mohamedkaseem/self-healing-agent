'use client';

import { Issue } from '@/lib/types';
import { cn, getSeverityColor, getStatusColor, truncateText } from '@/lib/utils';
import { 
  AlertTriangle, 
  Shield, 
  Bug, 
  Zap, 
  FileCode, 
  ChevronRight,
  Wrench,
  CheckCircle,
  Clock,
  XCircle
} from 'lucide-react';

interface IssuesListProps {
  issues: Issue[];
  title?: string;
  showActions?: boolean;
  onTriggerFix?: (issue: Issue) => void;
}

const issueTypeIcons: Record<string, React.ReactNode> = {
  security_vulnerability: <Shield className="w-4 h-4" />,
  sql_injection: <Shield className="w-4 h-4" />,
  xss: <Shield className="w-4 h-4" />,
  hardcoded_secret: <Shield className="w-4 h-4" />,
  bug: <Bug className="w-4 h-4" />,
  performance: <Zap className="w-4 h-4" />,
  code_smell: <FileCode className="w-4 h-4" />,
  error_handling: <AlertTriangle className="w-4 h-4" />,
  type_safety: <FileCode className="w-4 h-4" />,
  duplication: <FileCode className="w-4 h-4" />,
  complexity: <FileCode className="w-4 h-4" />,
};

const statusIcons: Record<string, React.ReactNode> = {
  open: <Clock className="w-3.5 h-3.5" />,
  fixing: <Wrench className="w-3.5 h-3.5 animate-pulse" />,
  fixed: <CheckCircle className="w-3.5 h-3.5" />,
  wont_fix: <XCircle className="w-3.5 h-3.5" />,
};

export function IssuesList({ issues, title = 'Issues', showActions = true, onTriggerFix }: IssuesListProps) {
  const sortedIssues = [...issues].sort((a, b) => {
    const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    return severityOrder[a.severity] - severityOrder[b.severity];
  });

  return (
    <div className="bg-slate-800/50 backdrop-blur border border-slate-700/50 rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-white">{title}</h2>
        <span className="text-slate-400 text-sm">{issues.length} issues</span>
      </div>

      <div className="space-y-3">
        {sortedIssues.map((issue) => (
          <div
            key={issue.id}
            className="group flex items-start gap-3 p-3 bg-slate-700/30 hover:bg-slate-700/50 rounded-lg transition-colors cursor-pointer"
          >
            <div className={cn(
              'p-2 rounded-lg border',
              getSeverityColor(issue.severity)
            )}>
              {issueTypeIcons[issue.type] || <AlertTriangle className="w-4 h-4" />}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className={cn(
                  'text-xs font-medium px-2 py-0.5 rounded-full border',
                  getSeverityColor(issue.severity)
                )}>
                  {issue.severity}
                </span>
                <span className="text-slate-500 text-xs">
                  {issue.type.replace(/_/g, ' ')}
                </span>
              </div>
              
              <p className="text-slate-200 text-sm mb-1">
                {truncateText(issue.message, 80)}
              </p>
              
              <div className="flex items-center gap-3 text-xs text-slate-500">
                <span className="font-mono">{issue.file}</span>
                <span>Line {issue.line}</span>
              </div>

              {issue.suggestion && (
                <p className="text-slate-400 text-xs mt-2 italic">
                  💡 {truncateText(issue.suggestion, 60)}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className={cn(
                'flex items-center gap-1 text-xs px-2 py-1 rounded-full',
                getStatusColor(issue.status)
              )}>
                {statusIcons[issue.status]}
                {issue.status.replace('_', ' ')}
              </span>

              {showActions && issue.autoFixable && issue.status === 'open' && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onTriggerFix?.(issue);
                  }}
                  className="opacity-0 group-hover:opacity-100 flex items-center gap-1 text-xs px-3 py-1.5 bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 rounded-full transition-all"
                >
                  <Wrench className="w-3 h-3" />
                  Auto-fix
                </button>
              )}

              <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-slate-400 transition-colors" />
            </div>
          </div>
        ))}

        {issues.length === 0 && (
          <div className="text-center py-8 text-slate-400">
            <CheckCircle className="w-12 h-12 mx-auto mb-3 opacity-50 text-emerald-400" />
            <p>No issues found!</p>
            <p className="text-sm text-slate-500">Your code is looking great.</p>
          </div>
        )}
      </div>
    </div>
  );
}
