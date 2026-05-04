import { useState, useEffect, useMemo } from 'react';
import { Flame, DollarSign, X, ExternalLink, Calendar, Users, Activity, PlaySquare, ChevronRight, ArrowLeft, RefreshCw } from 'lucide-react';
import { ComposedChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Scatter } from 'recharts';
import { formatNumber, type Channel } from '../data/mockData';

interface ChannelPageProps {
  channel: Channel;
  onBack: () => void;
}

export function ChannelPage({ channel, onBack }: ChannelPageProps) {
  const [isDeepAnalyzing, setIsDeepAnalyzing] = useState(true);
  const [deepData, setDeepData] = useState<any>(null);
  const [graphRange, setGraphRange] = useState<'1M' | '3M' | '6M' | 'ALL'>('ALL');
  const [showUploads, setShowUploads] = useState(true);

  useEffect(() => {
    handleDeepAnalyze();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [channel.id]);

  const handleDeepAnalyze = async () => {
    setIsDeepAnalyzing(true);
    const apiKey = localStorage.getItem('yt_api_key');
    try {
      const res = await fetch(`http://localhost:3000/api/channels/${channel.id}/deep-analytics`, {
        headers: { ...(apiKey ? { 'x-api-key': apiKey } : {}) }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setDeepData(data);
    } catch (err) {
      console.error(err);
      alert('Failed to deep analyze channel. Please check your API quota.');
    } finally {
      setIsDeepAnalyzing(false);
    }
  };

  const graphData = useMemo(() => {
    if (!deepData?.videos) return [];
    
    const sorted = [...deepData.videos].sort((a: any, b: any) => new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime());
    
    let filtered = sorted;
    if (graphRange !== 'ALL') {
      const now = new Date().getTime();
      let months = 1;
      if (graphRange === '3M') months = 3;
      if (graphRange === '6M') months = 6;
      const cutoff = now - (months * 30 * 24 * 60 * 60 * 1000);
      filtered = sorted.filter((v: any) => new Date(v.publishedAt).getTime() >= cutoff);
    }
    
    return filtered.map((v: any) => ({
      date: new Date(v.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      views: v.views,
      title: v.title,
      thumbnail: v.thumbnail,
      url: v.url,
      timestamp: new Date(v.publishedAt).getTime()
    }));
  }, [deepData, graphRange]);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-[#181818] border border-[#272727] p-3 rounded-xl shadow-2xl w-64 animate-in fade-in zoom-in-95 duration-200 z-50">
          {data.thumbnail && (
            <div className="relative w-full h-36 mb-3 rounded-lg overflow-hidden bg-[#272727]">
              <img src={data.thumbnail} alt={data.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/10" />
            </div>
          )}
          <div className="text-[10px] text-[#aaaaaa] font-medium uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
            <Calendar className="w-3 h-3" /> Uploaded {data.date}
          </div>
          <div className="text-[13px] font-medium text-[#f1f1f1] leading-snug mb-2.5 line-clamp-2">{data.title}</div>
          <div className="flex items-center gap-1.5 text-[15px] font-bold text-[#ff0000]">
            <PlaySquare className="w-4 h-4" /> {formatNumber(data.views)} views
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full max-w-[1400px] mx-auto pb-12 animate-in fade-in duration-300">
      
      {/* Back Button */}
      <div className="mb-6">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-[#aaaaaa] hover:text-[#f1f1f1] font-medium text-[15px] transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Search Results
        </button>
      </div>

      <div className="bg-[#0f0f0f] border border-[#272727] rounded-2xl overflow-hidden shadow-2xl">
        {/* Banner */}
        <div className="relative h-48 sm:h-64 sm:h-80 bg-[#272727]">
          {channel.banner ? (
            <img src={channel.banner} alt="Banner" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gradient-to-r from-red-900/20 to-black" />
          )}
          
          {/* Avatar & Header Info */}
          <div className="absolute -bottom-12 left-6 sm:left-10 flex items-end gap-5">
            <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full border-4 border-[#0f0f0f] bg-[#272727] overflow-hidden">
              <img src={channel.avatar} alt={channel.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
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
            
            <div className="flex flex-wrap items-center gap-3">
              <div className="bg-[#272727] px-4 py-2 rounded-full flex items-center gap-2">
                <Flame className="w-5 h-5 text-[#ff0000]" />
                <div className="flex flex-col leading-tight">
                  <span className="text-[10px] text-[#aaaaaa] font-medium uppercase tracking-wide">Viral Score</span>
                  <span className="text-sm font-bold text-[#f1f1f1]">{channel.viralOpportunityScore} / 100</span>
                </div>
              </div>
              <button 
                onClick={handleDeepAnalyze}
                disabled={isDeepAnalyzing}
                className="bg-[#272727] text-[#f1f1f1] hover:bg-[#3f3f3f] disabled:opacity-50 disabled:hover:bg-[#272727] font-medium px-5 py-2.5 rounded-full transition-colors flex items-center gap-2 text-[15px]"
              >
                <RefreshCw className={`w-4 h-4 ${isDeepAnalyzing ? 'animate-spin' : ''}`} />
                {isDeepAnalyzing ? 'Updating...' : 'Refresh Stats'}
              </button>
              <a 
                href={`https://youtube.com/channel/${channel.id}`} 
                target="_blank" 
                rel="noreferrer"
                className="bg-[#f1f1f1] text-[#0f0f0f] hover:bg-[#d9d9d9] font-medium px-5 py-2.5 rounded-full transition-colors flex items-center gap-2 text-[15px]"
              >
                Visit Channel <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Top Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-10">
            <div className="bg-[#181818] border border-[#272727] p-5 rounded-xl">
              <div className="flex items-center gap-2 text-[#aaaaaa] text-[11px] font-medium uppercase tracking-wider mb-2">
                <Activity className="w-4 h-4" /> Total Views
              </div>
              <div className="text-2xl font-bold text-[#f1f1f1]">{channel.totalViews ? formatNumber(channel.totalViews) : '--'}</div>
            </div>
            <div className="bg-[#181818] border border-[#272727] p-5 rounded-xl relative overflow-hidden">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-[#aaaaaa] text-[11px] font-medium uppercase tracking-wider">
                  <PlaySquare className="w-4 h-4" /> 
                  {deepData ? 'True Avg (Last 50)' : 'Avg Views/Short'}
                </div>
                {deepData && !isDeepAnalyzing && <span className="bg-green-500/20 text-green-400 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase absolute top-4 right-4">Verified</span>}
              </div>
              <div className={`text-2xl font-bold ${deepData && !isDeepAnalyzing ? 'text-green-400' : 'text-[#f1f1f1]'}`}>
                {isDeepAnalyzing ? (
                  <div className="h-8 w-24 bg-[#2a2a2a] rounded animate-pulse mt-0.5" />
                ) : (
                  formatNumber(deepData ? deepData.trueAvgViews : channel.avgViewsPerShort)
                )}
              </div>
            </div>
            <div className="bg-[#181818] border border-[#272727] p-5 rounded-xl">
              <div className="flex items-center gap-2 text-[#aaaaaa] text-[11px] font-medium uppercase tracking-wider mb-2">
                <Calendar className="w-4 h-4" /> Frequency
              </div>
              <div className="text-2xl font-bold text-[#f1f1f1]">{channel.uploadFrequency || 'Unknown'}</div>
            </div>
            <div className="bg-[#181818] border border-[#272727] p-5 rounded-xl">
              <div className="flex items-center gap-2 text-[#aaaaaa] text-[11px] font-medium uppercase tracking-wider mb-2">
                <DollarSign className="w-4 h-4" /> Monetization
              </div>
              <div className={`text-2xl font-bold ${
                channel.monetizationStatus === 'Monetized' ? 'text-green-500' : 
                channel.monetizationStatus === 'Likely Monetized' ? 'text-yellow-500' : 
                channel.monetizationStatus === 'Not Monetized' ? 'text-red-500' : 'text-[#aaaaaa]'
              }`}>
                {channel.monetizationStatus}
              </div>
            </div>
          </div>

          {/* Graph & Insights */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6 items-stretch">
            
            <div className="lg:col-span-2 bg-[#181818] border border-[#272727] p-6 rounded-xl flex flex-col">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-[#f1f1f1] font-medium text-[15px]">Actual Views Over Time</h3>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={showUploads} onChange={e => setShowUploads(e.target.checked)} className="accent-blue-500 w-4 h-4" />
                    <span className="text-[#aaaaaa] text-[11px] uppercase tracking-wider font-medium">Show Uploads</span>
                  </label>
                  <select 
                    value={graphRange} 
                    onChange={e => setGraphRange(e.target.value as any)}
                    className="bg-[#272727] text-[#f1f1f1] border border-[#3f3f3f] rounded-md px-2 py-1.5 text-xs focus:ring-0 cursor-pointer outline-none"
                  >
                    <option value="1M">Last 30 Days</option>
                    <option value="3M">Last 3 Months</option>
                    <option value="6M">Last 6 Months</option>
                    <option value="ALL">All Available</option>
                  </select>
                </div>
              </div>
              <div className="flex-1 w-full min-h-[288px]">
                {isDeepAnalyzing ? (
                  <div className="w-full h-full bg-[#272727]/30 rounded-lg animate-pulse" />
                ) : graphData.length > 0 ? (
                  <ResponsiveContainer width="99%" height="100%">
                    <ComposedChart data={graphData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#ff0000" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#ff0000" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#272727" vertical={false} />
                      <XAxis dataKey="date" stroke="#aaaaaa" fontSize={12} tickLine={false} axisLine={false} dy={10} minTickGap={30} />
                      <YAxis 
                        stroke="#aaaaaa" 
                        fontSize={12} 
                        tickLine={false} 
                        axisLine={false} 
                        tickFormatter={(value) => `${formatNumber(value)}`}
                        dx={-10}
                      />
                      <Tooltip 
                        content={<CustomTooltip />}
                        cursor={{ stroke: '#3f3f3f', strokeWidth: 1, strokeDasharray: '5 5' }}
                      />
                      <Area type="monotone" dataKey="views" stroke="#ff0000" strokeWidth={3} fillOpacity={1} fill="url(#colorViews)" />
                      {showUploads && <Scatter dataKey="views" fill="#ffffff" />}
                    </ComposedChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[#aaaaaa]">No recent uploads found in this timeframe</div>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-6">
              <div className="bg-[#181818] border border-[#272727] p-6 rounded-xl">
                <h3 className="text-[#f1f1f1] font-medium text-[15px] mb-4">Growth Indicators</h3>
                <div className="space-y-4">
                  <div>
                    <div className="text-[11px] text-[#aaaaaa] uppercase tracking-wider mb-1">Engagement Estimate</div>
                    <div className="text-[15px] font-medium text-[#f1f1f1]">{channel.engagementEstimate || 'No data available'}</div>
                  </div>
                  <div className="h-[1px] bg-[#272727] w-full" />
                  <div>
                    <div className="text-[11px] text-[#aaaaaa] uppercase tracking-wider mb-1">First Upload</div>
                    <div className="text-[15px] font-medium text-[#f1f1f1]">{channel.firstUploadDate || 'Unknown'}</div>
                  </div>
                </div>
              </div>

              <div className="bg-[#181818] border border-[#272727] p-6 rounded-xl flex-1">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-[#f1f1f1] font-medium text-[15px]">
                    {deepData ? 'Verified Top Tags' : 'Keywords Detected'}
                  </h3>
                  {deepData && !isDeepAnalyzing && <span className="bg-green-500/20 text-green-400 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase">Verified</span>}
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {isDeepAnalyzing ? (
                    <>
                      <div className="h-[30px] w-20 bg-[#2a2a2a] rounded-md animate-pulse" />
                      <div className="h-[30px] w-24 bg-[#2a2a2a] rounded-md animate-pulse" style={{ animationDelay: '75ms' }} />
                      <div className="h-[30px] w-16 bg-[#2a2a2a] rounded-md animate-pulse" style={{ animationDelay: '150ms' }} />
                      <div className="h-[30px] w-28 bg-[#2a2a2a] rounded-md animate-pulse" style={{ animationDelay: '225ms' }} />
                    </>
                  ) : ((deepData ? deepData.topTags : channel.keywords) || []).length > 0 ? (deepData ? deepData.topTags : channel.keywords).map((kw: string, i: number) => (
                    <span key={i} className="bg-[#272727] text-[#f1f1f1] text-[13px] px-3 py-1.5 rounded-md">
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
          {(isDeepAnalyzing || ((deepData ? deepData.topPerforming : channel.mostViewedShorts) || []).length > 0) && (
            <div className="mt-6 bg-[#181818] border border-[#272727] p-6 rounded-xl">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-[#f1f1f1] font-medium text-[15px]">Top Performing Shorts</h3>
                {deepData && !isDeepAnalyzing && <span className="bg-green-500/20 text-green-400 text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider">Verified from last 50 videos</span>}
              </div>
              <div className="space-y-3">
                {isDeepAnalyzing ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="flex items-center justify-between p-4 rounded-xl border border-transparent bg-[#272727]/30 animate-pulse" style={{ animationDelay: `${i * 100}ms` }}>
                      <div className="flex items-center gap-4 w-full">
                        <div className="w-12 h-16 bg-[#333333] rounded-lg flex-shrink-0" />
                        <div className="space-y-2 flex-1">
                          <div className="h-4 w-1/3 bg-[#333333] rounded" />
                          <div className="h-3 w-24 bg-[#2a2a2a] rounded" />
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  (deepData ? deepData.topPerforming : channel.mostViewedShorts).map((video: any, idx: number) => (
                    <a key={idx} href={video.url} target="_blank" rel="noreferrer" className="flex items-center justify-between p-4 rounded-xl hover:bg-[#272727] border border-transparent hover:border-[#3f3f3f] transition-all group">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-16 bg-[#272727] rounded-lg flex items-center justify-center text-[#aaaaaa]">
                          <PlaySquare className="w-6 h-6" />
                        </div>
                        <div>
                          <div className="text-[15px] font-medium text-[#f1f1f1] group-hover:text-white line-clamp-1 mb-0.5">{video.title}</div>
                          <div className="text-[13px] text-[#aaaaaa]">{formatNumber(video.views)} views</div>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-[#aaaaaa] group-hover:text-[#f1f1f1]" />
                    </a>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
