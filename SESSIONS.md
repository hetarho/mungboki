---
gusta-kind: sessions
---
# SESSIONS
> Running sessions, their claims, the inbox and the log. Written by the gusta CLI on its own branch; never merged into a code branch.

## active
| tag | host | mode | since | at | doing | branch | commit | session |
|---|---|---|---|---|---|---|---|---|
| lgn7mb2k | srv2304254 | autopilot | 2026-12-25T21:24Z | 2026-12-25T21:24Z | - | gusta-session-start-lgn7mb2k-404bf6a4 | 844430f37635 | 2c30c9e7719fcc21868467dc |

## inbox
- 261224 decided T001: 시작 파비콘 제거를 위해 touches 밖 web/index.html 수정 여부: 파비콘 링크 삭제, lang=ko, 제목 "강아지 산책"으로 결정(대안: 시작 로고 유지). 이유: 시작 콘텐츠 제거가 완료기준이며 UI가 한국어이고 쉽게 되돌릴 수 있음
- 261224 decided T002: 저장값이 깨졌을 때(검증 실패) 새 저장이 덮어쓰게 할지: 덮어씀(깨진 걷기 목록 색인은 저장된 걷기에서 재구성). 대안: 그대로 두고 저장 거절. 이유: 거절하면 앱이 계속 저장 불가 상태가 됨. 더 새 버전의 값은 덮지 않음
- 261224 decided T003: 일시정지 중에 바로 산책을 끝낼 수 있는가? 선택: 허용. 대안: 재개한 뒤에만 종료. 이유: WALK-1의 (paused ↔ walking) → finished 흐름이며 한 번 더 누르게 하면 번거롭다
- 261224 decided T006: T006의 실기기 확인(지도에 경로가 그려지고 화면이 켜져 있는지)을 어떻게 닫나? 선택: 반영 후 사람이 확인하는 항목으로 인계(미확인 상태). 대안: 태스크를 열어 둠. 이유: 이 세션은 브라우저를 띄우지 않으며 원래 post-land 항목임. 미리보기에서 직접 확인해 주세요
- 261224 decided WALK-6: 화면 꺼짐 안내를 '한 번' 알리는 방식은? 선택: '알겠어요'를 누를 때까지 산책 중에 보이고 이후 숨김. 대안: 산책마다 표시. 이유: WALK-6의 '한 번'을 그대로 따름
- 261224 suggest WALK-8: 산책 경로가 localStorage에 쌓여 약 40시간 걸으면 저장 공간(5MB 가정)이 찰 수 있습니다(추정, 미측정). 첫 외부 사용자 전에 경로 점 줄이기나 IndexedDB 전환을 검토하세요
- 261224 decided T004: MOTIVE-8 최장 산책 거리는 이번 주 기록인가 역대 기록인가 → 역대 기록 (대안: 이번 주 안에서만; 매주 초기화되면 기록을 잃은 것처럼 보여 MOTIVE-1과 어긋남)
- 261224 decided T007: 질문: 0.3km 미만의 짧은 산책 결과에 도장을 어떻게 보일까? 선택: 그날 합계가 0.3km 이상이면 도장을 받은 것으로 표시하고, 이번 산책은 짧았다고 다정하게 안내. 대안: 짧은 산책 결과에서는 도장을 숨김. 이유: MOTIVE-2의 하루 합산 규칙과 맞추고, 받은 도장을 없다고 하지 않기 위해
- 261224 decided T007: 질문: 결과·기록 화면 연결이 T007 touches 밖인데 어떻게 할까? 선택: touches에 app·ui·domain을 더하고 지도(RouteMap)를 ui로 옮겨 두 기능이 공유, 지난 산책 상세는 하단 탭을 유지. 대안: 연결을 후속 태스크로 분리, 상세를 전체 화면으로. 이유: 연결 없이는 화면을 열 수 없고 기능끼리 import 금지(ARCH-7)
- 261224 decided T005: 강아지 등록 관문을 어디에 둘지 → 탭 화면만 막고 산책·결과 화면은 열어 둠. 대안: 전 화면 차단. 이유: 끝내지 않은 산책 복구가 등록 화면에 가로막히지 않게.
- 261224 decided T008: T008의 홈 화면 배치 확인(위에서부터 인사말, 강아지 카드, 통계 카드 2개, 주간 도장, 시작 버튼)을 어떻게 닫나? 선택: 반영 후 사람이 확인하는 항목으로 인계(미확인 상태). 대안: 태스크를 열어 둠. 이유: 이 세션은 브라우저를 띄우지 않으며 원래 post-land 항목임. 미리보기에서 직접 확인해 주세요
- 261225 suggest DESIGN-2: Yammy muxtlg4p: 보조 글자색(sub)과 주황 버튼 위 흰 글자의 대비가 낮을 수 있습니다(색상값으로 추정, 미측정). 바꾸려면 DESIGN-2 색 토큰을 고쳐야 해 후보에 넣지 않았습니다
- 261225 suggest DESIGN-8: Yammy muxtlg4p: 지도 확대·축소 애니메이션(250ms)은 '동작 줄이기' 설정에서도 그대로입니다. 설정을 따르게 할지 정해 주세요. 불러오기 실패·기록 없음 화면 5곳에 그림을 넣는 안도 제안으로 남겼습니다
- 261225 decided T020: 비활성 버튼 배경 색은? → line 배경에 ink 글자. 대안: sub 배경 유지. 이유: DESIGN-2가 비활성 상태를 line으로 정함
- 261225 decided DESIGN-9: 강아지 등록 화면에 로고와 아바타 그림이 함께 primary를 써도 되는가? → 둘 다 유지(버튼 포함 3곳). 대안: 아바타의 primary 제거. 이유: 3곳 한도 안이고 DESIGN-7은 그림마다 primary 한 부분을 요구함
- 261225 suggest -: Yammy mb7k2q9x left two differentiators unbuilt because they change the stored walk or dog record: 킁킁 타임 (sniff stops counted live; a saved route cannot tell a stop from a pause or lost signal) and a dog size choice of its own for 멍보 (now inferred from the breed text). Both need the owner's decision on the storage format.
- 261225 decided AUTH-1: 백엔드가 없는데 로그인 페이지는 어떻게 동작하나? → 입력칸 없이 로그인 버튼 하나, 누르면 이 휴대폰에서 바로 로그인(대안: 이메일·비밀번호 칸을 두고 아무 값이나 통과). 이유: 확인하지 않는 비밀번호 칸은 실제 비밀번호를 적게 만듦
- 261225 decided AUTH-3: 로그아웃 위치와 동작은? → 우리 강아지 탭 맨 아래 보조 버튼, 확인 창 없이 로그인 페이지로 이동하고 강아지·산책 기록은 그대로 둠(대안: 홈 상단, 확인 창 표시). 이유: 지워지는 것이 없고 자주 쓰지 않는 기능임
- 261225 decided DESIGN-11: 로고를 뺀 강아지 등록 화면에는 무엇을 두나? → 아무것도 대신 넣지 않고 화면 제목과 안내 문구만 둠(대안: 다른 강아지 그림). 로그인 페이지에는 로고와 산책하는 강아지 그림을 함께 씀. 이유: 등록 화면에는 이미 강아지 아바타 그림이 있음
- 261225 decided DOG-1: 몸무게와 견종은 필수인가? → 등록·수정 폼에서 필수, 이미 저장된 강아지는 없어도 그대로 읽고 다음 저장 때 물어봄(대안: 둘 다 선택). 이유: 기본 계산식에 몸무게가 필요함. 견종을 모르면 믹스견으로 적을 수 있음
- 261225 decided DOG-7: 기본 걸음 비율 계산식은? → 보호자 보폭 0.7m ÷ (0.15m × 몸무게 세제곱근 × 견종 다리 계수 0.7~1.2), 소수 한 자리. 예: 3kg 말티즈 3.2, 30kg 래브라도 1.5(대안: 견종별 고정값 표, 크기 3단계). 이유: 견종과 몸무게를 모두 반영함. 모든 수치는 측정하지 않은 시작값
- 261225 decided DOG-8: 눈으로 본 비율은 어디서 어떻게 받나? → 등록·우리 강아지 폼에서 선택 입력, 0.5~10 소수 한 자리, 비우면 기본값. 강아지 한 걸음은 앞발이 한 번 땅에 닿는 것(대안: 산책 시작 직전에 필수로 묻기, 네 발 모두 세기). 이유: 산책 시작을 막지 않고, 앞발은 눈으로 세기 쉬움
- 261225 decided WALK-15: 웹에 걸음 측정 기능이 없는데 보호자 걸음수는 어디서 오나? → 교체 가능한 걸음 공급 인터페이스를 두고 지금은 GPS 거리 ÷ 0.7m로 계산해 약을 붙여 표시(대안: 휴대폰 움직임 센서로 직접 세기). 주의: 눈으로 본 비율을 적기 전에는 보호자 보폭이 상쇄되어 결과가 거리 ÷ 강아지 보폭과 같음. 직접 센 걸음은 진짜 측정기로 바꿔야 가능
- 261225 decided WALK-16: 강아지 걸음은 어디에 어떻게 보이나? → 산책 중 실시간, 산책 결과(보호자 걸음과 비율 함께), 홈의 오늘 합계에 멍보 단위로 표시하고 비율은 산책마다 저장. 목표·도장·연속 기록에는 반영하지 않음(대안: 기록 목록에도 표시, 비율이 바뀌면 지난 산책도 다시 계산). 이유: 지난 결과가 나중에 바뀌지 않게
- 261225 decided T030: 영역 후보를 어떻게 가져오나? → 후보 브랜치를 병합하지 않고 web 변경만 적용하는 새 태스크 T030, 검토 문서는 틀린 문장을 고쳐 옮김(대안: 브랜치 병합). 이유: 후보의 STATE와 작업 이력이 현재 상태와 충돌함
- 261225 parked AUTH-6: 실제 로그인(계정·비밀번호·소셜 로그인)과 개인정보 정책은 정하지 않았습니다. 첫 외부 사용자 전에 사용자의 결정이 필요합니다. 지금 요청한 태스크는 이 결정 없이 진행됩니다
- 261225 decided T035 WALK-8: 산책을 끝낼 때 강아지 정보를 못 읽으면? 저장하지 않고 다시 시도하거나 강아지 걸음 없이(기본 목표로) 저장하기를 고르게 함. 대안: 자동으로 비율 없이 저장, 읽힐 때까지 계속 막기. 이유: 멍보를 조용히 잃지 않으면서 정보가 깨져도 산책을 끝낼 수 있음. 이미 저장된 산책을 다시 끝내면 첫 종료의 목표와 비율을 유지
- 261225 decided WALK-8: 저장된 산책이 미완료로 다시 제시될 때 무엇에서 이어 걷나: 저장된 기록에서 이어 걷기로 정함. 대안은 끝낼 때 사본과 기록을 합치는 방식인데 정리가 또 실패하면 같은 구간이 두 번 더해질 수 있음. 저장 여부를 확인하지 못하면 이어 걷기는 숨기고 저장만 허용
- 261225 decided T037 WALK-8: 저장된 산책과 미완료 사본에 서로 없는 길이 있으면? 겹치는 구간의 거리가 확실할 때(시작이 같고, 사본의 길이 나중이고, 저장 기록에 끊김이 없음)는 하나로 합치고, 아니면 어느 기록을 남길지 물어봄. 질문 문구: "같은 산책의 기록이 두 개예요. 두 기록을 정확히 합칠 수 없어서 하나만 남길 수 있어요. 고르지 않은 기록에만 있는 길은 사라져요." 버튼은 저장한 기록 남기기, 이어서 걸은 기록 남기기. 각 기록의 거리, 시간, 거기에만 있는 길을 함께 표시. 대안: 항상 묻기, 어림해서 항상 합치기. 이유: 길을 잃지 않으면서 걷지 않은 거리를 기록하지 않음. 합칠 때 구분할 수 없는 몇 초는 시간에서 빠짐
- 261225 decided T038 WALK-8: 질문: 저장한 기록과 사본의 공통 시작이 하나도 없을 때와 늦게 도착한 위치의 시간을 어떻게 다룰까 / 선택: 공통 시작이 없으면 WALK-8 문구대로 합치지 않고 어느 쪽을 남길지 묻고, 합친 시간은 둘 중 긴 쪽만 쓴다 / 대안: 거리 없던 사본은 합치도록 WALK-8을 고치기, 위치 측정 시각으로 남은 시간을 더하기 / 이유: 근거 없이 합치거나 같은 시간을 두 번 세지 않는다. 대신 기록 끝부분의 시간이 합친 산책에서 빠질 수 있다
- 261225 decided T039 WALK-8: 질문: T038에서 자동으로 정한 두 가지(공통 시작이 없으면 어느 기록을 남길지 묻기, 합친 시간은 둘 중 긴 쪽만 쓰기)를 확인받기 전에 T039를 닫아도 될까 / 선택: 닫고 확인은 이 줄로 남김. 아직 사용자가 확인하지 않았음 / 대안: 확인할 때까지 T039를 열어 둠 / 이유: 둘 다 지금의 WALK-8 문구와 같고 되돌리기 쉬움. 다르게 원하면 /gusta로 WALK-8부터 고치면 됨(공통 시작이 없는 사본도 합치기, 또는 빠지는 몇 초를 어림해 더하기)
- 261225 parked T037: T037: review findings remain after 2 fix rounds (P2 spec/tasks/done/T039.review-t037.md:18); decide how to proceed
- 261225 decided AUTH-1: 아이디나 비밀번호를 비워 두고 로그인할 수 있나? → 둘 다 적어야 하고 내용은 무엇이든 통과, 빈칸이면 그 칸을 짚어 주는 한 줄 안내(대안: 빈칸도 통과 / 다 적을 때까지 버튼 비활성). 이유: 안 적어도 되는 칸은 고장처럼 보이고, 흐린 버튼은 무엇이 빠졌는지 알려 주지 않음. 앞서 입력칸 없이 버튼 하나로 정했던 AUTH-1 결정은 이번 요청으로 대체됨

## unlanded
| id | tag | branch | commit | at |
|---|---|---|---|---|
| T033 | lgn7mb2k | gusta-session-start-lgn7mb2k-404bf6a4 | e0c644ec3bec | 2026-12-25T19:08Z |
| T035 | lgn7mb2k | gusta-session-start-lgn7mb2k-404bf6a4 | 33184104b813 | 2026-12-25T19:13Z |
| T036 | lgn7mb2k | gusta-session-start-lgn7mb2k-404bf6a4 | 93004fd4e78a | 2026-12-25T19:16Z |
| T034 | lgn7mb2k | gusta-session-start-lgn7mb2k-404bf6a4 | 4f36717c86fe | 2026-12-25T19:18Z |
| T037 | lgn7mb2k | gusta-session-start-lgn7mb2k-404bf6a4 | 8d0df9bdfe6e | 2026-12-25T20:56Z |
| T038 | lgn7mb2k | gusta-session-start-lgn7mb2k-404bf6a4 | d6c7fb299964 | 2026-12-25T20:59Z |
| T039 | lgn7mb2k | gusta-session-start-lgn7mb2k-404bf6a4 | 87c13eb53eab | 2026-12-25T21:01Z |

## log
- 261225 gusta-update-ssot AUTH DESIGN start
- 261225 T039 done
- 261225 T038 done
- 261225 T037 done
- 261225 WALK r5 → T037 (join a saved walk with its unfinished copy)
- 261225 gusta-update-ssot WALK start
- 261225 owner: one more fix round for the T033 review finding (finishAgain.ts:13), land once approved
- 261225 T034 done
- 261225 T036 done
- 261225 T035 done
- 261225 gusta-update-ssot WALK r3: WALK-8 finish with unreadable profile / finish again (implemented in T035)
- 261225 T033 done
- 261225 T032 done
- 261225 T031 done
- 261225 T030 done
- 261225 gusta-create-task T030 T031 T032 T033 T034 from VISION@2 ARCH@4 DESIGN@3 WALK@2 DOG@2 MOTIVE@2 AUTH@1
- 261225 gusta-update-ssot VISION ARCH DESIGN DOG WALK MOTIVE + gusta-create-ssot AUTH start
- 261225 T022 done
- 261225 T021 done
- 261225 T009 done
