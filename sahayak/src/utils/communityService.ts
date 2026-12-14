// src/utils/communityService.ts
import { db } from './firebase';
import { collection, addDoc, getDocs, query, orderBy, limit } from 'firebase/firestore';

export interface ForumPost {
  authorId?: string;
  id?: string;
  title: string;
  description: string;
  category: string;
  author: string;
  timestamp: string;
  replies: number;
}

export interface MapPin {
  id?: string;
  title: string;
  lat: number;
  lng: number;
  accessible: boolean;
  notes: string;
}

// ── Forum / Q&A ──
export const communityEnabled = import.meta.env.VITE_ENABLE_COMMUNITY === 'true';

export async function getForumPosts(): Promise<ForumPost[]> {
  if (!communityEnabled) return [];
  const q = query(collection(db, 'forum'), orderBy('timestamp', 'desc'), limit(15));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ForumPost));
}

export async function addForumPost(post: Omit<ForumPost, 'id' | 'replies' | 'timestamp'>) {
  if (!communityEnabled || !navigator.onLine) throw new Error('Community publishing is not available.');
  if(!post.authorId || post.title.trim().length<3 || post.title.length>100 || post.description.trim().length<3 || post.description.length>1000)throw new Error('Check title and description lengths.');
  await addDoc(collection(db, 'forum'), {
    ...post, title:post.title.trim(), description:post.description.trim(), author:'Community member',
    timestamp: new Date().toISOString(), replies:0
  });
}

// ── Accessibility Map ──
export async function getAccessibilityPins(): Promise<MapPin[]> {
  try {
    const snapshot = await getDocs(collection(db, 'pins'));
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MapPin));
  } catch {
    return [];
  }
}

export async function addAccessibilityPin(pin: Omit<MapPin, 'id'>) {
  try {
    await addDoc(collection(db, 'pins'), pin);
  } catch (error) {
    console.error('Error adding pin:', error);
  }
}
