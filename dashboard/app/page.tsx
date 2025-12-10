import { 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  TrendingUp,
  Wrench,
  Activity,
  GitPullRequest,
  Zap
} from 'lucide-react';
import { MetricCard } from './components/MetricCard';
import { CodeQualityChart } from './components/CodeQualityChart';
import { CodeQualityGauge } from './components/CodeQualityGauge';
import { IssuesList } from './components/IssuesList';
import { RecentReviews } from './components/RecentReviews';
import { AutoFixHistory } from './components/AutoFixHistory';
import { FeedbackLoop } from './components/FeedbackLoop';
import { ReviewScoreBreakdown } from './components/ReviewScoreBreakdown';
import { 
  mockCodeQuality, 
  mockCodeQualityHistory, 
  mockIssues, 
  mockReviews,
  mockAutoFixes,
  mockLearnings,
  mockDashboardStats
} from '@/lib/mock-data';

export default function Home() {
  const avgScore = mockReviews.length > 0
    ? Math.round(mockReviews.reduce((sum, r) => sum + r.score.overall, 0) / mockReviews.length)
    : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-emerald-500 to-blue-500 rounded-xl">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">Self-Healing Code Agent</h1>
                <p className="text-slate-400 text-sm">Code Health Dashboard</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                <span className="text-emerald-400 text-sm">System Active</span>
              </div>
              <a
                href="https://github.com/Mohamedkaseem/self-healing-agent"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors"
              >
                <GitPullRequest className="w-4 h-4" />
                Repository
              </a>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Metric Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard
            title="Code Health Score"
            value={`${mockCodeQuality.overall}%`}
            trend={{ value: 5 }}
            icon={<Shield className="w-6 h-6 text-emerald-400" />}
            iconBgColor="bg-emerald-500/20"
          />
          <MetricCard
            title="Critical Issues"
            value={mockDashboardStats.criticalIssuesOpen}
            subtitle="Need immediate attention"
            icon={<AlertTriangle className="w-6 h-6 text-red-400" />}
            iconBgColor="bg-red-500/20"
          />
          <MetricCard
            title="Auto-Fixed Issues"
            value={mockDashboardStats.issuesFixed}
            trend={{ value: 12, label: '' }}
            subtitle={`${mockDashboardStats.autoFixRate}% success rate`}
            icon={<Wrench className="w-6 h-6 text-blue-400" />}
            iconBgColor="bg-blue-500/20"
          />
          <MetricCard
            title="Review Quality"
            value={`${avgScore}%`}
            trend={{ value: 3 }}
            subtitle={`${mockDashboardStats.totalReviews} reviews`}
            icon={<TrendingUp className="w-6 h-6 text-purple-400" />}
            iconBgColor="bg-purple-500/20"
          />
        </div>

        {/* Code Quality Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <CodeQualityChart data={mockCodeQualityHistory} />
          <CodeQualityGauge metrics={mockCodeQuality} />
        </div>

        {/* Review Score & Feedback Loop */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <ReviewScoreBreakdown 
            score={mockReviews[0]?.score || {
              overall: 0,
              breakdown: { thoroughness: 0, accuracy: 0, actionability: 0, timeliness: 0 },
              grade: 'F'
            }} 
            title="Latest Review Quality"
          />
          <FeedbackLoop learnings={mockLearnings} />
        </div>

        {/* Issues List */}
        <div className="mb-8">
          <IssuesList 
            issues={mockIssues} 
            title="Active Issues"
            showActions={true}
          />
        </div>

        {/* Recent Reviews & Auto-Fix History */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <RecentReviews reviews={mockReviews} />
          <AutoFixHistory fixes={mockAutoFixes} />
        </div>

        {/* Integration Status */}
        <div className="bg-slate-800/50 backdrop-blur border border-slate-700/50 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Integration Status</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="flex items-center gap-3 p-4 bg-slate-700/30 rounded-lg">
              <div className="p-2 bg-orange-500/20 rounded-lg">
                <Activity className="w-5 h-5 text-orange-400" />
              </div>
              <div>
                <p className="text-white font-medium">CodeRabbit</p>
                <p className="text-emerald-400 text-sm flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" /> Connected
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 bg-slate-700/30 rounded-lg">
              <div className="p-2 bg-purple-500/20 rounded-lg">
                <Zap className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <p className="text-white font-medium">Kestra</p>
                <p className="text-emerald-400 text-sm flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" /> Running
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 bg-slate-700/30 rounded-lg">
              <div className="p-2 bg-blue-500/20 rounded-lg">
                <Wrench className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <p className="text-white font-medium">Cline CLI</p>
                <p className="text-emerald-400 text-sm flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" /> Ready
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 bg-slate-700/30 rounded-lg">
              <div className="p-2 bg-slate-500/20 rounded-lg">
                <GitPullRequest className="w-5 h-5 text-slate-400" />
              </div>
              <div>
                <p className="text-white font-medium">GitHub</p>
                <p className="text-emerald-400 text-sm flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" /> Synced
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 mt-12">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between text-slate-500 text-sm">
            <p>Self-Healing Code Agent • Powered by CodeRabbit, Kestra & Cline CLI</p>
            <p>Deployed on Vercel</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
