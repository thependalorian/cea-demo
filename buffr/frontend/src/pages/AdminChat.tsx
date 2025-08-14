import { useState, useEffect, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '@/hooks/useAuth';
import { useAdmin } from '@/hooks/useAdmin';
import { useToast } from '@/hooks/use-toast';
import { Message } from '@/types/database.types';
import { ChatLayout } from '@/components/chat/ChatLayout';
import { useConversationManagement } from '@/components/chat/ConversationManagement';
import { useIsMobile } from '@/hooks/use-mobile';
import { sendMessage, fetchMessages } from '@/lib/api';

const ADMIN_AGENT_ENDPOINT = import.meta.env.VITE_ADMIN_AGENT_ENDPOINT || '/api/admin/agent';

const AdminChat = () => {
  const { user, session } = useAuth();
  const { isAdmin, loading: adminLoading } = useAdmin();
  const { toast } = useToast();
  const isMobile = useIsMobile();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(isMobile);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newConversationId, setNewConversationId] = useState<string | null>(null);

  useEffect(() => {
    setIsSidebarCollapsed(isMobile);
  }, [isMobile]);

  const isMounted = useRef(true);
  useEffect(() => () => { isMounted.current = false }, []);

  const {
    conversations,
    selectedConversation,
    setSelectedConversation,
    setConversations,
    loadConversations,
    handleNewChat,
    handleSelectConversation
  } = useConversationManagement({ user, isMounted });

  const handleSendMessage = async (content: string) => {
    if (!user) return;
    setError(null);
    setLoading(true);

    try {
      const currentSessionId = selectedConversation?.session_id || '';
      const userMessage: Message = {
        id: `temp-${Date.now()}-user`,
        session_id: currentSessionId,
        computed_session_user_id: '',
        message: { type: 'human', content },
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, userMessage]);

      const isNewConversation = !currentSessionId;
      const aiMessageId = `temp-${Date.now()}-ai`;
      let aiMessageCreated = false;
      let completionReceived = false;

      const response = await sendMessage(
        content,
        user.id,
        currentSessionId,
        session?.access_token,
        undefined,
        (chunk) => {
          if (!isMounted.current) return;
          if (chunk.text && chunk.text.trim() !== '') {
            if (!aiMessageCreated) {
              const aiMessage: Message = {
                id: aiMessageId,
                session_id: currentSessionId,
                computed_session_user_id: '',
                message: { type: 'ai', content: chunk.text },
                created_at: new Date().toISOString(),
              };
              setMessages((prev) => [...prev, aiMessage]);
              aiMessageCreated = true;
            } else {
              setMessages((prev) => {
                const updated = [...prev];
                const idx = updated.findIndex((m) => m.id === aiMessageId);
                if (idx !== -1) {
                  updated[idx] = {
                    ...updated[idx],
                    message: { ...updated[idx].message, content: chunk.text! },
                  } as Message;
                }
                return updated;
              });
            }
          }
          if (chunk.complete === true && !completionReceived) {
            completionReceived = true;
            if (chunk.session_id && chunk.session_id !== currentSessionId) {
              setMessages((prev) => {
                const updated = [...prev];
                const idx = updated.findIndex((m) => m.id === aiMessageId);
                if (idx !== -1) {
                  updated[idx] = { ...updated[idx], session_id: chunk.session_id } as Message;
                }
                return updated;
              });
            }
            if (isNewConversation && chunk.session_id) {
              loadConversations().then((list) => {
                const conv = list.find((c) => c.session_id === chunk.session_id);
                if (conv) {
                  setSelectedConversation(conv);
                  setNewConversationId(chunk.session_id!);
                  setTimeout(() => {
                    if (isMounted.current) setNewConversationId(null);
                  }, 300);
                }
              });
            }
            setLoading(false);
          }
        },
        ADMIN_AGENT_ENDPOINT
      );

      if (isMounted.current && !completionReceived) {
        if (!aiMessageCreated) {
          const newAiMessage: Message = {
            id: aiMessageId,
            session_id: response.session_id || currentSessionId,
            computed_session_user_id: '',
            message: { type: 'ai', content: response.output },
            created_at: new Date().toISOString(),
          };
          setMessages((prev) => [...prev, newAiMessage]);
        }
        if (isNewConversation && response.session_id) {
          const list = await loadConversations();
          const conv = list.find((c) => c.session_id === response.session_id);
          if (conv) {
            setSelectedConversation(conv);
            setNewConversationId(response.session_id);
            setTimeout(() => {
              if (isMounted.current) setNewConversationId(null);
            }, 300);
          }
        }
        setLoading(false);
      }

      if (!isNewConversation) {
        loadConversations();
      }
    } catch (err) {
      if (isMounted.current) {
        const message = err instanceof Error ? err.message : 'Failed to process your message.';
        setMessages((prev) => [...prev, { id: `error-${Date.now()}`, session_id: selectedConversation?.session_id || '', computed_session_user_id: '', message: { type: 'ai', content: `Error: ${message}` }, created_at: new Date().toISOString() }]);
        setError(message);
      }
    } finally {
      if (isMounted.current) setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedConversation) {
      fetchMessages(selectedConversation.session_id, user?.id || '').then(setMessages).catch(() => {});
    } else {
      setMessages([]);
    }
  }, [selectedConversation, user?.id]);

  if (adminLoading || !isAdmin) {
    return null;
  }

  return (
    <>
      <Helmet>
        <title>Admin AI Assistant — Buffr Lend</title>
        <meta name="description" content="Chat with Buffr's Admin AI assistant for operations and compliance" />
      </Helmet>
      <ChatLayout
        conversations={conversations}
        messages={messages}
        selectedConversation={selectedConversation}
        loading={loading}
        error={error}
        isSidebarCollapsed={isSidebarCollapsed}
        onSendMessage={handleSendMessage}
        onNewChat={handleNewChat}
        onSelectConversation={handleSelectConversation}
        onToggleSidebar={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        newConversationId={newConversationId}
      />
    </>
  );
};

export default AdminChat;
