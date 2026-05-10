'use client'

import { useRouter } from 'next/navigation'

export default function IntroPage() {
  const router = useRouter()

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'hsl(var(--background))' }}>

      {/* 상단 브랜드 */}
      <div className="px-6 pt-10 max-w-sm mx-auto w-full">
        <p className="text-xs tracking-widest uppercase" style={{ color: 'hsl(var(--accent))' }}>
          ✦ 사주 웰니스 루틴
        </p>
      </div>

      {/* 메인 카피 */}
      <div className="flex-1 flex flex-col justify-center px-6 py-10">
        <div className="max-w-sm mx-auto w-full">

          {/* 헤드라인 */}
          <h1 className="text-3xl font-bold leading-tight mb-4"
            style={{ color: 'hsl(var(--foreground))' }}>
            판교 대기업 PM이
            <br />
            답답해서 직접 만든
            <br />
            <span style={{ color: 'hsl(var(--accent))' }}>사주 기반 개운 루틴</span>
          </h1>

          {/* 서브 카피 */}
          <p className="text-base mb-2" style={{ color: 'hsl(var(--muted-foreground))' }}>
            "제가 직접 쓰려고 답답해서 만들었어요."
          </p>
          <p className="text-sm mb-10" style={{ color: 'hsl(var(--muted-foreground))', opacity: 0.7 }}>
            사주 8자 분석 → 오늘 나한테 맞는 개운 루틴 7개.
            <br />
            매일 아침, 내 오행에 맞게 새로 만들어드려요.
          </p>

          {/* CTA */}
          <button
            onClick={() => router.push('/onboarding')}
            className="w-full py-4 rounded-2xl font-semibold text-base transition-opacity hover:opacity-90"
            style={{ backgroundColor: 'hsl(var(--accent))', color: 'hsl(var(--accent-foreground))' }}>
            내 오늘 루틴 만들어보기 →
          </button>
          <p className="text-xs text-center mt-3" style={{ color: 'hsl(var(--muted-foreground))' }}>
            무료 · 회원가입 없이 바로 시작
          </p>
        </div>
      </div>

      {/* 서비스 특징 */}
      <div className="px-6 pb-10 space-y-3 max-w-sm mx-auto w-full">
        {[
          { emoji: '🔢', text: '사주 8자를 직접 계산해서 오행 분포를 분석해요' },
          { emoji: '🌿', text: '매일 새로운 루틴 7개 — 기상 직후부터 자기 전까지' },
          { emoji: '💡', text: '각 루틴마다 명리학 근거를 쉽게 풀어드려요' },
          { emoji: '✦',  text: '점집 느낌 없이. 실천 가능한 웰니스 루틴으로' },
        ].map((item, i) => (
          <div key={i} className="flex items-start gap-3">
            <span className="text-base mt-0.5">{item.emoji}</span>
            <p className="text-sm" style={{ color: 'hsl(var(--muted-foreground))' }}>{item.text}</p>
          </div>
        ))}

        {/* 하단 로그인 */}
        <div className="pt-4 text-center">
          <button onClick={() => router.push('/login')}
            className="text-xs underline"
            style={{ color: 'hsl(var(--muted-foreground))' }}>
            기존 계정으로 로그인
          </button>
        </div>
      </div>

    </div>
  )
}
