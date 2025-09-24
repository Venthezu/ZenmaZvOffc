export interface User {
  id: string;
  email: string;
  username: string;
  avatar?: string;
  created_at: string;
}

export interface Comic {
  id: string;
  title: string;
  type: 'comic' | 'manga' | 'manhwa' | 'manhua';
  cover_url?: string;
  description?: string;
  chapters: Chapter[];
}

export interface Chapter {
  id: string;
  title: string;
  number: number;
  pages: string[];
  url: string;
}

export interface Anime {
  id: string;
  title: string;
  type: 'anime' | 'donghua' | 'drama';
  cover_url?: string;
  description?: string;
  episodes: Episode[];
}

export interface Episode {
  id: string;
  title: string;
  number: number;
  url: string;
  thumbnail?: string;
}

export interface Post {
  id: string;
  user_id: string;
  content: string;
  images: string[];
  likes: number;
  created_at: string;
  user?: User;
}

export interface Message {
  id: string;
  chat_id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  attachment?: string;
  created_at: string;
  sender?: User;
}

export interface Plan {
  id: string;
  name: string;
  description: string;
  price: number;
  benefits: string;
}

export interface Blog {
  id: string;
  title: string;
  content: string;
  created_at: string;
}

export interface Update {
  id: string;
  version: string;
  title: string;
  description: string;
  active: boolean;
  created_at: string;
}

export interface BugReport {
  id: string;
  user_id: string;
  description: string;
  screenshot_url?: string;
  created_at: string;
}