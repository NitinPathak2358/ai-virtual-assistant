import { createContext, useContext, useState, useCallback } from "react";
import api from "../utils/api";

const ChatContext = createContext(null);

export const ChatProvider = ({ children }) => {
  const [chats, setChats] = useState([]); // sidebar list: {_id, title, updatedAt}
  const [activeChat, setActiveChat] = useState(null); // full chat with messages
  const [chatsLoading, setChatsLoading] = useState(false);
  const [sending, setSending] = useState(false); // true while waiting on AI reply
  const [error, setError] = useState(null);

  const fetchChats = useCallback(async () => {
    setChatsLoading(true);
    setError(null);
    try {
      const { data } = await api.get("/chats");
      setChats(data.chats);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load chats");
    } finally {
      setChatsLoading(false);
    }
  }, []);

  const openChat = useCallback(async (chatId) => {
    setError(null);
    try {
      const { data } = await api.get(`/chats/${chatId}`);
      setActiveChat(data.chat);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load chat");
    }
  }, []);

  const createNewChat = useCallback(async () => {
    setError(null);
    try {
      const { data } = await api.post("/chats");
      setChats((prev) => [data.chat, ...prev]);
      setActiveChat(data.chat);
      return data.chat;
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create chat");
      return null;
    }
  }, []);

  const sendMessage = useCallback(
    async (chatId, content) => {
      setSending(true);
      setError(null);

      // Optimistic update: show the user's message immediately
      setActiveChat((prev) =>
        prev && prev._id === chatId
          ? { ...prev, messages: [...prev.messages, { role: "user", content }] }
          : prev
      );

      try {
        const { data } = await api.post(`/chats/${chatId}/messages`, { content });
        setActiveChat(data.chat);

        // Update sidebar title/order without a full refetch
        setChats((prev) => {
          const others = prev.filter((c) => c._id !== chatId);
          return [
            { _id: data.chat._id, title: data.chat.title, updatedAt: data.chat.updatedAt },
            ...others,
          ];
        });

        return { success: true };
      } catch (err) {
        const message = err.response?.data?.message || "Failed to get AI response";
        setError(message);
        return { success: false, message };
      } finally {
        setSending(false);
      }
    },
    []
  );

  const deleteChat = useCallback(
    async (chatId) => {
      try {
        await api.delete(`/chats/${chatId}`);
        setChats((prev) => prev.filter((c) => c._id !== chatId));
        setActiveChat((prev) => (prev?._id === chatId ? null : prev));
      } catch (err) {
        setError(err.response?.data?.message || "Failed to delete chat");
      }
    },
    []
  );

  const renameChat = useCallback(async (chatId, title) => {
    try {
      const { data } = await api.put(`/chats/${chatId}`, { title });
      setChats((prev) =>
        prev.map((c) => (c._id === chatId ? { ...c, title: data.chat.title } : c))
      );
      setActiveChat((prev) =>
        prev?._id === chatId ? { ...prev, title: data.chat.title } : prev
      );
    } catch (err) {
      setError(err.response?.data?.message || "Failed to rename chat");
    }
  }, []);

  const value = {
    chats,
    activeChat,
    chatsLoading,
    sending,
    error,
    fetchChats,
    openChat,
    createNewChat,
    sendMessage,
    deleteChat,
    renameChat,
    setActiveChat,
    clearError: () => setError(null),
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useChat = () => {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error("useChat must be used within a ChatProvider");
  return ctx;
};

export default ChatContext;
