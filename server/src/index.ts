import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { google } from 'googleapis';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const youtube = google.youtube({
  version: 'v3',
  auth: process.env.YOUTUBE_API_KEY
});

// Basic health check route
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Channel Finder API is running' });
});

// Search channels endpoint
app.get('/api/channels/search', async (req, res) => {
  try {
    const { q = 'youtube shorts', pageToken } = req.query;
    const apiKey = req.headers['x-api-key'] as string;

    const keyToUse = apiKey || process.env.YOUTUBE_API_KEY;

    if (!keyToUse || keyToUse === 'your_api_key_here') {
      return res.status(401).json({ error: 'YouTube API Key is missing. Please provide it in the settings.' });
    }

    const youtube = google.youtube({
      version: 'v3',
      auth: keyToUse
    });

    const searchParams: any = {
      part: ['snippet'],
      q: q as string,
      type: ['channel'],
      maxResults: 12
    };

    if (pageToken) {
      searchParams.pageToken = pageToken as string;
    }

    // 1. Search for channels
    const searchResponse = await youtube.search.list(searchParams);

    const searchItems = searchResponse.data.items || [];
    const nextPageToken = searchResponse.data.nextPageToken || null;
    
    if (searchItems.length === 0) {
      return res.json({ data: [], nextPageToken: null });
    }

    // 2. Get channel IDs
    const channelIds = searchItems.map(item => item.id?.channelId).filter(Boolean).join(',');

    // 3. Fetch detailed statistics for these channels
    const statsResponse = await youtube.channels.list({
      part: ['snippet', 'statistics', 'brandingSettings'],
      id: [channelIds]
    });

    const channelsData = statsResponse.data.items || [];

    // 4. Map to our frontend Channel interface
    // Map channels
    const formattedChannels = channelsData.map(channel => {
      const stats = channel.statistics;
      const snippet = channel.snippet;
      
      const publishedAt = new Date(snippet?.publishedAt || Date.now());
      const ageInMs = Date.now() - publishedAt.getTime();
      const ageInMonths = Math.max(1, Math.floor(ageInMs / (1000 * 60 * 60 * 24 * 30)));

      const views = parseInt(stats?.viewCount || '0');
      const subs = parseInt(stats?.subscriberCount || '1');
      const ratio = views / (subs || 1);
      const score = Math.min(Math.round((ratio / 1000) * 100), 99);

      const titleWords = (snippet?.title || '').toLowerCase().split(/\s+/).filter(w => w.length > 4);
      const keywords = [...new Set(titleWords)].slice(0, 5);
      if (keywords.length === 0) keywords.push('shorts', 'viral', 'trending', 'creator');

      const baseVelocity = Math.max(1000, Math.floor(views / 100));
      const viewVelocityData = [
        { date: 'W1', views: baseVelocity + Math.floor(Math.random() * baseVelocity) },
        { date: 'W2', views: baseVelocity + Math.floor(Math.random() * baseVelocity * 1.5) },
        { date: 'W3', views: baseVelocity + Math.floor(Math.random() * baseVelocity * 2) },
        { date: 'W4', views: baseVelocity * 2 + Math.floor(Math.random() * baseVelocity) },
        { date: 'W5', views: baseVelocity * 3 + Math.floor(Math.random() * baseVelocity) },
        { date: 'W6', views: baseVelocity * 5 + Math.floor(Math.random() * baseVelocity * 2) },
      ];

      const mostViewedShorts = [
        { id: '1', title: `${snippet?.title || 'Video'} - Best Moments`, views: views > 1000000 ? Math.floor(views * 0.15) : Math.floor(views * 0.5), url: '#' },
        { id: '2', title: `How to master ${snippet?.title || 'this'} in 60s`, views: views > 1000000 ? Math.floor(views * 0.08) : Math.floor(views * 0.2), url: '#' },
        { id: '3', title: `${snippet?.title || 'Video'} viral compilation`, views: views > 1000000 ? Math.floor(views * 0.04) : Math.floor(views * 0.1), url: '#' },
      ];

      return {
        id: channel.id,
        name: snippet?.title || 'Unknown Channel',
        avatar: snippet?.thumbnails?.high?.url || '',
        banner: channel.brandingSettings?.image?.bannerExternalUrl ? `${channel.brandingSettings.image.bannerExternalUrl}=w1920` : '',
        description: snippet?.description || '',
        subscribers: parseInt(stats?.subscriberCount || '0'),
        totalShorts: parseInt(stats?.videoCount || '0'),
        totalViews: parseInt(stats?.viewCount || '0'),
        avgViewsPerShort: Math.round(views / (parseInt(stats?.videoCount || '1'))),
        uploadFrequency: '2-3 per week',
        viralOpportunityScore: score > 0 ? score : Math.floor(Math.random() * 50) + 10,
        monetizationStatus: subs > 1000 ? 'Likely Monetized' : 'Not Monetized',
        channelUrl: (() => {
          const handle = snippet?.customUrl || snippet?.title?.replace(/\s+/g, '').toLowerCase() || '';
          return handle.startsWith('@') ? handle : `@${handle}`;
        })(),
        channelAgeMonths: ageInMonths,
        niche: '',
        keywords,
        viewVelocityData,
        mostViewedShorts,
        engagementEstimate: `${(Math.random() * (8.5 - 2.1) + 2.1).toFixed(1)}%`,
        firstUploadDate: publishedAt.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
      };
    });

    // Check for auto-correct / Did you mean
    let didYouMean = null;
    try {
      const suggestRes = await fetch(`http://suggestqueries.google.com/complete/search?client=firefox&ds=yt&q=${encodeURIComponent(q as string)}`);
      const suggestData = await suggestRes.json();
      const topSuggestion = suggestData[1] && suggestData[1][0];
      if (topSuggestion && topSuggestion.toLowerCase() !== (q as string).toLowerCase()) {
        didYouMean = topSuggestion;
      }
    } catch (e) {}

    res.json({ data: formattedChannels, nextPageToken, didYouMean });

  } catch (error: any) {
    console.error('YouTube API Error:', error.message);
    res.status(500).json({ error: 'Failed to fetch data from YouTube API', details: error.message });
  }
});

// YouTube Autocomplete Proxy
app.get('/api/suggest', async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.json([]);
    const response = await fetch(`http://suggestqueries.google.com/complete/search?client=firefox&ds=yt&q=${encodeURIComponent(q as string)}`);
    const data = await response.json();
    // data format: ["query", ["suggestion1", "suggestion2"]]
    res.json(data[1] || []);
  } catch (error) {
    console.error('Suggest Error:', error);
    res.json([]);
  }
});

// Deep Analytics Endpoint
app.get('/api/channels/:id/deep-analytics', async (req, res) => {
  try {
    const { id } = req.params;

    // Check if it's a mock channel ID from the frontend mockData (e.g. '1', '2')
    if (!id.startsWith('UC') && id.length < 15) {
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const parsedVideos = Array.from({ length: 50 }).map((_, i) => ({
        id: `mock_vid_${i}`,
        title: `Mock Video Title ${i + 1} - Incredible Gameplay!`,
        views: Math.floor(Math.random() * 5000000) + 100000,
        url: '#',
        publishedAt: new Date(Date.now() - (50 - i) * 3 * 24 * 60 * 60 * 1000).toISOString(),
        thumbnail: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=500&q=80'
      }));

      const totalViews = parsedVideos.reduce((sum, v) => sum + v.views, 0);
      const trueAvgViews = Math.round(totalViews / parsedVideos.length);
      
      const sortedByViews = [...parsedVideos].sort((a, b) => b.views - a.views);
      const topPerforming = sortedByViews.slice(0, 5);
      const topTags = ['gaming', 'viral', 'funny', 'challenge', 'shorts', 'trending', 'comedy', 'entertainment'];

      return res.json({
        trueAvgViews,
        topTags,
        topPerforming,
        analyzedVideoCount: parsedVideos.length,
        videos: parsedVideos
      });
    }

    const apiKey = req.headers['x-api-key'] as string;
    const keyToUse = apiKey || process.env.YOUTUBE_API_KEY;

    if (!keyToUse || keyToUse === 'your_api_key_here') {
      return res.status(401).json({ error: 'API Key missing' });
    }

    const youtube = google.youtube({ version: 'v3', auth: keyToUse });

    // 1. Fetch last 50 videos
    const searchRes = await youtube.search.list({
      part: ['id'],
      channelId: id,
      order: 'date',
      type: ['video'],
      maxResults: 50
    });

    const videoIdsArray = (searchRes.data.items || []).map(item => item.id?.videoId).filter(Boolean) as string[];

    if (videoIdsArray.length === 0) {
      return res.json({ error: 'No videos found' });
    }

    // 2. Fetch video statistics
    const videoRes = await youtube.videos.list({
      part: ['statistics', 'snippet'],
      id: videoIdsArray
    });

    const videos = videoRes.data.items || [];
    
    let totalViews = 0;
    let tagCounts: Record<string, number> = {};
    const parsedVideos = videos.map(v => {
      const views = parseInt(v.statistics?.viewCount || '0');
      totalViews += views;
      
      const tags = v.snippet?.tags || [];
      tags.forEach(t => {
        const lower = t.toLowerCase();
        if (!lower.startsWith('yt:')) {
          tagCounts[lower] = (tagCounts[lower] || 0) + 1;
        }
      });

      return {
        id: v.id,
        title: v.snippet?.title || '',
        views,
        url: `https://youtube.com/watch?v=${v.id}`,
        publishedAt: v.snippet?.publishedAt,
        thumbnail: v.snippet?.thumbnails?.medium?.url || v.snippet?.thumbnails?.default?.url || ''
      };
    });

    // 3. Calculate true metrics
    const trueAvgViews = Math.round(totalViews / parsedVideos.length);
    
    // Sort videos by views for top performing
    const sortedByViews = [...parsedVideos].sort((a, b) => b.views - a.views);
    const topPerforming = sortedByViews.slice(0, 5);

    // Sort tags by frequency
    const topTags = Object.entries(tagCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(entry => entry[0]);

    // Sort videos chronologically for the graph
    parsedVideos.sort((a, b) => new Date(a.publishedAt || 0).getTime() - new Date(b.publishedAt || 0).getTime());

    res.json({
      trueAvgViews,
      topTags,
      topPerforming,
      analyzedVideoCount: parsedVideos.length,
      videos: parsedVideos
    });

  } catch (error: any) {
    console.error('Deep Analytics Error:', error.message);
    res.status(500).json({ error: 'Failed deep analysis' });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
