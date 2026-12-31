import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { authApi } from '../../api/auth'
import { CheckCircle2, ArrowLeft, Mail } from 'lucide-react'
import { useLanguage } from '../../contexts/LanguageContext'
import { AscendLogo } from '../../components/brand/AscendLogo'

export default function ForgotPasswordPage() {
  const { isZh } = useLanguage()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      await authApi.forgotPassword(email)
      setSent(true)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFF4F1] via-[#FFFBEB] to-[#ECFEF9] flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <Link to="/" className="inline-block">
            <AscendLogo size="lg" showTagline />
          </Link>
        </div>

        <div className="bg-white rounded-[2rem] border-2 border-orange-100 shadow-pop p-7 sm:p-9 space-y-5">
          {sent ? (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto">
                <CheckCircle2 className="h-8 w-8 text-[#00A37B]" />
              </div>
              <h2 className="text-xl font-extrabold text-slate-900">
                {isZh ? '重置邮件已发送' : 'Reset Link Sent'}
              </h2>
              <p className="text-xs text-slate-500 leading-relaxed">
                {isZh
                  ? '如果该邮箱已注册，您将在几分钟内收到密码重置链接。'
                  : 'If an account exists for that email address, we have sent a password reset link to your inbox.'}
              </p>
              <Link to="/login" className="btn-primary w-full !py-3 !text-xs">
                {isZh ? '返回登录' : 'Back to Sign In'}
              </Link>
            </div>
          ) : (
            <>
              <div>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#FF5A36] hover:underline mb-4"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> {isZh ? '返回登录' : 'Back to Sign In'}
                </Link>
                <h1 className="text-2xl font-extrabold text-slate-900">
                  {isZh ? '忘记密码？' : 'Forgot Password?'}
                </h1>
                <p className="text-xs text-slate-500 mt-1">
                  {isZh
                    ? '输入您的注册邮箱，我们将发送密码重置链接给您。'
                    : 'Enter your registered email address and we will send you a password reset link.'}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="label">{isZh ? '电子邮箱' : 'Email Address'}</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      className="input !pl-10"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <button type="submit" disabled={loading} className="btn-primary w-full !py-3.5">
                  {loading
                    ? isZh
                      ? '发送中...'
                      : 'Sending...'
                    : isZh
                    ? '发送重置链接'
                    : 'Send Reset Link'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
