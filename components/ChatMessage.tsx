import React from 'react';
import { Message, Role } from '../types';
import MarkdownRenderer from './MarkdownRenderer';
import { Bot, User, Cpu } from 'lucide-react';

interface ChatMessageProps {
  message: Message;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === Role.USER;

  return (
    <div className={`group w-full border-b border-gray-800/50 last:border-0 ${isUser ? 'bg-slate-900/30' : 'bg-transparent'}`}>
      <div className="max-w-4xl mx-auto p-6 flex gap-6">
        {/* Avatar */}
        <div className="flex-shrink-0">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center shadow-lg ${
            isUser 
              ? 'bg-gradient-to-br from-indigo-500 to-purple-600' 
              : 'bg-gradient-to-br from-flutter-blue to-cyan-500'
          }`}>
            {isUser ? (
              <User size={18} className="text-white" />
            ) : (
              <Bot size={18} className="text-white" />
            )}
          </div>
        </div>

        {/* Content */}
        <div className="flex-grow min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-semibold text-sm text-gray-200">
              {isUser ? 'You' : 'Flutter Butler'}
            </span>
            <span className="text-xs text-gray-500">
              {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>

          <div className={`prose prose-invert max-w-none ${message.isStreaming ? 'animate-pulse' : ''}`}>
             <MarkdownRenderer content={message.content} />
          </div>

          {!isUser && message.isStreaming && (
            <div className="flex items-center gap-2 mt-2 text-xs text-flutter-sky animate-pulse">
              <Cpu size={12} />
              <span>Generating response...</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;
