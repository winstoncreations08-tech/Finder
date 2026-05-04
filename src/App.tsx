import { useState, useMemo, useEffect } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import * as Slider from '@radix-ui/react-slider';

export interface FilterState {
  shortsCount: [number, number];
  avgViews: [number, number];
  channelAge: string;
  sortBy: string;
}
import { TopBar } from './components/TopBar';
import { ChannelCard } from './components/ChannelCard';
import { ChannelCardSkeleton } from './components/ChannelCardSkeleton';
import { ChannelPage } from './components/ChannelPage';
import { SettingsModal } from './components/SettingsModal';
import { mockChannels, type Channel } from './data/mockData';

function App() {
  const [channels, setChannels] = useState<Channel[]>(mockChannels);
  const [selectedChannel, setSelectedChannel] = useState<Channel | null>(null);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Pagination State
  const [nextPageToken, setNextPageToken] = useState<string | null>(null);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [currentQuery, setCurrentQuery] = useState('youtube shorts');
  const [didYouMean, setDidYouMean] = useState<string | null>(null);
  const [autoFetchCount, setAutoFetchCount] = useState(0);

  // Filter State
  const [filters, setFilters] = useState<FilterState>({
    shortsCount: [0, 200],
    avgViews: [0, 5000000],
    channelAge: 'Any Time',
    sortBy: 'score'
  });

  const filteredChannels = useMemo(() => {
    const result = channels.filter(channel => {
      // Check shorts count (if 200 is selected, treat it as 200+)
      const isOverMax = filters.shortsCount[1] === 200;
      if (channel.totalShorts < filters.shortsCount[0]) return false;
      if (!isOverMax && channel.totalShorts > filters.shortsCount[1]) return false;

      // Check avg views (if 5000000 is selected, treat it as 5M+)
      const isViewsOverMax = filters.avgViews[1] === 5000000;
      if (channel.avgViewsPerShort < filters.avgViews[0]) return false;
      if (!isViewsOverMax && channel.avgViewsPerShort > filters.avgViews[1]) return false;

      // Check channel age
      if (filters.channelAge !== 'Any Time') {
        const ageMap: Record<string, number> = {
          'Last Month': 1,
          'Last 3 Months': 3,
          'Last 6 Months': 6,
          'Last Year': 12
        };
        const maxMonths = ageMap[filters.channelAge];
        if (maxMonths && channel.channelAgeMonths > maxMonths) return false;
      }

      return true;
    });

    // Apply sorting
    result.sort((a, b) => {
      switch (filters.sortBy) {
        case 'views': return (b.avgViewsPerShort || 0) - (a.avgViewsPerShort || 0);
        case 'subs': return (b.subscribers || 0) - (a.subscribers || 0);
        case 'new': return (a.channelAgeMonths || 0) - (b.channelAgeMonths || 0); // younger first
        case 'score':
        default: return (b.viralOpportunityScore || 0) - (a.viralOpportunityScore || 0);
      }
    });

    return result;
  }, [channels, filters]);

  useEffect(() => {
    setAutoFetchCount(0);
  }, [filters]);

  const handleSearch = async (query: string, isCorrection = false) => {
    setIsLoading(true);
    setError(null);
    setCurrentQuery(query);
    setAutoFetchCount(0);
    
    const apiKey = localStorage.getItem('yt_api_key');
    
    try {
      const response = await fetch(`http://localhost:3000/api/channels/search?q=${encodeURIComponent(query)}`, {
        headers: {
          ...(apiKey ? { 'x-api-key': apiKey } : {})
        }
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        if (response.status === 401) {
          setIsSettingsOpen(true);
        }
        throw new Error(data.error || 'Failed to fetch data');
      }
      
      setChannels(data.data);
      setNextPageToken(data.nextPageToken || null);
      if (!isCorrection) {
        setDidYouMean(data.didYouMean || null);
      } else {
        setDidYouMean(null);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoadMore = async (isAuto = false) => {
    if (!nextPageToken || isFetchingMore) return;
    
    if (!isAuto) {
      setAutoFetchCount(0);
    }
    
    setIsFetchingMore(true);
    setError(null);
    
    const apiKey = localStorage.getItem('yt_api_key');
    
    try {
      const response = await fetch(`http://localhost:3000/api/channels/search?q=${encodeURIComponent(currentQuery)}&pageToken=${nextPageToken}`, {
        headers: {
          ...(apiKey ? { 'x-api-key': apiKey } : {})
        }
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        if (response.status === 401) {
          setIsSettingsOpen(true);
        }
        throw new Error(data.error || 'Failed to fetch more data');
      }
      
      setChannels(prev => [...prev, ...data.data]);
      setNextPageToken(data.nextPageToken || null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsFetchingMore(false);
    }
  };

  useEffect(() => {
    if (
      channels.length > 0 && 
      filteredChannels.length < 12 && 
      nextPageToken && 
      !isFetchingMore && 
      !isLoading && 
      autoFetchCount < 5
    ) {
      const timer = setTimeout(() => {
        setAutoFetchCount(prev => prev + 1);
        handleLoadMore(true);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [filteredChannels.length, nextPageToken, isFetchingMore, isLoading, channels.length, autoFetchCount]);

  if (selectedChannel) {
    return (
      <div className="min-h-screen bg-[#0f0f0f] text-[#f1f1f1] font-sans selection:bg-[#aaaaaa]/30 p-4 sm:p-6 lg:p-8">
        <ChannelPage 
          channel={selectedChannel} 
          onBack={() => setSelectedChannel(null)} 
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#0f0f0f] text-[#f1f1f1] font-sans selection:bg-[#aaaaaa]/30">
      <TopBar 
        onOpenSettings={() => setIsSettingsOpen(true)}
        onSearch={(q) => handleSearch(q)}
      />
      
      <main className="flex-1 flex flex-col min-w-0 min-h-0 bg-[#0f0f0f]">
        
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-[1400px] mx-auto animate-in fade-in duration-300">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-medium text-[#f1f1f1] mb-1">
                  Search Results
                </h2>
                <p className="text-[#aaaaaa] text-sm">
                  {isLoading ? 'Searching...' : `Found ${filteredChannels.length} results`}
                </p>
              </div>
              <button 
                onClick={() => setIsFiltersOpen(!isFiltersOpen)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full font-medium transition-colors ${isFiltersOpen ? 'bg-[#f1f1f1] text-[#0f0f0f]' : 'hover:bg-[#272727] text-[#f1f1f1]'}`}
              >
                <SlidersHorizontal className="w-4 h-4" />
                Filters
              </button>
            </div>

            {isFiltersOpen && (
              <div className="mb-6 bg-[#0f0f0f] border-y border-[#272727] py-6 animate-in slide-in-from-top-2 duration-200">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 max-w-6xl">
                  {/* Sort By Column */}
                  <div className="space-y-4">
                    <div className="text-[13px] font-medium text-[#f1f1f1] uppercase tracking-wider mb-2 border-b border-[#272727] pb-2">
                      Sort By
                    </div>
                    {['score', 'views', 'subs', 'new'].map(val => (
                      <label key={val} className="flex items-center gap-3 cursor-pointer group">
                        <div className="relative flex items-center justify-center w-4 h-4">
                          <input 
                            type="radio" 
                            name="sort" 
                            checked={filters.sortBy === val} 
                            onChange={() => setFilters({ ...filters, sortBy: val })} 
                            className="peer appearance-none w-4 h-4 border-[1.5px] border-[#aaaaaa] rounded-full bg-transparent checked:border-[#f1f1f1] transition-all cursor-pointer" 
                          />
                          <div className="absolute w-2 h-2 bg-[#f1f1f1] rounded-full opacity-0 peer-checked:opacity-100 transition-opacity" />
                        </div>
                        <span className={`text-[14px] ${filters.sortBy === val ? 'text-[#f1f1f1]' : 'text-[#aaaaaa] group-hover:text-[#f1f1f1]'} transition-colors`}>
                          {val === 'score' ? 'Viral Score' : val === 'views' ? 'Avg Views/Short' : val === 'subs' ? 'Subscribers' : 'Newest Age'}
                        </span>
                      </label>
                    ))}
                  </div>

                  {/* Channel Age Column */}
                  <div className="space-y-4">
                    <div className="text-[13px] font-medium text-[#f1f1f1] uppercase tracking-wider mb-2 border-b border-[#272727] pb-2">
                      Upload Date
                    </div>
                    {['Any Time', 'Last Month', 'Last 3 Months', 'Last 6 Months', 'Last Year'].map(val => (
                      <label key={val} className="flex items-center gap-3 cursor-pointer group">
                        <div className="relative flex items-center justify-center w-4 h-4">
                          <input 
                            type="radio" 
                            name="age" 
                            checked={filters.channelAge === val} 
                            onChange={() => setFilters({ ...filters, channelAge: val })} 
                            className="peer appearance-none w-4 h-4 border-[1.5px] border-[#aaaaaa] rounded-full bg-transparent checked:border-[#f1f1f1] transition-all cursor-pointer" 
                          />
                          <div className="absolute w-2 h-2 bg-[#f1f1f1] rounded-full opacity-0 peer-checked:opacity-100 transition-opacity" />
                        </div>
                        <span className={`text-[14px] ${filters.channelAge === val ? 'text-[#f1f1f1]' : 'text-[#aaaaaa] group-hover:text-[#f1f1f1]'} transition-colors`}>
                          {val}
                        </span>
                      </label>
                    ))}
                  </div>

                  {/* Sliders Column */}
                  <div className="space-y-6 md:col-span-2">
                    {/* Shorts Count */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between text-[13px] font-medium text-[#f1f1f1] uppercase tracking-wider border-b border-[#272727] pb-2">
                        <span>Shorts Count</span>
                        <span className="text-[#aaaaaa] text-xs font-normal normal-case">
                          {filters.shortsCount[0]} - {filters.shortsCount[1] === 200 ? '200+' : filters.shortsCount[1]}
                        </span>
                      </div>
                      <div className="px-1.5 pt-2">
                        <Slider.Root
                          className="relative flex items-center select-none touch-none w-full h-4"
                          value={filters.shortsCount}
                          max={200}
                          step={1}
                          onValueChange={(val) => setFilters({ ...filters, shortsCount: val as [number, number] })}
                        >
                          <Slider.Track className="bg-[#272727] relative grow rounded-full h-1">
                            <Slider.Range className="absolute bg-[#f1f1f1] rounded-full h-full" />
                          </Slider.Track>
                          <Slider.Thumb className="block w-3.5 h-3.5 bg-[#f1f1f1] rounded-full hover:bg-white hover:scale-110 focus:outline-none focus:ring-4 focus:ring-[#f1f1f1]/20 transition-all cursor-grab" />
                          <Slider.Thumb className="block w-3.5 h-3.5 bg-[#f1f1f1] rounded-full hover:bg-white hover:scale-110 focus:outline-none focus:ring-4 focus:ring-[#f1f1f1]/20 transition-all cursor-grab" />
                        </Slider.Root>
                      </div>
                    </div>

                    {/* Avg Views Range */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between text-[13px] font-medium text-[#f1f1f1] uppercase tracking-wider border-b border-[#272727] pb-2">
                        <span>Avg Views</span>
                        <span className="text-[#aaaaaa] text-xs font-normal normal-case">
                          {filters.avgViews[0] >= 1000000 ? `${(filters.avgViews[0] / 1000000).toFixed(1)}M` : filters.avgViews[0] >= 1000 ? `${(filters.avgViews[0] / 1000).toFixed(0)}K` : filters.avgViews[0]} 
                          {' - '}
                          {filters.avgViews[1] === 5000000 ? '5M+' : filters.avgViews[1] >= 1000000 ? `${(filters.avgViews[1] / 1000000).toFixed(1)}M` : filters.avgViews[1] >= 1000 ? `${(filters.avgViews[1] / 1000).toFixed(0)}K` : filters.avgViews[1]}
                        </span>
                      </div>
                      <div className="px-1.5 pt-2">
                        <Slider.Root
                          className="relative flex items-center select-none touch-none w-full h-4"
                          value={filters.avgViews}
                          max={5000000}
                          step={50000}
                          onValueChange={(val) => setFilters({ ...filters, avgViews: val as [number, number] })}
                        >
                          <Slider.Track className="bg-[#272727] relative grow rounded-full h-1">
                            <Slider.Range className="absolute bg-[#f1f1f1] rounded-full h-full" />
                          </Slider.Track>
                          <Slider.Thumb className="block w-3.5 h-3.5 bg-[#f1f1f1] rounded-full hover:bg-white hover:scale-110 focus:outline-none focus:ring-4 focus:ring-[#f1f1f1]/20 transition-all cursor-grab" />
                          <Slider.Thumb className="block w-3.5 h-3.5 bg-[#f1f1f1] rounded-full hover:bg-white hover:scale-110 focus:outline-none focus:ring-4 focus:ring-[#f1f1f1]/20 transition-all cursor-grab" />
                        </Slider.Root>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {didYouMean && !isLoading && (
              <div className="bg-[#181818] border border-[#272727] text-[#aaaaaa] p-4 rounded-xl mb-6 text-[15px]">
                <span className="mr-2">Did you mean:</span>
                <button 
                  onClick={() => handleSearch(didYouMean, true)}
                  className="font-medium text-blue-400 hover:text-blue-300 hover:underline"
                >
                  {didYouMean}
                </button>
              </div>
            )}

            {error && (
              <div className="bg-red-900/20 border border-red-900/50 text-red-500 p-4 rounded-lg mb-6">
                {error}
              </div>
            )}

            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4">
                {Array.from({ length: 12 }).map((_, i) => (
                  <ChannelCardSkeleton key={i} />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4">
                {filteredChannels.length > 0 ? (
                  filteredChannels.map((channel, index) => (
                    <ChannelCard 
                      key={channel.id} 
                      channel={channel} 
                      index={index} 
                      onClick={() => setSelectedChannel(channel)}
                    />
                  ))
                ) : (
                  <div className="col-span-full py-20 text-center text-[#aaaaaa]">
                    No channels match your current filters. Try adjusting the sidebar.
                  </div>
                )}
              </div>
            )}
            
            {!isLoading && channels.length > 0 && nextPageToken && (
              <div className="mt-12 flex justify-center pb-12">
                <button 
                  onClick={() => handleLoadMore(false)}
                  disabled={isFetchingMore}
                  className="px-6 py-2 rounded-full text-sm font-medium text-[#f1f1f1] bg-[#272727] hover:bg-[#3f3f3f] disabled:opacity-50 transition-colors flex items-center gap-2"
                >
                  {isFetchingMore ? (
                    <div className="w-4 h-4 border-2 border-[#aaaaaa] border-t-transparent rounded-full animate-spin" />
                  ) : null}
                  {isFetchingMore ? (autoFetchCount > 0 ? 'Auto-searching...' : 'Loading...') : 'Show more'}
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
      />
    </div>
  );
}

export default App;
