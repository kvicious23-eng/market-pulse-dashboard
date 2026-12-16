# Market Pulse Dashboard

내부/브랜드별 쿠팡 가격·지정 로켓배송 경쟁모델·Supplier Hub 재고/출고 모니터링 및 Redwolf 소비자 카탈로그 운영 저장소입니다.

## 최신 문서 및 작업 시작

| 문서 | 읽는 목적 |
|---|---|
| [PROJECT_RULES.md](PROJECT_RULES.md) | 현재 유효한 정책·계산·수집/복구/배포·오류 보고 규칙 |
| [CURRENT_STATE.md](CURRENT_STATE.md) | 실제 버전·예약·최신 정상 관측·미해결 장애 |
| [CHANGELOG.md](CHANGELOG.md) | 버전/규칙의 전체 커밋 이력과 변경 |
| [INCIDENT_HISTORY.md](INCIDENT_HISTORY.md) | 단계별 장애 원인·복구·검증 및 증거 |
| [QA_CHECKLIST.md](QA_CHECKLIST.md) | 변경 전후 필수 안전 경계·검사 |
| [PROJECT_RULES_ARCHIVE_20261216.md](PROJECT_RULES_ARCHIVE_20261216.md) | 12/16 이전 전체 규칙 원문, 역사적 참조 전용 |

다른 대화/담당자는 위 현행 문서부터 읽습니다. 과거 날짜·버전이 제목에 붙은 상세 작업 문서 및 과거 원문은 당시 증거입니다. 현재 구현과 충돌하는 과거 규칙을 실행하지 않습니다.

## 현재 운영

| 구분 | 기준 |
|---|---|
| 가격 소스 | Chrome·Edge·Whale 1.9.87; 실제 실행은 각 브라우저별 증거로 확인 |
| Supplier Connector 소스 | 0.1.34; Chrome 우선/Edge 독립 회복 |
| 내 상품 정기 수집 | KST 07·12·15·20시 (Chrome 07/15, Whale 12/20) |
| 경쟁모델 | 07/15시 내 상품 Pages 성공 후 지정 쿠팡 Rocket 모델만, 배송비 컬럼/로직 없음 |
| 업로드 | 검증 완료 즉시; +30분 07:30·12:30·15:30·20:30 예약은 누락 복구 |
| 재고 | 독립 08:00 Chrome, 08:05 유효 CSV/오늘 큐 없으면 Edge, 유효 파일 즉시 게시; 08:31 보조 예약 |
| 확인된 워커 중단 | 원래 기본 자체 재시도 없이 전체 Edge; 저장 오류는 별도 1회 재수집 경계 유지 |
| 전체 Edge 게시 후 | 10분 경과 후 파란 모델만 선별 재수집, 조건부 최대 2회, 원래 기한 유지 |
| 수집/게시 절대 슬롯 상한 | 수집 09:20·14:20·17:20·22:20 / 게시 09:30·14:30·17:30·22:30, 더 이른 최초 2시간과 다음 슬롯 제한 우선 |
| HOST | C:\MarketPulse, 사용자 운영 정책 06:30 자동 부팅 및 23:00 종료 |

실제 가격 계산·주문서/WOW·카드 검증·내 상품 배송비 보존, 오류 격리 및 경쟁 Rocket 배송비 제거 상세는 현행 PROJECT_RULES에 따릅니다. 재고 CSV는 실제 전일 행과 기간 전체 검증이 성공하기 전 분석/배포하지 않습니다.

## 설치·운영 유지보수

정상 PC가 이미 운영 중이라면 설치/리로드/로그아웃을 반복하지 않습니다. 최신 main, 활성 작업·다음 예약, 저장소 잠금, 브라우저 실제 설치·실행 버전을 먼저 확인합니다. 최초 설치에 필요한 INSTALL_WINDOWS_SCANNER.cmd, INSTALL_SUPPLIER_HUB_CONNECTOR.cmd, UPDATE_LOCAL_SCHEDULE.cmd는 현재 코드와 현행 규칙을 검토해 영향 범위에 맞게 사용합니다. 기존 사용자 저장 계정·카탈로그·원본/이력은 보존합니다.

보조 문서: [WINDOWS_LOCAL_SCANNER.md](WINDOWS_LOCAL_SCANNER.md), [CHROME_RECOVERY.md](CHROME_RECOVERY.md), [SUPPLIER_HUB_CONNECTION.md](SUPPLIER_HUB_CONNECTION.md), [SUPPLIER_HUB_STARTUP.md](SUPPLIER_HUB_STARTUP.md). 해당 파일의 과거 상세 설명은 역사적 참조이며 최신 일정/버전/복구 정책은 PROJECT_RULES 및 CURRENT_STATE가 우선입니다.

## 배포와 운영 데이터

- 정본 brand/{slug}/market-data.js + 공유 dist 자산. 내부 GitHub Pages /brand/{slug}/, 외부 https://market-pulse-{slug}.pages.dev/ 독립 브랜드 주소. 기존 통합 외부 프로젝트는 legacy redirect-only, 정기 콘텐츠 배포하지 않음.
- 소비자용 https://redwolfcorp.pages.dev/ : 지정 활성 상품만 공개, 재고·가격 이력·경쟁/비공개 자료 제외. 무료 기본 주소 유지.
- 가격·경쟁·재고 업로드는 공유 저장소 잠금, 실행 ID 및 게시 복구 기록 사용. Git push, CI/Pages 및 실제 독립 사이트 데이터 비교를 별도로 확인. 원본의 회차·기준일을 바꾸지 않음.
- 로컬 근거: reports/scan-watchdog.log, scheduled-upload.log, blue-recovery.log, supplier-daily-upload.log, supplier-inventory-deadline.json, supplier-daily-queue.json, supplier-browser-owner.json, 회차별 competitor-phase와 completion-dispatch 및 브라우저 실제 다운로드 이력. 모든 브리핑은 단계별 결과·시각·오류 코드·검증·실게시·남은 작업을 구분합니다.

## 테스트·변경 완료

[QA_CHECKLIST.md](QA_CHECKLIST.md) 참조. 자동 데이터 커밋과 코드/정책 변경을 구분합니다. 기존 감사 상세는 FINAL_PROCESS_AUDIT_2026-11-03.md, PROCESS_AUDIT_2026-11-04.md, PROCESS_BOUNDARY_AUDIT_2026-11-04.md, PROCESS_AUDIT_2026-11-05.md를 보존합니다. 실행 코드 변경은 관련 현행 규칙/버전/검증/장애 문서 동시 갱신까지 완료 조건입니다.
