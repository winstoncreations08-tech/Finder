import { Flame, DollarSign, X } from 'lucide-react';
import { formatNumber, type Channel } from '../data/mockData';

interface ChannelCardProps {
  channel: Channel;
  index: number;
  onClick: () => void;
}

export function ChannelCard({ channel, index, onClick }: ChannelCardProps) {
  const formatAge = (months: number | undefined) => {
    if (!months) return 'Unknown age';
    if (months >= 12) {
      const years = (months / 12).toFixed(1).replace('.0', '');
      return `${years} year${years === '1' ? '' : 's'} old`;
    }
    return `${months} month${months === 1 ? '' : 's'} old`;
  };

  return (
    <div 
      onClick={onClick} 
      className="bg-[#0f0f0f] rounded-lg p-0 hover:bg-[#272727]/40 transition-all cursor-pointer flex flex-col group border border-transparent hover:border-[#272727] animate-in fade-in slide-in-from-bottom-4 duration-500 fill-mode-both"
      style={{ animationDelay: `${(index || 0) * 50}ms` }}
    >
      <div className="p-3">
        <div className="flex gap-3">
          <img 
            src={channel.avatar} 
            alt={channel.name} 
            referrerPolicy="no-referrer"
            className="w-14 h-14 rounded-full bg-[#272727] object-cover mt-1"
          />
          <div className="flex-1 min-w-0">
            <h3 className="font-medium text-[15px] text-[#f1f1f1] leading-tight group-hover:text-white line-clamp-2 mb-1">
              {channel.name}
            </h3>
            <div className="flex flex-col gap-0.5 text-[12px] text-[#aaaaaa] leading-snug">
              <span>{channel.subscribers > 0 ? `${formatNumber(channel.subscribers)} subscribers` : 'No subscribers'}</span>
              <span>{channel.totalShorts} videos • {formatAge(channel.channelAgeMonths)}</span>
              {channel.niche && <span className="mt-0.5">{channel.niche}</span>}
            </div>
          </div>
          
          <div className="flex flex-col items-center justify-start pt-1">
            <div className="bg-[#272727] group-hover:bg-[#3f3f3f] transition-colors rounded-full px-2 py-1 flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-[#ff0000]" />
              <span className="font-bold text-xs text-[#f1f1f1]">
                {channel.viralOpportunityScore}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 bg-[#272727]/30 rounded-lg p-3">
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] text-[#aaaaaa] uppercase tracking-wide font-medium">Avg Views</span>
            <span className="text-[13px] font-medium text-[#f1f1f1] truncate">{formatNumber(channel.avgViewsPerShort)}</span>
          </div>
          <div className="flex flex-col items-end min-w-0">
            <span className="text-[10px] text-[#aaaaaa] uppercase tracking-wide font-medium">Monetization</span>
            <div className="flex items-center gap-1 text-[12px] font-medium max-w-full">
              {channel.monetizationStatus === 'Monetized' && <DollarSign className="w-3.5 h-3.5 flex-shrink-0 text-green-500" />}
              {channel.monetizationStatus === 'Likely Monetized' && <DollarSign className="w-3.5 h-3.5 flex-shrink-0 text-yellow-500" />}
              {channel.monetizationStatus === 'Not Monetized' && <X className="w-3.5 h-3.5 flex-shrink-0 text-red-500" />}
              <span className={`truncate ${
                channel.monetizationStatus === 'Monetized' ? 'text-green-500' : 
                channel.monetizationStatus === 'Likely Monetized' ? 'text-yellow-500' : 
                channel.monetizationStatus === 'Not Monetized' ? 'text-red-500' : 'text-[#aaaaaa]'
              }`}>
                {channel.monetizationStatus}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
