'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSignUp, setIsSignUp] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const router = useRouter()
  const supabase = createClient()

  async function handleEmailAuth(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    if (isSignUp) {
      const { error } = await supabase.auth.signUp({ email, password })
      if (error) {
        setMessage(error.message)
      } else {
        setMessage('이메일을 확인해주세요! 인증 후 로그인 가능합니다.')
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        setMessage('이메일 또는 비밀번호를 확인해주세요.')
      } else {
        router.push('/dashboard')
        router.refresh()
      }
    }
    setLoading(false)
  }

  async function handleKakao() {
    await supabase.auth.signInWithOAuth({
      provider: 'kakao',
      options: { redirectTo: `${window.location.origin}/dashboard` },
    })
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4"
      style={{ backgroundColor: 'var(--background)' }}>
      <div className="w-full max-w-sm">

        {/* 헤더 */}
        <div className="text-center mb-10">
          <p className="text-xs tracking-widest uppercase mb-3"
            style={{ color: 'var(--accent)' }}>
            ✦ Saju Wellness
          </p>
          <h1 className="text-2xl font-semibold mb-2"
            style={{ color: 'var(--foreground)' }}>
            나의 루틴 저장하기
          </h1>
          <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>
            로그인하면 streak과 체크 기록이 보관됩니다
          </p>
        </div>

        {/* 카카오 로그인 */}
        <button
          onClick={handleKakao}
          className="w-full py-3 rounded-xl font-medium text-sm mb-4 transition-opacity hover:opacity-90"
          style={{ backgroundColor: '#FEE500', color: '#191919' }}
        >
          카카오로 계속하기
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="flex-1 h-px" style={{ backgroundColor: 'var(--border)' }} />
          <span className="text-xs" style={{ color: 'var(--muted-foreground)' }}>또는</span>
          <div className="flex-1 h-px" style={{ backgroundColor: 'var(--border)' }} />
        </div>

        {/* 이메일 로그인 */}
        <form onSubmit={handleEmailAuth} className="space-y-3">
          <input
            type="email"
            placeholder="이메일"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-colors"
            style={{
              backgroundColor: 'var(--muted)',
              color: 'var(--foreground)',
              border: '1px solid var(--border)',
            }}
          />
          <input
            type="password"
            placeholder="비밀번호"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full px-4 py-3 rounded-xl text-sm outline-none"
            style={{
              backgroundColor: 'var(--muted)',
              color: 'var(--foreground)',
              border: '1px solid var(--border)',
            }}
          />

          {message && (
            <p className="text-xs text-center" style={{ color: 'var(--accent)' }}>
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl font-medium text-sm transition-opacity hover:opacity-90 disabled:opacity-50"
            style={{ backgroundColor: 'var(--primary)', color: 'var(--primary-foreground)' }}
          >
            {loading ? '처리 중...' : isSignUp ? '회원가입' : '로그인'}
          </button>
        </form>

        {/* 전환 */}
        <p className="text-center text-xs mt-6" style={{ color: 'var(--muted-foreground)' }}>
          {isSignUp ? '이미 계정이 있으신가요?' : '아직 계정이 없으신가요?'}{' '}
          <button
            onClick={() => { setIsSignUp(!isSignUp); setMessage('') }}
            className="underline"
            style={{ color: 'var(--foreground)' }}
          >
            {isSignUp ? '로그인' : '회원가입'}
          </button>
        </p>

        {/* 건너뛰기 */}
        <p className="text-center text-xs mt-4" style={{ color: 'var(--muted-foreground)' }}>
          <button onClick={() => router.back()} className="underline">
            나중에 할게요
          </button>
        </p>

      </div>
    </div>
  )
}