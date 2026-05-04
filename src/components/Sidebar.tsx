import { Play, ChevronDown } from 'lucide-react';
import * as Slider from '@radix-ui/react-slider';

export interface FilterState {
  shortsCount: [number, number];
  minViews: number;
  channelAge: string;
  sortBy: string;
}

interface SidebarProps {
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
}

export function Sidebar({ filters, onFilterChange }: SidebarProps) {
  return (
    <aside className="w-[240px] bg-[#0f0f0f] border-r border-[#272727] h-screen overflow-y-auto hidden md:block flex-shrink-0">
      <div className="py-4">
        <div className="flex items-center gap-3 mb-6 px-4">
          <div className="text-[#ff0000] flex items-center justify-center">
            <Play className="w-8 h-8 fill-current" />
          </div>
          <h1 className="text-xl font-bold text-[#f1f1f1] tracking-tight">
            Finder
          </h1>
        </div>

        <div className="space-y-7 mt-4">
          {/* Sort By */}
          <div className="space-y-3 px-4">
            <div className="text-[13px] font-medium text-[#f1f1f1]">
              Sort By
            </div>
            <div className="relative">
              <select 
                value={filters.sortBy}
                onChange={(e) => onFilterChange({ ...filters, sortBy: e.target.value })}
                className="w-full appearance-none bg-[#121212] hover:bg-[#272727] border border-[#272727] rounded-lg px-3 py-2.5 pr-8 text-[13px] text-[#f1f1f1] focus:outline-none transition-all cursor-pointer"
              >
                <option className="bg-[#0f0f0f]" value="score">Viral Score</option>
                <option className="bg-[#0f0f0f]" value="views">Avg Views/Short</option>
                <option className="bg-[#0f0f0f]" value="subs">Total Subscribers</option>
                <option className="bg-[#0f0f0f]" value="new">Newest Age</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#aaaaaa] pointer-events-none" />
            </div>
          </div>

          <div className="h-[1px] bg-[#272727] w-full" />

          {/* Shorts Upload Count */}
          <div className="space-y-4 px-4">
            <div className="flex items-center justify-between text-[13px] font-medium text-[#f1f1f1]">
              <span>Shorts Count</span>
              <span className="text-[#aaaaaa]">
                {filters.shortsCount[0]} - {filters.shortsCount[1] === 200 ? '200+' : filters.shortsCount[1]}
              </span>
            </div>
            <div className="px-1.5">
              <Slider.Root
                className="relative flex items-center select-none touch-none w-full h-4"
                value={filters.shortsCount}
                max={200}
                step={1}
                onValueChange={(val) => onFilterChange({ ...filters, shortsCount: val as [number, number] })}
              >
                <Slider.Track className="bg-[#272727] relative grow rounded-full h-1">
                  <Slider.Range className="absolute bg-[#f1f1f1] rounded-full h-full" />
                </Slider.Track>
                <Slider.Thumb className="block w-3 h-3 bg-[#f1f1f1] rounded-full hover:bg-white hover:scale-110 focus:outline-none focus:ring-4 focus:ring-[#f1f1f1]/20 transition-all cursor-grab" />
                <Slider.Thumb className="block w-3 h-3 bg-[#f1f1f1] rounded-full hover:bg-white hover:scale-110 focus:outline-none focus:ring-4 focus:ring-[#f1f1f1]/20 transition-all cursor-grab" />
              </Slider.Root>
            </div>
          </div>

          <div className="h-[1px] bg-[#272727] w-full" />

          {/* Average Views Per Short */}
          <div className="space-y-4 px-4">
            <div className="flex items-center justify-between text-[13px] font-medium text-[#f1f1f1]">
              <span>Min Avg Views</span>
              <span className="text-[#aaaaaa]">
                {filters.minViews >= 1000000 
                  ? `${(filters.minViews / 1000000).toFixed(1)}M+` 
                  : filters.minViews >= 1000 
                    ? `${(filters.minViews / 1000).toFixed(0)}K+` 
                    : `${filters.minViews}+`}
              </span>
            </div>
            <div className="px-1.5">
              <Slider.Root
                className="relative flex items-center select-none touch-none w-full h-4"
                value={[filters.minViews]}
                max={5000000}
                step={50000}
                onValueChange={(val) => onFilterChange({ ...filters, minViews: val[0] })}
              >
                <Slider.Track className="bg-[#272727] relative grow rounded-full h-1">
                  <Slider.Range className="absolute bg-[#f1f1f1] rounded-full h-full" />
                </Slider.Track>
                <Slider.Thumb className="block w-3 h-3 bg-[#f1f1f1] rounded-full hover:bg-white hover:scale-110 focus:outline-none focus:ring-4 focus:ring-[#f1f1f1]/20 transition-all cursor-grab" />
              </Slider.Root>
            </div>
          </div>

          <div className="h-[1px] bg-[#272727] w-full" />

          {/* Channel Age */}
          <div className="space-y-3 px-4">
            <div className="text-[13px] font-medium text-[#f1f1f1]">
              Max Channel Age
            </div>
            <div className="relative">
              <select 
                value={filters.channelAge}
                onChange={(e) => onFilterChange({ ...filters, channelAge: e.target.value })}
                className="w-full appearance-none bg-[#121212] hover:bg-[#272727] border border-[#272727] rounded-lg px-3 py-2.5 pr-8 text-[13px] text-[#f1f1f1] focus:outline-none transition-all cursor-pointer"
              >
                <option className="bg-[#0f0f0f]" value="Any Time">Any Time</option>
                <option className="bg-[#0f0f0f]" value="Last Month">Less than 1 Month</option>
                <option className="bg-[#0f0f0f]" value="Last 3 Months">Less than 3 Months</option>
                <option className="bg-[#0f0f0f]" value="Last 6 Months">Less than 6 Months</option>
                <option className="bg-[#0f0f0f]" value="Last Year">Less than 1 Year</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#aaaaaa] pointer-events-none" />
            </div>
          </div>

          <div className="h-[1px] bg-[#272727] w-full" />

          {/* Viral Growth Filters */}
          <div className="space-y-4 px-4 pb-4 opacity-50 pointer-events-none" title="Coming soon">
            <div className="text-[13px] font-medium text-[#f1f1f1]">
              Growth Pattern
            </div>
            <div className="space-y-4">
              {[
                'Explosive Growth',
                'Low Subs, High Views',
                'Fast Rising',
                'High Engagement'
              ].map((filter, i) => (
                <label key={i} className="flex items-center gap-3.5 cursor-pointer group">
                  <div className="relative flex items-center justify-center w-4 h-4">
                    <input type="checkbox" className="peer appearance-none w-4 h-4 border-[1.5px] border-[#aaaaaa] rounded-[3px] bg-transparent checked:bg-[#f1f1f1] checked:border-[#f1f1f1] transition-all cursor-pointer" />
                    <svg className="absolute w-3 h-3 text-[#0f0f0f] pointer-events-none opacity-0 peer-checked:opacity-100" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-[13px] text-[#aaaaaa] group-hover:text-[#f1f1f1] transition-colors">{filter}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
