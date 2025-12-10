'use client';

import { TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: {
    value: number;
    label?: string;
  };
  icon: React.ReactNode;
  iconBgColor: string;
  className?: string;
}

export function MetricCard({
  title,
  value,
  subtitle,
  trend,
  icon,
  iconBgColor,
  className,
}: MetricCardProps) {
  const isPositiveTrend = trend && trend.value > 0;
  const isNegativeTrend = trend && trend.value < 0;

  return (
    <div
      className={cn(
        'bg-slate-800/50 backdrop-blur border border-slate-700/50 rounded-xl p-6 hover:border-slate-600/50 transition-all duration-300',
        className
      )}
    >
      <div className="flex items-center justify-between mb-4">
        <div className={cn('p-3 rounded-lg', iconBgColor)}>
          {icon}
        </div>
        {trend && (
          <div
            className={cn(
              'flex items-center gap-1 text-sm font-medium px-2 py-1 rounded-full',
              isPositiveTrend && 'text-emerald-400 bg-emerald-500/10',
              isNegativeTrend && 'text-red-400 bg-red-500/10',
              !isPositiveTrend && !isNegativeTrend && 'text-slate-400 bg-slate-500/10'
            )}
          >
            {isPositiveTrend ? (
              <TrendingUp className="w-3 h-3" />
            ) : isNegativeTrend ? (
              <TrendingDown className="w-3 h-3" />
            ) : null}
            <span>
              {isPositiveTrend ? '+' : ''}
              {trend.value}
              {trend.label || '%'}
            </span>
          </div>
        )}
      </div>
      <h3 className="text-slate-400 text-sm font-medium mb-1">{title}</h3>
      <p className="text-3xl font-bold text-white">{value}</p>
      {subtitle && (
        <p className="text-slate-500 text-sm mt-1">{subtitle}</p>
      )}
    </div>
  );
}
