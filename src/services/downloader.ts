import env from '../core/env';

interface DownloadResult {
  title: string;
  thumbnail: string;
  downloadUrl: string;
  duration?: string;
  quality?: string;
}

class DownloaderService {
  private async fetchAPI(endpoint: string, options?: RequestInit) {
    try {
      const response = await fetch(`${env.DOWNLOADER_API_URL}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers,
        },
        ...options,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Downloader API Error:', error);
      throw error;
    }
  }

  async downloadContent(url: string): Promise<DownloadResult> {
    const data = await this.fetchAPI('/download', {
      method: 'POST',
      body: JSON.stringify({ url }),
    });

    return {
      title: data.title || 'Unknown Title',
      thumbnail: data.thumbnail || '',
      downloadUrl: data.download_url || '',
      duration: data.duration,
      quality: data.quality,
    };
  }

  async getSupportedPlatforms(): Promise<string[]> {
    const data = await this.fetchAPI('/platforms');
    return data.platforms || ['YouTube', 'TikTok', 'Instagram', 'Twitter'];
  }

  isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  detectPlatform(url: string): string {
    if (url.includes('youtube.com') || url.includes('youtu.be')) return 'YouTube';
    if (url.includes('tiktok.com')) return 'TikTok';
    if (url.includes('instagram.com')) return 'Instagram';
    if (url.includes('twitter.com') || url.includes('x.com')) return 'Twitter';
    return 'Unknown';
  }
}

export const downloaderService = new DownloaderService();