import { Message } from "@/types/chat";
import { FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import ReactMarkdown from 'react-markdown';
import Markdown from "react-markdown";

interface ChatMessageProps {
  message: Message;
}

export const ChatMessage = ({ message }: ChatMessageProps) => {
  const isUser = message.role === 'user';
  const isSystem = message.role === 'system';
  const isAssistant = message.role === 'assistant';
  const safeTimestamp = message.timestamp instanceof Date
    ? message.timestamp
    : new Date(message.timestamp as unknown as string);

  return (
    <div
      className={cn(
        "flex w-full animate-in fade-in-50 slide-in-from-bottom-5 duration-500",
        isUser && "justify-end",
        isSystem && "justify-start",
        isAssistant && "justify-start"
      )}
    >
      <div
        className={cn(
          "group max-w-[80%] rounded-xl px-5 py-3.5 backdrop-blur-xl transition-all duration-300 hover:backdrop-blur-2xl",
          isUser && "bg-glass border border-glass-border-strong shadow-lg shadow-white/5",
          isAssistant && "bg-glass/80 border border-glass-border shadow-sm",
          isSystem && " bg-glass/40 border border-glass-border text-sm"
        )}
      >
        <div className={cn(
          "whitespace-pre-wrap break-words leading-relaxed",
          isUser && "text-foreground font-medium",
          isAssistant && "text-foreground/90",
          isSystem && "text-muted-foreground"
        )}>
          <Markdown>

          {message.content}
          </Markdown>
        </div>
        
        {message.attachments && message.attachments.length > 0 && (
          <div className="mt-3 space-y-2">
            {message.attachments.map((file) => (
              <div
                key={file.id}
                className="flex items-center gap-2 rounded-lg bg-background/40 border border-glass-border px-3 py-2 backdrop-blur-sm"
              >
                <FileText className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-foreground/80">{file.name}</span>
                <span className="ml-auto text-xs text-muted-foreground">
                  {(file.size / 1024).toFixed(1)} KB
                </span>
              </div>
            ))}
          </div>
        )}
        
        <time className="mt-2 block text-xs text-muted-foreground/60">
          {safeTimestamp.toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit' 
          })}
        </time>
      </div>
    </div>
  );
};
