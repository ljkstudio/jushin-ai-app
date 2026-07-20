# 주신기업 외장재 미리보기 (PALACIO / JINTAMAX 데모)

기존 건물 사진을 업로드하고 **주신기업 진타맥스(JINTAMAX)** 외장재를 선택하면,
AI(fal.ai · Nano Banana / Gemini 이미지 편집)가 건물 외벽만 해당 외장재로 바꿔
"입혔을 때 어떻게 보일지"를 사실적으로 보여주는 웹앱입니다.

> **현재 범위**: 데모 단계로 진타맥스 재질만 지원합니다.
> (형상: 베이직·도레미·엠·타공 / 색상: Kal Zinc, Super Palcosta, Natural Wood, Terracotta, Prussian Blue)

## 기술 스택

- **Next.js 15** (App Router) + React 19 + TypeScript
- **fal.ai** `@fal-ai/client` — `fal-ai/nano-banana/edit` 엔드포인트로 이미지 편집
- 이미지 처리는 전부 서버 라우트(`app/api/render`)에서 수행 → `FAL_KEY` 미노출

## 실행 방법

1. 의존성 설치
   ```bash
   npm install
   ```
2. 환경변수 설정 — `.env.local.example` 을 복사해 `.env.local` 로 만들고 키 입력
   ```bash
   cp .env.local.example .env.local
   # FAL_KEY=... (https://fal.ai/dashboard/keys 에서 발급)
   ```
3. 개발 서버 실행
   ```bash
   npm run dev
   ```
   → http://localhost:3000

## 사용 흐름

1. 건물 사진 업로드
2. 진타맥스 **형상**(베이직/도레미/엠/타공) 선택
3. **색상** 선택
4. **패널 방향**(가로/세로) 선택
5. "외장재 입혀 보기" → AI 결과 확인 · 저장

## 주요 파일

| 경로 | 역할 |
|------|------|
| `lib/catalog.ts` | 진타맥스 형상·색상 카탈로그 데이터 |
| `lib/fal.ts` | fal.ai 호출 + 외벽 교체 프롬프트 |
| `app/api/render/route.ts` | 렌더 API (서버 전용) |
| `app/page.tsx` | 업로드·선택·결과 UI |
| `design/reference-01.jpg` | PALACIO 최종 UI 디자인 시안 (참고용) |

## 다음 단계 (디자인 시안 기준)

- [ ] PALACIO 라이트 테마 + 4단계 스텝 UI 로 리디자인
- [ ] BEFORE/AFTER 드래그 슬라이더
- [ ] 영역 설정(마스킹) — 적용 부위 지정
- [ ] 예상 적용 면적 계산
- [ ] 시안 저장 / 견적 문의 / 실물 샘플 신청 연동
- [ ] 진타맥스 외 다른 주신기업 외장재 확장

## 데이터 출처

진타맥스 제품 정보: 주신기업(주) — roof114.co.kr
