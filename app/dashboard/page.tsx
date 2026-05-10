'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'

interface RoutineSlot { title: string; action: string; reason: string; duration?: string; frequency?: string }
interface Ohaeng { wood:number; fire:number; earth:number; metal:number; water:number; dominant:string; lacking:string; supplement_tip:string }
interface FortuneSlot { desc:string; love:number; wealth:number; health:number; study:number; career:number; social:number }
interface Fortune { today:FortuneSlot; week:FortuneSlot; month:FortuneSlot }
interface Ilgan { name:string; keyword:string; nature:string }

interface DailyData {
  saju_title:string; saju_character:string; saju_pillars:string
  ohaeng:Ohaeng; fortune:Fortune; ilgan:Ilgan
  morning:RoutineSlot; midmorning:RoutineSlot; lunch:RoutineSlot
  afternoon:RoutineSlot; evening:RoutineSlot; night:RoutineSlot
  periodic:RoutineSlot; mantra:string; saju_one_line:string
}

const SLOTS = ['morning','midmorning','lunch','afternoon','evening','night','periodic'] as const
type SlotKey = typeof SLOTS[number]

const SLOT_META: Record<SlotKey, {label:string; emoji:string; ki:number}> = {
  morning:    {label:'기상 직후', emoji:'🌅', ki:18},
  midmorning: {label:'오전',     emoji:'☀️', ki:12},
  lunch:      {label:'점심',     emoji:'🌿', ki:12},
  afternoon:  {label:'오후',     emoji:'✨', ki:12},
  evening:    {label:'저녁',     emoji:'🌙', ki:12},
  night:      {label:'자기 전',  emoji:'🌑', ki:16},
  periodic:   {label:'주기적으로',emoji:'🔄', ki:18},
}

const OHAENG_META = [
  {key:'wood',  label:'목(木)', color:'#4ade80', emoji:'🌱'},
  {key:'fire',  label:'화(火)', color:'#f97316', emoji:'🔥'},
  {key:'earth', label:'토(土)', color:'#ca8a04', emoji:'🪨'},
  {key:'metal', label:'금(金)', color:'#9ca3af', emoji:'⚡'},
  {key:'water', label:'수(水)', color:'#60a5fa', emoji:'💧'},
] as const

const FORTUNE_CATS = [
  {key:'love',   label:'연애운', emoji:'💕'},
  {key:'wealth', label:'재물운', emoji:'💰'},
  {key:'health', label:'건강운', emoji:'💪'},
  {key:'study',  label:'학업운', emoji:'📚'},
  {key:'career', label:'직장운', emoji:'🏢'},
  {key:'social', label:'대인운', emoji:'🤝'},
] as const

const OHAENG_DAILY: Record<string,{
  color:{label:string;emoji:string};food:{label:string;emoji:string};
  direction:{label:string;emoji:string};body:{label:string;emoji:string};
  time:{label:string;emoji:string};scent:{label:string;emoji:string};
  emotion:{label:string;emoji:string};number:{label:string;emoji:string}
}> = {
  '목':{color:{label:'초록·청색',emoji:'🌿'},food:{label:'신 음식·채소',emoji:'🥗'},direction:{label:'동쪽',emoji:'🧭'},body:{label:'간·눈 스트레칭',emoji:'👁️'},time:{label:'오전 5~7시',emoji:'⏰'},scent:{label:'유칼립투스·민트',emoji:'🕯️'},emotion:{label:'창의·성장',emoji:'💭'},number:{label:'3·8',emoji:'🔢'}},
  '화':{color:{label:'빨강·주황',emoji:'🔴'},food:{label:'쓴맛·붉은 음식',emoji:'🌶️'},direction:{label:'남쪽',emoji:'🧭'},body:{label:'심장·혈액 순환',emoji:'❤️'},time:{label:'오전 9~11시',emoji:'⏰'},scent:{label:'장미·샌달우드',emoji:'🕯️'},emotion:{label:'열정·즐거움',emoji:'💭'},number:{label:'2·7',emoji:'🔢'}},
  '토':{color:{label:'황색·베이지',emoji:'🟡'},food:{label:'단맛·뿌리채소',emoji:'🍠'},direction:{label:'중앙·안정',emoji:'🧭'},body:{label:'위장·소화 케어',emoji:'🫄'},time:{label:'오후 1~3시',emoji:'⏰'},scent:{label:'라벤더·바닐라',emoji:'🕯️'},emotion:{label:'안정·감사',emoji:'💭'},number:{label:'5·10',emoji:'🔢'}},
  '금':{color:{label:'흰색·은색',emoji:'⚪'},food:{label:'매운맛·흰 음식',emoji:'🧄'},direction:{label:'서쪽',emoji:'🧭'},body:{label:'폐·피부 케어',emoji:'🫁'},time:{label:'오후 3~5시',emoji:'⏰'},scent:{label:'페퍼민트·시트러스',emoji:'🕯️'},emotion:{label:'집중·결단',emoji:'💭'},number:{label:'4·9',emoji:'🔢'}},
  '수':{color:{label:'검정·네이비',emoji:'🫐'},food:{label:'짠맛·콩류',emoji:'🫘'},direction:{label:'북쪽',emoji:'🧭'},body:{label:'신장·뼈 케어',emoji:'💀'},time:{label:'오후 5~7시',emoji:'⏰'},scent:{label:'자스민·시더우드',emoji:'🕯️'},emotion:{label:'직관·지혜',emoji:'💭'},number:{label:'1·6',emoji:'🔢'}},
}

// ── streak 계산 (localStorage) ──────────────────────────────
function calcStreak(): number {
  try {
    const dates: string[] = JSON.parse(localStorage.getItem('saju_streak_dates') || '[]')
    if (dates.length === 0) return 0
    const sorted = [...new Set(dates)].sort().reverse()
    const todayStr = new Date().toISOString().split('T')[0]
    let streak = 0
    let cur = new Date()
    for (let i = 0; i < 365; i++) {
      const d = cur.toISOString().split('T')[0]
      if (sorted.includes(d)) { streak++; cur.setDate(cur.getDate() - 1) }
      else if (d === todayStr) { cur.setDate(cur.getDate() - 1) } // 오늘 아직 미완료면 skip
      else break
    }
    return streak
  } catch { return 0 }
}

function saveStreakToday() {
  try {
    const dates: string[] = JSON.parse(localStorage.getItem('saju_streak_dates') || '[]')
    const todayStr = new Date().toISOString().split('T')[0]
    if (!dates.includes(todayStr)) {
      dates.push(todayStr)
      localStorage.setItem('saju_streak_dates', JSON.stringify(dates))
    }
  } catch {}
}

export default function DashboardPage() {
  const router = useRouter()
  const [profile, setProfile] = useState<any>(null)
  const [data, setData] = useState<DailyData|null>(null)
  const [checks, setChecks] = useState<Record<string,boolean>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showLoginPrompt, setShowLoginPrompt] = useState(false)
  const [activeTab, setActiveTab] = useState<'today'|'week'|'month'>('today')
  const [showShareCard, setShowShareCard] = useState(false)
  const [showCelebration, setShowCelebration] = useState(false)
  const [streak, setStreak] = useState(0)
  const celebrationShownRef = useRef(false)

  useEffect(() => {
    setStreak(calcStreak())
    const stored = localStorage.getItem('saju_profile')
    if (!stored) { router.push('/onboarding'); return }
    const p = JSON.parse(stored); setProfile(p)
    const today = new Date().toISOString().split('T')[0]
    const cacheKey = `saju_routine_${today}`
    const cached = localStorage.getItem(cacheKey)
    if (cached) { setData(JSON.parse(cached)); setLoading(false) } else generate(p, cacheKey)
    const savedChecks = localStorage.getItem(`saju_checks_${today}`)
    if (savedChecks) setChecks(JSON.parse(savedChecks))
  }, [router])

  async function generate(p: any, cacheKey: string) {
    setLoading(true); setError('')
    try {
      const res = await fetch('/api/daily-routine', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(p)})
      const json = await res.json()
      if (!res.ok) throw new Error(json.error)
      setData(json.routines)
      localStorage.setItem(cacheKey, JSON.stringify(json.routines))
    } catch (e:any) { setError(e.message||'루틴 생성 실패') } finally { setLoading(false) }
  }

  function handleCheck(slot: string) {
    const today = new Date().toISOString().split('T')[0]
    const next = {...checks, [slot]:!checks[slot]}
    setChecks(next)
    localStorage.setItem(`saju_checks_${today}`, JSON.stringify(next))
    if (Object.values(next).filter(Boolean).length >= 3 && !localStorage.getItem('saju_login_prompted')) {
      setTimeout(() => { setShowLoginPrompt(true); localStorage.setItem('saju_login_prompted','1') }, 800)
    }
  }

  function handleRefresh() {
    if (!profile) return
    const today = new Date().toISOString().split('T')[0]
    localStorage.removeItem(`saju_routine_${today}`)
    generate(profile, `saju_routine_${today}`)
  }

  async function handleShare() {
    if (!data) return
    const kw = dailyKw ? [dailyKw.color.label, dailyKw.food.label, dailyKw.scent.label].join(' · ') : ''
    const text = `✦ 오늘의 사주 기운\n\n${data.ilgan?.name ?? ''} · ${data.ilgan?.keyword ?? ''}\n\n"${data.mantra}"\n\n오늘의 개운 키워드: ${kw}\n\n#사주웰니스 #개운루틴 #사주`
    if (typeof navigator !== 'undefined' && navigator.share) {
      try { await navigator.share({ text }) } catch {}
    } else {
      try {
        await navigator.clipboard.writeText(text)
        alert('클립보드에 복사됐어요! 붙여넣기로 공유해보세요 ✦')
      } catch { alert('위 내용을 복사해서 공유해보세요!') }
    }
  }

  const totalKi = SLOTS.reduce((s,k) => s+(checks[k]?SLOT_META[k].ki:0), 0)

  // 100% 달성 감지 → streak 저장 + 축하
  useEffect(() => {
    if (totalKi === 100 && !celebrationShownRef.current) {
      celebrationShownRef.current = true
      saveStreakToday()
      setStreak(calcStreak())
      setShowCelebration(true)
      setTimeout(() => setShowCelebration(false), 3200)
    }
  }, [totalKi])

  const todayStr = new Date().toLocaleDateString('ko-KR',{month:'long',day:'numeric',weekday:'short'})
  const dailyKw = data?.ohaeng?.lacking ? OHAENG_DAILY[data.ohaeng.lacking] : null
  const fortuneData = data?.fortune?.[activeTab]

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4" style={{backgroundColor:'hsl(var(--background))'}}>
      <div className="text-3xl animate-pulse">✦</div>
      <p className="text-sm" style={{color:'hsl(var(--muted-foreground))'}}>사주를 분석하고 있어요...</p>
      <p className="text-xs" style={{color:'hsl(var(--muted-foreground))',opacity:0.5}}>사주 8자 계산 중</p>
    </div>
  )
  if (error) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-6" style={{backgroundColor:'hsl(var(--background))'}}>
      <p className="text-sm text-center" style={{color:'hsl(var(--muted-foreground))'}}>{error}</p>
      <button onClick={handleRefresh} className="px-6 py-3 rounded-xl text-sm font-medium" style={{backgroundColor:'hsl(var(--accent))',color:'hsl(var(--accent-foreground))'}}>다시 시도</button>
    </div>
  )

  return (
    <div className="min-h-screen" style={{backgroundColor:'hsl(var(--background))'}}>

      {/* ══ 100% 달성 축하 오버레이 ══ */}
      {showCelebration && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center pointer-events-none"
          style={{background:'radial-gradient(circle, rgba(212,175,55,0.18) 0%, rgba(0,0,0,0.7) 100%)'}}>
          <div className="text-center space-y-3 px-8 animate-pulse">
            <div className="text-6xl">✦</div>
            <p className="text-2xl font-bold" style={{color:'hsl(var(--accent))'}}>기운 100% 충전!</p>
            <p className="text-sm" style={{color:'rgba(255,255,255,0.7)'}}>오늘 하루 최고의 기운으로 가득 찼어요</p>
            {streak > 0 && (
              <div className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-full"
                style={{backgroundColor:'rgba(212,175,55,0.2)',border:'1px solid rgba(212,175,55,0.4)'}}>
                <span>🔥</span>
                <span className="text-sm font-semibold" style={{color:'hsl(var(--accent))'}}>{streak}일 연속 달성!</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ══ 공유 카드 모달 ══ */}
      {showShareCard && data && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{backgroundColor:'rgba(0,0,0,0.85)'}}
          onClick={(e) => { if(e.target === e.currentTarget) setShowShareCard(false) }}>
          <div className="w-full max-w-sm space-y-3">
            {/* 카드 본체 (스크린샷용) */}
            <div className="rounded-3xl p-7 select-none"
              style={{background:'linear-gradient(145deg, #0e0b1e 0%, #1a1035 50%, #0e0b1e 100%)',
                border:'1px solid rgba(212,175,55,0.35)',
                boxShadow:'0 0 60px rgba(212,175,55,0.08), inset 0 1px 0 rgba(212,175,55,0.15)'}}>
              <p className="text-xs tracking-[0.2em] uppercase mb-6" style={{color:'rgba(212,175,55,0.5)'}}>✦ 사주 기반 개운 루틴</p>
              <div className="mb-5">
                <p className="text-xs mb-1" style={{color:'rgba(255,255,255,0.35)'}}>{todayStr}</p>
                <p className="text-3xl font-bold leading-tight" style={{color:'#d4af37'}}>{data.ilgan?.name ?? ''}</p>
                <p className="text-sm mt-1" style={{color:'rgba(212,175,55,0.65)'}}>{data.ilgan?.keyword ?? ''}</p>
              </div>
              <div className="w-full h-px mb-5" style={{backgroundColor:'rgba(212,175,55,0.15)'}}/>
              <p className="text-sm leading-relaxed mb-5 italic" style={{color:'rgba(255,255,255,0.75)'}}>
                &ldquo;{data.mantra}&rdquo;
              </p>
              {dailyKw && (
                <div className="flex flex-wrap gap-1.5">
                  {[
                    {e:dailyKw.color.emoji, l:dailyKw.color.label},
                    {e:dailyKw.food.emoji,  l:dailyKw.food.label},
                    {e:dailyKw.scent.emoji, l:dailyKw.scent.label},
                    {e:dailyKw.emotion.emoji,l:dailyKw.emotion.label},
                  ].map(({e,l}) => (
                    <span key={l} className="px-2.5 py-1 rounded-full text-xs"
                      style={{backgroundColor:'rgba(212,175,55,0.12)',border:'1px solid rgba(212,175,55,0.25)',color:'rgba(212,175,55,0.9)'}}>
                      {e} {l}
                    </span>
                  ))}
                </div>
              )}
              <div className="flex items-center justify-between mt-6">
                <p className="text-xs" style={{color:'rgba(212,175,55,0.3)'}}>오늘의 기운 {totalKi}/100점</p>
                <p className="text-xs" style={{color:'rgba(212,175,55,0.3)'}}>사주 웰니스</p>
              </div>
            </div>
            <p className="text-xs text-center" style={{color:'rgba(255,255,255,0.35)'}}>카드를 길게 눌러 이미지로 저장하거나</p>
            <button onClick={handleShare}
              className="w-full py-3.5 rounded-2xl font-semibold text-sm"
              style={{backgroundColor:'hsl(var(--accent))',color:'hsl(var(--accent-foreground))'}}>
              텍스트로 공유하기
            </button>
            <button onClick={() => setShowShareCard(false)}
              className="w-full py-2 text-sm"
              style={{color:'rgba(255,255,255,0.4)'}}>
              닫기
            </button>
          </div>
        </div>
      )}

      {/* ══ 로그인 유도 ══ */}
      {showLoginPrompt && (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-4" style={{backgroundColor:'rgba(0,0,0,0.6)'}}>
          <div className="w-full max-w-sm rounded-2xl p-6 space-y-4" style={{backgroundColor:'hsl(var(--card))',border:'1px solid hsl(var(--border))'}}>
            <div className="text-center space-y-1">
              <p className="font-semibold text-lg" style={{color:'hsl(var(--foreground))'}}>루틴을 저장할까요? ✦</p>
              <p className="text-sm" style={{color:'hsl(var(--muted-foreground))'}}>로그인하면 연속 달성 기록이 영구 보관됩니다</p>
            </div>
            <button onClick={() => router.push('/login')} className="w-full py-3 rounded-xl font-medium text-sm" style={{backgroundColor:'hsl(var(--accent))',color:'hsl(var(--accent-foreground))'}}>저장하고 streak 시작하기</button>
            <button onClick={() => setShowLoginPrompt(false)} className="w-full py-2 text-sm" style={{color:'hsl(var(--muted-foreground))'}}>나중에</button>
          </div>
        </div>
      )}

      <div className="max-w-lg mx-auto px-4 pb-16">
        {/* ══ 헤더 ══ */}
        <div className="pt-10 pb-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs tracking-widest uppercase" style={{color:'hsl(var(--accent))'}}>✦ 사주 웰니스</p>
            <div className="flex items-center gap-2">
              {streak > 0 && (
                <div className="flex items-center gap-1 px-2.5 py-1 rounded-full"
                  style={{backgroundColor:'rgba(212,175,55,0.12)',border:'1px solid rgba(212,175,55,0.25)'}}>
                  <span className="text-xs">🔥</span>
                  <span className="text-xs font-semibold" style={{color:'hsl(var(--accent))'}}>{streak}일 연속</span>
                </div>
              )}
              <button onClick={handleRefresh} className="text-xs px-3 py-1.5 rounded-full" style={{backgroundColor:'hsl(var(--muted))',color:'hsl(var(--muted-foreground))'}}>↻ 새로고침</button>
            </div>
          </div>
          <h1 className="text-xl font-semibold" style={{color:'hsl(var(--foreground))'}}>{profile?.nickname}님, 안녕하세요</h1>
          <p className="text-sm mt-1" style={{color:'hsl(var(--muted-foreground))'}}>{todayStr}</p>
        </div>

        {/* ══ 섹션1: 사주 캐릭터 ══ */}
        {data && (
          <div className="rounded-2xl p-5 mb-3" style={{background:'linear-gradient(135deg, hsl(var(--accent)/0.18), hsl(var(--card)))',border:'1px solid hsl(var(--accent)/0.35)'}}>
            {data.ilgan && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full mb-3" style={{backgroundColor:'hsl(var(--accent)/0.2)',border:'1px solid hsl(var(--accent)/0.4)'}}>
                <span className="text-xs font-bold" style={{color:'hsl(var(--accent))'}}>{data.ilgan.name}</span>
                <span className="text-xs" style={{color:'hsl(var(--accent))',opacity:0.8}}>· {data.ilgan.keyword}</span>
              </div>
            )}
            <h2 className="text-xl font-bold mb-2" style={{color:'hsl(var(--foreground))'}}>{data.saju_title}</h2>
            <p className="text-sm leading-relaxed mb-4" style={{color:'hsl(var(--muted-foreground))'}}>{data.saju_character}</p>
            <p className="text-xs font-medium mb-2" style={{color:'hsl(var(--accent))'}}>오행 분포</p>
            <div className="space-y-2 mb-3">
              {OHAENG_META.map(({key,label,color,emoji}) => {
                const val = data.ohaeng?.[key as keyof Ohaeng] as number ?? 0
                return (
                  <div key={key} className="flex items-center gap-2">
                    <span className="text-xs w-16 shrink-0" style={{color:'hsl(var(--muted-foreground))'}}>{emoji} {label}</span>
                    <div className="flex-1 h-2 rounded-full overflow-hidden" style={{backgroundColor:'hsl(var(--border))'}}>
                      <div className="h-full rounded-full transition-all duration-700" style={{width:`${val}%`,backgroundColor:color}}/>
                    </div>
                    <span className="text-xs w-8 text-right shrink-0" style={{color:'hsl(var(--muted-foreground))'}}>{val}%</span>
                  </div>
                )
              })}
            </div>
            {data.ohaeng?.supplement_tip && (
              <div className="rounded-xl px-3 py-2 text-xs" style={{backgroundColor:'hsl(var(--muted))',color:'hsl(var(--accent))'}}>
                💡 {data.ohaeng.supplement_tip}
              </div>
            )}
            {data.saju_pillars && (
              <p className="text-xs mt-3 font-mono opacity-40 text-center" style={{color:'hsl(var(--muted-foreground))'}}>{data.saju_pillars}</p>
            )}
          </div>
        )}

        {/* ══ 오늘의 키워드 뱃지 ══ */}
        {dailyKw && (
          <div className="rounded-2xl p-4 mb-4" style={{backgroundColor:'hsl(var(--card))',border:'1px solid hsl(var(--border))'}}>
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-medium" style={{color:'hsl(var(--accent))'}}>✦ 오늘의 개운 키워드</p>
              <button onClick={() => setShowShareCard(true)}
                className="text-xs px-3 py-1 rounded-full flex items-center gap-1"
                style={{backgroundColor:'hsl(var(--accent)/0.15)',border:'1px solid hsl(var(--accent)/0.3)',color:'hsl(var(--accent))'}}>
                <span>↑</span><span>공유</span>
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                {badge:'컬러',      ...dailyKw.color},
                {badge:'음식',      ...dailyKw.food},
                {badge:'오늘의 향', ...dailyKw.scent},
                {badge:'감정',      ...dailyKw.emotion},
                {badge:'방향',      ...dailyKw.direction},
                {badge:'케어 포인트',...dailyKw.body},
                {badge:'행운 시간', ...dailyKw.time},
                {badge:'행운 숫자', ...dailyKw.number},
              ].map(({badge,label,emoji}) => (
                <div key={badge} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full" style={{backgroundColor:'hsl(var(--muted))',border:'1px solid hsl(var(--border))'}}>
                  <span className="text-sm">{emoji}</span>
                  <div>
                    <span className="text-xs block" style={{color:'hsl(var(--muted-foreground))',opacity:0.7}}>{badge}</span>
                    <span className="text-xs font-medium" style={{color:'hsl(var(--foreground))'}}>{label}</span>
                  </div>
                </div>
              ))}
            </div>
            <p className="text-xs mt-2" style={{color:'hsl(var(--muted-foreground))',opacity:0.6}}>
              부족한 {data?.ohaeng?.lacking} 기운을 보충하는 오늘의 추천
            </p>
          </div>
        )}

        {/* ══ 섹션2: 바이오리듬 + 운세 ══ */}
        {data?.fortune && (
          <div className="rounded-2xl p-5 mb-4" style={{backgroundColor:'hsl(var(--card))',border:'1px solid hsl(var(--border))'}}>
            <p className="text-xs font-medium mb-3" style={{color:'hsl(var(--accent))'}}>✦ 기운 바이오리듬 & 운세</p>
            <div className="flex gap-1 mb-4 p-1 rounded-xl" style={{backgroundColor:'hsl(var(--muted))'}}>
              {(['today','week','month'] as const).map((tab) => {
                const labels = {today:'오늘', week:'이번 주', month:'이번 달'}
                return (
                  <button key={tab} onClick={() => setActiveTab(tab)}
                    className="flex-1 py-1.5 rounded-lg text-xs font-medium transition-all"
                    style={{backgroundColor:activeTab===tab?'hsl(var(--accent))':'transparent',color:activeTab===tab?'hsl(var(--accent-foreground))':'hsl(var(--muted-foreground))'}}>
                    {labels[tab]}
                  </button>
                )
              })}
            </div>
            {fortuneData && (
              <>
                <p className="text-sm mb-4 leading-relaxed" style={{color:'hsl(var(--foreground))'}}>{fortuneData.desc}</p>
                <div className="space-y-2.5">
                  {FORTUNE_CATS.map(({key,label,emoji}) => {
                    const score = fortuneData[key] as number ?? 0
                    return (
                      <div key={key} className="flex items-center gap-3">
                        <span className="text-xs w-14 shrink-0 flex items-center gap-1" style={{color:'hsl(var(--muted-foreground))'}}>
                          <span>{emoji}</span><span>{label}</span>
                        </span>
                        <div className="flex-1 h-2 rounded-full overflow-hidden" style={{backgroundColor:'hsl(var(--border))'}}>
                          <div className="h-full rounded-full transition-all duration-700"
                            style={{width:`${score*10}%`,backgroundColor:`hsl(var(--accent))`}}/>
                        </div>
                        <span className="text-xs w-6 text-right shrink-0 font-semibold" style={{color:'hsl(var(--accent))'}}>{score}</span>
                      </div>
                    )
                  })}
                </div>
              </>
            )}
          </div>
        )}

        {/* ══ 섹션3: 기운 충전량 ══ */}
        <div className="rounded-2xl p-4 mb-5" style={{backgroundColor:'hsl(var(--muted))'}}>
          <div className="flex items-center justify-between mb-2">
            <div>
              <p className="text-xs font-medium" style={{color:'hsl(var(--muted-foreground))'}}>오늘 기운 충전량</p>
              <p className="text-xs mt-0.5" style={{color:'hsl(var(--muted-foreground))',opacity:0.6}}>루틴을 완료할수록 기운이 올라요</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold" style={{color:'hsl(var(--accent))'}}>{totalKi}%</p>
              <p className="text-xs" style={{color:'hsl(var(--muted-foreground))'}}>{totalKi}/100점</p>
            </div>
          </div>
          <div className="w-full h-2 rounded-full overflow-hidden" style={{backgroundColor:'hsl(var(--border))'}}>
            <div className="h-full rounded-full transition-all duration-700"
              style={{width:`${totalKi}%`,backgroundColor: totalKi===100 ? '#d4af37' : 'hsl(var(--accent))',
                boxShadow: totalKi===100 ? '0 0 12px rgba(212,175,55,0.6)' : 'none'}}/>
          </div>
          <div className="flex gap-1 mt-3 flex-wrap">
            {SLOTS.map((slot) => (
              <div key={slot} className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs transition-all"
                style={{backgroundColor:checks[slot]?'hsl(var(--accent)/0.2)':'hsl(var(--border))',color:checks[slot]?'hsl(var(--accent))':'hsl(var(--muted-foreground))'}}>
                <span>{SLOT_META[slot].emoji}</span><span>+{SLOT_META[slot].ki}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 오늘의 기운 한 줄 */}
        {data?.saju_one_line && (
          <div className="rounded-2xl px-5 py-4 mb-4" style={{backgroundColor:'hsl(var(--card))',border:'1px solid hsl(var(--border))'}}>
            <p className="text-xs mb-1" style={{color:'hsl(var(--muted-foreground))'}}>오늘의 기운</p>
            <p className="text-sm font-medium" style={{color:'hsl(var(--foreground))'}}>{data.saju_one_line}</p>
          </div>
        )}

        {/* ══ 섹션4: 웰니스 루틴 7개 ══ */}
        <p className="text-xs font-medium mb-3 px-1" style={{color:'hsl(var(--accent))'}}>✦ 오늘의 개운 루틴</p>
        <div className="space-y-3">
          {data && SLOTS.map((slot) => {
            const routine = data[slot]; if (!routine) return null
            const meta = SLOT_META[slot]; const checked = !!checks[slot]
            return (
              <div key={slot} className="rounded-2xl p-5 transition-all duration-200"
                style={{backgroundColor:checked?'hsl(var(--muted))':'hsl(var(--card))',border:'1px solid hsl(var(--border))',
                  boxShadow:checked?'none':'0 2px 16px rgba(0,0,0,0.2)',opacity:checked?0.65:1}}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span>{meta.emoji}</span>
                      <span className="text-xs font-medium" style={{color:'hsl(var(--accent))'}}>{meta.label}</span>
                      {slot==='periodic'&&routine.frequency&&(
                        <span className="text-xs px-2 py-0.5 rounded-full" style={{backgroundColor:'hsl(var(--accent)/0.15)',color:'hsl(var(--accent))'}}>{routine.frequency}</span>
                      )}
                      <span className="ml-auto text-xs font-semibold" style={{color:checked?'hsl(var(--accent))':'hsl(var(--muted-foreground))'}}>+{meta.ki}점</span>
                    </div>
                    <h3 className="font-semibold text-base mb-1.5" style={{color:'hsl(var(--foreground))',textDecoration:checked?'line-through':'none'}}>{routine.title}</h3>
                    <p className="text-sm mb-2" style={{color:'hsl(var(--muted-foreground))'}}>{routine.action}</p>
                    <p className="text-xs" style={{color:'hsl(var(--accent)/0.8)'}}>💡 {routine.reason}</p>
                    {routine.duration&&<p className="text-xs mt-1" style={{color:'hsl(var(--muted-foreground))'}}>⏱ {routine.duration}</p>}
                  </div>
                  <button onClick={() => handleCheck(slot)}
                    className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200"
                    style={{backgroundColor:checked?'hsl(var(--accent))':'transparent',border:`2px solid ${checked?'hsl(var(--accent))':'hsl(var(--border))'}` }}>
                    {checked&&<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 7L5.5 10.5L12 4" stroke="hsl(var(--accent-foreground))" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                  </button>
                </div>
              </div>
            )
          })}
        </div>

        {/* ══ 섹션5: 오늘의 한마디 + 공유 버튼 ══ */}
        {data?.mantra && (
          <div className="mt-5 rounded-2xl p-5 text-center" style={{background:'linear-gradient(135deg, hsl(var(--card)), hsl(var(--muted)))',border:'1px solid hsl(var(--border))'}}>
            <p className="text-xs mb-2" style={{color:'hsl(var(--muted-foreground))'}}>오늘의 한마디</p>
            <p className="text-sm font-medium leading-relaxed mb-4" style={{color:'hsl(var(--foreground))'}}>"{data.mantra}"</p>
            <button onClick={() => setShowShareCard(true)}
              className="w-full py-3 rounded-xl font-medium text-sm"
              style={{backgroundColor:'hsl(var(--accent)/0.15)',border:'1px solid hsl(var(--accent)/0.3)',color:'hsl(var(--accent))'}}>
              ↑ 오늘의 기운 공유하기
            </button>
          </div>
        )}

        <div className="mt-10 text-center space-y-2">
          <button onClick={() => router.push('/login')} className="text-xs underline block mx-auto" style={{color:'hsl(var(--accent))'}}>로그인하고 기록 저장하기</button>
          <button onClick={() => { localStorage.removeItem('saju_profile'); router.push('/onboarding') }} className="text-xs underline block mx-auto" style={{color:'hsl(var(--muted-foreground))'}}>정보 다시 입력하기</button>
        </div>
      </div>
    </div>
  )
}
