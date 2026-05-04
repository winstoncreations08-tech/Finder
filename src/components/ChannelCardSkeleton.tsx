export function ChannelCardSkeleton() {
  return (
    <div className="bg-[#0f0f0f] rounded-lg p-0 flex flex-col border border-transparent animate-pulse">
      <div className="p-3">
        <div className="flex gap-3">
          <div className="w-14 h-14 rounded-full bg-[#272727] mt-1 flex-shrink-0" />
          <div className="flex-1 min-w-0 py-1">
            <div className="h-4 bg-[#2a2a2a] rounded w-3/4 mb-2" />
            <div className="flex flex-col gap-1.5">
              <div className="h-3 bg-[#272727] rounded w-1/2" />
              <div className="h-3 bg-[#272727] rounded w-2/3" />
            </div>
          </div>
          
          <div className="flex flex-col items-center justify-start pt-1">
            <div className="w-10 h-6 bg-[#272727] rounded-full" />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 bg-[#272727]/30 rounded-lg p-3">
          <div className="flex flex-col min-w-0 gap-1.5">
            <div className="h-3 bg-[#2a2a2a] rounded w-16" />
            <div className="h-4 bg-[#2a2a2a] rounded w-20" />
          </div>
          <div className="flex flex-col items-end min-w-0 gap-1.5">
            <div className="h-3 bg-[#2a2a2a] rounded w-16" />
            <div className="h-4 bg-[#2a2a2a] rounded w-24" />
          </div>
        </div>
      </div>
    </div>
  );
}
