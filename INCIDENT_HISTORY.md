# Market Pulse — 장애·복구 기록 (INCIDENT_HISTORY)

현행 규칙은 [PROJECT_RULES.md](PROJECT_RULES.md), 현재 운영 상태는 [CURRENT_STATE.md](CURRENT_STATE.md). 날짜별 장애는 그 시점의 사실·검증 범위만 기록하며 과거 사건을 현재 상태로 읽지 않는다. 이전 전체 원문 및 상세 기록은 [PROJECT_RULES_ARCHIVE_20261216.md](PROJECT_RULES_ARCHIVE_20261216.md), 변경 커밋은 [CHANGELOG.md](CHANGELOG.md)에 보존했다.

## 2026-12-17 — 오전 가격 Git 업로드 오류, 정상 자동복구 (12/18 진단 보완)
- HOST reports/scheduled-upload.log: 07:13:26.6823224 KST 처음 업로드 실패, Git operation failed (exit 1). 기존 공통 Git 실행기가 stderr를 반환했지만 import-extension-results.ps1 상위 함수가 종료 코드만 예외에 넣어 정확한 실패 명령/세부 원인 확인 불가. 이는 Chrome 가격수집 오류와 구분한다.
- 07:30:06 예약 업로드 재시작, 07:30:38 가격 커밋 74f8de3, 07:30:45 업로드 완료. 07:41:08 경쟁 커밋 bef2cdb. 이전 정상 수집 결과 재사용 경로 유지. 당시 정확한 실패 원인은 사후 추측하지 않는다.
- 12/18 사용자 요청으로 공통 Git 진단(실패 명령·종료/단계·안전 오류 구문·회차·시간·고유 ID)을 보완하고 기존 자동복구 및 중복 방지 정책은 유지한다. 상세 운영 규칙은 PROJECT_RULES.md 10~11절, 모의/실제 격리 테스트는 QA_CHECKLIST.md. 새로운 자연 장애가 발생하기 전 실제 장애 로그 생성/복구를 성공으로 간주하지 않는다.

## 2026-12-16 — Chrome 인증 보호 차단 + 외부 최신 CSV 미제공

| 단계 | KST 시각 | 확인 결과 |
|---|---|---|
| Chrome 공식 접속/인증 경로 | 08:01:05 | dashboard/KR → 공식 SSO → xauth |
| Chrome 로그인 | 08:01:06 | stopped / retry_blocked_until_credentials_updated |
| Chrome 당일 CSV | — | 미실행, 당일 다운로드 이력 없음 |
| Deadline | 08:05:02 | publication_failed / validated_csv_missing, Edge 인계 |
| Edge 공식 인증 시작 | 08:05:10 | EdgeDaily browser history |
| Edge 로그인·대시보드 | 08:05:13 | 성공 |
| Edge 프리미엄 데이터 | 08:05:15 | /rpd/web-v2/basic/rocket 진입 |
| Edge 다운로드 | 08:05:20~21 | 완료, ID 53, 175,956 bytes |
| 파일 검증 | 오전 직접 확인 | 파일명 basic_operation_rocket_2026120120261215.csv, 실제 12/01~12/14 |
| 데이터 중복 확인 | 오전 직접 확인 | 전날 파일과 SHA-256 동일 (F55DA2753C8C489CC49216138228C5219525D494EA81320E0C23C025A0CE800A) |
| 신규 재고 분석/게시 | 미실행/미완료 | 전일 12/15 누락으로 보호 차단, 마지막 정상 자료 12/14 유지 |
| Chrome 진단 | 10:28:49 | 0.1.34, nativeStatus ok/configured, login_failed / retry_blocked_until_credentials_updated |
| 실제 게시 원본 확인 | 오전 | 내부 4 + Cloudflare 4, 전일 누락 상태에서 저장 기준일 12/14 일치, 가격 회차 별도로 정상 |

**직접 원인:** Chrome의 로컬 인증 재시도 보호; Edge는 로그인과 파일 수령 성공이나 최신 전일 데이터가 파일 안에 없다. **근본 원인:** 쿠팡 전산 배치 지연 사례가 있다는 사용자 정보와 실제 구데이터 파일은 확인; 쿠팡 내부 원인 자체는 미검증. Chrome 자격증명 오류라고 단정하지 않는다. Edge watchOnly/blocked는 사후 상태이며 인증/다운로드 실패 증거가 아니다.

**복구:** 자동 인계 및 오래된 데이터 배포 차단 정상, 최신 재고 배포 미완료. 검증된 12/15 데이터 파일 필요. Chrome 보호 우회 금지 및 공식 승인된 인증 복구 별도. 본 문서 정비에서 운영 변경이나 실제 재시도 없음.

근거: reports/supplier-inventory-deadline.json, reports/supplier-daily-queue.json, reports/supplier-browser-owner.json, 브라우저별 방문·다운로드 이력, CSV 실제 날짜와 해시, 브랜드 market-data.js 실제 응답과 정본 비교. 관련 사용자 승인 브리핑 기준: c8cc4a5.

## 2026-12-09 — Supplier Hub Edge Native Host 실행 및 CSV 최신성 복구

- Chrome 인증 실패/재시도 보호, Edge의 Native Host 실행 오류 및 과거 CSV(12/7까지만 포함) 문제를 별개로 진단했다. Edge가 설치된 것만으로 Native Host 호환성을 판단하지 않았다.
- Chrome Native Host 상태 정상, Edge 전용 실행 환경의 프로세스 ComSpec 누락 확인. 정상 System32 cmd.exe를 프로세스 로컬로 설정한 전용 Edge 재시작으로 통신 복구(보안 정책/시스템 환경변수 변경 없음).
- 실제 Edge 인증 18:11:58; 공식 export request ID 3120817 18:14:36, CSV 97,258 bytes 18:14:42 수령; 실제 기준일 12/08 및 월 기간 검증 성공. 18:15:45 Git push f80b9f9, 18:22:09 내부·외부 8곳 supplierMetrics 일치 확인.
- 0.1.33 인증 진단/프리미엄 준비 구분: 315be6d; 0.1.34 전용 Edge ComSpec/Native 오류 분류 및 클릭 준비 확인: 346753d. Chrome의 native 연결 정상과 Chrome 로그인 보호 차단은 별개였다. 다음 자연 회차는 따로 확인.
- 역사적 상세는 archive 1330~1335행 및 reports/supplier-20261209-inventory-site-verification.json(로컬), 두 커밋의 회귀 테스트. 08:05 마감 실패 기록은 소급 제거하지 않음.

## 2026-12-10 — 경쟁 Rocket 모델 배송비 제거 (가격 로직 보존 검증)

- 사용자 지정 Rocket 경쟁만 조사하며 배송비 항목은 불필요하다는 결정. 1.9.87 d22dfc0으로 경쟁 수집/계산/표시/히스토리/Excel 배송비 제거, 내 상품 배송비·카드/쿠폰/가격 계산은 보존.
- 205개 과거 경쟁 이력 schema 2→3(17→16 필드, 배송비 0 또는 null), 해당 모델 기록만 변환. 비정상/유료 데이터는 안전 게이트. 과거 원본 백업과 275개 0원 조건 차등가격 동일 검증 당시 기록, 14 JS 및 7 PS 회귀 성공 당시 기록. 7332c54로 HTML 캐시 키 동기화.
- 12/16 07시 실측 가격/경쟁 수집·게시 및 핵심 필드 8사이트 일치로 이후 자연 운영을 확인. 자료의 모든 과거 자연 회차가 검증된 것으로 확장하지 않는다.

## 2026-12-01~05 — 재고 마감 및 복구, 소비자 대시보드, 정렬

- 12/1 0.1.26~0.1.30: 사전 요청 Chrome 오류 인계, 08:05 검증 CSV 미확보 마감, Edge 자체 공식 인증, 예약/큐 경합 제어 및 즉시 게시 정책을 강화. 공식 인증과 요청 중복 방지는 유지. 12/2 6271791로 브라우저 담당 상태를 reports 경로에 정리.
- 12/4 0.1.31~0.1.32: 한국어 페이지 전환 및 같은 파일명 유일 요청 ID/시각 대조, 공식 dashboard/KR 시작 경로. 기존 게시 신원과 새로운 카탈로그의 충돌 방지 개선(5b992e9).
- Redwolf 소비자 페이지와 D1 집계/검증 가격, 사양·닉네임·모델명 정책 변경은 가격 확장 1.9.80~1.9.86과 별도 화면 커밋에 기록. 12/4~5 내부 및 외부 일일 판매량 정렬 대응(9100486, 29f0147). 변경 내역과 검증 범위는 CHANGELOG.

## 2026-11-24 — Pages 배포 시작 단계/접근 진단

- 20시 업로드 및 artifact 사전 조회 성공에도 배포 시작에서 같은 파일 미발견, 후속 Cloudflare 건너뜀. GitHub 내부 원인 미확인. 1650f19 시작 재시도 및 7601fde 문서 보완: 고유 artifact ID·최대 8회 조회, 시작 오류 시 10초 및 20초 뒤 재시도. 원래 실행 성공/공개 4곳 검증 당시 기록과 모의 재시도 테스트 구분.
- 11/24 15시 Chrome 접근 제한과 20시 Whale 프로세스 소실 후 Edge 전체 15개 수집 성공, 28f8021 접근 관측 복원·회차 진단 정리. Whale 종료 원인에 대한 OS 이벤트는 미확인.
- 11/23 a06d191은 가격 업로드 전에 기존 재고를 보존하고 Pages artifact 준비 대기를 넣음. 저장 자료 보존과 화면 최신성 판정은 별개다.

## 2026-11-10 및 11-09 — Supplier 즉시 게시·구형 공개 경로 종료·팝업/카드 위치

- 11/10 90adc62 유효 Supplier 재고 대기 없는 즉시 게시, 08cbb24 직전 가격 관측시각 배치, e01c78f 독립 브랜드 Cloudflare 게시로 전환(구형 통합 콘텐츠 정기 게시 폐기), 관련 문서의 최신 요약/경로 누락을 12/16 정비에서 명시.
- 11/9 0.1.25 (749a59e): 공식 탭/공지 닫기 및 기존 인증 검증 개선. 과거 오류 tab_open/operation_failed와 당시 팝업의 인과관계 증거는 없음.
- 11/9 1.9.78 (c3fa6b4): HP 15-GB0139AX 카드 ⓘ Y824, 이후 주문서 높이822 관측; 실제 클릭 순간 viewport 미기록이므로 원인 확정하지 않음. 최신 좌표 재측정/안정성 검사.
- 11/16 상품페이지 기준 finalPrice 및 조건부 WOW 처리(8a7c1da, 0a62da6); 11/20 복수 카드 중 최대 할인액(d59f5ec). 가격 산식 변경 이력임, 기존 과거 이력을 소급 재계산하지 않음.

## 더 이전 장애 원문 위치

| 이력 범위 | 세부 증거 원문 |
|---|---|
| 11/3~5 통합 기본/워커/시간 마감/게시·카탈로그 경합/경쟁 phase | FINAL_PROCESS_AUDIT_2026-11-03.md, UNIFIED_PROCESS_REAUDIT_1.9.64.md, PROCESS_AUDIT_2026-11-04.md, PROCESS_BOUNDARY_AUDIT_2026-11-04.md, PROCESS_AUDIT_2026-11-05.md 및 archive 111~317행 |
| 10/28~30 파란 모델 2회·HTTP403·회차 보호 | archive 297~417행 |
| 10/7~27 Supplier 연결/CSV/시각·Commander·Whale 시작/회복 | archive 648~710행, 812~1248행 |
| 9/16~10/6 가격 근거·품절 및 잘못된 가격/이력 correction·파일/배포·수집 검증 | archive 454~762행 및 Git 이력 |

상세 증거와 실패 주입/격리/실운영 범위가 다르므로 원문의 당시 날짜를 보존한다.
