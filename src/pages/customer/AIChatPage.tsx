import { useState, useRef, useEffect } from 'react'
import { aiApi } from '../../api/ai'
import { Send, Bot, User, Sparkles, HelpCircle, AlertTriangle } from 'lucide-react'
import { useLanguage } from '../../contexts/LanguageContext'

interface Message { role: 'user' | 'ai'; content: string }

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2)
}

const SESSION_ID = generateId()

const MEDICAL_DISCLAIMERS = {
  en: 'Medical Notice: Ascend Group products are functional wellness supplements and NOT medicine. Please consult a qualified physician for medical advice.',
  cn: '温馨提示：Ascend Group 全线产品为天然功能性营养补充品，非医疗药品。如有病症请咨询专业医师。',
}

function getFallbackReply(query: string, isZh: boolean): string {
  const q = query.toLowerCase()
  if (isZh || /[\u4e00-\u9fa5]/.test(query)) {
    if (q.includes('肠') || q.includes('益生') || q.includes('tribiotics') || q.includes('消化')) {
      return '推荐 **Tribiotics 肠道益生饮** 与 **Fitobiotics 轻盈代谢益生菌**，温和平衡肠道微生态，每日 1 份即可轻松开启活力每一天！'
    }
    if (q.includes('美') || q.includes('皮肤') || q.includes('lumibiotics') || q.includes('seabuck')) {
      return '推荐 **Seabuck Elixir 沙棘活力精华饮** 搭配 **Lumibiotics 透亮美肌益生饮**，由内而外焕发自然好气色！'
    }
    if (q.includes('奖金') || q.includes('代理') || q.includes('bp') || q.includes('ba') || q.includes('pv')) {
      return '👑 **Ascend Group (AG) 官方奖励计划**：\n• 推荐奖与复购奖：M 5% / BP 8% / BA 10%（+7天入账）\n• 团队绩效（BP & BA）：第 1 代 5%、第 2 代 10%（压缩制，次月5号入账）\n• 品牌大使奖 (BA)：3% 团队业绩 + 1% 直属大使辅导奖！'
    }
    return '您好！欢迎咨询 Ascend Group 官方 AI 顾问。您可以询问 Seabuck Elixir、Reviv C、Tribiotics、Fitobiotics、Lumibiotics 或 AG 官方奖励计划！'
  }

  if (q.includes('gut') || q.includes('digest') || q.includes('tribiotics') || q.includes('weight') || q.includes('fitobiotics')) {
    return 'For gut harmony and daily metabolism, we recommend **Tribiotics (Gut Health)** and **Fitobiotics (Weight Management)** — plant-powered formulas crafted for clean daily balance!'
  }
  if (q.includes('skin') || q.includes('glow') || q.includes('seabuck') || q.includes('lumibiotics') || q.includes('beauty')) {
    return 'For radiant glow and daily vitality, try **Seabuck Elixir**, **Reviv C**, and **Lumibiotics (Gut-to-Skin Support)** alongside our PureGlow Botanics skincare line!'
  }
  if (q.includes('plan') || q.includes('bonus') || q.includes('bp') || q.includes('ba') || q.includes('pv') || q.includes('commission')) {
    return '👑 **Official Ascend Group (AG) Compensation Plan**:\n• 3 Ranks (Single-Order PV): Member (0–2,499 PV), Brand Partner (≥ 2,500 PV), Brand Ambassador (≥ 10,000 PV)\n• Introducer & Repurchase: 5% / 8% / 10% (+7 days)\n• Team Performance (BP & BA): 1st Gen 5%, 2nd Gen 10% (compressed, monthly 5th)\n• Brand Ambassador: 3% Breakaway Group + 1% 1st-Gen BA Mentorship!'
  }
  return 'Hello! I am your Ascend Group AI Advisor. Ask me about Seabuck Elixir, Reviv C, Tribiotics, Fitobiotics, Lumibiotics, or our Official AG Compensation Plan!'
}

export default function AIChatPage() {
  const { isZh } = useLanguage()
  const greeting = isZh
    ? '您好！我是 Ascend Group AI 活力顾问 ✨ 请问想了解我们的官方营养套装、产品成分，还是 AG 奖励计划？'
    : 'Hello! I am the Ascend Group AI Wellness Advisor ✨ Ask me about Seabuck Elixir, Tribiotics, Lumibiotics, or the Official AG Compensation Plan!'

  const [messages, setMessages] = useState<Message[]>([{ role: 'ai', content: greeting }])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [rateLimitWarning, setRateLimitWarning] = useState(false)
  const lastRequestTimes = useRef<number[]>([])
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setMessages((prev) => (prev.length === 1 && prev[0].role === 'ai' ? [{ role: 'ai', content: greeting }] : prev))
  }, [greeting])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const quickPrompts = isZh
    ? ['Seabuck Elixir 有什么功效？', '如何晋升 Brand Partner (BP)？', '肠道健康推荐哪一款？']
    : ['Tell me about Seabuck Elixir & Tribiotics', 'How do I qualify for Brand Partner (BP)?', 'Explain the AG 5 incentives']

  async function sendMessage(textToSend?: string) {
    const msg = (textToSend || input).trim()
    if (!msg || loading) return

    const now = Date.now()
    lastRequestTimes.current = lastRequestTimes.current.filter((t) => now - t < 60000)
    if (lastRequestTimes.current.length >= 8) {
      setRateLimitWarning(true)
      setTimeout(() => setRateLimitWarning(false), 5000)
      return
    }
    lastRequestTimes.current.push(now)

    setInput('')
    setMessages((prev) => [...prev, { role: 'user', content: msg }])
    setLoading(true)
    try {
      const res = await aiApi.customerChat(msg, SESSION_ID)
      setMessages((prev) => [...prev, { role: 'ai', content: res?.reply || getFallbackReply(msg, isZh) }])
    } catch {
      setMessages((prev) => [...prev, { role: 'ai', content: getFallbackReply(msg, isZh) }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto flex flex-col h-[calc(100vh-12rem)] min-h-[480px]">
      <div className="flex items-center gap-3 p-4 rounded-t-3xl bg-white border-2 border-b-0 border-orange-100 shadow-soft">
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#FF5A36] to-[#FFB800] flex items-center justify-center text-white">
          <Sparkles className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <h1 className="text-base font-extrabold text-slate-900">Ascend Group AI Advisor</h1>
          <p className="text-xs text-slate-500">
            {isZh ? '24/7 营养搭配与 AG 奖励计划咨询' : '24/7 Wellness & AG Compensation Plan Assistant'}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-50 text-[#00A37B] border border-emerald-200">
          <span className="w-1.5 h-1.5 rounded-full bg-[#00C896] animate-pulse" /> Online
        </span>
      </div>

      <div className="bg-amber-50 border-x-2 border-b border-amber-200 px-4 py-2 text-xs text-amber-900 flex items-start gap-2">
        <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
        <span>{isZh ? MEDICAL_DISCLAIMERS.cn : MEDICAL_DISCLAIMERS.en}</span>
      </div>

      {rateLimitWarning && (
        <div className="bg-rose-50 border-x-2 border-b border-rose-200 px-4 py-2 text-xs text-rose-700 font-bold">
          {isZh ? '提问频率过高，请稍候再试。' : 'Message limit reached (max 8/min). Please wait a moment.'}
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-white border-x-2 border-orange-100">
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'ai' && (
              <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 text-[#FF5A36] bg-orange-50 border border-orange-200">
                <Bot className="h-4 w-4" />
              </div>
            )}
            <div
              className={`max-w-[80%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                msg.role === 'user'
                  ? 'bg-gradient-to-r from-[#FF5A36] to-[#FF8A00] text-white rounded-br-none font-semibold'
                  : 'bg-orange-50/60 text-slate-800 rounded-bl-none border border-orange-100'
              }`}
            >
              {msg.content}
            </div>
            {msg.role === 'user' && (
              <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 text-slate-700 bg-amber-50 border border-amber-200">
                <User className="h-4 w-4" />
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="flex gap-3 items-center text-xs text-slate-500">
            <Bot className="h-4 w-4 text-[#FF5A36]" /> {isZh ? '正在思考...' : 'Thinking...'}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="px-4 py-2 border-x-2 border-t border-orange-100 bg-white flex gap-2 overflow-x-auto">
        {quickPrompts.map((prompt, idx) => (
          <button
            key={idx}
            onClick={() => sendMessage(prompt)}
            className="shrink-0 text-xs text-[#FF5A36] bg-orange-50 hover:bg-orange-100 border border-orange-200 px-3 py-1.5 rounded-full transition flex items-center gap-1.5 font-bold"
          >
            <HelpCircle className="h-3 w-3" /> {prompt}
          </button>
        ))}
      </div>

      <div className="p-3 bg-white border-2 border-t-0 border-orange-100 rounded-b-3xl flex gap-2">
        <input
          className="input flex-1 !py-2.5 !text-xs sm:!text-sm"
          placeholder={isZh ? '输入您的问题...' : 'Ask about Ascend products or AG Compensation Plan...'}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
        />
        <button onClick={() => sendMessage()} disabled={loading || !input.trim()} className="btn-primary !px-5 !py-2.5">
          <Send className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
