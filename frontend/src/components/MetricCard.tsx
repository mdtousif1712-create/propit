import React from 'react';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  badge?: string;
  badgeType?: 'positive' | 'negative' | 'neutral' | 'accent';
  icon: LucideIcon;
  iconColor?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  subtitle,
  badge,
  badgeType = 'positive',
  icon: Icon,
  iconColor = 'text-[#B4F469]'
}) => {
  const getBadgeStyle = () => {
    switch (badgeType) {
      case 'positive':
        return 'bg-[#ECFCCB] text-[#3F6212] border-[#BEF264]';
      case 'negative':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'accent':
        return 'bg-[#B4F469] text-[#070A06] border-[#A3E635] font-bold';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  return (
    <div className="bento-card hover:border-[#B4F469] hover:shadow-[0_4px_20px_rgba(180,244,105,0.25)] flex flex-col justify-between group">
      <div>
        <div className="flex items-start justify-between">
          <span className="text-[11px] font-mono uppercase tracking-wider text-gray-500 group-hover:text-[#3F6212] transition-colors">
            {title}
          </span>
          <div className="p-2 rounded-xl bg-[#F4F9EE] border border-[#D9F99D] text-[#3F6212] group-hover:border-[#A3E635] transition-all">
            <Icon className="w-4 h-4" />
          </div>
        </div>

        <div className="mt-3 flex items-baseline justify-between gap-2">
          <span className="text-2xl sm:text-3xl font-extrabold tracking-tight text-gray-900 font-sans">
            {value}
          </span>
          {badge && (
            <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${getBadgeStyle()}`}>
              {badge}
            </span>
          )}
        </div>
      </div>

      {subtitle && (
        <p className="mt-2 text-xs text-gray-500 font-mono border-t border-gray-100 pt-2">
          {subtitle}
        </p>
      )}
    </div>
  );
};
