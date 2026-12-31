import { useState, useRef, useEffect } from 'react'
import { aiApi } from '../api/ai'
import { Send, Bot, User, Sparkles, X, MessageSquare, Minimize2, AlertTriangle } from 'lucide-react'
import { useLanguage } from '../contexts/LanguageContext'

interface Message { role: 'user' | 'ai'; content: string }

const SESSION_ID = Date.now().toString(36) + Math.random().toString(36).slice(2)

export function AIChatWidget({ isOpen, onClose, onOpen }: { isOpen?: boolean; onClose?: () => void; onOpen?: () => void }) {
  const { isZh } = useLanguage()
  const [internalOpen, setInternalOpen] = useState(false)
  const [isMinimized, setIsMinimized] = useState(false)

  const open = isOpen !== undefined ? isOpen : internalOpen
  const setOpen = (val: boolean) => {
    if (val) onOpen?.()
    else onClose?.()
    setInternalOpen(val)
  }

  const greeting = isZh
    ? '您好！我是 Ascend Group AI 顾问 ✨ 请问想了解产品还是 AG 奖励计划？'
    : 'Hi! I am your Ascend Group AI Advisor ✨ Ask me about Seabuck Elixir, Tribiotics, or our Official AG Compensation Plan!'

  const [messages, setMessages] = useState<Message[]>([{ role: 'ai', content: greeting }])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setMessages((prev) => (prev.length === 1 && prev[0].role === 'ai' ? [{ role: 'ai', content: greeting }] : prev))
  }, [greeting])

  useEffect(() => {
    if (open && !isMinimized) bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, open, isMinimized])

  async function sendMessage() {
    const msg = input.trim()
    if (!msg || loading) return
    setInput('')
    setMessages((prev) => [...prev, { role: 'user', content: msg }])
    setLoading(true)
    try {
      const res = await aiApi.customerChat(msg, SESSION_ID)
      setMessages((prev) => [
        ...prev,
        {
          role: 'ai',
          content:
            res?.reply ||
            (isZh
              ? '感谢咨询！您可以前往活力商城查看 Seabuck Elixir、Tribiotics 与 5 大官方 AG 晋升套装。'
              : 'Thanks for asking! Explore Seabuck Elixir, Tribiotics, Lumibiotics, and our official BP/BA packages in the Ascend Shop.'),
        },
      ])
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'ai',
          content: isZh
            ? '感谢咨询！欢迎浏览 Ascend Group 官方商城与 AG 奖励计划。'
            : 'Thank you for reaching out! Explore our wellness packages and Official AG Compensation Plan.',
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {!open && (
        <button
          onClick={() => {
            setOpen(true)
            setIsMinimized(false)
          }}
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-[#FF5A36] to-[#FFB800] text-white shadow-pop hover:scale-105 transition cursor-pointer"
          aria-label="Open Ascend AI Advisor"
        >
          <Sparkles className="h-5 w-5" />
          <span className="text-xs font-extrabold tracking-wide pr-1">Ascend AI</span>
        </button>
      )}

      {open && (
        <div
          className={`fixed z-50 transition-all duration-300 ${
            isMinimized
              ? 'bottom-6 right-6 w-80 h-14 rounded-2xl shadow-xl'
              : 'bottom-4 right-4 sm:bottom-6 sm:right-6 w-[calc(100vw-2rem)] sm:w-[400px] h-[540px] max-h-[85vh] rounded-3xl shadow-2xl'
          } flex flex-col bg-white border-2 border-orange-100 overflow-hidden`}
        >
          <div className="flex items-center justify-between px-4 py-3.5 bg-gradient-to-r from-[#FF5A36] to-[#FF8A00] text-white shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
                <Bot className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-extrabold leading-none">Ascend Group AI Advisor</p>
                <span className="text-[10px] text-white/85 font-semibold">Online</span>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setIsMinimized(!isMinimized)}
                className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-white/15"
              >
                {isMinimized ? <MessageSquare className="h-4 w-4" /> : <Minimize2 className="h-3.5 w-3.5" />}
              </button>
              <button
                onClick={() => setOpen(false)}
                className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-white/15"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {!isMinimized && (
            <div className="flex-1 flex flex-col min-h-0 bg-[#FFFDF9]">
              <div className="bg-amber-50 border-b border-amber-200 px-3.5 py-2 text-[10px] text-amber-900 flex items-start gap-1.5 shrink-0">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  {isZh
                    ? '产品为功能性营养补充品，非医疗药品。'
                    : 'Ascend Group products are functional wellness supplements, not medicine.'}
                </span>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.map((msg, i) => (
                  <div key={i} className={`flex gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    {msg.role === 'ai' && (
                      <div className="w-7 h-7 rounded-full bg-orange-50 border border-orange-200 flex items-center justify-center shrink-0 text-[#FF5A36]">
                        <Bot className="h-3.5 w-3.5" />
                      </div>
                    )}
                    <div
                      className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap ${
                        msg.role === 'user'
                          ? 'bg-[#FF5A36] text-white rounded-br-none font-semibold'
                          : 'bg-white text-slate-800 border border-orange-100 rounded-bl-none'
                      }`}
                    >
                      {msg.content}
                    </div>
                    {msg.role === 'user' && (
                      <div className="w-7 h-7 rounded-full bg-amber-100 flex items-center justify-center shrink-0 text-amber-800">
                        <User className="h-3.5 w-3.5" />
                      </div>
                    )}
                  </div>
                ))}
                <div ref={bottomRef} />
              </div>

              <div className="p-3 bg-white border-t border-orange-100 flex gap-2 shrink-0">
                <input
                  className="input flex-1 !py-2 !text-xs"
                  placeholder={isZh ? '输入您的问题...' : 'Type your question...'}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                />
                <button onClick={sendMessage} disabled={loading || !input.trim()} className="btn-primary !px-3.5 !py-2">
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  )
}
