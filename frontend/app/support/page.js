'use client';
import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';

export default function SupportChat() {
  const [messages, setMessages] = useState([
    { id: 1, sender: 'system', text: 'Welcome to TRUE STAR BD Support! How can we help you with your digital purchase today?', time: '10:00 AM' },
    { id: 2, sender: 'user', text: 'Hi, I just bought the ChatGPT Plus shared account. Where can I find the login details?', time: '10:05 AM' },
    { id: 3, sender: 'vendor', text: 'Hello! The credentials have been sent to your registered email. You can also view them in your Order History under "Credentials".', time: '10:06 AM' }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const newMsg = {
      id: messages.length + 1,
      sender: 'user',
      text: inputValue,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    setMessages(prev => [...prev, newMsg]);
    setInputValue('');
    setIsTyping(true);

    // Simulate auto-reply
    setTimeout(() => {
      setIsTyping(false);
      setMessages(prev => [...prev, {
        id: prev.length + 1,
        sender: 'vendor',
        text: 'Thank you for your message. One of our agents is reviewing your request and will assist you shortly.',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans flex flex-col relative overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[40vw] h-[40vw] bg-emerald-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40vw] h-[40vw] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Navbar */}
      <nav className="px-6 py-4 border-b border-white/5 bg-slate-950/50 backdrop-blur-md flex items-center justify-between z-10">
        <Link href="/" className="flex items-center gap-2 text-slate-400 hover:text-white transition">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          Back
        </Link>
        <div className="text-xl font-black tracking-tighter bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
          TRUE STAR BD SUPPORT
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse"></span>
          <span className="text-xs font-medium text-slate-400">Live Services</span>
        </div>
      </nav>

      <main className="flex-1 flex max-w-6xl w-full mx-auto p-4 md:p-6 gap-6 z-10 h-[calc(100vh-80px)]">
        
        {/* Ticket Sidebar */}
        <aside className="hidden md:flex flex-col w-80 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
          <div className="p-6 border-b border-white/5">
            <h2 className="text-lg font-bold">Active Tickets</h2>
            <div className="mt-4 relative">
              <input type="text" placeholder="Search tickets..." className="w-full bg-black/20 border border-white/10 rounded-xl py-2 px-4 text-sm focus:outline-none focus:border-emerald-500 transition" />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
            {[
              { id: 'TKT-9201', title: 'ChatGPT Login Issue', status: 'Open', active: true },
              { id: 'TKT-8442', title: 'Refund Request - Windows 11', status: 'Closed', active: false },
              { id: 'TKT-7120', title: 'Valorant Account Details', status: 'Resolved', active: false }
            ].map(ticket => (
              <div key={ticket.id} className={`p-4 rounded-xl cursor-pointer transition-all mb-2 ${ticket.active ? 'bg-white/10 border border-white/20' : 'hover:bg-white/5 border border-transparent'}`}>
                <div className="flex justify-between items-start mb-1">
                  <span className="text-xs font-mono text-emerald-400">{ticket.id}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${ticket.status === 'Open' ? 'bg-blue-500/20 text-blue-400' : 'bg-slate-500/20 text-slate-400'}`}>{ticket.status}</span>
                </div>
                <h3 className="font-semibold text-sm truncate">{ticket.title}</h3>
              </div>
            ))}
          </div>
          <div className="p-4 border-t border-white/5">
             <button className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 transition rounded-xl text-sm font-semibold flex items-center justify-center gap-2">
               <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
               New Ticket
             </button>
          </div>
        </aside>

        {/* Chat Area */}
        <section className="flex-1 flex flex-col bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden shadow-2xl relative">
          {/* Chat Header */}
          <div className="px-6 py-4 border-b border-white/10 bg-black/20 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg relative">
                <span className="font-bold text-lg">AI</span>
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-slate-900 rounded-full"></span>
              </div>
              <div>
                <h2 className="font-bold text-lg leading-tight">AI Subscriptions Vendor</h2>
                <p className="text-xs text-emerald-400 font-medium">Replies typically in 2 mins</p>
              </div>
            </div>
            <button className="p-2 hover:bg-white/10 rounded-full transition">
              <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" /></svg>
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
            {messages.map((msg) => (
              <motion.div 
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div className="flex items-end gap-2 max-w-[80%]">
                  {msg.sender !== 'user' && (
                    <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold ${msg.sender === 'system' ? 'bg-blue-600' : 'bg-emerald-600'}`}>
                      {msg.sender === 'system' ? 'TS' : 'V'}
                    </div>
                  )}
                  <div className={`p-4 rounded-2xl ${msg.sender === 'user' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-white/10 text-slate-200 border border-white/5 rounded-bl-none'}`}>
                    <p className="text-sm leading-relaxed">{msg.text}</p>
                  </div>
                </div>
                <span className="text-[10px] text-slate-500 mt-1 mx-10">{msg.time}</span>
              </motion.div>
            ))}
            
            {isTyping && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-start gap-2">
                 <div className="w-8 h-8 rounded-full bg-emerald-600 flex-shrink-0 flex items-center justify-center text-xs font-bold">V</div>
                 <div className="p-4 rounded-2xl bg-white/10 border border-white/5 rounded-bl-none flex gap-1">
                   <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                   <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                   <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                 </div>
              </motion.div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-4 border-t border-white/10 bg-black/20">
            <form onSubmit={handleSend} className="flex gap-3">
              <button type="button" className="p-3 text-slate-400 hover:text-white hover:bg-white/10 rounded-xl transition">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" /></svg>
              </button>
              <input 
                type="text" 
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Type your message here..." 
                className="flex-1 bg-black/30 border border-white/10 rounded-xl px-4 text-sm focus:outline-none focus:border-emerald-500 transition"
              />
              <button 
                type="submit" 
                disabled={!inputValue.trim()}
                className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed transition rounded-xl font-semibold flex items-center gap-2"
              >
                Send
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
              </button>
            </form>
          </div>
        </section>
      </main>
      
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.2);
        }
      `}} />
    </div>
  );
}
