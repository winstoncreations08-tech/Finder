import { useState, useEffect, useRef } from 'react';
import { Search, Settings, History, Play } from 'lucide-react';

interface TopBarProps {
  onOpenSettings: () => void;
  onSearch: (query: string) => void;
}

export function TopBar({ onOpenSettings, onSearch }: TopBarProps) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('recent_searches');
    if (saved) {
      setRecentSearches(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const fetchSuggestions = async () => {
      if (!query.trim()) {
        setSuggestions([]);
        return;
      }
      try {
        const res = await fetch(`http://localhost:3000/api/suggest?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setSuggestions(data.slice(0, 10)); // max 10
      } catch {
        setSuggestions([]);
      }
    };

    const timer = setTimeout(fetchSuggestions, 200); // 200ms debounce
    return () => clearTimeout(timer);
  }, [query]);

  const handleSubmit = (e?: React.FormEvent, searchOverride?: string) => {
    if (e) e.preventDefault();
    const finalQuery = searchOverride || query;
    if (finalQuery.trim()) {
      onSearch(finalQuery);
      setQuery(finalQuery);
      setShowDropdown(false);

      // Save to recent
      const newRecents = [finalQuery, ...recentSearches.filter(q => q !== finalQuery)].slice(0, 10);
      setRecentSearches(newRecents);
      localStorage.setItem('recent_searches', JSON.stringify(newRecents));
    }
  };

  return (
    <div className="sticky top-0 z-40 bg-[#0f0f0f] px-4 py-3 flex items-center justify-between gap-4">
      <div className="flex items-center gap-2 w-12 sm:w-32 lg:w-48 pl-2 sm:pl-4">
        <div className="text-[#ff0000] flex items-center justify-center">
          <Play className="w-8 h-8 fill-current" />
        </div>
        <h1 className="text-xl font-bold text-[#f1f1f1] tracking-tight hidden sm:block">
          Finder
        </h1>
      </div>
      
      <div className="flex-1 flex justify-center items-center">
        <form ref={dropdownRef} onSubmit={handleSubmit} className="w-full max-w-2xl flex items-center h-10 relative">
          <div className="relative w-full flex items-center border border-[#272727] bg-[#121212] rounded-l-full overflow-hidden focus-within:border-[#1c62b9] h-full shadow-inner z-[51]">
            <div className="pl-4 pr-2 text-[#aaaaaa] hidden sm:block">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              placeholder="Search channels..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setShowDropdown(true);
              }}
              onFocus={() => setShowDropdown(true)}
              className="w-full bg-transparent py-2 text-[15px] text-[#f1f1f1] placeholder:text-[#aaaaaa] focus:outline-none font-normal"
            />
          </div>
          <button type="submit" className="px-5 border border-l-0 border-[#272727] bg-[#222222] hover:bg-[#303030] transition-colors rounded-r-full h-full flex items-center justify-center text-[#f1f1f1] z-[51]">
            <Search className="w-5 h-5 opacity-80" />
          </button>

          {/* Autocomplete Dropdown */}
          {showDropdown && (query || recentSearches.length > 0) && (
            <div className="absolute top-12 left-0 w-full sm:w-[calc(100%-60px)] bg-[#212121] border border-[#272727] rounded-xl shadow-2xl overflow-hidden py-3 z-50">
              {!query ? (
                <>
                  {recentSearches.map((recent, i) => (
                    <button 
                      key={i} 
                      type="button" 
                      onClick={() => handleSubmit(undefined, recent)}
                      className="w-full text-left px-4 py-1.5 hover:bg-[#3d3d3d] flex items-center gap-3 text-[#f1f1f1] text-[15px] font-medium"
                    >
                      <History className="w-4 h-4 text-[#aaaaaa]" />
                      {recent}
                    </button>
                  ))}
                </>
              ) : (
                <>
                  {suggestions.map((suggestion, i) => {
                    // Make the matched part bold
                    const matchIndex = suggestion.toLowerCase().indexOf(query.toLowerCase());
                    const before = suggestion.slice(0, matchIndex);
                    const match = suggestion.slice(matchIndex, matchIndex + query.length);
                    const after = suggestion.slice(matchIndex + query.length);

                    return (
                      <button 
                        key={i} 
                        type="button" 
                        onClick={() => handleSubmit(undefined, suggestion)}
                        className="w-full text-left px-4 py-1.5 hover:bg-[#3d3d3d] flex items-center gap-3 text-[#f1f1f1] text-[15px] font-medium"
                      >
                        <Search className="w-4 h-4 text-[#aaaaaa]" />
                        <span>
                          {matchIndex >= 0 ? (
                            <>
                              {before}<strong className="font-bold">{match}</strong>{after}
                            </>
                          ) : (
                            suggestion
                          )}
                        </span>
                      </button>
                    );
                  })}
                  {suggestions.length === 0 && (
                    <div className="px-4 py-2 text-[#aaaaaa] text-sm italic">
                      No suggestions found
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </form>
      </div>

      <div className="flex items-center gap-2 md:gap-3 w-12 sm:w-32 lg:w-48 justify-end pr-2 sm:pr-4">
        <button onClick={onOpenSettings} className="p-2 rounded-full hover:bg-[#272727] text-[#aaaaaa] hover:text-[#f1f1f1] transition-colors" title="API Settings">
          <Settings className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

