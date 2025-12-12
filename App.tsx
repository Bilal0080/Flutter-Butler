import React, { useState, useRef, useEffect } from 'react';
import { Layers, Terminal, Database, Code2 } from 'lucide-react';
import { Message, Role, UsageData } from './types';
import { sendMessageStream, initializeGemini } from './services/geminiService';
import { INITIAL_SUGGESTIONS } from './constants';
import ChatMessage from './components/ChatMessage';
import ChatInput from './components/ChatInput';
import UsageChart from './components/UsageChart';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [usageData, setUsageData] = useState<UsageData[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Initialize Gemini on mount
  useEffect(() => {
    initializeGemini();
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (text: string) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      role: Role.USER,
      content: text,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    // Initial placeholder for bot message
    const botMessageId = (Date.now() + 1).toString();
    const botMessagePlaceholder: Message = {
      id: botMessageId,
      role: Role.MODEL,
      content: '',
      isStreaming: true,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, botMessagePlaceholder]);

    try {
      let accumulatedText = "";
      
      await sendMessageStream(text, (chunkText) => {
        accumulatedText = chunkText;
        setMessages(prev => 
          prev.map(msg => 
            msg.id === botMessageId 
              ? { ...msg, content: accumulatedText } 
              : msg
          )
        );
      });

      // Update final state
      setMessages(prev => 
        prev.map(msg => 
          msg.id === botMessageId 
            ? { ...msg, isStreaming: false } 
            : msg
        )
      );

      // Track pseudo-token usage for visualization (approximation based on length)
      const newUsage = {
        name: `Turn ${Math.floor(messages.length / 2) + 1}`,
        tokens: Math.ceil(text.length / 4) + Math.ceil(accumulatedText.length / 4)
      };
      setUsageData(prev => [...prev.slice(-4), newUsage]); // Keep last 5

    } catch (error: any) {
      console.error("Failed to send message", error);
      const errorMessage = error.message || "Failed to reach Flutter Butler. Please check your network and try again.";
      setMessages(prev => 
        prev.map(msg => 
          msg.id === botMessageId 
            ? { ...msg, content: `**Error:** ${errorMessage}`, isStreaming: false } 
            : msg
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden font-sans selection:bg-flutter-sky/30">
      
      {/* Sidebar - Desktop Only */}
      <aside className="hidden md:flex w-72 flex-col border-r border-slate-800 bg-slate-900/50 backdrop-blur-sm">
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-tr from-flutter-blue to-serverpod-accent p-2 rounded-lg shadow-lg shadow-blue-900/20">
              <Layers className="text-white h-6 w-6" />
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-tight text-white">Flutter Butler</h1>
              <p className="text-xs text-slate-400 font-mono">v1.0.0 • Serverpod</p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          <div className="space-y-2">
            <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-2">Capabilities</h2>
            <div className="bg-slate-800/50 p-3 rounded-lg border border-slate-700/50 text-sm text-slate-300 flex items-center gap-3">
              <Code2 size={16} className="text-flutter-sky" />
              <span>Dart Generation</span>
            </div>
            <div className="bg-slate-800/50 p-3 rounded-lg border border-slate-700/50 text-sm text-slate-300 flex items-center gap-3">
              <Database size={16} className="text-purple-400" />
              <span>Serverpod Models</span>
            </div>
            <div className="bg-slate-800/50 p-3 rounded-lg border border-slate-700/50 text-sm text-slate-300 flex items-center gap-3">
              <Terminal size={16} className="text-emerald-400" />
              <span>CLI Commands</span>
            </div>
          </div>

          <UsageChart data={usageData} />

          <div className="pt-4 border-t border-slate-800">
            <p className="text-xs text-slate-500 leading-relaxed px-2">
              This assistant uses <strong>Gemini 3 Pro</strong> to generate complex full-stack Flutter & Serverpod code.
            </p>
          </div>
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col relative bg-slate-950">
        
        {/* Messages List */}
        <div className="flex-1 overflow-y-auto scroll-smooth custom-scrollbar">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center p-8 text-center max-w-2xl mx-auto opacity-0 animate-[fadeIn_0.5s_ease-out_forwards]" style={{ animationFillMode: 'forwards' }}>
               <div className="w-20 h-20 bg-slate-900 rounded-2xl flex items-center justify-center mb-6 shadow-2xl border border-slate-800 rotate-3 transition-transform hover:rotate-6">
                 <Terminal size={40} className="text-flutter-blue" />
               </div>
               <h2 className="text-3xl font-bold mb-3 bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
                 Your Full-Stack Companion
               </h2>
               <p className="text-slate-400 mb-10 text-lg">
                 I can help you architect Serverpod backends, write Flutter widgets, and debug your Dart code.
               </p>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full">
                 {INITIAL_SUGGESTIONS.map((suggestion, idx) => (
                   <button 
                    key={idx}
                    onClick={() => handleSendMessage(suggestion)}
                    className="text-left p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-flutter-blue/50 hover:bg-slate-800 transition-all duration-200 group"
                   >
                     <p className="text-sm font-medium text-slate-200 group-hover:text-flutter-light transition-colors">{suggestion}</p>
                   </button>
                 ))}
               </div>
            </div>
          ) : (
            <div className="pb-4">
              {messages.map((msg) => (
                <ChatMessage key={msg.id} message={msg} />
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="border-t border-slate-800 bg-slate-950/80 backdrop-blur">
          <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
        </div>
      </main>
    </div>
  );
};

export default App;