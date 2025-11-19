import React from 'react';
import ReactMarkdown from 'react-markdown';
import { ChatMessage } from '../types';
import { User, Bot, Link as LinkIcon } from 'lucide-react';
import { Spinner } from './Spinner';

interface MessageBubbleProps {
  message: ChatMessage;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.role === 'user';

  return (
    <div className={`flex w-full mb-6 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex max-w-[85%] md:max-w-[75%] ${isUser ? 'flex-row-reverse' : 'flex-row'} gap-3`}>
        
        {/* Avatar */}
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${isUser ? 'bg-blue-600' : 'bg-emerald-600'}`}>
          {isUser ? <User size={16} className="text-white" /> : <Bot size={16} className="text-white" />}
        </div>

        {/* Content */}
        <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
          <div className={`px-4 py-3 rounded-2xl shadow-md ${
            isUser 
              ? 'bg-blue-600 text-white rounded-tr-none' 
              : 'bg-slate-800 text-slate-100 rounded-tl-none border border-slate-700'
          }`}>
            
            {/* User Image Attachment */}
            {message.image && (
              <div className="mb-3 rounded-lg overflow-hidden border border-slate-600/50">
                <img src={message.image} alt="User upload" className="max-w-full max-h-64 object-cover" />
              </div>
            )}

            {/* Text Content */}
            {message.isLoading && !message.text ? (
               <div className="flex items-center gap-2 text-sm text-slate-300">
                 <Spinner className="w-4 h-4" /> Thinking...
               </div>
            ) : (
              <div className="prose prose-invert prose-sm max-w-none leading-relaxed">
                 <ReactMarkdown>{message.text}</ReactMarkdown>
              </div>
            )}
          </div>

          {/* Grounding Sources */}
          {message.groundingSources && message.groundingSources.length > 0 && (
             <div className="mt-2 flex flex-wrap gap-2">
               {message.groundingSources.map((source, idx) => (
                 <a 
                   key={idx} 
                   href={source.uri} 
                   target="_blank" 
                   rel="noopener noreferrer"
                   className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-full text-blue-400 transition-colors duration-200"
                 >
                   <LinkIcon size={10} />
                   <span className="truncate max-w-[150px]">{source.title || "Source"}</span>
                 </a>
               ))}
             </div>
          )}
          
          <span className="text-xs text-slate-500 mt-1 px-1">
            {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>
    </div>
  );
};