'use client';

import { cn, getScoreColor, getProgressColor } from '@/lib/utils';
import { CodeQualityMetrics } from '@/lib/types';
import { Shield, Wrench, Bug, TestTube, Copy, Clock } from 'lucide-react';

interface CodeQualityGaugeProps {
  metrics: CodeQualityMetrics;
}

interface GaugeItemProps {
  label: string;
  value: number;
  icon: React.ReactNode;
  suffix?: string;
  inverse?: boolean;
}

function GaugeItem({ label, value, icon, suffix = '%', inverse = false }: GaugeItemProps) {
  const displayValue = inverse ? (100 - value) : value;
  const colorValue = inverse ? (100 - value) : value;
  
  return (
    <div className="flex items-center gap-4">
      <div className="p-2 bg-slate-700/50 rounded-lg">
        {icon}
      </div>
      <div className="flex-1">
        <div className="flex items-center justify-between mb-1">
          <span className="text-slate-300 text-sm">{label}</span>
          <span className={cn('font-semibold', getScoreColor(colorValue))}>
            {value}{suffix}
          </span>
        </div>
        <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
          <div
            className={cn(
              'h-full rounded-full bg-gradient-to-r transition-all duration-500',
              getProgressColor(colorValue)
            )}
            style={{ width: `${Math.min(displayValue, 100)}%` }}
          />
        </div>
      </div>
    </div>
  );
}

export function CodeQualityGauge({ metrics }: CodeQualityGaugeProps) {
  return (
    <div className="bg-slate-800/50 backdrop-blur border border-slate-700/50 rounded-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-white">Code Quality Breakdown</h2>
        <div className="flex items-center gap-2">
          <span className="text-slate-400 text-sm">Overall:</span>
          <span className={cn('text-2xl font-bold', getScoreColor(metrics.overall))}>
            {metrics.overall}%
          </span>
        </div>
      </div>

      <div className="space-y-4">
        <GaugeItem
          label="Security"
          value={metrics.security}
          icon={<Shield className="w-4 h-4 text-blue-400" />}
        />
        <GaugeItem
          label="Maintainability"
          value={metrics.maintainability}
          icon={<Wrench className="w-4 h-4 text-purple-400" />}
        />
        <GaugeItem
          label="Reliability"
          value={metrics.reliability}
          icon={<Bug className="w-4 h-4 text-emerald-400" />}
        />
        <GaugeItem
          label="Test Coverage"
          value={metrics.coverage}
          icon={<TestTube className="w-4 h-4 text-yellow-400" />}
        />
        <GaugeItem
          label="Code Duplication"
          value={metrics.duplications}
          suffix="%"
          icon={<Copy className="w-4 h-4 text-orange-400" />}
          inverse
        />
        <div className="flex items-center gap-4 pt-2 border-t border-slate-700">
          <div className="p-2 bg-slate-700/50 rounded-lg">
            <Clock className="w-4 h-4 text-red-400" />
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <span className="text-slate-300 text-sm">Technical Debt</span>
              <span className="text-red-400 font-semibold">
                {metrics.technicalDebt}h
              </span>
            </div>
            <p className="text-slate-500 text-xs mt-1">
              Estimated time to fix all issues
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
