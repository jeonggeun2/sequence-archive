# 🎬 Opening Sequence Archive

THE FROM 오프닝/타이틀 시퀀스 아카이브 — Notion 연동 갤러리

## 배포 방법 (Netlify)

### 1단계 — Notion Integration 연결
1. 노션에서 `🎬 오프닝/타이틀 시퀀스 아카이브` DB 페이지 열기
2. 우측 상단 `···` → **Connections** → Integration 검색 후 연결

### 2단계 — GitHub 업로드
1. github.com 에서 새 Repository 생성
2. 이 폴더 전체를 업로드

### 3단계 — Netlify 배포
1. netlify.com 가입 후 **Add new site → Import from Git**
2. GitHub Repository 선택
3. **Site settings → Environment variables** 에서 아래 두 값 입력:
   - `NOTION_TOKEN` = ntn_21350127468y... (발급받은 토큰)
   - `DATABASE_ID` = 3ef5de9d05024962b0985d744ddd6833
4. Deploy 클릭

## 주의사항
- `.env.example` 파일을 `.env` 로 복사 후 실제 값 입력 (로컬 테스트용)
- `NOTION_TOKEN` 은 절대 GitHub에 직접 올리지 마세요
