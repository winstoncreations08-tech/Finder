export interface Channel {
  id: string;
  name: string;
  avatar: string;
  banner?: string;
  channelUrl?: string;
  niche: string;
  subscribers: number;
  totalShorts: number;
  avgViewsPerShort: number;
  totalViews?: number;
  latestUploadDate: string;
  firstUploadDate?: string;
  uploadFrequency?: string;
  channelAgeMonths: number;
  viralOpportunityScore: number;
  monetizationStatus: 'Monetized' | 'Likely Monetized' | 'Not Monetized' | 'Unknown';
  keywords?: string[];
  engagementEstimate?: string;
  socialLinks?: { platform: string, url: string }[];
  viewVelocityData?: { date: string; views: number }[];
  mostViewedShorts?: { title: string; views: number; url: string }[];
}

export const mockChannels: Channel[] = [
  {
    id: "1",
    name: "Growth Hacks Daily",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Growth",
    banner: "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?w=1920&h=500&fit=crop&q=100",
    channelUrl: "@growthhacksdaily",
    niche: "Finance & Business",
    subscribers: 15200,
    totalShorts: 29,
    avgViewsPerShort: 5200000,
    totalViews: 150800000,
    latestUploadDate: "2 days ago",
    firstUploadDate: "Oct 12, 2023",
    uploadFrequency: "2 videos/week",
    channelAgeMonths: 3,
    viralOpportunityScore: 98,
    monetizationStatus: 'Likely Monetized',
    engagementEstimate: "12.5%",
  },
  {
    id: "2",
    name: "Oddly Satisfying ASMR",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=ASMR",
    banner: "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=1920&h=500&fit=crop&q=100",
    channelUrl: "@oddlysatisfying",
    niche: "Entertainment",
    subscribers: 3400,
    totalShorts: 14,
    avgViewsPerShort: 1800000,
    totalViews: 25200000,
    latestUploadDate: "5 hours ago",
    firstUploadDate: "Jan 15, 2024",
    uploadFrequency: "1 video/week",
    channelAgeMonths: 1.5,
    viralOpportunityScore: 95,
    monetizationStatus: 'Unknown',
    engagementEstimate: "8.2%",
  },
  {
    id: "3",
    name: "Tech Gadgets 360",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Tech",
    banner: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1920&h=500&fit=crop&q=100",
    channelUrl: "@techgadgets360",
    niche: "Technology",
    subscribers: 45000,
    totalShorts: 85,
    avgViewsPerShort: 450000,
    totalViews: 38250000,
    latestUploadDate: "1 day ago",
    firstUploadDate: "Jun 20, 2023",
    uploadFrequency: "3 videos/week",
    channelAgeMonths: 8,
    viralOpportunityScore: 72,
    monetizationStatus: 'Monetized',
    engagementEstimate: "4.5%",
  },
  {
    id: "4",
    name: "Mindful Moments",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Mind",
    banner: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=1920&h=500&fit=crop&q=100",
    channelUrl: "@mindfulmoments",
    niche: "Health & Wellness",
    subscribers: 8900,
    totalShorts: 42,
    avgViewsPerShort: 850000,
    totalViews: 35700000,
    latestUploadDate: "3 days ago",
    firstUploadDate: "Nov 05, 2023",
    uploadFrequency: "4 videos/week",
    channelAgeMonths: 4,
    viralOpportunityScore: 88,
    monetizationStatus: 'Likely Monetized',
    engagementEstimate: "6.7%",
  },
  {
    id: "5",
    name: "Quick Recipes",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Food",
    banner: "https://images.unsplash.com/photo-1495195134817-a165b404ed1d?w=1920&h=500&fit=crop&q=100",
    channelUrl: "@quickrecipes",
    niche: "Food & Cooking",
    subscribers: 125000,
    totalShorts: 156,
    avgViewsPerShort: 210000,
    totalViews: 32760000,
    latestUploadDate: "12 hours ago",
    firstUploadDate: "Jan 10, 2023",
    uploadFrequency: "Daily",
    channelAgeMonths: 14,
    viralOpportunityScore: 64,
    monetizationStatus: 'Monetized',
    engagementEstimate: "3.2%",
  },
  {
    id: "6",
    name: "Mystery Facts",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Mystery",
    banner: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=1920&h=500&fit=crop&q=100",
    channelUrl: "@mysteryfacts",
    niche: "Education",
    subscribers: 1200,
    totalShorts: 8,
    avgViewsPerShort: 3200000,
    totalViews: 25600000,
    latestUploadDate: "1 week ago",
    firstUploadDate: "Feb 01, 2024",
    uploadFrequency: "1 video/month",
    channelAgeMonths: 1,
    viralOpportunityScore: 99,
    monetizationStatus: 'Not Monetized',
    engagementEstimate: "18.4%",
  }
];

export const formatNumber = (num: number | undefined | null) => {
  if (num === undefined || num === null || Number.isNaN(num)) return '0';
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
};
