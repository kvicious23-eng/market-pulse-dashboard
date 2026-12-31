# QA Checklist

Past full record: [docs/archive/20261231/QA_CHECKLIST.md](docs/archive/20261231/QA_CHECKLIST.md).

Operating log canonical source is [CURRENT_STATE.md](CURRENT_STATE.md). Keep only verification procedures and open checks here.

- [ ] Natural proof: 403 Edge handoff
- [ ] Natural proof: 15-minute x3 recovery
- [ ] Natural proof: Supplier owned-tab auto closure in a real morning slot
- [ ] Remote alert delivery path
- [x] Duplicate operating-log heading guard in docs validation (2026-12-31)
- [ ] Log backup 7-day retention final verification (2027-01-03)
- [ ] Natural proof: price owned-window auto closure in a real slot

## Verification procedures (restored verbatim from archive 2026-12-31)

## A. 사전 점검과 안전 경계

- [ ] 요청 범위 및 현행 정책, CURRENT_STATE, CHANGELOG, 관련 INCIDENT를 읽고 사용자 결정/이전 구현을 대조.
- [ ] HOST 연결, KST, 실제 현재 슬롯·가격/경쟁/재고/게시 작업 상태 및 다음 예약 여유 확인. 진행 중이면 변경/재로드 보류. 원격 pending 명령 확인, 중복 발행 금지.
- [ ] 운영 저장소 clean/HEAD/원격 main 일치, 저장소 유지보수 잠금과 해당 작업 mutex 확인. 격리 worktree에 수정·회귀 검증, 운영 폴더에 미검증 변경 남기지 않음.
- [ ] 코드/설정 변경 범위와 변경 전 가격·카탈로그·SKU·재고·가격 및 경쟁 이력·공개 파일의 보존 계획 기록. 정상 로직을 변경하지 않는 작업은 해당 파일 Git blob/hash로 보존 검증.
- [ ] 로그인·정보 수집은 승인된 공식 화면과 기존 인증 보호만 사용. 추가 인증/실제 주문/결제/보안 정책 우회 금지. 민감 정보/원본 CSV 노출 금지.

## B. 영향 범위별 기존 회귀 검사 (실제 파일)

| 변경 영역 | 대표 검사 파일 (scripts/)과 확인할 경계 |
|---|---|
| 가격·금액·WOW·카드 | test-discount-rules.mjs, test-product-page-price.mjs/.ps1, test-price-sources.mjs, test-card-iframe.mjs, test-card-click-layout.mjs, test-card-row-target.mjs, test-checkout-navigation.mjs, test-single-pass.mjs |
| 예약·기본 Chrome/Whale·Edge 복구 | test-local-schedule.ps1, test-schedule-transition.mjs/.ps1, test-common-primary.mjs/.ps1, test-primary-supervisor.mjs, test-worker-lifecycle.mjs, test-whale-noon.mjs/.ps1, test-whale-evening.mjs, test-access-stop.ps1, test-scan-recovery.mjs/.ps1, test-model-edge.mjs/.ps1, test-save-recovery.mjs |
| 카탈로그/상품/브랜드 | test-options-save-flow.mjs, test-competitor-catalog-save.mjs, test-brand-lifecycle.ps1, test-archived-brand.mjs, test-canonical-routes.mjs |
| 지정 경쟁모델 | test-competitor-worker.mjs, test-competitor-policy.mjs, test-competitor-phase.ps1, test-competitor-history.mjs, test-competitor-shipping.mjs, test-competitor-import.ps1, test-competitor-publication.ps1 |
| Supplier 인증/CSV/Native/큐/집계 | test-supplier-auth.mjs, test-supplier-premium.mjs, test-supplier-popups.mjs, test-supplier-csv.mjs, test-supplier-daily.mjs/.ps1, test-supplier-batch-retry.ps1, test-supplier-edge-launch.ps1, test-supplier-native.ps1, test-supplier-metrics.ps1, test-supplier-metrics-ui.mjs |
| 게시/이력/Cloudflare/Redwolf | test-git-diagnostics.ps1 (안전 오류 구문·민감정보 제외·정상 predicate·원래 실패 보존), test-publication-flow.ps1, test-price-publication.ps1, test-completion-state.mjs, test-completion-upload.ps1, test-upload-timeout.ps1, test-history-corrections.ps1, test-history-export.mjs, test-public-dashboard.mjs, test-brand-public-sites.mjs, test-legacy-retirement.mjs, test-redwolf-public.mjs |
| 공통 | test-line-endings.mjs, Ubuntu/Windows CI, PowerShell 5.1 구문/BOM과 해당 workflow 테스트 |

표는 대표 파일이다. 변경 시 실제 의존성, 현재 workflow의 전체 검사와 필요한 추가 회귀를 확인한다. 실제 로그인/다운로드/결제 또는 운영 게시가 필요한 검사와 격리/모의 검사는 분리한다. 검증만 할 때에는 실제 운영 데이터를 바꾸거나 임의 차단을 만들지 않는다.

## C. 게시·실운영 완료 조건

- [ ] diff 검토 및 git diff --check; 수집/가격/카드/쿠폰/SRP/재고와 이력 보존 검증, 영향 변경 테스트 결과 기록. 버전은 해당 실제 manifest와 동기화.
- [ ] 변경과 PROJECT_RULES/CURRENT_STATE/CHANGELOG/관련 INCIDENT/QA를 동시에 갱신. 기존 원문/이력 보존, 과거 규칙이 현재 지시처럼 남지 않게 검토. 코드/문서만의 수정에 무관한 가격 버전 증가 금지.
- [ ] 커밋·push, 원격 main 및 HOST 소스 일치, GitHub 검사/배포 결과 구분. 경쟁/재고 후속 데이터 커밋과 충돌하지 않음 확인.
- [ ] 가격 확장 변경이면 Chrome·Edge·Whale 각각 최신 등록/활성 워커 버전, 별도 nonce/권한·요청 정책·목록 대조. Supplier 변경이면 Chrome/Edge 별도 native transport/실행 버전/알람 확인. 단순 문서 변경은 재로드/로그아웃/재수집 불필요.
- [ ] 실제 자연회차의 시작/완료/목록/브라우저/버전/무결성/정상 모델과 오류 모델을 검증. 가격은 실제 GitHub Pages/독립 Cloudflare 대상 핵심 필드·이력; Redwolf는 허용 공개자료/가격/카운터 동작을 읽기 전용 또는 별도 지정 테스트로 검증. CI 성공이 실운영 성공은 아니다.
- [ ] Supplier는 브라우저별 로그인(실제 공식 업무 화면), 요청 유일성, 파일 다운로드 완료, 실제 날짜 범위/SHA 필요 시, 전일 행 포함, 당월 날짜/열/수량/SKU·센터 중복 검증, 기존 재고 및 정상 가격 보존, 큐/push/실제 대시보드 기준일을 개별 점검. 오래된 CSV를 강제 게시하지 않는다.

## D. 오류 브리핑 표준

| 단계 | 확인할 실증 | 결과 상태 |
|---|---|---|
| 기본 브라우저 | 접속, 인증, 업무 페이지, 작업/요청, 실제 다운로드 | 성공 / 실패 / 미실행 / 진행 중 / 미확인 |
| 복구 브라우저 | 인계 시각/소유권, 접속/인증/업무 페이지, 요청/다운로드 | 동일 |
| 데이터 | 파일명, 완료 시각, 실제 기준일, 이전과 일치/불일치, 검증 이유 | 동일 |
| 분석/게시 | 수집/분석, 큐, GitHub push와 실제 웹 게시 대조, 마지막 정상 기준일 | 동일 |
| Git 오류 | 진단 ID·실패 명령/단계·종료 코드·관측 안전 구문/분류·KST/회차, 동일 원본 재시도 및 push/실제 게시 영수증 | 동일; 분류는 근본 원인 확정 아님 |
| 원인·보호 | 직접/근본 원인, 내외부 요인, 정상 보호/남은 리스크 | 증거/추정/미확인 명시 |

값은 근거로 채우며 빈 기록을 성공이나 실패로 단정하지 않는다. 실패한 하위 단계가 다른 단계의 성공을 취소하지 않는다. 소스/설치/회귀/실제 자연회차 성공을 분리한다.
