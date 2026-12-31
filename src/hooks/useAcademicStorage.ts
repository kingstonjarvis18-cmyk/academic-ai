import { useState, useEffect, useCallback } from 'react';
import { Chat, Message, SavedItem, AcademicSettings, AcademicLevel, Subject } from '../types';
import { getAllChats, getChat, saveChat, deleteChat } from '../storage/chats';
import { getMessagesByChatId, saveMessage } from '../storage/messages';
import { getAllSaved, saveAnswer, deleteSaved } from '../storage/saved';
import { getSettings, saveSettings, applyThemeToDocument } from '../storage/settings';
import { DEFAULT_SETTINGS } from '../constants/academic';

export function useAcademicStorage() {
  const [settings, setSettingsState] = useState<AcademicSettings>(DEFAULT_SETTINGS);
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [savedItems, setSavedItems] = useState<SavedItem[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);

  // Load initial settings and data
  const loadInitialData = useCallback(async () => {
    try {
      const [loadedSettings, loadedChats, loadedSaved] = await Promise.all([
        getSettings(),
        getAllChats(),
        getAllSaved(),
      ]);

      setSettingsState(loadedSettings);
      applyThemeToDocument(loadedSettings.theme);
      setChats(loadedChats);
      setSavedItems(loadedSaved);
    } catch (err) {
      console.error('Failed to load initial local data from IndexedDB:', err);
    } finally {
      setIsInitialized(true);
    }
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  // Load messages when activeChatId changes
  useEffect(() => {
    if (!activeChatId) {
      setMessages([]);
      return;
    }

    let isMounted = true;
    setIsLoadingMessages(true);

    getMessagesByChatId(activeChatId)
      .then((msgs) => {
        if (isMounted) {
          setMessages(msgs);
        }
      })
      .catch((err) => {
        console.error('Failed to load messages for chat', activeChatId, err);
      })
      .finally(() => {
        if (isMounted) setIsLoadingMessages(false);
      });

    return () => {
      isMounted = false;
    };
  }, [activeChatId]);

  // Settings updater
  const updateSettings = useCallback(async (partial: Partial<AcademicSettings>) => {
    const updated = { ...settings, ...partial };
    setSettingsState(updated);
    await saveSettings(updated);
  }, [settings]);

  // Chat actions
  const createNewChat = useCallback(async (
    title = 'New Study Chat',
    subject?: Subject | string,
    academicLevel?: AcademicLevel
  ): Promise<string> => {
    const newChatId = 'chat_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
    const newChat: Chat = {
      chatId: newChatId,
      title,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      subject: subject || settings.subject,
      academicLevel: academicLevel || settings.academicLevel,
    };

    await saveChat(newChat);
    setChats((prev) => [newChat, ...prev]);
    setActiveChatId(newChatId);
    setMessages([]);
    return newChatId;
  }, [settings.subject, settings.academicLevel]);

  const renameChat = useCallback(async (chatId: string, newTitle: string) => {
    const trimmed = newTitle.trim() || 'Untitled Chat';
    const targetChat = chats.find((c) => c.chatId === chatId);
    if (!targetChat) return;

    const updated: Chat = { ...targetChat, title: trimmed, updatedAt: Date.now() };
    await saveChat(updated);
    setChats((prev) => prev.map((c) => (c.chatId === chatId ? updated : c)));
  }, [chats]);

  const deleteChatById = useCallback(async (chatId: string) => {
    await deleteChat(chatId);
    setChats((prev) => prev.filter((c) => c.chatId !== chatId));
    if (activeChatId === chatId) {
      setActiveChatId(null);
      setMessages([]);
    }
  }, [activeChatId]);

  // Message actions
  const addMessageToChat = useCallback(async (msg: Omit<Message, 'messageId' | 'createdAt'>): Promise<Message> => {
    const messageId = 'msg_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
    const fullMessage: Message = {
      ...msg,
      messageId,
      createdAt: Date.now(),
    };

    await saveMessage(fullMessage);
    setMessages((prev) => [...prev, fullMessage]);

    // Update parent chat timestamp and subject/level if needed
    setChats((prev) =>
      prev.map((c) => (c.chatId === msg.chatId ? { ...c, updatedAt: Date.now() } : c))
    );

    return fullMessage;
  }, []);

  // Saved item actions
  const saveAiAnswer = useCallback(async (message: Message, chatTitle?: string) => {
    const savedId = 'saved_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
    const currentChat = chats.find((c) => c.chatId === message.chatId);
    const item: SavedItem = {
      savedId,
      title: chatTitle || currentChat?.title || 'Saved Answer',
      content: message.content,
      createdAt: Date.now(),
      chatId: message.chatId,
      messageId: message.messageId,
      subject: currentChat?.subject,
      academicLevel: currentChat?.academicLevel,
    };

    await saveAnswer(item);
    setSavedItems((prev) => [item, ...prev]);
  }, [chats]);

  const removeSavedItem = useCallback(async (savedId: string) => {
    await deleteSaved(savedId);
    setSavedItems((prev) => prev.filter((item) => item.savedId !== savedId));
  }, []);

  const refreshAll = useCallback(async () => {
    await loadInitialData();
    if (activeChatId) {
      const msgs = await getMessagesByChatId(activeChatId);
      setMessages(msgs);
    }
  }, [loadInitialData, activeChatId]);

  const activeChat = chats.find((c) => c.chatId === activeChatId) || null;

  return {
    settings,
    updateSettings,
    chats,
    activeChatId,
    activeChat,
    setActiveChatId,
    messages,
    isLoadingMessages,
    createNewChat,
    renameChat,
    deleteChatById,
    addMessageToChat,
    savedItems,
    saveAiAnswer,
    removeSavedItem,
    isInitialized,
    refreshAll,
  };
}
