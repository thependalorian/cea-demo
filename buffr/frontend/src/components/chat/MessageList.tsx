import { useEffect, useRef } from 'react';
import { Message } from '@/types/database.types';
import { MessageItem } from './MessageItem';
import { useIsMobile } from '@/hooks/use-mobile';
import { LoadingDots } from '@/components/ui/loading-dots';

interface MessageListProps {
  messages: Message[];
  isLoading: boolean;
  isGeneratingResponse?: boolean; // New prop to distinguish between loading states
  isLoadingMessages?: boolean; // New prop for when switching conversations
}

export const MessageList = ({ messages, isLoading, isGeneratingResponse = false, isLoadingMessages = false }: MessageListProps) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();

  // Scroll to bottom when messages change or when loading indicator appears/disappears
  useEffect(() => {
    // Use a small timeout to ensure DOM updates are complete before scrolling
    const scrollTimeout = setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
    
    return () => clearTimeout(scrollTimeout);
  }, [messages, isGeneratingResponse]);

  // Initial empty state
  if (messages.length === 0 && !isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 h-full">
        <div className="max-w-md text-center">
          <h3 className="text-xl font-bold mb-2 text-buffr-foreground">Welcome to Buffr Lend</h3>
          <p className="text-buffr-muted-foreground mb-4">
            Your AI-powered lending assistant is ready to help.
          </p>
          <div className="grid gap-2 text-sm">
            <p className="font-medium text-buffr-foreground">Try asking:</p>
            <div className="bg-buffr-secondary/50 p-3 rounded-md text-buffr-foreground">
              "Help me apply for a loan"
            </div>
            <div className="bg-buffr-secondary/50 p-3 rounded-md text-buffr-foreground">
              "What documents do I need for KYC verification?"
            </div>
            <div className="bg-buffr-secondary/50 p-3 rounded-md text-buffr-foreground">
              "Calculate my loan affordability"
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 overflow-y-auto">
      <div className="py-6 min-h-full mx-auto w-full max-w-screen-lg px-4">
        {messages.map((message, index) => (
          <div key={message.id} className="mb-6">
            <MessageItem 
              message={message}
              isLastMessage={index === messages.length - 1} 
            />
          </div>
        ))}
        
        {/* Only show loading indicator when generating a response, not when switching conversations */}
        {isGeneratingResponse && (
          <div id="loading-indicator" className="mx-auto flex items-start gap-4 animate-fade-in mb-6">
            <div className="h-8 w-8 rounded-full bg-buffr-primary flex items-center justify-center text-buffr-primary-foreground">
              AI
            </div>
            <div className="flex items-center bg-buffr-chat-assistant py-3 px-4 rounded-md max-w-[80%]">
              <LoadingDots className="text-current" />
            </div>
          </div>
        )}
        
        {/* Show loading indicator when switching conversations */}
        {isLoadingMessages && (
          <div id="loading-indicator" className="mx-auto flex items-start gap-4 animate-fade-in mb-6">
            <div className="h-8 w-8 rounded-full bg-buffr-primary flex items-center justify-center text-buffr-primary-foreground">
              AI
            </div>
            <div className="flex items-center bg-buffr-chat-assistant py-3 px-4 rounded-md max-w-[80%]">
              <LoadingDots className="text-current" />
            </div>
          </div>
        )}
        
        {/* This invisible element ensures we can scroll to the very bottom */}
        <div ref={messagesEndRef} className="h-10" />
      </div>
    </div>
  );
};
