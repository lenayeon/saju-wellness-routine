import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { calculateSaju } from '@/lib/saju-calculator'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const OHAENG_TIPS: Record<string, string> = {
  '목': '초록 채소 섭취, 신 음식, 동쪽 방향 산책, 나무 소재 물건 활용',
  '화': '붉은색 음식, 따뜻한 차, 햇볕 쬐기, 밝은 조명 환경',
  '토': '황색·갈색 음식, 고구마·감자 등 뿌리채소, 안정적인 루틴 유지',
  '금': '흰색 계열 착용, 금속 액세서리, 서쪽 방향 산책, 매운 음식',
  '수': '검은색·파란색 음식, 충분한 수분 섭취, 북쪽 방향, 콩류 섭취',
}

export async function POST(req: NextRequest) {
  try {
    const profile = await req.json()
    if (!profile?.nickname || !profile?.birthdate) {
      return NextResponse.json({ error: '프로필 정보가 부족합니다.' }, { status: 400 })
    }

    // ① 수학적 사주 계산
    const saju = calculateSaju(profile.birthdate, profile.birthtime || '모름')

    const today = new Date().toLocaleDateString('ko-KR', {
      year: 'numeric', month: 'long', day: 'numeric', weekday: 'long',
    })
    const goalLabels: Record<string, string> = {
      health: '건강 & 체력', wealth: '재물 & 커리어', love: '연애 & 관계',
      self: '자기계발', study: '학업 & 집중', career: '사업 & 목표달성',
    }
    const goalText = (profile.goals || []).map((g: string) => goalLabels[g] || g).join(', ')

    // ② AI는 해석 + 운세 + 루틴만 담당
    const prompt = `당신은 명리학 전문가이자 웰니스 코치입니다.
오늘은 ${today}입니다.

[사용자 정보]
- 이름: ${profile.nickname}
- 관심 목표: ${goalText}
${profile.goal_text ? `- 구체적 목표: ${profile.goal_text}` : ''}

[계산된 사주팔자 — 절대 수정 금지]
- 연주: ${saju.year.label} (${saju.year.stemOhaeng}/${saju.year.branchOhaeng})
- 월주: ${saju.month.label} (${saju.month.stemOhaeng}/${saju.month.branchOhaeng})
- 일주: ${saju.day.label} (${saju.day.stemOhaeng}/${saju.day.branchOhaeng})
- 시주: ${saju.hour.label} (${saju.hour.stemOhaeng}/${saju.hour.branchOhaeng})

[계산된 오행 분포 — 절대 수정 금지]
목:${saju.ohaengCount['목']} 화:${saju.ohaengCount['화']} 토:${saju.ohaengCount['토']} 금:${saju.ohaengCount['금']} 수:${saju.ohaengCount['수']}
강한 오행: ${saju.dominantOhaeng} | 부족한 오행: ${saju.lackingOhaeng}

[일간(日干) 정보 — 이 사람의 핵심 자아]
- 일간: ${saju.ilganName}
- 키워드: ${saju.ilganKeyword}
- 특성: ${saju.ilganNature}

일간 특성을 루틴과 캐릭터 해석에 적극 반영하세요.
예) ${saju.ilganName} 유형은 ${saju.ilganKeyword} 성향이 강하므로, 루틴도 이에 맞게.

[지시사항]
1. 사주 캐릭터를 사주아이 스타일로 재밌게 (일간 특성 중심으로)
2. 오늘/이번 주/이번 달 운세를 6개 카테고리별 점수(1~10)로 제시
3. 일간 특성을 반영한 오늘 루틴 7개 작성

[루틴 작성 필수 지침 ⚠️ 매우 중요]
루틴은 요가·명상·물 마시기 같은 "웰니스 앱 느낌"에만 치우치면 절대 안 됨.
아래 카테고리 중 다양하게 섞어서 7개를 만들 것 (최소 4가지 카테고리 활용):

• 전통 명리 개운법: 특정 방향으로 외출/산책, 특정 색 착용, 특정 소재 소지품 활용, 손 씻으며 나쁜 기운 흘려보내기, 동전 지갑에 넣기
• 공간·환경 개운법: 책상/지갑/현관 정리, 특정 방향 창문 열기, 집에 꽃 한 송이 두기, 사용 안 하는 물건 하나 버리기
• 음식·감각 개운법: 특정 맛·색 음식 먹기, 특정 향 피우기/뿌리기, 특정 주파수 음악 듣기, 따뜻한 차 마시기 (의식처럼)
• 관계·말 개운법: 고마운 사람에게 짧은 연락, 칭찬 한 마디 건네기, 부탁 흔쾌히 받아들이기, 싫은 사람 생각 3초 만에 끊기 연습
• 글쓰기·생각 개운법: 감사한 것 3줄 적기, 오늘 이루고 싶은 것 한 줄 적기, 나쁜 감정 종이에 적고 찢기, 소원 3번 적기
• 몸 개운법: 특정 경혈 지압 (합곡·내관 등), 냉온수 교대 세안, 발바닥 두드리기, 귀 마사지, 등 두드리기
• 시간·행동 개운법: 특정 시간대에 창문 열고 심호흡, 좋아하는 노래 크게 틀기, 거울 보며 긍정 말 한 마디, 낮잠 15분

오늘 날짜 기반으로 루틴 조합이 매일 신선하게 달라지도록 다양하게 조합할 것.
루틴 하나하나가 "왜 내 사주에 맞는지" reason에 명리학적 근거를 넣을 것.

[톤] MZ 감성, 점집 말투 금지, 현실적이고 실행 가능하게, 한국어, 순수 JSON만 출력:

{
  "saju_title": "일간 기반 임팩트 제목 (이모지 포함, 10자 내외)",
  "saju_character": "3~4문장. 일간 특성 중심으로 공감 가게. 강점·약점·보충 오행도 자연스럽게.",
  "fortune": {
    "today": {
      "desc": "오늘 전반 운세 한 줄",
      "love": 7, "wealth": 5, "health": 8, "study": 6, "career": 7, "social": 9
    },
    "week": {
      "desc": "이번 주 전반 운세 한 줄",
      "love": 6, "wealth": 7, "health": 7, "study": 8, "career": 8, "social": 7
    },
    "month": {
      "desc": "이번 달 전반 운세 한 줄",
      "love": 8, "wealth": 6, "health": 9, "study": 7, "career": 9, "social": 8
    }
  },
  "morning":    { "title": "12자 이내", "action": "1~2문장", "reason": "일간+오행 근거", "duration": "소요시간" },
  "midmorning": { "title": "12자 이내", "action": "1~2문장", "reason": "일간+오행 근거", "duration": "소요시간" },
  "lunch":      { "title": "12자 이내", "action": "1~2문장", "reason": "일간+오행 근거", "duration": "소요시간" },
  "afternoon":  { "title": "12자 이내", "action": "1~2문장", "reason": "일간+오행 근거", "duration": "소요시간" },
  "evening":    { "title": "12자 이내", "action": "1~2문장", "reason": "일간+오행 근거", "duration": "소요시간" },
  "night":      { "title": "12자 이내", "action": "1~2문장", "reason": "일간+오행 근거", "duration": "소요시간" },
  "periodic":   { "title": "12자 이내", "action": "1~2문장", "reason": "일간+오행 근거", "frequency": "주 N회" },
  "mantra": "일간 특성을 살린 오늘의 한마디",
  "saju_one_line": "오늘 기운 한 줄 긍정적으로"
}`

    const message = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 3500,
      messages: [{ role: 'user', content: prompt }],
    })

    const text = message.content[0].type === 'text' ? message.content[0].text : ''
    const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
    const jsonMatch = cleaned.match(/\{[\s\S]*\}/)
    if (!jsonMatch) throw new Error('AI 응답 파싱 실패')

    const routines = JSON.parse(jsonMatch[0])

    // ③ 계산 데이터로 덮어쓰기 (AI 변조 방지)
    routines.ohaeng = {
      wood: saju.ohaengPercent['목'], fire: saju.ohaengPercent['화'],
      earth: saju.ohaengPercent['토'], metal: saju.ohaengPercent['금'],
      water: saju.ohaengPercent['수'],
      dominant: saju.dominantOhaeng, lacking: saju.lackingOhaeng,
      supplement_tip: OHAENG_TIPS[saju.lackingOhaeng] || '',
    }
    routines.saju_pillars = saju.pillarsText
    routines.ilgan = {
      name: saju.ilganName,
      keyword: saju.ilganKeyword,
      nature: saju.ilganNature,
    }

    return NextResponse.json({ routines })
  } catch (error: any) {
    console.error('daily-routine error:', error?.message || error)
    return NextResponse.json(
      { error: '루틴 생성에 실패했습니다. 잠시 후 다시 시도해주세요.' },
      { status: 500 }
    )
  }
}
