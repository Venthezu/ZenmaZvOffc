import env from '../core/env';
import { Comic, Anime, Chapter, Episode } from '../models';

const API_BASE = env.ZERONEWATCH_API_URL;

class ZeroneWatchService {
  private async fetchAPI(endpoint: string) {
    try {
      const response = await fetch(`${API_BASE}${endpoint}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('ZeroneWatch API Error:', error);
      throw error;
    }
  }

  // Comics
  async getComics(page: number = 1, type?: string): Promise<Comic[]> {
    const endpoint = `/comics?page=${page}${type ? `&type=${type}` : ''}`;
    const data = await this.fetchAPI(endpoint);
    return data.results || [];
  }

  async getComicDetail(id: string): Promise<Comic> {
    const data = await this.fetchAPI(`/comics/${id}`);
    return data;
  }

  async getComicChapters(id: string): Promise<Chapter[]> {
    const data = await this.fetchAPI(`/comics/${id}/chapters`);
    return data.chapters || [];
  }

  async getChapterPages(comicId: string, chapterId: string): Promise<string[]> {
    const data = await this.fetchAPI(`/comics/${comicId}/chapters/${chapterId}`);
    return data.pages || [];
  }

  // Anime
  async getAnime(page: number = 1, type?: string): Promise<Anime[]> {
    const endpoint = `/anime?page=${page}${type ? `&type=${type}` : ''}`;
    const data = await this.fetchAPI(endpoint);
    return data.results || [];
  }

  async getAnimeDetail(id: string): Promise<Anime> {
    const data = await this.fetchAPI(`/anime/${id}`);
    return data;
  }

  async getAnimeEpisodes(id: string): Promise<Episode[]> {
    const data = await this.fetchAPI(`/anime/${id}/episodes`);
    return data.episodes || [];
  }

  async getEpisodeStream(animeId: string, episodeId: string): Promise<string> {
    const data = await this.fetchAPI(`/anime/${animeId}/episodes/${episodeId}/stream`);
    return data.stream_url || '';
  }

  // Search
  async search(query: string, type: 'comic' | 'anime' = 'comic'): Promise<Comic[] | Anime[]> {
    const endpoint = `/${type}s/search?q=${encodeURIComponent(query)}`;
    const data = await this.fetchAPI(endpoint);
    return data.results || [];
  }
}

export const zeroneWatchService = new ZeroneWatchService();