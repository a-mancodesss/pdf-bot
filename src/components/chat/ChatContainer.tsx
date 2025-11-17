import { useState, useRef, useEffect } from "react";
import { Message, FileAttachment } from "@/types/chat";
import { ChatMessage } from "./ChatMessage";
import { ChatInput, messageStruct } from "./ChatInput";

export const ChatContainer = () => {
  const [messages, setMessages] = useState<Message[]>([

  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = (content: messageStruct, attachments: FileAttachment[]) => {

    switch(content.role) {
      case 'user':
      const userMessage: Message = {
          id: Date.now().toString(),
          role: content.role,
          content: content.message,
          timestamp: new Date(),
          attachments: attachments.length > 0 ? attachments : undefined,
        };
        setMessages(prev => [...prev, userMessage]);

        break;
      case 'assistant':
        const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: attachments.length > 0 
          ? `I've received your document "${attachments[0].name}". I'm ready to answer questions about it. What would you like to know?`
          : content.message,
        timestamp: new Date(),
        attachments: attachments.length > 0 ? attachments : undefined,
      };
      setMessages(prev => [...prev, assistantMessage]);
        break;
      case 'system':
        const systemMessage: Message = {
          id: (Date.now() + 2).toString(),
          role: 'system',
          content: content.message,
          timestamp: new Date(),
        };
        setMessages(prev => [...prev, systemMessage]);
        break;
      default:
        console.error('Invalid message role:', content.role);
        return;
    }

  };

  return (
    <div className="flex h-[100dvh] w-full flex-col bg-gradient-mesh bg-background relative">
      {/* Subtle grid overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />
      
      <div className="flex-1 overflow-y-auto relative z-10 min-h-0">
        <div className="container mx-auto max-w-4xl px-4 py-8">
        {!messages.length && (
  <div className="absolute inset-0 flex flex-col items-center justify-center">
    <div className="w-32 h-32">
      <img src="/bookRead.png" alt="Chat Illustration" />
    </div>
    <h2 className="font-extrabold text-3xl md:text-4xl text-center text-white mb-4">
      Make your PDFs talk.
    </h2>
    <p className="text-lg text-center text-gray-500 max-w-xl">
      Instantly explore the content of your documents with AI-powered insights.
    </p>
  </div>
    )}

 <div className="sticky top-0 z-50 w-12 h-12 rounded-full flex flex-col items-center justify-center mb-6 bg-glass">
  <img src="/bookRead.png" alt="avatar" className="w-full h-full object-cover rounded-full" />
</div>


          <div className="space-y-6 pb-4">
            {messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}
            <div ref={messagesEndRef} />
          </div>
        </div>
      </div>

      <div className="border-t  md:w-[90%] lg:w-[70%] xl:w-[50%] md:m-auto bg-glass/40 backdrop-blur-2xl relative z-10 shrink-0 shadow-[0_-2px_15px_rgba(255,255,255,0.2)]  border-white/50 rounded-t-3xl ">
        <div className="container mx-auto max-w-4xl px-4 py-4 safe-bottom ">
          <ChatInput onSendMessage={handleSendMessage} />
        </div>
      </div>
    </div>
  );
};
