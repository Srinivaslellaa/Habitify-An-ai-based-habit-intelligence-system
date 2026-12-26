/**
 * ChatInterface Component
 * AI-powered chat interface for habit advice and insights
 */

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, X, Minimize2, Maximize2 } from 'lucide-react';
import { clsx } from 'clsx';
import Card from '../common/Card';
import Button from '../common/Button';
import { useAIChat, useAIAvailability } from '../../hooks';

interface ChatInterfaceProps {
  isOpen?: boolean;
  onClose?: () => void;
  embedded?: boolean;
}

const QUICK_PROMPTS = [
  'Build me a 15-min morning routine',
  'How do I recover a broken streak?',
  'Suggest 3 habits for better focus',
];

const ChatInterface = ({ isOpen = true, onClose, embedded = false }: ChatInterfaceProps) => {
  const { messages, isLoading, error, sendMessage, clearChat } = useAIChat();
  const { isAvailable } = useAIAvailability();
  const [input, setInput] = useState('');
  const [isMinimized, setIsMinimized] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const message = input.trim();
    setInput('');
    await sendMessage(message);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!isAvailable) {
    return null;
  }

  return (
    <AnimatePresence>
      {(isOpen || embedded) && (
        <motion.div
          initial={{ opacity: 0, y: embedded ? 10 : 20, scale: embedded ? 1 : 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: embedded ? 10 : 20, scale: embedded ? 1 : 0.95 }}
          className={embedded ? 'w-full' : 'fixed bottom-4 right-4 z-50 w-full max-w-md'}
        >
          <Card variant="default" padding="none" className={embedded ? 'overflow-hidden shadow-lg' : 'overflow-hidden shadow-2xl'}>
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-700 bg-gradient-to-r from-cyan-500 to-violet-600 text-white">
              <div className="flex items-center space-x-2">
                <Bot className="w-5 h-5" />
                <span className="font-semibold">Habitify AI Coach</span>
              </div>
              {!embedded && (
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => setIsMinimized(!isMinimized)}
                    className="p-1 hover:bg-white/20 rounded transition-colors"
                  >
                    {isMinimized ? (
                      <Maximize2 className="w-4 h-4" />
                    ) : (
                      <Minimize2 className="w-4 h-4" />
                    )}
                  </button>
                  {onClose && (
                    <button
                      onClick={onClose}
                      className="p-1 hover:bg-white/20 rounded transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}
            </div>

            {(!isMinimized || embedded) && (
              <>
                {/* Messages */}
                <div className={clsx('overflow-y-auto p-4 space-y-4 bg-slate-50/70 dark:bg-slate-900/50', embedded ? 'h-96' : 'h-80')}>
                  {messages.length === 0 && (
                    <div className="text-center py-6">
                      <Bot className="w-12 h-12 mx-auto text-cyan-500 mb-3" />
                      <p className="text-slate-600 dark:text-slate-400 mb-2">
                        Hi! I'm your AI habit coach.
                      </p>
                      <p className="text-sm text-slate-500 dark:text-slate-500 mb-4">
                        Ask me anything about your habits, goals, or productivity!
                      </p>
                      <div className="flex flex-wrap justify-center gap-2">
                        {QUICK_PROMPTS.map(prompt => (
                          <button
                            key={prompt}
                            type="button"
                            onClick={() => void sendMessage(prompt)}
                            className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-700 transition-colors hover:bg-cyan-500/20 dark:text-cyan-300"
                          >
                            {prompt}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {messages.map((message) => (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={clsx(
                        'flex items-start space-x-3',
                        message.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''
                      )}
                    >
                      <div
                        className={clsx(
                          'flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center',
                          message.role === 'user'
                            ? 'bg-blue-500 text-white'
                            : 'bg-purple-500 text-white'
                        )}
                      >
                        {message.role === 'user' ? (
                          <User className="w-4 h-4" />
                        ) : (
                          <Bot className="w-4 h-4" />
                        )}
                      </div>
                      <div
                        className={clsx(
                          'max-w-[80%] rounded-2xl px-4 py-2',
                          message.role === 'user'
                            ? 'bg-blue-500 text-white'
                            : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700'
                        )}
                      >
                        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                      </div>
                    </motion.div>
                  ))}

                  {isLoading && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex items-start space-x-3"
                    >
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-purple-500 text-white flex items-center justify-center">
                        <Bot className="w-4 h-4" />
                      </div>
                      <div className="bg-white dark:bg-slate-800 rounded-2xl px-4 py-2 border border-slate-200 dark:border-slate-700">
                        <div className="flex space-x-1">
                          <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" />
                          <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-100" />
                          <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-200" />
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {error && (
                    <div className="text-center py-2">
                      <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <div className="p-4 border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Ask about your habits..."
                      className="flex-1 px-4 py-2 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none dark:border-slate-600 dark:bg-slate-700 dark:text-white"
                      disabled={isLoading}
                    />
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={handleSend}
                      disabled={!input.trim() || isLoading}
                    >
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>
                  {messages.length > 0 && (
                    <button
                      onClick={clearChat}
                      className="mt-2 text-xs text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300"
                    >
                      Clear conversation
                    </button>
                  )}
                </div>
              </>
            )}
          </Card>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ChatInterface;
