'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

type Step = 1 | 2 | 3 | 4

const BIRTH_TIMES = [
  '자시 (23:00–01:00)', '축시 (01:00–03:00)', '인시 (03:00–05:00)',
  '묘시 (05:00–07:00)', '진시 (07:00–09:00)', '사시 (09:00–11:00)',
  '오시 (11:00–13:00)', '미시 (13:00–15:00)', '신시 (15:00–17:00)',
  '유시 (17:00–19:00)', '술시 (19:00–21:00)', '해시 (21:00–23:00)',
  '모름',
]

const GOALS = [
  { id: 'health', label: '건강 & 체력', emoji: '💪' },
  { id: 'wealth', label: '재물 & 커리어', emoji: '💰' },
  { id: 'love', label: '연애 & 관계', emoji: '🌸' },
  { id: 'self', label: '자기계발', emoji: '✨' },
  { id: 'study', label: '학업 & 집중', emoji: '📚' },
  { id: 'career', label: '사업 & 목표달성', emoji: '🎯' },
]

export default function OnboardingPage() {
  const router = useRouter()
  const [step, setStep] = useState<Step>(1)
  const [form, setForm] = useState({
    nickname: '',
    birthdate: '',
    birthtime: '모름',
    goals: [] as string[],
    goal_text: '',
  })

  function next() { setStep((s) => Math.min(s + 1, 4) as Step) }
  function back() { setStep((s) => Math.max(s - 1, 1) as Step) }

  function toggleGoal(id: string) {
    setForm((f) => ({
      ...f,
      goals: f.goals.includes(id)
        ? f.goals.filter((g) => g !== id)
        : f.goals.length < 3 ? [...f.goals, id] : f.goals,
    }))
  }

  function handleSubmit() {
    localStorage.setItem('saju_profile', JSON.stringify(form))
    router.push('/dashboard')
  }

  const progress = (step / 4) * 100

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'hsl(var(--background))' }}>
      <div className="w-full h-1" style={{ backgroundColor: 'hsl(var(--muted))' }}>
        <div className="h-full transition-all duration-500"
          style={{ width: `${progress}%`, backgroundColor: 'hsl(var(--accent))' }} />
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-6 py-10">
        <div className="w-full max-w-sm">
          <p className="text-xs tracking-widest uppercase text-center mb-8"
            style={{ color: 'hsl(var(--accent))' }}>
            ✦ Saju Wellness
          </p>

          {step === 1 && (
            <div className="space-y-6">
              <div className="text-center space-y-2">
                <h1 className="text-2xl font-semibold" style={{ color: 'hsl(var(--foreground))' }}>
                  뭐라고 불러드릴까요?
                </h1>
                <p className="text-sm" style={{ color: 'hsl(var(--muted-foreground))' }}>
                  닉네임으로 루틴을 personalize 해드릴게요
                </p>
              </div>
              <input
                type="text"
                placeholder="닉네임 입력"
                value={form.nickname}
                onChange={(e) => setForm({ ...form, nickname: e.target.value })}
                className="w-full px-4 py-3 rounded-xl text-sm outline-none text-center"
                style={{
                  backgroundColor: 'hsl(var(--muted))',
                  color: 'hsl(var(--foreground))',
                  border: '1px solid hsl(var(--border))',
                }}
              />
              <button onClick={next} disabled={!form.nickname.trim()}
                className="w-full py-3 rounded-xl font-medium text-sm disabled:opacity-40"
                style={{ backgroundColor: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))' }}>
                다음
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div className="text-center space-y-2">
                <h1 className="text-2xl font-semibold" style={{ color: 'hsl(var(--foreground))' }}>
                  {form.nickname}님의 생년월일은?
                </h1>
                <p className="text-sm" style={{ color: 'hsl(var(--muted-foreground))' }}>
                  양력 기준으로 입력해주세요
                </p>
              </div>
              <input type="date" value={form.birthdate}
                onChange={(e) => setForm({ ...form, birthdate: e.target.value })}
                className="w-full px-4 py-3 rounded-xl text-sm outline-none"
                style={{
                  backgroundColor: 'hsl(var(--muted))',
                  color: 'hsl(var(--foreground))',
                  border: '1px solid hsl(var(--border))',
                }}
              />
              <div className="space-y-2">
                <p className="text-xs font-medium" style={{ color: 'hsl(var(--muted-foreground))' }}>
                  태어난 시간 (선택)
                </p>
                <select value={form.birthtime}
                  onChange={(e) => setForm({ ...form, birthtime: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl text-sm outline-none"
                  style={{
                    backgroundColor: 'hsl(var(--muted))',
                    color: 'hsl(var(--foreground))',
                    border: '1px solid hsl(var(--border))',
                  }}>
                  {BIRTH_TIMES.map((t) => (
                    <option key={t} value={t.split(' ')[0]}>{t}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-3">
                <button onClick={back} className="flex-1 py-3 rounded-xl text-sm font-medium"
                  style={{ border: '1px solid hsl(var(--border))', color: 'hsl(var(--foreground))' }}>
                  이전
                </button>
                <button onClick={next} disabled={!form.birthdate}
                  className="flex-1 py-3 rounded-xl font-medium text-sm disabled:opacity-40"
                  style={{ backgroundColor: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))' }}>
                  다음
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div className="text-center space-y-2">
                <h1 className="text-2xl font-semibold" style={{ color: 'hsl(var(--foreground))' }}>
                  지금 가장 집중하고 싶은 건?
                </h1>
                <p className="text-sm" style={{ color: 'hsl(var(--muted-foreground))' }}>
                  최대 3개 선택 가능해요
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {GOALS.map((goal) => {
                  const selected = form.goals.includes(goal.id)
                  return (
                    <button key={goal.id} onClick={() => toggleGoal(goal.id)}
                      className="py-4 rounded-xl text-sm font-medium transition-all"
                      style={{
                        backgroundColor: selected ? 'hsl(var(--primary))' : 'hsl(var(--muted))',
                        color: selected ? 'hsl(var(--primary-foreground))' : 'hsl(var(--foreground))',
                        border: selected ? '2px solid hsl(var(--primary))' : '2px solid transparent',
                      }}>
                      <span className="block text-xl mb-1">{goal.emoji}</span>
                      {goal.label}
                    </button>
                  )
                })}
              </div>
              <div className="flex gap-3">
                <button onClick={back} className="flex-1 py-3 rounded-xl text-sm font-medium"
                  style={{ border: '1px solid hsl(var(--border))', color: 'hsl(var(--foreground))' }}>
                  이전
                </button>
                <button onClick={next} disabled={form.goals.length === 0}
                  className="flex-1 py-3 rounded-xl font-medium text-sm disabled:opacity-40"
                  style={{ backgroundColor: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))' }}>
                  다음
                </button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <div className="text-center space-y-2">
                <h1 className="text-2xl font-semibold" style={{ color: 'hsl(var(--foreground))' }}>
                  올해 이루고 싶은 게 있다면?
                </h1>
                <p className="text-sm" style={{ color: 'hsl(var(--muted-foreground))' }}>
                  구체적일수록 루틴이 더 정확해져요 (건너뛰기 가능)
                </p>
              </div>
              <textarea
                placeholder="예: 올해 안에 5kg 감량하고 싶어요"
                value={form.goal_text}
                onChange={(e) => setForm({ ...form, goal_text: e.target.value })}
                rows={3}
                className="w-full px-4 py-3 rounded-xl text-sm outline-none resize-none"
                style={{
                  backgroundColor: 'hsl(var(--muted))',
                  color: 'hsl(var(--foreground))',
                  border: '1px solid hsl(var(--border))',
                }}
              />
              <div className="flex gap-3">
                <button onClick={back} className="flex-1 py-3 rounded-xl text-sm font-medium"
                  style={{ border: '1px solid hsl(var(--border))', color: 'hsl(var(--foreground))' }}>
                  이전
                </button>
                <button onClick={handleSubmit}
                  className="flex-1 py-3 rounded-xl font-medium text-sm"
                  style={{ backgroundColor: 'hsl(var(--accent))', color: 'hsl(var(--accent-foreground))' }}>
                  루틴 만들기 ✦
                </button>
              </div>
            </div>
          )}

          <div className="flex justify-center gap-2 mt-10">
            {[1, 2, 3, 4].map((s) => (
              <div key={s} className="rounded-full transition-all duration-300"
                style={{
                  width: s === step ? '20px' : '6px',
                  height: '6px',
                  backgroundColor: s === step ? 'hsl(var(--accent))' : 'hsl(var(--muted-foreground))',
                  opacity: s === step ? 1 : 0.4,
                }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}