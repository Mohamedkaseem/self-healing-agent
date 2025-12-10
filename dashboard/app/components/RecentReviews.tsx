'use client';

import { ReviewData } from '@/lib/types';
import { cn, getGradeColor, getStatusColor, formatRelativeTime } from '@/lib/utils';
import { GitPullRequest, User, Clock, ChevronRight } from 'lucide-react';

interface RecentReviewsProps {
  reviews: ReviewData[];
}

export function RecentReviews({ reviews }: RecentReviewsProps) {
  return (
    <div className="bg-slate-800/50 backdrop-blur border border-slate-700/50 rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-500/20 rounded-lg">
            <GitPullRequest className="w-5 h-5 text-purple-400" />
          </div>
          <h2 className="text-lg font-semibold text-white">Recent Reviews</h2>
        </div>
        <a href="#" className="text-blue-400 text-sm hover:text-blue-300 transition-colors">
          View all →
        </a>
      </div>

      <div className="space-y-3">
        {reviews.map((review) => (
          <div
            key={review.id}
            className="group flex items-center gap-4 p-4 bg-slate-700/30 hover:bg-slate-700/50 rounded-lg transition-colors cursor-pointer"
          >
            {/* Score Badge */}
            <div className="flex flex-col items-center justify-center w-14 h-14 bg-slate-700/50 rounded-lg">
              <span className={cn('text-2xl font-bold', getGradeColor(review.score.grade))}>
                {review.score.grade}
              </span>
              <span className="text-slate-500 text-xs">{review.score.overall}%</span>
            </div>

            {/* PR Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-slate-300 font-medium truncate">
                  #{review.pullRequestNumber} {review.pullRequestTitle}
                </span>
              </div>
              
              <div className="flex items-center gap-4 text-xs text-slate-500">
                <span className="flex items-center gap-1">
                  <User className="w-3 h-3" />
                  {review.author}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {formatRelativeTime(review.reviewedAt)}
                </span>
                <span>{review.issues.length} issues</span>
              </div>
            </div>

            {/* Status & Actions */}
            <div className="flex items-center gap-3">
              <span className={cn(
                'text-xs px-2.5 py-1 rounded-full capitalize',
                getStatusColor(review.status)
              )}>
                {review.status}
              </span>
              <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-slate-400 transition-colors" />
            </div>
          </div>
        ))}

        {reviews.length === 0 && (
          <div className="text-center py-8 text-slate-400">
            <GitPullRequest className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No reviews yet</p>
            <p className="text-sm text-slate-500">Reviews will appear here when PRs are opened.</p>
          </div>
        )}
      </div>
    </div>
  );
}
