import { useState } from 'react';
import { Send, MessageSquare, X } from 'lucide-react';
import { ChatThread, Language } from '../types/africano';
import { t } from '../data/i18n';

interface ChatDrawerProps {
  threads: ChatThread[];
  activeListingId: string | null;
  lang: Language;
  onSelectThread: (listingId: string) => void;
  onSendMessage: (listingId: string, text: string) => void;
  onClose?: () => void;
}

export function ChatDrawer({
  threads,
  activeListingId,
  lang,
  onSelectThread,
  onSendMessage,
  onClose,
}: ChatDrawerProps) {
  const dict = t(lang);
  const [input, setInput] = useState('');

  const activeThread =
    threads.find((th) => th.listingId === activeListingId) ?? threads[0] ?? null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !input.trim()) return;
    onSendMessage(activeThread.listingId, input.trim());
    setInput('');
  };

  return (
    <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131A18] overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-200 dark:border-neutral-800">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-[#0B6E4F] dark:text-emerald-400" />
          <h2 className="text-base font-bold text-neutral-900 dark:text-neutral-100">
            {dict.chatTitle}
          </h2>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {threads.length === 0 ? (
        <div className="p-10 text-center space-y-2">
          <p className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">
            {dict.chatEmpty}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 min-h-[460px]">
          {/* Threads List */}
          <div className="md:col-span-4 border-b md:border-b-0 md:border-e border-neutral-200 dark:border-neutral-800 divide-y divide-neutral-100 dark:divide-neutral-800">
            {threads.map((thread) => {
              const selected = activeThread?.listingId === thread.listingId;
              const lastMsg = thread.messages[thread.messages.length - 1];
              return (
                <button
                  key={thread.listingId}
                  type="button"
                  onClick={() => onSelectThread(thread.listingId)}
                  className={`w-full text-start p-4 transition-colors ${
                    selected
                      ? 'bg-[#0B6E4F]/10 dark:bg-emerald-950/40'
                      : 'hover:bg-neutral-50 dark:hover:bg-neutral-800/40'
                  }`}
                >
                  <p className="text-xs font-bold text-neutral-900 dark:text-neutral-100 truncate">
                    {lang === 'ar' ? thread.sellerNameAr : thread.sellerNameEn}
                  </p>
                  <p className="text-xs text-[#0B6E4F] dark:text-emerald-400 truncate mt-0.5">
                    {lang === 'ar' ? thread.listingTitleAr : thread.listingTitleEn}
                  </p>
                  {lastMsg && (
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate mt-1">
                      {lastMsg.text}
                    </p>
                  )}
                </button>
              );
            })}
          </div>

          {/* Active Chat Pane */}
          {activeThread && (
            <div className="md:col-span-8 flex flex-col justify-between">
              <div className="p-4 space-y-3 max-h-[340px] overflow-y-auto">
                {activeThread.messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      msg.sender === 'buyer' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                        msg.sender === 'buyer'
                          ? 'bg-[#0B6E4F] text-white'
                          : 'bg-neutral-100 dark:bg-[#0D1311] text-neutral-900 dark:text-neutral-100 border border-neutral-200 dark:border-neutral-800'
                      }`}
                    >
                      {msg.text}
                    </div>
                    <span className="mt-1 text-[10px] text-neutral-400 font-mono-num">
                      {msg.timestamp}
                    </span>
                  </div>
                ))}
              </div>

              <div className="p-4 border-t border-neutral-200 dark:border-neutral-800 space-y-2.5">
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {dict.quickQuestions.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => onSendMessage(activeThread.listingId, q)}
                      className="shrink-0 px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 whitespace-nowrap"
                    >
                      {q}
                    </button>
                  ))}
                </div>

                <form onSubmit={handleSubmit} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={dict.chatPlaceholder}
                    className="flex-1 min-h-[44px] rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#0D1311] px-3.5 text-sm text-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-[#0B6E4F]"
                  />
                  <button
                    type="submit"
                    className="min-h-[44px] px-4 rounded-xl bg-[#0B6E4F] hover:bg-[#095a40] text-white text-sm font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <Send className="w-4 h-4" />
                    <span>{dict.send}</span>
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
