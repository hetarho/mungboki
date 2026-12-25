/**
 * The dog's own words about a walk (MOTIVE-11), at least two lines for each situation.
 * Every line is glad about the walk (MOTIVE-1) and says nothing the saved walk does not show.
 */
export const DIARY_LINES = {
  firstEver: [
    '처음으로 같이 나간 날이에요. 오늘을 오래오래 기억할래요.',
    '우리의 첫 산책이에요. 벌써 다음이 기다려져요.',
  ],
  farthest: [
    '지금까지 중에 제일 멀리 가 봤어요. 발바닥이 뿌듯해요.',
    '이렇게 멀리 온 건 처음이에요. 세상이 조금 더 넓어졌어요.',
  ],
  goalMet: [
    '오늘 걷기로 한 만큼 다 걸었어요. 꼬리가 멈추질 않아요.',
    '약속한 만큼 꽉 채워 걸었어요. 오늘은 완벽한 하루예요.',
  ],
  again: [
    '오늘 또 나갔어요! 이런 날은 정말 최고예요.',
    '한 번 더 나가자고 해 줘서 신났어요.',
  ],
  short: [
    '가볍게 걸었어요. 바깥 공기가 참 좋았어요.',
    '짧게 한 바퀴, 그래도 나가서 행복했어요.',
  ],
  dawn: [
    '아직 조용한 새벽길을 우리가 제일 먼저 걸었어요.',
    '이른 새벽에 나갔어요. 동네가 전부 우리 거였어요.',
  ],
  night: [
    '밤 산책은 공기가 달라요. 조용해서 발소리가 다 들렸어요.',
    '하루 끝에 같이 걸으니 마음이 편안해요.',
  ],
  long: [
    '오래오래 걸었어요. 집에 가면 꿀잠 잘 거예요.',
    '한참을 같이 걸었어요. 이런 날이 제일 좋아요.',
  ],
  unhurried: [
    '오늘은 천천히, 여기저기 실컷 구경했어요.',
    '서두르지 않고 느긋하게 걸어서 좋았어요.',
  ],
  morning: [
    '아침 바람 맞으며 걸었어요. 하루가 기분 좋게 시작됐어요.',
    '아침부터 같이 나가서 신났어요.',
  ],
  afternoon: [
    '낮에 같이 걸었어요. 발걸음이 가벼웠어요.',
    '오후 산책, 오늘 하루 중에 제일 좋은 시간이었어요.',
  ],
  evening: [
    '저녁 산책을 다녀왔어요. 오늘 하루도 잘 마무리했어요.',
    '저녁 공기 마시며 같이 걸었어요. 또 가고 싶어요.',
  ],
} as const

export type DiarySituation = keyof typeof DIARY_LINES
