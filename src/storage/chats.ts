import { getDB, STORES } from './db';
import { Chat } from '../types';
import { deleteMessagesForChat, getAllMessages } from './messages';

export async function getAllChats(): Promise<Chat[]> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.CHATS, 'readonly');
    const store = transaction.objectStore(STORES.CHATS);
    const index = store.index('updatedAt');
    const request = index.getAll();

    request.onsuccess = () => {
      const chats: Chat[] = request.result || [];
      // Sort newest updated first
      chats.sort((a, b) => b.updatedAt - a.updatedAt);
      resolve(chats);
    };

    request.onerror = () => {
      reject(request.error || new Error('Failed to load chats'));
    };
  });
}

export async function getChat(chatId: string): Promise<Chat | undefined> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.CHATS, 'readonly');
    const store = transaction.objectStore(STORES.CHATS);
    const request = store.get(chatId);

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Failed to load chat'));
  });
}

export async function saveChat(chat: Chat): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.CHATS, 'readwrite');
    const store = transaction.objectStore(STORES.CHATS);
    const request = store.put(chat);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error || new Error('Failed to save chat'));
  });
}

export async function deleteChat(chatId: string): Promise<void> {
  const db = await getDB();
  // Delete associated messages first
  await deleteMessagesForChat(chatId);

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.CHATS, 'readwrite');
    const store = transaction.objectStore(STORES.CHATS);
    const request = store.delete(chatId);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error || new Error('Failed to delete chat'));
  });
}

/**
 * Generates a clean local chat title from the first question.
 * Clean sanitization without extra AI calls.
 * Example: "What is Newton's second law?" -> "Newton's Second Law"
 */
export function generateChatTitle(prompt: string): string {
  if (!prompt || typeof prompt !== 'string') return 'New Study Session';

  let cleaned = prompt.trim();
  // Remove common question prefixes if present
  cleaned = cleaned.replace(/^(what is|what are|explain|can you explain|tell me about|how does|how do|please solve|solve|help me with|summarize)\s+/i, '');

  // Strip trailing question marks and punctuation
  cleaned = cleaned.replace(/[?!.:]+$/, '').trim();

  // If empty after stripping, revert to original prompt
  if (!cleaned) cleaned = prompt.trim();

  // Truncate to a reasonable title length (max ~45 chars) at word boundary
  if (cleaned.length > 45) {
    const truncated = cleaned.slice(0, 42);
    const lastSpace = truncated.lastIndexOf(' ');
    cleaned = (lastSpace > 15 ? truncated.slice(0, lastSpace) : truncated) + '...';
  }

  // Capitalize title words for pleasant presentation
  return cleaned
    .split(' ')
    .map((word) => (word.length > 2 ? word.charAt(0).toUpperCase() + word.slice(1) : word))
    .join(' ');
}

export interface SearchResult {
  chat: Chat;
  matchedContentSnippet?: string;
  matchedIn: 'title' | 'message';
}

/**
 * Search locally across chat titles and message content.
 * Privacy-first: executed 100% in browser IndexedDB.
 */
export async function searchChats(query: string): Promise<SearchResult[]> {
  const q = query.trim().toLowerCase();
  if (!q) {
    const all = await getAllChats();
    return all.map((chat) => ({ chat, matchedIn: 'title' }));
  }

  const [chats, messages] = await Promise.all([getAllChats(), getAllMessages()]);
  const results: SearchResult[] = [];
  const matchedChatIds = new Set<string>();

  // 1. Check titles
  for (const chat of chats) {
    if (chat.title.toLowerCase().includes(q)) {
      matchedChatIds.add(chat.chatId);
      results.push({ chat, matchedIn: 'title' });
    }
  }

  // 2. Check message content
  for (const msg of messages) {
    if (!matchedChatIds.has(msg.chatId)) {
      const idx = msg.content.toLowerCase().indexOf(q);
      if (idx !== -1) {
        const chat = chats.find((c) => c.chatId === msg.chatId);
        if (chat) {
          matchedChatIds.add(chat.chatId);
          // Extract snippet surrounding matched text
          const start = Math.max(0, idx - 25);
          const end = Math.min(msg.content.length, idx + q.length + 35);
          const snippet = (start > 0 ? '...' : '') + msg.content.slice(start, end).trim() + (end < msg.content.length ? '...' : '');
          results.push({ chat, matchedContentSnippet: snippet, matchedIn: 'message' });
        }
      }
    }
  }

  return results;
}
