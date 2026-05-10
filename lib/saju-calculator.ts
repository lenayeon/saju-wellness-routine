/**
 * 사주팔자 계산 라이브러리 — 만세력 기반
 */

const STEMS    = ['갑','을','병','정','무','기','경','신','임','계']
const BRANCHES = ['자','축','인','묘','진','사','오','미','신','유','술','해']
const STEM_OHAENG   = ['목','목','화','화','토','토','금','금','수','수']
const BRANCH_OHAENG = ['수','토','목','목','토','화','화','토','금','금','토','수']

// 일간(日干) 캐릭터 정보
export const ILGAN_INFO: Record<string, { name: string; nature: string; keyword: string }> = {
  '갑': { name: '갑목(甲木)', nature: '곧게 자란 큰 나무 에너지. 리더십이 강하고 목표를 향해 직진하는 스타일이에요. 한 번 방향을 정하면 끝까지 밀어붙이는 힘이 있어요.', keyword: '리더십·직진·성장' },
  '을': { name: '을목(乙木)', nature: '덩굴처럼 유연하게 뻗어나가는 에너지. 환경 적응력이 뛰어나고 눈치 빠르게 상황을 파악해요. 부드럽지만 결국 원하는 걸 얻어내는 타입이에요.', keyword: '유연함·적응력·감수성' },
  '병': { name: '병화(丙火)', nature: '태양처럼 뜨겁게 빛나는 에너지. 어디서든 존재감이 넘치고 사람을 끌어당기는 카리스마가 있어요. 열정이 넘쳐서 하고 싶은 게 많아요.', keyword: '카리스마·열정·존재감' },
  '정': { name: '정화(丁火)', nature: '촛불처럼 섬세하게 타오르는 에너지. 세심하고 따뜻해서 주변 사람들의 마음을 잘 챙겨요. 직관이 뛰어나고 아름다운 것에 예민하게 반응해요.', keyword: '섬세함·따뜻함·직관' },
  '무': { name: '무토(戊土)', nature: '큰 산처럼 묵직하고 안정된 에너지. 포용력이 넓어 주변 사람들이 편안함을 느껴요. 한 번 믿으면 끝까지 가는 신뢰감이 강점이에요.', keyword: '포용력·안정감·신뢰' },
  '기': { name: '기토(己土)', nature: '기름진 논밭 에너지. 꼼꼼하고 현실적이며 무엇이든 철저하게 준비해요. 작은 디테일도 놓치지 않는 완성도에 대한 집착이 있어요.', keyword: '꼼꼼함·현실감각·완성도' },
  '경': { name: '경금(庚金)', nature: '큰 칼처럼 날카롭고 강한 에너지. 결단력이 강하고 직선적으로 말해요. 불의를 못 참고 자기만의 원칙이 확고한 타입이에요.', keyword: '결단력·직선적·원칙' },
  '신': { name: '신금(辛金)', nature: '정제된 보석 에너지. 예민하고 심미안이 뛰어나며 완벽을 추구해요. 디테일에 강하고 자기 관리가 철저한 편이에요.', keyword: '완벽주의·예민함·심미안' },
  '임': { name: '임수(壬水)', nature: '넓은 강물처럼 자유롭게 흐르는 에너지. 머리가 빠르게 돌아가고 아이디어가 넘쳐요. 틀에 갇히기 싫어하고 자유를 중시해요.', keyword: '지혜·자유로움·창의성' },
  '계': { name: '계수(癸水)', nature: '이슬비처럼 스며드는 조용한 에너지. 직관이 뛰어나고 섬세하게 상황을 읽어요. 겉으로 드러내지 않아도 내면이 깊고 풍부해요.', keyword: '직관·섬세함·내면의 깊이' },
}

const JEOLGI = [
  { branchIdx: 2,  month: 2,  day: 4  },
  { branchIdx: 3,  month: 3,  day: 6  },
  { branchIdx: 4,  month: 4,  day: 5  },
  { branchIdx: 5,  month: 5,  day: 6  },
  { branchIdx: 6,  month: 6,  day: 6  },
  { branchIdx: 7,  month: 7,  day: 7  },
  { branchIdx: 8,  month: 8,  day: 7  },
  { branchIdx: 9,  month: 9,  day: 8  },
  { branchIdx: 10, month: 10, day: 8  },
  { branchIdx: 11, month: 11, day: 7  },
  { branchIdx: 0,  month: 12, day: 7  },
]

function getYearStemBranch(year: number, month: number, day: number) {
  const isBeforeIpchun = month < 2 || (month === 2 && day < 4)
  const y = isBeforeIpchun ? year - 1 : year
  return { stem: ((y - 4) % 10 + 10) % 10, branch: ((y - 4) % 12 + 12) % 12 }
}

function getMonthBranch(month: number, day: number): number {
  for (let i = JEOLGI.length - 1; i >= 0; i--) {
    const j = JEOLGI[i]
    if (month > j.month || (month === j.month && day >= j.day)) return j.branchIdx
  }
  return 1
}

function getMonthStem(yearStem: number, monthBranch: number): number {
  const baseStems = [2, 4, 6, 8, 0]
  const base = baseStems[yearStem % 5]
  const ORDER = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0, 1]
  const monthIdx = ORDER.indexOf(monthBranch)
  return (base + (monthIdx === -1 ? 0 : monthIdx)) % 10
}

function getDayStemBranch(year: number, month: number, day: number) {
  const ref    = new Date(Date.UTC(1900, 0, 1))
  const target = new Date(Date.UTC(year, month - 1, day))
  const diff   = Math.round((target.getTime() - ref.getTime()) / 86400000)
  const idx    = ((10 + diff) % 60 + 60) % 60
  return { stem: idx % 10, branch: idx % 12 }
}

function getHourBranch(hour: number): number {
  if (hour === 23) return 0
  return Math.floor((hour + 1) / 2) % 12
}

function getHourStem(dayStem: number, hourBranch: number): number {
  const baseStems = [0, 2, 4, 6, 8]
  return (baseStems[dayStem % 5] + hourBranch) % 10
}

export function parseHour(birthtime: string): number {
  if (!birthtime) return 12
  const t = birthtime.trim()
  if (/모름|미상|unknown|없|불명/i.test(t)) return 12
  const hhmm = t.match(/(\d{1,2})[:\s시](\d{2})/)
  if (hhmm) {
    let h = parseInt(hhmm[1])
    if (/오후|pm/i.test(t) && h < 12) h += 12
    if (/오전|am/i.test(t) && h === 12) h = 0
    return h
  }
  const hourOnly = t.match(/(\d{1,2})\s*시/)
  if (hourOnly) {
    let h = parseInt(hourOnly[1])
    if (/오후|pm/i.test(t) && h < 12) h += 12
    if (/오전|am/i.test(t) && h === 12) h = 0
    return h
  }
  const jijiMap: Record<string, number> = {
    '자시':23,'축시':1,'인시':3,'묘시':5,'진시':7,'사시':9,
    '오시':11,'미시':13,'신시':15,'유시':17,'술시':19,'해시':21,
    '자':23,'축':1,'인':3,'묘':5,'진':7,'사':9,
    '오':11,'미':13,'신':15,'유':17,'술':19,'해':21,
  }
  for (const [k, v] of Object.entries(jijiMap)) {
    if (t.includes(k)) return v
  }
  return 12
}

export interface SajuPillar {
  stem: string; branch: string
  stemOhaeng: string; branchOhaeng: string
  label: string
}

export interface SajuResult {
  year: SajuPillar; month: SajuPillar
  day: SajuPillar;  hour: SajuPillar
  pillarsText: string
  ohaengCount: Record<string, number>
  ohaengPercent: Record<string, number>
  dominantOhaeng: string
  lackingOhaeng: string
  ilgan: string           // 일간 한글 (예: '신')
  ilganName: string       // 예: '신금(辛金)'
  ilganNature: string     // 일간 성격 설명
  ilganKeyword: string    // 키워드
}

export function calculateSaju(birthdate: string, birthtime: string): SajuResult {
  const cleaned = birthdate.replace(/\./g, '-').replace(/\s/g, '')
  const [year, month, day] = cleaned.split('-').map(Number)
  if (!year || !month || !day) throw new Error('잘못된 생년월일')

  const hour = parseHour(birthtime)
  const { stem: yStem, branch: yBranch } = getYearStemBranch(year, month, day)
  const mBranch = getMonthBranch(month, day)
  const mStem   = getMonthStem(yStem, mBranch)
  const { stem: dStem, branch: dBranch } = getDayStemBranch(year, month, day)
  const hBranch = getHourBranch(hour)
  const hStem   = getHourStem(dStem, hBranch)

  const make = (s: number, b: number): SajuPillar => ({
    stem: STEMS[s], branch: BRANCHES[b],
    stemOhaeng: STEM_OHAENG[s], branchOhaeng: BRANCH_OHAENG[b],
    label: STEMS[s] + BRANCHES[b],
  })

  const yearP = make(yStem, yBranch), monthP = make(mStem, mBranch)
  const dayP  = make(dStem, dBranch), hourP  = make(hStem, hBranch)

  const ohaengCount: Record<string, number> = { 목:0, 화:0, 토:0, 금:0, 수:0 }
  for (const p of [yearP, monthP, dayP, hourP]) {
    ohaengCount[p.stemOhaeng]++
    ohaengCount[p.branchOhaeng]++
  }
  const ohaengPercent: Record<string, number> = {}
  for (const [k, v] of Object.entries(ohaengCount)) {
    ohaengPercent[k] = Math.round((v / 8) * 100)
  }
  const entries = Object.entries(ohaengCount)
  const dominant = entries.reduce((a, b) => a[1] >= b[1] ? a : b)[0]
  const lacking  = entries.reduce((a, b) => a[1] <= b[1] ? a : b)[0]

  const ilganChar = STEMS[dStem]
  const ilganInfo = ILGAN_INFO[ilganChar] || { name: ilganChar, nature: '', keyword: '' }

  return {
    year: yearP, month: monthP, day: dayP, hour: hourP,
    pillarsText: [yearP, monthP, dayP, hourP].map(p => p.label).join(' '),
    ohaengCount, ohaengPercent, dominantOhaeng: dominant, lackingOhaeng: lacking,
    ilgan: ilganChar,
    ilganName: ilganInfo.name,
    ilganNature: ilganInfo.nature,
    ilganKeyword: ilganInfo.keyword,
  }
}
