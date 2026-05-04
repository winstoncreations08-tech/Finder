import { Flame, DollarSign, X, ExternalLink, Calendar, Users, Activity, PlaySquare, ChevronRight } from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { formatNumber, type Channel } from '../data/mockData';

interface ChannelModalProps {
  channel: Channel | null;
  isOpen: boolean;
  onClose: () => void;
}

export function ChannelModal({ channel, isOpen, onClose }: ChannelModalProps) {
  if (!channel) return null;

  return (
    <Dialog.Root open={isOpen} onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 transition-opacity" />
        <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-[#0f0f0f] border border-[#272727] shadow-2xl rounded-2xl z-50 focus:outline-none">
          
          {/* Banner */}
          <div className="relative h-48 sm:h-64 bg-[#272727]">
            {channel.banner ? (
              <img src={channel.banner} alt="Banner" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-r from-red-900/20 to-black" />
            )}
            
            {/* Close Button */}
            <Dialog.Close asChild>
              <button className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/80 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </Dialog.Close>
            
            {/* Avatar & Header Info */}
            <div className="absolute -bottom-12 left-6 sm:left-10 flex items-end gap-5">
              <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full border-4 border-[#0f0f0f] bg-[#272727] overflow-hidden">
                <img src={channel.avatar} alt={channel.name} className="w-full h-full object-cover" />
              </div>
            </div>
          </div>

          <div className="px-6 sm:px-10 pt-16 pb-10">
            {/* Header Content */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#f1f1f1] tracking-tight">{channel.name}</h2>
                <div className="flex items-center gap-3 mt-1.5 text-sm text-[#aaaaaa]">
                  <span className="text-[#f1f1f1] font-medium">{channel.channelUrl || `@${channel.name.replace(/\s+/g, '').toLowerCase()}`}</span>
                  <span>•</span>
                  <span>{formatNumber(channel.subscribers)} subscribers</span>
                  <span>•</span>
                  <span>{channel.totalShorts} videos</span>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="bg-[#272727] px-4 py-2 rounded-full flex items-center gap-2">
                  <Flame className="w-5 h-5 text-[#ff0000]" />
                  <div className="flex flex-col leading-tight">
                    <span className="text-[10px] text-[#aaaaaa] font-medium uppercase tracking-wide">Viral Score</span>
                    <span className="text-sm font-bold text-[#f1f1f1]">{channel.viralOpportunityScore} / 100</span>
                  </div>
                </div>
                <button className="bg-[#f1f1f1] text-[#0f0f0f] hover:bg-[#d9d9d9] font-medium px-5 py-2.5 rounded-full transition-colors flex items-center gap-2 text-sm">
                  Visit Channel <ExternalLink className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Top Stats Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-8">
              <div className="bg-[#181818] border border-[#272727] p-4 rounded-xl">
                <div className="flex items-center gap-2 text-[#aaaaaa] text-xs font-medium uppercase tracking-wide mb-1">
                  <Activity className="w-3.5 h-3.5" /> Total Views
                </div>
                <div className="text-xl font-medium text-[#f1f1f1]">{channel.totalViews ? formatNumber(channel.totalViews) : '--'}</div>
              </div>
              <div className="bg-[#181818] border border-[#272727] p-4 rounded-xl">
                <div className="flex items-center gap-2 text-[#aaaaaa] text-xs font-medium uppercase tracking-wide mb-1">
                  <PlaySquare className="w-3.5 h-3.5" /> Avg Views/Short
                </div>
                <div className="text-xl font-medium text-[#f1f1f1]">{formatNumber(channel.avgViewsPerShort)}</div>
              </div>
              <div className="bg-[#181818] border border-[#272727] p-4 rounded-xl">
                <div className="flex items-center gap-2 text-[#aaaaaa] text-xs font-medium uppercase tracking-wide mb-1">
                  <Calendar className="w-3.5 h-3.5" /> Frequency
                </div>
                <div className="text-xl font-medium text-[#f1f1f1]">{channel.uploadFrequency || 'Unknown'}</div>
              </div>
              <div className="bg-[#181818] border border-[#272727] p-4 rounded-xl">
                <div className="flex items-center gap-2 text-[#aaaaaa] text-xs font-medium uppercase tracking-wide mb-1">
                  <DollarSign className="w-3.5 h-3.5" /> Monetization
                </div>
                <div className={`text-xl font-medium ${
                  channel.monetizationStatus === 'Monetized' ? 'text-green-500' : 
                  channel.monetizationStatus === 'Likely Monetized' ? 'text-yellow-500' : 
                  channel.monetizationStatus === 'Not Monetized' ? 'text-red-500' : 'text-[#aaaaaa]'
                }`}>
                  {channel.monetizationStatus}
                </div>
              </div>
            </div>

            {/* Graph & Insights */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
              
              <div className="lg:col-span-2 bg-[#181818] border border-[#272727] p-5 rounded-xl">
                <h3 className="text-[#f1f1f1] font-medium mb-4">View Velocity (Last 6 Weeks)</h3>
                <div className="h-64 w-full">
                  {channel.viewVelocityData ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={channel.viewVelocityData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#ff0000" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#ff0000" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#272727" vertical={false} />
                        <XAxis dataKey="date" stroke="#aaaaaa" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis 
                          stroke="#aaaaaa" 
                          fontSize={12} 
                          tickLine={false} 
                          axisLine={false} 
                          tickFormatter={(value) => `${formatNumber(value)}`}
                        />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#181818', borderColor: '#272727', color: '#f1f1f1', borderRadius: '8px' }}
                          formatter={(value: number) => [`${formatNumber(value)} views`, 'Views']}
                        />
                        <Area type="monotone" dataKey="views" stroke="#ff0000" strokeWidth={3} fillOpacity={1} fill="url(#colorViews)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#aaaaaa]">Not enough data to display graph</div>
                  )}
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-[#181818] border border-[#272727] p-5 rounded-xl">
                  <h3 className="text-[#f1f1f1] font-medium mb-3">Growth Indicators</h3>
                  <div className="space-y-3">
                    <div>
                      <div className="text-[11px] text-[#aaaaaa] uppercase tracking-wide mb-0.5">Engagement Estimate</div>
                      <div className="text-sm text-[#f1f1f1]">{channel.engagementEstimate || 'No data available'}</div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#aaaaaa] uppercase tracking-wide mb-0.5">First Upload</div>
                      <div className="text-sm text-[#f1f1f1]">{channel.firstUploadDate || 'Unknown'}</div>
                    </div>
                  </div>
                </div>

                <div className="bg-[#181818] border border-[#272727] p-5 rounded-xl">
                  <h3 className="text-[#f1f1f1] font-medium mb-3">Keywords Detected</h3>
                  <div className="flex flex-wrap gap-2">
                    {channel.keywords ? channel.keywords.map((kw, i) => (
                      <span key={i} className="bg-[#272727] text-[#f1f1f1] text-[11px] px-2.5 py-1 rounded-md">
                        {kw}
                      </span>
                    )) : (
                      <span className="text-[#aaaaaa] text-sm">No keywords extracted</span>
                    )}
                  </div>
                </div>
              </div>

            </div>

            {/* Top Performing Shorts */}
            {channel.mostViewedShorts && channel.mostViewedShorts.length > 0 && (
              <div className="mt-6 bg-[#181818] border border-[#272727] p-5 rounded-xl">
                <h3 className="text-[#f1f1f1] font-medium mb-4">Top Performing Shorts</h3>
                <div className="space-y-3">
                  {channel.mostViewedShorts.map((video, idx) => (
                    <a key={idx} href={video.url} className="flex items-center justify-between p-3 rounded-lg hover:bg-[#272727] transition-colors group">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-14 bg-[#272727] rounded flex items-center justify-center text-[#aaaaaa]">
                          <PlaySquare className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-[#f1f1f1] group-hover:text-white line-clamp-1">{video.title}</div>
                          <div className="text-xs text-[#aaaaaa] mt-0.5">{formatNumber(video.views)} views</div>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#aaaaaa] group-hover:text-[#f1f1f1]" />
                    </a>
                  ))}
                </div>
              </div>
            )}
            
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
