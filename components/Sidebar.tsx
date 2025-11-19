import React from 'react';
import { AppMode } from '../types';
import { MessageSquare, Eye, Globe, Sparkles } from 'lucide-react';

interface SidebarProps {
  currentMode: AppMode;
  setMode: (mode: AppMode) => void;
  onClearChat: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentMode, setMode, onClearChat }) => {
  
  const navItems = [
    { mode: AppMode.CHAT, label: 'Chat', icon: MessageSquare, desc: 'Standard conversational AI' },
    { mode: AppMode.VISION, label: 'Vision', icon: Eye, desc: 'Analyze images and objects' },
    { mode: AppMode.SEARCH, label: 'Grounding', icon: Globe, desc: 'Real-time Google Search' },
  ];

  return (
    <div className="w-full md:w-72 bg-slate-900 border-r border-slate-800 flex flex-col h-full">
      <div className="p-6 border-b border-slate-800 flex items-center gap-2">
        <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20">
          <Sparkles size={18} className="text-white" />
        </div>
        <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
          Gemini API
        </h1>
      </div>

      <div className="flex-1 p-4 space-y-2 overflow-y-auto">
        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 px-2">
          Modes
        </div>
        
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentMode === item.mode;
          return (
            <button
              key={item.mode}
              onClick={() => setMode(item.mode)}
              className={`w-full flex items-start gap-3 p-3 rounded-xl transition-all duration-200 text-left group ${
                isActive 
                  ? 'bg-slate-800 text-blue-400 shadow-md ring-1 ring-slate-700' 
                  : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
              }`}
            >
              <Icon size={20} className={`mt-0.5 ${isActive ? 'text-blue-400' : 'text-slate-500 group-hover:text-slate-300'}`} />
              <div>
                <div className="font-medium text-sm">{item.label}</div>
                <div className="text-xs text-slate-500 mt-0.5 font-light">{item.desc}</div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="p-4 border-t border-slate-800">
        <button 
          onClick={onClearChat}
          className="w-full py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium rounded-lg transition-colors border border-slate-700 flex items-center justify-center gap-2"
        >
          <Sparkles size={14} />
          New Conversation
        </button>
        <div className="mt-4 text-center">
           <p className="text-[10px] text-slate-600">Powered by Google GenAI SDK</p>
        </div>
      </div>
    </div>
  );
};