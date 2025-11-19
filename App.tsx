import React, { useState, useRef, useEffect } from 'react';
import { AppMode, ChatMessage } from './types';
import { Sidebar } from './components/Sidebar';
import { MessageBubble } from './components/MessageBubble';
import { Send, Image as ImageIcon, X } from 'lucide-react';
import * as GeminiService from './services/geminiService';
import { Spinner } from './components/Spinner';

export default function App() {
  const [mode, setMode] = useState<AppMode>(AppMode.CHAT);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null); // Base64
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Clear chat when switching modes (optional, but cleaner for this demo)
  const handleModeChange = (newMode: AppMode) => {
    if (newMode !== mode) {
      setMode(newMode);
      setMessages([]);
      setSelectedImage(null);
      setInputText('');
    }
  };

  const handleClearChat = () => {
    setMessages([]);
    setSelectedImage(null);
    setInputText('');
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!inputText.trim() && !selectedImage) || isLoading) return;

    const userMessageId = Date.now().toString();
    const userMessage: ChatMessage = {
      id: userMessageId,
      role: 'user',
      text: inputText,
      timestamp: Date.now(),
      image: selectedImage || undefined,
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    
    // Keep image for the API call, but clear from UI input area
    const currentImage = selectedImage;
    setSelectedImage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';

    setIsLoading(true);

    // Create placeholder for bot response
    const botMessageId = (Date.now() + 1).toString();
    const botMessagePlaceholder: ChatMessage = {
      id: botMessageId,
      role: 'model',
      text: '',
      timestamp: Date.now(),
      isLoading: true,
    };
    setMessages(prev => [...prev, botMessagePlaceholder]);

    try {
      if (mode === AppMode.CHAT) {
        // Chat Stream
        await GeminiService.streamChatResponse(
          [...messages, userMessage],
          userMessage.text,
          (accumulatedText) => {
            setMessages(prev => prev.map(msg => 
              msg.id === botMessageId 
                ? { ...msg, text: accumulatedText, isLoading: false } 
                : msg
            ));
          }
        );
      } else if (mode === AppMode.VISION) {
        if (!currentImage) {
          throw new Error("Please select an image for Vision mode.");
        }
        const resultText = await GeminiService.generateVisionResponse(userMessage.text || "Describe this image", currentImage);
        setMessages(prev => prev.map(msg => 
          msg.id === botMessageId 
            ? { ...msg, text: resultText, isLoading: false } 
            : msg
        ));
      } else if (mode === AppMode.SEARCH) {
        const { text, sources } = await GeminiService.generateSearchResponse(userMessage.text);
        setMessages(prev => prev.map(msg => 
          msg.id === botMessageId 
            ? { ...msg, text, groundingSources: sources, isLoading: false } 
            : msg
        ));
      }
    } catch (error: any) {
      console.error(error);
      setMessages(prev => prev.map(msg => 
        msg.id === botMessageId 
          ? { ...msg, text: `Error: ${error.message || "Something went wrong."}`, isLoading: false } 
          : msg
      ));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden">
      {/* Sidebar (Hidden on mobile usually, but shown here for desktop-first design, can add toggle later) */}
      <div className="hidden md:block h-full">
        <Sidebar currentMode={mode} setMode={handleModeChange} onClearChat={handleClearChat} />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full relative">
        
        {/* Mobile Header */}
        <div className="md:hidden p-4 border-b border-slate-800 bg-slate-900 flex items-center justify-between">
          <span className="font-bold text-lg bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">Gemini Explorer</span>
          <button onClick={handleClearChat} className="text-slate-400 hover:text-white"><X size={20} /></button>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth">
          <div className="max-w-3xl mx-auto">
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-[60vh] text-center text-slate-500 animate-fade-in">
                <div className="w-16 h-16 mb-6 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 flex items-center justify-center shadow-xl">
                  {mode === AppMode.CHAT && <span className="text-3xl">💬</span>}
                  {mode === AppMode.VISION && <span className="text-3xl">👁️</span>}
                  {mode === AppMode.SEARCH && <span className="text-3xl">🌐</span>}
                </div>
                <h2 className="text-2xl font-semibold text-slate-300 mb-2">
                  {mode === AppMode.CHAT ? "Start a Chat" : mode === AppMode.VISION ? "Analyze an Image" : "Search the Web"}
                </h2>
                <p className="max-w-md text-sm">
                  {mode === AppMode.CHAT && "Experience the speed of Gemini 2.5 Flash. Ask anything."}
                  {mode === AppMode.VISION && "Upload an image and ask questions about it using multimodal capabilities."}
                  {mode === AppMode.SEARCH && "Ask about current events. The model will use Google Search to ground its answers."}
                </p>
              </div>
            )}

            {messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/50 backdrop-blur-lg">
          <div className="max-w-3xl mx-auto">
            
            {/* Image Preview Area */}
            {selectedImage && (
              <div className="mb-3 flex items-start">
                <div className="relative group">
                  <img src={selectedImage} alt="Preview" className="h-20 w-auto rounded-lg border border-slate-600 shadow-lg" />
                  <button 
                    onClick={removeImage}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5 shadow-md hover:bg-red-600 transition-colors"
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="relative flex items-center gap-2 bg-slate-800 p-2 rounded-2xl border border-slate-700 focus-within:ring-2 focus-within:ring-blue-500/50 focus-within:border-blue-500 transition-all shadow-lg">
              
              {/* File Input (Only for Vision Mode) */}
              {mode === AppMode.VISION && (
                <>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileSelect} 
                    accept="image/*" 
                    className="hidden" 
                  />
                  <button 
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className={`p-2 rounded-xl transition-colors ${selectedImage ? 'text-blue-400 bg-blue-400/10' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700'}`}
                    title="Upload Image"
                  >
                    <ImageIcon size={20} />
                  </button>
                </>
              )}

              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={
                  mode === AppMode.VISION 
                    ? "Describe this image..." 
                    : mode === AppMode.SEARCH 
                      ? "Ask about recent events..." 
                      : "Type your message..."
                }
                className="flex-1 bg-transparent border-none outline-none text-slate-100 placeholder-slate-500 text-sm py-2 px-2"
                disabled={isLoading}
              />

              <button 
                type="submit"
                disabled={isLoading || (!inputText.trim() && !selectedImage)}
                className="p-2 rounded-xl bg-blue-600 text-white hover:bg-blue-500 disabled:opacity-50 disabled:hover:bg-blue-600 transition-colors shadow-md"
              >
                {isLoading ? <Spinner className="w-5 h-5 text-white" /> : <Send size={20} />}
              </button>
            </form>
            
            <div className="mt-2 text-center">
              <p className="text-[10px] text-slate-600">
                Gemini may display inaccurate info, including about people, so double-check its responses.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}