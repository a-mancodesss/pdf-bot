import { useState, useRef, ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Paperclip, Send, X } from "lucide-react";
import { FileAttachment } from "@/types/chat";
import { cn } from "@/lib/utils";
import axios from "axios";

export interface messageStruct {
  role: 'user' | 'assistant' | 'system';
  message:string
}
interface ChatInputProps {
  onSendMessage: (content?: messageStruct, attachments?: FileAttachment[]) => void;
  disabled?: boolean;
}

export const ChatInput = ({ onSendMessage, disabled }: ChatInputProps) => {
  const [message, setMessage] = useState("");
  const [attachments, setAttachments] = useState<FileAttachment[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    // Only take the first file and replace any existing attachment
    const file = files[0];
    if (file.type === 'application/pdf') {
      const newAttachment: FileAttachment = {
        id: Math.random().toString(36).substr(2, 9),
        name: file.name,
        size: file.size,
        type: file.type,
      };

      setAttachments([newAttachment]); // Replace any existing attachments
    }
  };

  const removeAttachment = (id: string) => {
    setAttachments(prev => prev.filter(att => att.id !== id));
  };

const handleSend = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  
  try {
    // If attachments are present, only send files to /upload endpoint
    if (attachments.length > 0) {
      const formData = new FormData();
      
      // Add files to form data (backend expects single file)
      const fileInput = fileInputRef.current;
      if (fileInput && fileInput.files && fileInput.files.length > 0) {
        // Send only the first file since backend uses upload.single('pdf')
        formData.append('pdf', fileInput.files[0]);
      }
      
      console.log("Uploading files:", attachments);
      const res = await axios.post("http://localhost:8080/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      console.log("Upload response:", res.data);
      
      // Send message with attachments only (no text content)
      onSendMessage({message:'Uploaded docs',role:'assistant'}, attachments);
      setAttachments([]);
      return;
    }
    
    // If no attachments, send text query to /query endpoint
    if (message.trim()) {
      console.log("Sending text query:", message);
      const res = await axios.post("http://localhost:8080/chat", {
        query: message.trim(),
      });
      console.log("Query response:", res.data);
      
      // Send message with text only (no attachments)
      onSendMessage({message, role:'user'}, []);
      onSendMessage({message:res.data.data, role:'system'}, []);
      setMessage("");
    }
    
  } catch (error) {
    console.error("Error sending request:", error);
  }
};


  const handleKeyDown = (e: React.KeyboardEvent) => {
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
  if (!isMobile && e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    handleSend(e as unknown as React.FormEvent<HTMLFormElement>);
  }
  };

  return (
    <div className="w-full space-y-3">
      {attachments.length > 0 && (
        <div className="space-y-2">
          <div className="text-sm text-foreground/70 font-medium">
            File ready to upload:
          </div>
          <div className="flex flex-wrap gap-2">
            {attachments.map((file) => (
              <div
                key={file.id}
                className="group flex items-center gap-2 rounded-lg bg-glass backdrop-blur-xl border border-glass-border-strong px-3 py-2 text-sm"
              >
                <span className="max-w-[200px] truncate text-foreground/90">{file.name}</span>
                <button
                  onClick={() => removeAttachment(file.id)}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

    

      <form onSubmit={handleSend}>
      <div className="relative flex flex-col items-end">
     
        <Textarea
        name="input-text"
        //  onTouchStart={(e) => e.stopPropagation()}
        // onTouchMove={(e) => e.stopPropagation()}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={attachments.length > 0 ? "File attached - click send to upload" : "Ask a question about your documents..."}
          disabled={disabled || attachments.length > 0}
          className={
            cn(
            "min-h-[48px] max-h-[200px] resize-none ",
            "bg-none border-0 focus:ring-0 touch-pan-y",
            "text-foreground placeholder:text-muted-foreground/50 text-lg",
            "focus:outline-none focus:ring-0 focus-visible:ring-transparent ",
            "transition-all",
            attachments.length > 0 && "opacity-50 cursor-not-allowed"
          )}
          rows={2}
        />
        <div className="bottom flex justify-between w-full">
        <input
          name="input-file"
          ref={fileInputRef}
          type="file"
          accept=".pdf"
          className="hidden"
          onChange={handleFileSelect}
        />
        
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled}
          className="shrink-0 h-12 w-12 rounded-xl bg-glass backdrop-blur-xl hover:bg-glass/80 border border-glass-border-strong transition-all hover:border-glass-border-strong/50"
        >
          <Paperclip className="h-5 w-5 text-foreground/80" />
        </Button>
        <Button
          type="submit"
          disabled={disabled || (attachments.length === 0 && !message.trim())}
          size="icon"
          className="shrink-0 h-12 w-12 rounded-xl bg-foreground text-background hover:bg-foreground/90 transition-all duration-300 hover:scale-105 disabled:opacity-50"
        >
          <Send className="h-5 w-5" />
        </Button>
      </div>
        </div>
         </form>
    </div>
  );
};
