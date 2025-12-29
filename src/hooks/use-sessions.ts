'use client';

import { useState, useEffect, useCallback } from 'react';
import { authenticatedFetch } from './use-auth';
import { Session, ChatMessage } from '@/lib/services/session.service';

export function useSessions() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 获取用户的所有会话
  const fetchSessions = useCallback(async (search?: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const url = search
        ? `/api/sessions?search=${encodeURIComponent(search)}`
        : '/api/sessions';

      const response = await authenticatedFetch(url);

      if (response.ok) {
        const data = await response.json();
        setSessions(data.sessions);
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to fetch sessions');
      }
    } catch (err) {
      setError('Network error');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 创建新会话
  const createSession = useCallback(async (title?: string, datasetId?: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await authenticatedFetch('/api/sessions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title, datasetId }),
      });

      if (response.ok) {
        const data = await response.json();
        setSessions(prev => [data.session, ...prev]);
        return data.session;
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to create session');
        return null;
      }
    } catch (err) {
      setError('Network error');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 删除会话
  const deleteSession = useCallback(async (sessionId: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await authenticatedFetch(`/api/sessions/${sessionId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setSessions(prev => prev.filter(session => session.id !== sessionId));
        return true;
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to delete session');
        return false;
      }
    } catch (err) {
      setError('Network error');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 更新会话
  const updateSession = useCallback(async (sessionId: string, updates: Partial<Session>) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await authenticatedFetch(`/api/sessions/${sessionId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });

      if (response.ok) {
        const data = await response.json();
        setSessions(prev =>
          prev.map(session =>
            session.id === sessionId ? data.session : session
          )
        );
        return data.session;
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to update session');
        return null;
      }
    } catch (err) {
      setError('Network error');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 获取单个会话详情
  const getSession = useCallback(async (sessionId: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await authenticatedFetch(`/api/sessions/${sessionId}`);

      if (response.ok) {
        const data = await response.json();
        return data.session;
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to get session');
        return null;
      }
    } catch (err) {
      setError('Network error');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 初始化时获取会话列表
  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  return {
    sessions,
    isLoading,
    error,
    fetchSessions,
    createSession,
    deleteSession,
    updateSession,
    getSession,
  };
}

// 单个会话的Hook
export function useSession(sessionId: string | null) {
  const [session, setSession] = useState<Session | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 获取会话详情和消息
  const fetchSessionData = useCallback(async () => {
    if (!sessionId) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await authenticatedFetch(`/api/chat/ask?sessionId=${sessionId}`);

      if (response.ok) {
        const data = await response.json();
        setSession(data.session);
        setMessages(data.messages || []);
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to fetch session data');
      }
    } catch (err) {
      setError('Network error');
    } finally {
      setIsLoading(false);
    }
  }, [sessionId]);

  // 发送聊天消息
  const sendMessage = useCallback(async (query: string, context?: any) => {
    if (!sessionId) return null;

    setIsLoading(true);
    setError(null);

    try {
      const response = await authenticatedFetch('/api/chat/ask', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ sessionId, query, context }),
      });

      if (response.ok) {
        const data = await response.json();
        const { userMessage, assistantMessage } = data.result;

        // 添加消息到本地状态
        setMessages(prev => [...prev, userMessage, assistantMessage]);

        return {
          userMessage,
          assistantMessage,
          analysis: data.result.analysis,
          chartConfig: data.result.chartConfig,
          insights: data.result.insights,
        };
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to send message');
        return null;
      }
    } catch (err) {
      setError('Network error');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [sessionId]);

  // 加载更多历史消息
  const loadMoreMessages = useCallback(async (limit: number = 50) => {
    if (!sessionId) return;

    try {
      const response = await authenticatedFetch(`/api/chat/ask?sessionId=${sessionId}&limit=${limit}`);

      if (response.ok) {
        const data = await response.json();
        setMessages(data.messages || []);
      }
    } catch (err) {
      console.error('Failed to load more messages:', err);
    }
  }, [sessionId]);

  // 清除消息历史
  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  // 当sessionId变化时，重新获取数据
  useEffect(() => {
    if (sessionId) {
      fetchSessionData();
    } else {
      setSession(null);
      setMessages([]);
    }
  }, [sessionId, fetchSessionData]);

  return {
    session,
    messages,
    isLoading,
    error,
    sendMessage,
    fetchSessionData,
    loadMoreMessages,
    clearMessages,
  };
}