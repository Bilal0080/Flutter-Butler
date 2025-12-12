import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles } from 'lucide-react';

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  isLoading: boolean;
}

const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, isLoading }) => {
  const [input, setInput] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input);
      setInput('');
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(e.target.scrollHeight, 200)}px`;
  };

  useEffect(() => {
    if (!isLoading && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [isLoading]);

  return (
    <div className="max-w-4xl mx-auto px-4 pb-6 pt-2">
      <div className="relative">
        <form onSubmit={handleSubmit} className="relative flex items-end gap-2 bg-slate-900 border border-slate-700 rounded-xl shadow-lg focus-within:ring-2 focus-within:ring-flutter-blue/50 focus-within:border-flutter-blue transition-all duration-200 overflow-hidden">
          <div className="pl-4 pb-3 text-gray-500">
            <Sparkles size={20} className={input.length > 0 ? "text-flutter-sky" : ""} />
          </div>
          
          <textarea
            ref={textareaRef}
            value={input}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            placeholder="Ask about Flutter or Serverpod..."
            className="w-full bg-transparent border-0 text-gray-100 placeholder-gray-500 focus:ring-0 resize-none py-3 max-h-[200px] min-h-[52px]"
            rows={1}
            disabled={isLoading}
          />
          
          <div className="pr-2 pb-2">
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className={`p-2 rounded-lg transition-all duration-200 ${
                input.trim() && !isLoading
                  ? 'bg-flutter-blue hover:bg-flutter-sky text-white shadow-md'
                  : 'bg-slate-800 text-slate-600 cursor-not-allowed'
              }`}
            >
              <Send size={18} />
            </button>
          </div>
        </form>
        <div className="text-center mt-2 text-xs text-gray-600 font-medium">
          Powered by Gemini 3 Pro • Specialized in Flutter & Serverpod
        </div>
      </div>
    </div>
  );
};

export default ChatInput;
