# 벨류업컨설팅 (homepage_5) — 전체화면 사진 슬라이드 버전

화면 전체(100vh)를 채우는 풀스크린 사진 슬라이드로 **벨류업컨설팅**의 핵심 가치와 교육 영역을 소개하는 버전입니다. `homepage_4`의 모든 콘텐츠(교육 현장 사진, 새소식, 공공기관 2줄 로고 슬라이드, `records.json` 및 `?admin=1` 관리자 모드)를 그대로 포함합니다.

## 주요 특징
- **전체화면(100vh) 사진 슬라이드**: 4개의 현장 사진이 부드러운 줌 효과와 함께 전환되며, 하단 4단 탭·좌우 화살표·재생/일시정지·키보드 방향키·모바일 스와이프 지원
- **투명 오버레이 → 스크롤 화이트 헤더**: 첫 화면에서는 사진 위에 투명하게 얹히고, 스크롤하면 깔끔한 흰색 헤더로 전환
- **관리자 모드 분리**: `cases.html`은 일반 방문자 조회 전용, `cases.html?admin=1`은 이력 직접 입력·업로드·`records.json` 저장 지원

## 로컬 실행 방법 (PowerShell)
```powershell
cd "c:\work AI\public_edu_homepage\homepage_5"
python -m http.server 8084
```
브라우저에서 `http://localhost:8084` 접속 (관리자 이력 편집: `http://localhost:8084/cases.html?admin=1`)
