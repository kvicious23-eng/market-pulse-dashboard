# Market Pulse — 장애·복구 기록 (INCIDENT_HISTORY)

## 2026-12-30 18:30 KST - Supplier 0.1.40 actual operating release (verified)
- User approved immediate release; 18:00 Supplier Batch Retry naturally returned 0; same-day queue published and scheduled own upload completed. HOST/remote clean base d2855b2910d1767d9af3dc01afa2aeb0774f46fc. Exact isolated candidate ccca2fd9c6b45fe5e0395520ba2a2c07a5199027 (7 files); nondeploy diagnostic 52714408669, both Windows and Ubuntu successful, 43/12 listed steps, raw logs require sign-in. Diagnostic workflow explicitly checked out exact candidate SHA.
- Fresh actual prior worker health: Edge 0.1.39 idle 18:21:00 nonce 3b1815db58ca4e02a1cce1a87ba7a127; Chrome 0.1.39 idle 18:21:19 nonce a99178e2303640be9689fcfbc76279c4. Three existing Blue, upload-supervisor and repository mutexes held at 18:23:09; normal remote push and HOST FF completed 18:23:13. 8 task XML hashes and 9 protected brand/history/queue/budget file hashes identical; Blue 18:28 result 0 and next poll 18:29, archive 18:10 result 0. No forced collection, login, republish, browser restart or schedule change.
- Official local maintenance reload and separate actual verify: Chrome manifest/worker 0.1.40 verified idle 18:23:41 nonce 1ea6b804e8374e0c8904dda168fc08ef; Edge manifest/worker 0.1.40 verified idle 18:23:45 nonce 228f2fa6d2ff4880b5bf2d9b7c2eff03. Both Default registrations, original supplier ID djmlkkflbncanonpjhkdhghjmcompjnp and price ID kdamefecpbfjnhlflnophplopmhkkeab, exact original paths, empty disable reasons at 18:24:41. Price remains 1.9.93. Local proof C:\MarketPulse-worktrees\supplier-post-publication-20261230-proof.
- Operating CI run 52720484902 SUCCESS (4m38s), classify 11s, Ubuntu update 29s, Windows 3m58s, Pages deploy 16s, all successful. CF public 52721230493 SUCCESS (51s), publish successful; Redwolf 52721230434 SUCCESS (29s), catalog successful; both workflow_run exact ccca2fd. Prior docs-only d2855b2 run 52712509441 failed Windows CRLF test-price-cooldown-native.mjs annotation; exact cause not proven, Pages skipped; current full Windows CI passed. No stale retry.
- Post-deploy live readback 18:29: all 4 internal and 4 external brand market-data.js HTTP 200 and exact SHA256 match to previously verified unchanged dashboard artifact bytes; Redwolf HTTP 200 LF-normalized exact. git diff 0b384c8..ccca2fd -- brand dist redwolf empty; local receipt release-sites-1829.json (9/9).
- New gate: automatic scheduled CHECK_ALARM authentication skips only on same KST day published queue plus exact recorded successful deployment observation; no added GitHub request from this proof path; missing/unknown/stale/next-day/manual and failure retry behavior preserved. Actual live read-only Get-SupplierPublicationProof at 18:26:58 returned published / deploymentVerified=true / commit 3ed1629a109b90d4ffb28b3de55421704a7fabb5. Natural next-day 08:00 and natural scheduled suppression are not yet certified; observe, never force.
- Edge developer-mode permanent solution DEFERRED by user; no policy/store/security changes. MP-owned browser auto-closure separate approved design fixture 66/66, runtime integration not applied; next 20:35 safety follow-up preserved. Natural price 403 handoff and 15min x3 recovery remain unproven. 20:00 slot, existing 21:50 archive verification, and 22:30 hard stop preserved.

## 2026-12-30 16:18 KST - Stage 3 conditional release candidate, not yet deployed
- User approved shared Retry-After cooldown integration. PR.md records current status and QA_STAGE3_SHARED_COOLDOWN_20261230.md records actual browser probe evidence.
- Production base f64ec2a723e92cd2fdb81b9acb75df56ced21bc2, 15:00 own and competitor publications terminal, 8 task definitions and protected file hashes captured. Prior candidate c65956f exact diagnostic CI 52680805624 Windows43/43 and Ubuntu12/12 successful; latest-base exact CI required.
- Price 1.9.93 candidate; production 1.9.91 and Supplier 0.1.39 until actual verified registration. No live native registration or operational deployment yet. No claim of natural 403 or recovery success.
- Further approved work: MP-owned window lifecycle and stop redundant Supplier logins after verified same-day inventory deployment; separate changes and CI, not included in this candidate.



## 2026-12-28 — Stage 3 isolated integration (approved; not deployed)
- Approval: 2026-12-28, isolated integration/testing only; no operating main merge, push, deployment, browser reload, scheduler, catalog, identifiers, data or queue/budget modification. HOST startup 22:14 KST; local/remote clean main base 90b431368a6e01084ea1a12a014a8aa1ab4f8713; prior stage 3 source 3d4f6c7 was not applied directly. New worktree structural-integration-20261228 and branch audit/structural-integration-20261228; three functional commits separately cherry-picked fd22b3b, 682abae, 5123f4f, no conflicts; updated docs here, not on main.
- Exact active data: Acer 9, Godox 3, HP 3, Lenovo archived 0 (catalog 16 total / 15 enabled); HP has four configured competitors, 15:00 commit 3dfe7af verified three, BB1422SS-N identifier mismatch excluded; 20:00 snapshot has four scheduled-reference entries, not four fresh verified prices. Existing tracked brand data and history are unchanged; price history 5625 rows, archived 83N30046KR 354 retained. Current 15-target own and competitor data delta proof from natural commits 90b4313/77f960d/3dfe7af passes; Lenovo archive transition 360bfb9 requires full validation by design; older Supplier ac9ff01 proof 16 targets passes.
- Pipeline: proof-based data/code classification falls back to complete regression if evidence absent/ambiguous; data-only still strict validator, exact snapshot build and downstream deployment checks. Exact-SHA recovery only for explicit runner startup failure plus narrow hosted-runner transient annotation, no unknown/access/permission/deterministic error, no newer SHA, no active workflow; at most two retries; fresh remote head recheck immediately before request. API annotation availability and real natural startup retry remain unproved; stale check/deploy cannot be fully atomic.
- Edge 1.9.92 candidate: two confirmed consecutive 403 denials stop; actual attempts distinct from not-attempted, no fabricated price; honor Retry-After within original deadline, persist future timestamp with readback in Edge price extension storage; a later same-profile scan/competitor request before that timestamp visits zero products, no old slot resume. Chrome/Whale have separate storage and cannot be assumed to know the Edge cooldown: cross-browser site-wide cooldown propagation remains open, no access bypass or operating deployment permitted. Complete own access-check gate compares exact identities against the actual enabled target set (not hard-coded 15); 15/16/17 positive and empty/partial/mixed/duplicate/archived/unattempted negative fixtures, skip Edge competition while preserving attempted primary results.
- Stage 3 artifact lineage isolated verifier reads actual internal allowlisted artifact via injected offline fetch (not live Pages), builds external and Redwolf; compares exact source bytes, allowed public projection, history, icons and Redwolf bytes. Direct HOST target tests passed; full exact candidate LF/CRLF/strict data/Windows/Ubuntu CI and no-deploy proof to be recorded separately in QA_STAGE3_INTEGRATION_20261228.md; runner-dependent new fixture not a required operating gate until actual Windows runner success.
- Actual operation remains price 1.9.91 / Supplier 0.1.39. Edge real 403 handoff, 15-minute maximum 3 natural recovery retries, actual CI startup rerun and cross-browser long Retry-After not certified; no forced collection or operating phase 3 application. Separate explicit operating approval required.


## 2026-12-27 21:29 KST — HOST 로그 자동 백업 승인·구현·초기 실증
- 태구님 승인에 따라 C:\MarketPulse-LogArchive(운영 repo 외, HOST only)에 백업 전용 스크립트 Backup-MarketPulseLogs.ps1 SHA256 45173C0434B64A322FA8209F983AA06532B3CEA82FD32415013661E40B41222B 설치. root ACL 상속차단, 운영 계정 및 Administrators 두 ACE FullControl, 외부 전송 없음. 원본 로그/Windows 로그 설정/브라우저 프로필·인증 저장소·CSV 및 정규 데이터/코드 무변경.
- 실제 TaskScheduler/PowerShell Operational EVTX RecordId 범위 증분 및 허용된 reports의 운영 log/receipt JSON 변경분 사본(일일 기준점 포함), 14일 보존(최소 7×24h), 30GiB 경고(강제 조기삭제 없음), 임시 staging→검증/SHA256→atomic batch commit receipt→다음 checkpoint, generation/anchor/gap 및 실패 영수증, source log clear/삭제 금지. 원본 EVTX에 민감 정보 가능: ACL 제한, 외부 전송 금지. HOST off/logoff 때 실제 실행 불가, logon catch-up; 중단 중 원본 순환 유실은 gap으로 보고.
- 최초 실제 batch 20261227T1218593977537Z 21:24:26 committed ok, TaskScheduler IDs1..1550(1550), PowerShell IDs1914380..1924085(9706), 운영 reports226, 전체228 artifact. 최초 commit 후 summary Measure-Object 오류 exit1(원본 batch 손상 없음), 수정 후 복원 크기 제한 오류도 분리 수정. 실제 21:27:28 restore-test 228 artifact SHA 전체 검증 및 두 EVTX/JSON 표본2 격리 복원 PASS(라이브 import 없음); EVTX range/count 일치. 21:27:40 실제 두 번째 증분 status ok, TS1551..1610, PS1924086..1924362, gap=false, 6,430,720 bytes. 최초부터 보존된 현재 채널 이전 기록을 소급 복구하지 않음.
- 신규 Windows task MarketPulse Log Archive(공백 없는 MarketPulse; 기존 Market Pulse* 정규 7개와 구분), 매시 :10/:40 PT30M 무기한, logon +3분, no WakeToRun, StartWhenAvailable, IgnoreNew, least privilege interactive 운영계정, Priority7, PT15M. 최초 12/27 21:40 예정. 등록 XML의 기본 false 속성 생략은 실제 CIM에서 검증, 임시 이름 신규 task는 실행 전 최종 이름으로 교체; 기존 정규 7개 XML SHA 모두 이전/이후 일치. registration-proof.json 및 실제 batch/restore/failure 증거 archive 내부 보관.
- 자연 예약 첫 실행 12/27 21:50, 12/28·29 21:50 24/48h 증가량, 12/30~01/02 이상 점검, 2027/01/03 21:50 168h 연속 보존·복원 최종 검증 예약. 시간 경과만으로 보존 성공 판정 금지, 14일 실제 삭제 정책은 기간 경과 후 검증. 현재 초기 복원/증분 성공, 자연 task/24~48h/7일 실증 대기. 30GiB 경고 및 gap은 확인 즉시 보고, 기존 정규/paused scheduler 변경 없음.

## 2026-12-27 21:13 KST — 단계3 설계 승인 정정·착수 계획 (운영 미적용)
- 태구님 12/27 단계3 구조 변경 설계 승인 확인. 18:35 일회성 운영 적용 승인은 단계1·2만 해당하며, 단계3은 설계 승인 및 격리 구현·CI 완료, 운영 적용은 별도 승인과 안전 게이트 전 미실행. 과거 '승인 전 구현 금지'를 현행 승인 상태로 해석하지 않는다.
- 후보 audit/structural-hardening-20261227 SHA 3d4f6c7a4fd719b34c76b85457b70b329ade86d9: 58ddf59 data gate, e8cb077 CI recovery, 55522b2 Edge 1.9.92, docs. 실제 진단 CI 52076700187 Windows 2022 41/41·Ubuntu 12/12 성공(16:46:45 종료), HOST LF/CRLF 59/59씩·strict data4. QA_STAGE3_CI_52076700187.md 증거는 후보에 별도 보존; public 빌드는 기존 published 내부 입력 사용, 후보 exact end-to-end 공개 체인 미실증. 현재 main/HOST 680e448a7f2bececdd4a7e836b8b488324e6604c(20시 자연 data commit), 공통 base 6c2093f. 원본 후보·helper 보존, 최신 main 기준 별도 통합 후보 필요.
- 착수 제안 KST: 12/28 07/12/15 자연 및 Supplier 08:05/09:00/09:30 관찰; 14:40 Edge 사전점검 예약. 15시 종료 증거 확인(17:45 목표, 진행 중이면 중복 실행 금지), 18:35 이후 Supplier/가격/Blue/복구/게시 유휴 및 안전 시간 확보 시 격리 통합 착수. 순서 (1) data/code gate 및 data/history 16+4 보호 (2) exact SHA CI startup recovery 및 budget/동시성 (3) Edge 1.9.92 명시적 access stop/Retry-After/미시도 evidence 및 Blue/competition gate (4) 장기 Retry-After 회차 간 경계·stale check/deploy race 검토, LF/CRLF/Windows/Ubuntu/strict4와 후보 내부→외부/Redwolf isolated fixture (5) 12/29 이후 목표로 별도 운영 적용 승인 및 worker/natural slot/CI/8사이트 실증. 안전 미확정 시 연기. 이번 정정에서 단계3 코드/예약/브라우저/URL/ID 변경·운영 적용 없음.
- 12/27 20:00:03 및 20:11:24 실제 edge-readiness slot-start/primary-end ready·eligible=1·Default matchingPaths=1·reasons=[]·notification=not-needed. 21:12 실제 read-only eligible=1, Default ID kdamefecpbfjnhlflnophplopmhkkeab, source 1.9.91, developer_mode true. 403 인계/가격 worker fresh 실행 및 원격 알림 도달은 미실증. Chrome 정책상 12/28 07시가 먼저이므로 14:40 읽기 전용 사전점검에서 07/12 영수증까지 대조.
- 로그 백업 후속 설계(21:13 당시 미구현; 상단 실제 구현 참조): HOST 내부 repo 외 C:\MarketPulse-LogArchive, TaskScheduler/PowerShell Operational EVTX 및 지정 Market Pulse 운영 logs/receipts 30분 단위 증분·일자 archive(최소 7×24h, 기본 14일). 원본 clear/삭제 없음. RecordId/세대·gap 검출, 임시 파일→검증/SHA256→atomic rename→checkpoint, 재시작 재확인/중복방지, ACL 제한, 비밀/전체 프로필/CSV 제외, 외부 전송 없음. 독립 job/적은 I/O, 실패·누락 경고와 7일 이하 강제 삭제 금지. 21:12 TaskScheduler 1.07MiB/64MiB, PowerShell 174.07MiB/256MiB(약 4시간), reports flat 19.99MiB, C 여유 약 278GiB. 순환 로그만으로 7일 보존 보장 불가. 30GiB 경고 기준 제안; 24~48h 증가량 및 실제 복원 검증, 7일 지속 후 판정. 별도 승인 후 구현/backup task 추가, 기존 예약 유지.

## 2026-12-27 18:49 KST — 게시 연쇄 1·2단계 실제 운영 반영 및 검증
- 태구님 승인 범위: 게시 연쇄 1·2단계만. 운영 base 7ab13f411ec51e749c3b705692b655617560e99f에서 exact 후보 6c2093f325e896276cd148d12b35111f009a96ea 정상 FF push 및 HOST FF 완료(18:42 KST), 진단 workflow 제외. 3단계 구조 후보 미적용. 아래 16:13 항목은 당시 격리·미반영 상태의 역사 기록이며 현재 운영 버전은 가격 1.9.91(불변), Supplier 0.1.39이다.
- 적용 전 게이트: 진단 CI 52073769457 (Windows 2022/Ubuntu exact 후보 checkout 성공, 운영 배포 없음); HOST JS LF/CRLF 각각 57/57, strict data 4, PS parser/BOM, 실제 full direct fixture PID22636 28/28 exit0, parameterized PID24096 5/5 exit0. 15시 own upload 17:00:41 exit1 / budget failed(ownAttemptCount1, deadline 17:30, exhaustion 아님), Edge monitor-timeout / 경쟁 미개시 / 신규 가격 게시 없음. 18:00:03 Supplier Batch 자연 회차 current_day_csv_already_queued skip, exit0, day 12/27 queue published. 운영 작업 유휴 및 Blue/UploadSupervisor/Repository mutex 모두 획득 후 진행.
- 현장 worker 증거: Edge/Chrome Default 기존 0.1.38 fresh verify 각각 18:41:49.151/49.908 KST, busyReasons=[], watchProbeStatus=idle, pending=false, daily/session alarms 일치. Chrome reload receipt 18:42:11.181 / 새 0.1.39 worker+manifest fresh verify 18:42:29.811; Edge reload 18:42:32.700 / 새 0.1.39 fresh verify 18:42:51.247. nonce·시각·mode·version·실제 worker·유휴·알람 검증 모두 통과. 사전검사 환경변수 ProgramFiles(x86) 공란으로 실행경로 확인 중단(변경·영수증 요청 없음); 실행 중인 표준 Edge 실제 경로 확인 후 안전 게이트 재확인. Edge 가격 등록은 사용자 수동 복원 후 eligible 1, 자동 설치/프로필/정책 변경 없음.
- 예약: 18:43:01 KST Supplier Batch Retry에 2026-12-28부터 매일 09:00/09:30 +09:00 두 calendar trigger만 추가. 실제 XML 5개 KST(09:00,09:30,11:00,14:00,18:00); 추가 노드를 제거한 XML은 이전 전체와 정확히 동일, 다른 6개 정규 task XML 동일 SHA256. 카탈로그 Chrome/Edge/Whale 3개, 가격 manifest, 기존 budget/queue/journal/receipt/competition phase 및 transaction 부재 등 보호 파일 pre/post SHA 일치. 20시 정규 예약 및 paused tasks 보호. 새 조건부 probe는 유효 D-2·소유권/중복 방지·새 download ID 증거가 있는 경우만, 정상 queue/state는 추가 probe 0.
- 운영 CI 52089689417 exact code SHA: Windows 41/41 success (LF/CRLF, Windows PS5.1 parser/BOM), Ubuntu update 12/15 success(3개 scan/commit 의도적으로 skip), Pages deploy 13/18 success(5개 불필요한 재시도/실패 gate skip), 실제 내부 게시 및 운영 파일 제외 verify success, 18:46:15 완료. CF4 publish 52090165233 14/15 success(legacy 변경 skip), 18:47:08 완료. Redwolf catalog 52090165228 9/10 success(수동 gate skip), 18:46:42 완료. Jobs API 일시 구버전 응답은 동일 run attempt 1 조회로 종결 증거 확인; 403/429 미관측. 운영 데이터 강제 수집·재게시 요청 없음.
- 18:48:32 실제 readback: Acer/Godox/HP/Lenovo 내부4·외부4 HTTP200, 각각 HOST 원본 및 승인 projection의 JSON 전체 SHA256 8/8 일치, 배포 app.js 내부1+외부4 일치, Redwolf 4상품 HTML exact(views 활성) 일치. 기존 정상 게시 데이터를 보존한 코드 배포이며, 15시 자체/경쟁 0건 실패 회차를 정상 수집으로 소급 표시하지 않는다.
- 현장 로그 설정 읽기 확인: TaskScheduler Operational enabled=true 64MiB(67108864), PowerShell Operational enabled=true 256MiB(268435456), circular 보존 모드. 사용자가 실행한 설정이며 이전 미기록 이벤트를 복원하지 않는다. 12/26 조기종료/재시작 실패와 HTTP403 및 Edge 등록 변동의 근본 원인, BB1422SS-N IID 변동 원인 미확정.
- 남은 실제 검증: 20시 이후 정규 자체 가격/경쟁 natural slot, Edge readiness 장애 시 사용자에게 실제 알림 도달(현재 Windows local dispatch receipt만), Monitor no-verified 파싱/실제 알림, 08:05 D-2 deadline 및 09:00/09:30 조건부 자연 retry(새 다운로드/queue/게시), 실제 Windows startup retry. 전량 access-check 경쟁 생략은 현 1·2단계에 미포함; 별도 구조 방침 승인·실증 필요. 403 서버 원인 및 IID redirect/페이지 옵션 이동 단정 금지.
- 실제 증거(로컬 ignored reports): publishing-hardening-20261227-actual.json(사전검사 중단), publishing-hardening-20261227-actual-final.json(운영 FF/6 receipts/XML 및 보호 해시), publishing-hardening-20261227-ci-actual.json(일시 구버전 jobs 증거), publishing-hardening-20261227-ci-final.json(종결), publishing-hardening-20261227-sites-actual.json(8/8+asset+Redwolf SHA). 이 문서 반영은 검증된 code SHA의 감사 기록만 변경하며, PROJECT_RULES.md 변경의 기존 정상 CI 자동 트리거는 별도로 관찰한다.

## 2026-12-27 16:13 KST — 게시 연쇄 보강 후보 (운영 미반영)
- 15:00 Chrome 1.9.91 run 870af96f4bcf4c82bb83a4fdc32c29be, first PHN16S-I51-7496 canonical PID9856286121/IID29521176610/VID96427899151 HTTP403 15:00:05.860 + Access Denied, redirect 없음; 1/16 시도, 15개 미시도. 15:00:03 eligible 1, 15:00:17.810 Edge 인계 실행; Edge 15:40:19 timeout, 완료 JSON/worker acceptance 없음. 15:43:50 eligible 0, Default 등록 path 없음/disableReasons 16777216, Secure Preferences 수정 15:00:44.616. HTTP403 및 등록 변동의 근본 원인 미확정. 15:30:04 실제 worker 시작, 16:03 예산 running/ownAttemptCount1/마감17:30. 경쟁 미개시, 새 data commit/CI/게시 미실행. 12/26 noon/evening scheduled-upload worker started 로그 없음; TaskScheduler Operational 로그 비활성, PowerShell Operational 보존 증거 없음. RestartCount3/PT15M/PT2H/IgnoreNew 실측 일치, 과거 조기종료 원인 및 자연 retry 실증 미확정.
- 격리 branch audit/publishing-hardening-20261227, base 7ab13f411ec51e749c3b705692b655617560e99f. a34f85c: Edge 사전/primary 종료/post-launch 30초 관측 및 슬롯별 중복방지 영수증, 읽기 전용 profile 사유, Windows 로컬 경고 dispatch (표시 receipt 아님). eligibility 판정·타임아웃·자동 설치 금지 그대로. 주기 verify=1 요청/브라우저 개방 미추가 (운영 업무·수집 충돌 및 사용자 수동 정책).
- eef2a70: Supplier 0.1.39 후보 09:00/09:30 및 기존 11/14/18 KST 10분 창. 원본 유효 D-2 증거+소유권+동시 실행+신선한 새 download ID 검증 유지, 미확정 이전 요청은 다음 probe 차단. 08:05 deadline에서 당시 구조 검증된 D-2 파일 증거 있으면 csv_previous_day_missing, 없으면 validated_csv_missing; deadline 관찰만으로 grant/queue 생성 금지. 최대 조건부 probe +2/day, 유효 queue/state에서는 0 추가. 운영 task/브라우저 미변경, 실제 양측 유휴/새 worker 검증 후에만 예약 변경.
- 2d3f206: partialCount>0 && verified=0만 no-verified/검증 0건 표시, 정상 전량 품절 success 유지, 숫자 원문 prefix 보존 + 검증가 없음 suffix, warning; Blue/게시/가격 이력/경쟁 gate 그대로. Monitor 자체 파싱과 알림 실증 별도. 전량 access-check 시 경쟁 생략 정책은 추가 승인 전 금지.
- 97b9239: GitHub job timeout update30 / windows25 / deploy40분, Windows HOST 약7.3분, 평상시 push-to-live 5~8분, Pages 최대3 deploy 시도/guard/readback 여유. 기존 조건과 gate 및 CF/Redwolf 제한 그대로.
- HOST 직접 격리 테스트: Edge profile, common-primary 20개 slot/mode 조합, Supplier JS/native batch retry/08:05 D-2/기존 deadline, product-page/zero-verification, dashboard UI PASS. 운영 scheduler/principal/카탈로그/가격·Supplier 데이터 및 원본 예약·queue·budget 변경 없음. 전체 HOST/GitHub Windows·Ubuntu exact 후보 검증, 운영 유휴·정상 적용, 실제 CI/8사이트, natural slot 및 retry 증거 대기. 운영 1.9.91 / 0.1.38 유지.
- [16:13 당시 역사 기록] 단계3 정책은 당시 설계 단계였다. 이후 설계 승인·격리 구현 및 CI 완료; 현행 운영 미적용이며 상단 승인 정정 참조. 이전 검증가와 현재 미검증 분리, 실패/취소/미시도 사실 보존.

## 2026-12-27 12:32 KST — 운영 복구 실제 검증 완료
- 실제 최종 격리 후보 12346d8f94a93693837e07d6ea666e1a9219cb76 run 52049212061: Ubuntu update success, Windows Node22 LF/CRLF 57/57 및 PowerShell 33/33 success, 격리 Pages/Redwolf artifact success. 후보 검증 전 main 변경 없음.
- 12:20:43 정상 main push 및 HOST FF 156aa0d25528a697d165e756593eb9372f0739a3, 세 운영 잠금·pre/post 작업 XML 7개 SHA256·가격 카탈로그/확장 manifest 동일, 브라우저 미재로드/ID/URL/예약 변경 없음. 검증후 후보와 운영 tree는 branch-only 진단 workflow 제외 정확히 동일. 외부 실행 wrapper의 잔류 LASTEXITCODE 비정상 판정은 실제 receipt/원격/main/HOST clean 일치로 구분, 재실행 없음. reports/repair-deployment-156aa0d25528.json status live-verified.
- 운영 run 52049891076 Windows job 160938183219 33/33, Ubuntu 160938183059, Pages 160939523748 모두 success. 실제 최초 Pages 게시 12:25:03, 실제 내부 snapshot/6개 제외 경로 검증 success. Cloudflare independent 4 run 52050356407 success 12:25:56, Redwolf 52050356342 success 12:25:43. 12:27:38 별도 실제 접속: Acer/Godox/HP/Lenovo 내부4+외부4 모두 HTTP200 및 최신12:11:56 run eb20c84cbac942a59f4337ed4e10462e 데이터 정확 일치. Redwolf HTTP200 실제5파일 일치; 제외 경로 PROJECT_RULES/CURRENT_STATE/AGENTS, scheduled-upload script, extension manifest, reports log 모두404.
- 현재 가격 16개: 12 verified final, 4 soldout (buy-button evidence), 기타0. Supplier 12/26 실제 자료 15 SKU confirmed stock999/daily31/month559, Lenovo SKU-not-found(null; 0 재고 단정 금지). 내부/외부 이력 5548행, 누락 12/26 12:11:26 및 20:11:12 각각16행 복원, 최신 데이터 포함 기존5516행 그대로.
- 12:30 정상 backup은 32행 이력 변경으로 전체-history fingerprint 재검증(기존 receipt hash 불일치). 12:30:06 worker -> 12:30:35 success, transcript already imported / without repeating price history; 새 Git commit 없음. 자연 public-history merge 후 로컬 CSV 실제5548행, 과거 각16 및 현재 각16. 새 receipt 동일 run/hash 및 commit156aa0d, 완료/ownStatus completed, ownAttemptCount1, ownLastExitCode0; 12:31:05 새 exact deployment observer pages-verified-by-workflow 실제 기록, 원래 153c88a 실패 observation 보존. 사용자 수동 강제 재수집/재게시 없음.
- 남은 사실: 12/27 07시 경쟁 4개는 expired/no collection; 오늘 정오 경쟁 미예약, actual HP four scheduled-reference, finalPrice null/alertEligible false, 다음 정상 경쟁 회차에서만 검증. 이전 403/옵션 변경 및 historical premature worker exit의 서버/정확 원인은 미확정. 실제 수집 접근 가능성 보장하지 않음. 단기 07시 오류분석 자동화는 이미 paused; 모든 정규 Windows 예약 유지.

## 2026-12-27 12:13 KST — 자연 12시 정상 수집·Git push 및 후보 재현 증거
- 오늘 12시 정규 Whale 1.9.91 run eb20c84cbac942a59f4337ed4e10462e, 12:00:45.980 시작/12:11:56.362 완료, 16/16 ok 및 access-check 0, 원본 SHA256 FD73E999DCFF92CEF1042A27C5F5697CDA3268411F7336B8FA27CFE6BA9B97CE. 원래 scheduled request/witness/catalog 검증 PASS, 12:12:11 worker 시작, 실제 Git push commit 153c88aba58cf6cadfaee3916a3e37ec2e1f9b6f, 정확한 receipt 12:13:21.831, budget completed/nonexhausted. 현재 후보는 이 정상 데이터-only base 위에서 조립, 강제 수집/게시·예약 변경 없음.
- 실제 원격 2afb41a run 52046971990 Windows 전체/Ubuntu success. 추가 분리 Windows steps run 52047483792 및 52047891103 timeout fixture step failure. 원격 run 52048450753 timeout_diagnostic: 동일 시험 별도 PowerShell process exit=0 및 직접 호출 assertions returned residual LASTEXITCODE=1 실증. 원래 테스트·assertion을 제거하지 않고 각 Windows fixture를 독립 프로세스로 실행·실제 exit 검사. 추가 Blue own retry 격리 및 timeout 진단 fixture HOST PASS. 임시 후보 720e97f의 Ubuntu pwsh 명령 오적용은 main 이전에 원복(3e3d222); 실제 합본 재검증 후에만 반영.
- 누락 12/26 12:11:26 및 20:11:12 각16, 총32행: 당시 base 0518e7d2b034fd29029569cfc6821d1a1299ed52 / c6b774d2d587aa4df7661eaeb3049ee5ae6a193e 각각 독립 local-only git fixture, 원본 5eb63e2063464435945a0ebc4ffb7359 SHA256 A274C0089AE4ECB12CC5810EDB05F934D123DF94808EE3F86DA505E04266410E 및 681514237f004b3bac58e9c1cce00175 SHA256 A9F6CA0396236549A2903D61BD8D23B4FAD78628D18F75BB4E454E434A516BDD. 실제 당시 importer 계산 본문 유지, 원본 request/witness/catalog(SRP·URL 포함) 검증, 수집/복구 부분은 실행하지 않고 staging/push 전 종료. 각 12 verified final + 4 soldout; 32/32 PID/IID/VID/등록 URL, 표시가, verified 산술 일치. 검증 artifact SHA256 abf0fb910b5689af7a57d31b8cf176a7406cbf8ca61f9a5078848bec0b483c72 / d26573e985774a60e716ef976d0c90ebd662144f9ac7d356e939320ad63135e0. 오직 dist/price-history.js 이력 32행 추가, 기존 행/최신 snapshot/재고/경쟁자료 변경 없음. 원본 queue·budget 재개 없음. 다음 자연 import의 기존 public-history merge로 로컬 CSV 보완.
- 최종 main/Pages/CF4/Redwolf 실제 검증은 별도; 과거 12/26 upload 조기종료의 확정 원인, 12/25 상품 옵션 변경/서버 원인은 증거 부족. 12/27 07시 경쟁은 실제 미실행; 오래된 queue 재개하지 않음.

## 2026-12-27 — CI 및 게시 연쇄 장애 개선 후보 (운영 반영 전)
- 실제 원격 Windows 2022 진단 run 52046617493: LF/CRLF 각각 56/57, 유일 실패 test-internal-pages.mjs. 재진단 run 52046862388: line 17 저장소 내부 산출물 거부 assertion에서 Missing expected rejection. root만 realpath하고 신규 output은 lexical resolve했던 경로 별칭/containment 결함 수정, output의 기존 부모를 realpath하고 junction/symlink 회귀 추가. 최초 수정 후보 2afb41a run 52046971990 Windows JS 및 Ubuntu 통과 확인, PowerShell 전체 및 운영 실제 게시 별도 검증.
- 완료 업로드는 기존 receipt 및 첫 slot deadline 유지, 동일 slot에서 관찰된 own worker 실패만 15분 이후 최대 3회 재시도, 총 4회 상한. Blue 별도 lane, 미확인 running/legacy/timeout/expired 자동 재시도 금지. 최초 12/26 12·20시 16개씩 원본 JSON 보존, 실제 실패 원인은 미확정; 과거 예산 재개/강제 재수집/강제 재게시 금지.
- Pages 확인 API는 Blue·경쟁·게시 관찰이 공유하는 rolling 36회/60분 제한, 403/429 cooldown(응답 reset/Retry-After 존중), 배포 대기 5분, 수집/인계 1분 유지. Git push receipt와 정확한 workflow Pages 검증 observation 분리, Supplier commit 기록, 실패는 재수집하지 않음. Redwolf는 검증된 workflow SHA 및 실제 안정된 내부 Pages 자료만 게시, 직접 push는 main 검증으로 연결, 수동 게시도 exact 성공 확인. 내부/외부/Redwolf 실제 결과 검증 후 별도 상태 기록.
- 등록 URL/PID/IID/VID, 가격·재고 계산, 브라우저 1.9.91/Supplier 0.1.38 및 Windows 예약 변경 없음. 후보 격리에서 회귀 및 실제 GitHub Windows/Ubuntu 확인 전 main 반영 금지.

## 2026-12-26 20:47 KST — 감사 보완 운영 반영 및 실제 CI 장애
- 정상 FF PID22184 exit0: GitHub main/HOST 68a3b20 동일 clean (20:40). 세 운영 잠금 및 실제 원격 base 확인. 브라우저 1.9.91/Supplier 0.1.38, 상품 ID, 예약, 기존 데이터·queue·budget 변경 없음.
- 실제 CI 51942477871: Ubuntu update success, Windows JavaScript LF/CRLF step failure, 이후 Windows fixtures 및 Pages skipped. Anonymous job logs HTTP403; 원인 미확정. Node24 HOST 기존 LF/CRLF57/57, 별도 공식 checksum 확인 Node22.24.0 exact 68a3b20 PID26056 LF/CRLF57/57 exit0. CI 불일치 재현 안 됨. 정상 문서 커밋의 CI 재검증, 게이트 우회 없음.
- 20:46 확인: 20시 Whale 16개 결과 원본 보존, 20:30 upload exit1 이후 실제 재시도 미관찰, budget failed/nonexhausted deadline22:12:11 유지. 운영 웹사이트 게시 및 제외 경로 6개, 최신 데이터 실제 일치 아직 미확인. 강제 재수집/재게시 및 예산 초기화 없음.

## 2026-12-26 20:39 KST — 시스템 감사 최종 후보 전체 회귀 통과
- 합본 6b60ca4의 실제 CI 방식 직접 Windows fixture 32/32, PID16528 exit0 (435.47s), 이전 Git 진단 간헐 실패 재현 안 됨; 원인 확정 아님. JS LF/CRLF 각57/57, parser/BOM 및 데이터4개 검증 PASS. 진단 결함·Pages 허용 목록 수정, 가격1.9.91/Supplier0.1.38 및 예약/식별자/가격 계산 변경 없음.
- 20시 실제 Whale 1.9.91 16/16 complete, 20:11:12 종료, 원본681514237f004b3bac58e9c1cce00175 SHA256 A9F6CA0396236549A2903D61BD8D23B4FAD78628D18F75BB4E454E434A516BDD. 완료 dispatch 및 20:30 작업의 worker 조기 종료 관찰, 현재 원래 budget failed/nonexhausted deadline22:12:11; 원인 미확정. 기존 정상 재시도·원본 및 예산 유지, 강제 재수집 없음. 운영 FF/CI/실제 게시 확인 별도 기록 예정.


- 19:48 전체 Windows 회귀 PID21980 exit1, 12/32 PASS 후 13번 test-git-diagnostics success stage에서 조기 종료(376.65s). 19:55 동일 소스 직접 호출 PID21980 재사용 exit0(5.37s). Application/Defender/AppLocker/CodeIntegrity 조회 관련 이벤트 미발견; 직접 원인 불명. 운영 Git/native 변화나 gate 우회 없음.

## 2026-12-26 — 내부 Pages 과도한 게시 범위 (실제 확인)
- 저장소 루트 artifact로 운영문서 및 스크립트/manifest가 익명 HEAD HTTP200. 로컬 로그는 404. 비밀정보 노출 여부는 확인 안 됨. 후보에서 명시 허용 자산으로 축소 및 실제 제외 gate 추가; 운영 배포 전까지 완화되었다고 판단하지 않음.

## 2026-12-26 — 공유 진단 파일 잠금으로 업무 중단 가능성 (재현 확인)
- 12/26 관찰된 IOException/0x80070020과 같은 실패 유형을 격리 재현: 가격 importer 실행 전 중단(PID11320), Supplier 시도 소비/게시 0(PID13596). 기존 12시 child 조기 종료의 직접 원인 여부는 미확정. Supplier 게시 후 성공 로그 실패도 catch로 상태를 실패로 바꿀 수 있는 소스 경로 확인.
- 후보에서 독립 로그 fallback/별도 transcript 적용, 재현 테스트 통과 PID23392/25248. Blue completion 실패와 공유 로그 잠금에도 ledger 진행. 운영 배포 및 최신 자연 실증은 별도. HTTP403 및 로그인/옵션 근본원인 미확정 유지.


## 2026-12-26 - 1.9.91 manual competitor operational evidence (18:20 KST)
- Source d4af5dcbe58a2d09b6af3a0d25bca9bb879cbbfa deployed by normal main/remote and HOST fast-forward; maintenance receipt reports/price1991-maintenance-20261226.json confirms Chrome, Whale and ordinary Edge Default fresh actual worker 1.9.91 at 18:04:55 KST, 16 exact canonical identities and existing alarm/permission policy. Edge developer mode true, Supplier 0.1.38, registered identifiers, catalog and scheduled tasks preserved. 18:00 Supplier batch natural duplicate skip (already queued), no interference.
- Exact-source regression PID9056: JS LF 56/56, CRLF 56/56, PowerShell parser and BOM PASS, direct Windows workflow 30/30 exit 0 (435.15 s; full process 480.89 s). Earlier nested Git-diagnostics fixture exited silently 1; direct unchanged assertions and complete workflow passed. Root cause unconfirmed. Only test stage diagnostics added; production Git/native code unchanged. Source CI 51925688983 windows_history/update/deploy success, Cloudflare 51925991447 and Redwolf 51925991420 success.
- Explicitly approved independent manual competitor request 8c2fa18163754dcbb044b450711ce971 (original source 6cee3fc9da014623b8a7465e5a79bfcf, prior request 9a596aedaf64477cb30372d14e67e835, original slot 2026-12-26T15:00+09:00); Edge 1.9.91 18:10:25-18:12:28 KST terminal 4/4 attempted, separately bounded deadline 18:25:24 and publication deadline 18:35:24. PID26336 exit 0, final commit 60c663cd9b2f77744e7b4c0354656465345870d5, result SHA256 42CB1C4D4EEE1D8278E0ACD7272E7C2574F3AA1DD16CA67F9CE9FDA3A5DA63CE. Original queue SHA256 8373C698CAB25908D94C025B31FF35D63570CE034530D71B60D0FCC0C4F03372 and upload budget SHA256 D0BA0A9B57C4B0616A3B5F3212A35AB54FD6E99468E313EC02160A423C273593 unchanged before/after; original failed nonexhausted budget not reopened.
- Four current competitor entries are review-needed, not verified prices: BB1422SS-N, 83L7004VKR and 15-fa2107TX HTTP403/access-check; 15-fa2107TX_16GB HTTP200, visible list 1498000 and product price 1348000 but checkout redirected to login and was not verified, checkout-unconfirmed. All four current finalPrice null, alerts disabled, previous verified price retained separately. PID/IID/VID initial match in all four; no identifier/URL rewrite, auth/access bypass or repeat attempt. Server 403 cause, prior BB1422SS-N option-route cause and checkout session cause unconfirmed.
- Result commit CI 51926559233 success, external 51926946226 success, Redwolf 51926946340 success. At 18:19:51 KST actual 8/8 brand sites HTTP200, 16 models exact full payload match (external documented redwolfPublic/meta projection only), all own product fields including price and supplier unchanged from source commit, four competitor entries exact; Redwolf HTTP200 plus actual publish/verify CI. Existing 20:00 natural price and next natural 07:00 competitor schedules retained; natural 1.9.91 evidence remains pending, manual collection is not a natural run.

## 2026-12-26 - 1.9.90 operational deployment evidence
- 2026-12-26 15:44:19 KST : source 73f77ce94eae9740964a406c7b0ab83d28c1ba16 normal main/remote and HOST fast-forward; preflight 3 idle 1.9.89 and actual nonce reload/verify Chrome, Whale, ordinary Edge 1.9.90, canonical 16/16 identities exact, observer/checkout/webRequest and Windows slot policy unchanged; catalog SHA256 unchanged; Supplier 0.1.38 and all existing reservations preserved.
- Exact candidate regression PID16728: LF56/56 CRLF56/56, PS parser and BOM PASS, Windows actual 30/30 exit0 (including Git diagnostics, upload timeout, Native and all Supplier fixtures). No forced collection, publication, ID rewrite or queue/budget change. The 15:00 Chrome run stopped at HTTP403 (1/16), Edge fallback had eligible count0; the user restored the approved Edge Default installation, confirmed eligible1 and developer mode true at 15:42. Normal FF during idle failed budget as authorized; 18:00 and 20:00 protected. No claim that the server-side 403 cause or Edge developer mode toggle cause is known.
- Noon premature child exit and BB1422SS-N redirect/alternate-option cause remain unconfirmed. The patch adds bounded passive diagnostic evidence only. Actual source CI, internal/external site comparison and first natural 1.9.90 price/competitor evidence remain pending. Receipt: reports/price1990-maintenance-20261226-restored-edge.json.


## 2026-12-24~25 — 접근 차단과 Supplier CSV 집계 지연

- 12/24 15시 Chrome 첫 상품 403으로 중단, Edge 16모델 초기403 14·최종403 12 및 기타 미해결. 게시 16 review-needed로 운영 안전 유지. Blue 2회 각각 0/16, 이후 경쟁 4건 모두 access-check(가격 성공 아님). 20시 자연 Whale 16/16 차단0, 12/25 07시 Chrome 16/16 차단0, Blue resolved16 retired8. HTTP403 서버측 근본 원인 단정 금지; 추가 우회·강제수집 없음.
- Supplier 12/24 08시 CSV 파일명과 실제 집계 다름(12/22까지만 수록), 유효 직전일 미존재로 정상 보류, 11시 유효 CSV 자연 재시도 성공. 12/25 08:01 정상 게시(집계 12/24). 수집 권한/인계/CSV 검증 안전 경계 유지.
- 별도 12/25 07 경쟁모델 BB1422SS-N option itemId 불일치(정본과 다른 실제 ID), 가격·알림 제외 정상. 코드에서 사유를 product-unavailable로 뭉개는 진단 결함 재현; 두 고정 사유 보존 보완, unknown fallback 및 가격 차단 유지. 정확한 상품 옵션 승인 없이 카탈로그 자동 변경 금지.
- 12/25 09:50 보완 64acb71 정상 반영, 09:58 실제 CI 전부 및 사이트 8/8 일치. 기존 Git 독립 자식 fixture silent exit1의 원인은 불명, 실제 workflow와 동일한 한 PowerShell 실행 30/30 exit0 및 실제 GitHub Windows success로 별도 검증. 공급·자체 가격 정상 재개와 경쟁상품 옵션 불일치 구분; 옵션/403 근본 원인 해결로 단정하지 않는다.


## 2026-12-23 — 1.9.89 최종 자연 운용 회복 실증

- 전일 Whale workerRestarted 및 Edge eligible0, 과거 sync timeout/로컬 Git fixture silent exit의 근본 원인은 단정하지 않는다. 보완 후 12시 Whale 실제 1.9.89 자연 회차 16/16 정본 일치, access blocked/missing/unattempted0, Edge eligible1 ready, 12:13:21 b2f24eb 정상 Git 게시 및 Windows/Ubuntu/Pages/CF4/Redwolf 모두 success. 실제 8 사이트 12:11:58 최신 16모델 가격·재고·경쟁/전체 payload 일치(설계 projection 제외), Blue 복구 대기0. 기존 운영 보호·예약 유지, 최초 자연 회차까지 검증 완료.

## 2026-12-23 — 카탈로그 복구 운영 성공

- 3657f05 배포 후 09:17 Whale·Edge 각각 통제된 sync 및 readback 16/16, 파일 전체 payload 일치/정본 불변. 타이머 의존 결함 보완과 짧은 정본 전달이 실제 성공했으나 전일 timeout에 대한 단일 원인은 확정하지 않는다. 기존 가격/재고·경쟁모델 데이터, 예약 유지. CI 및 09:21 실사이트 모두 정상.

## 2026-12-23 — 카탈로그 transaction 의존 누락

- 12/22 Whale sync receipt timeout 원인은 직접 관측되지 않음. 12/23 09:11 fresh worker 1.9.88에서 Whale17/Edge15, 정본16 확인. 실제 CatalogCommit.create sync 생성자에 setTimeout 누락 및 wait 구현 불일치 독립 확인: 원래 실제 writer Cannot read properties of undefined (reading call) settingsSaved=false, 교정 구성 persisted=true. 일반 저장/동기화 구성 통일과 진단 영수증, 짧은 압축 정본 전달을 격리 보완. 과거 timeout 원인 단정 금지.

## 2026-12-23 — 최초 Pages 실패 뒤 지정 경쟁모델 정체

- 08:16 대시보드 게시 복구 완료(950e479), 08:20 경쟁 큐는 최초 0fb7886 실패만 확인하며 waiting-deployment 유지. 초기 CI 51183536076 failure와 후속 CI 51194453757 success 및 실제 8 사이트 최신성 대조. 최초 커밋 성공만 검사하는 gate가 정체 직접 원인. 복구 후보는 동일 현재 회차/실제 Pages/CI/ancestry/동일 데이터 검증 및 기존 시간 보호 유지. 강제 수집 또는 큐 수동 변경 없음.

## 2026-12-23 — 1.9.88 자연 수집 성공 후 배포 게이트 실패

- 12/22 운영 반영 후 20시/12-23 07시/08시 데이터 Git 업로드는 완료이나 Windows history 감사 CSV repair 단계 실패로 Pages/CF/Redwolf skip. workflow의 Edge fallback UTF-8 BOM 규칙 불일치 직접 재현, 3개 파일 BOM만 복원. 실제 CI 로그 근본 원인 및 로컬 Git 진단 fixture의 무출력 exit 1은 별도 미확정.


현행 규칙은 [PROJECT_RULES.md](../../../PROJECT_RULES.md), 현재 운영 상태는 [CURRENT_STATE.md](../../../CURRENT_STATE.md). 날짜별 장애는 그 시점의 사실·검증 범위만 기록하며 과거 사건을 현재 상태로 읽지 않는다. 이전 전체 원문 및 상세 기록은 [PROJECT_RULES_ARCHIVE_20261216.md](../../../PROJECT_RULES_ARCHIVE_20261216.md), 변경 커밋은 [CHANGELOG.md](../../../CHANGELOG.md)에 보존했다.

## 2026-12-22 — Whale 시작 직후 중단 및 Edge 가격 확장 누락

- 12:00:35 start accepted, 12:00:58 인계 실패 eligible price extension=0. 12:30:23 nonce proof workerRestarted=true, edge-ready, progress starting 0/16, scan-interrupted-by-browser-restart. 12:30:25 업로드 실패. Edge 일반 Default Supplier 0.1.38 등록 있으나 가격 scanner 없음. 계정/프로필 변경과 인과 및 Whale 재시작 외부 원인은 미확정.
- 공통 시작 페이지의 무조건 자기 탭 제거는 마지막 탭에서 브라우저 종료 경쟁 가능. 격리 1.9.88 후보에서 마지막/경합/불확실 탭 유지, fallback 등록 사전 관찰 및 기존 fail-closed 유지. 실제 재수집이나 브라우저 강제 조작 없이 테스트.

## 2026-12-21 — Chrome 장기 동일 자격증명 차단

- 12/18 18:52:20~50 실제 제출 후 공식 로그인 폼 잔류, 19:07:20 보호 차단, 12/21 08:00:30 동일 보호로 제출 미실행. 08:05:12~16 Edge 자연 인증 성공; 자격증명 값 오류 또는 외부 서버 원인 미확정.
- 사용자가 승인한 다음 날 정상 오전 회차의 일반 실패 1회 정책을 0.1.38 후보에 적용. 실제 제출 증거와 폼 잔류에만 적용, 불명확한 기존 상태/명시 제한 보호, 강제 로그아웃·고의 실패 없음. 운영 설치 및 자연 회차 실증 전 해결 완료 처리 금지.

## 2026-12-21 — 정상 재고 Git push 후 GitHub Pages 실패 및 실사이트 지연

- 오전 eec6f23 데이터 커밋, run 50692467620/deploy job 156423546562. Artifact 생성/가시성 확인 및 Pages 요청 생성 성공 후 08:08:42 KST "Deployment failed, try again later." (deploy-pages v5 terminal deployment_failed). 후속 CF/Redwolf는 선행 실패로 skip. 직접 원인은 Pages 서비스 terminal failure와 URL 존재 시 재시도하지 않는 workflow 조건; 외부 서버 내부의 구체적 근본 원인은 미공개.
- 승인된 동일 실패 job 재실행 attempt 2 성공; 11:36 8/8 실제 18개 모델 재고 기준 12/20 일치, Redwolf HTTP 200. 신규 CSV/재수집 없이 기존 정본 배포만 복구. 재발 방지는 확인된 terminal failure를 기존 bounded retry에 포함하고 실제 내부 파일 일치 gate를 추가; pending/unknown 상태나 콘텐츠 오류를 강제 재시도하지 않음.

## 2026-12-18 17:42 KST — Busy 운영 복구 및 0.1.37 배포

- 15:53 전용 Edge 유지보수 페이지 ERR_BLOCKED_BY_CLIENT; 사용자 UI에서 전용 profile과 미로드 확장 확인, 기존 폴더 정상 로드로 복구. 16시 Chrome busy 후 17:25 verified, Edge busy 재발. 기존 health 집계만으로 실제 개별 플래그 미확정.
- 사용자 승인, 오늘 유효 재고 게시 및 작업 미실행 증거 확인 후 전용 Edge 정상 창 종료(강제 kill 없음), 정상 개방 및 초기화 대기, 17:35 양쪽 verified. 보호 조건 유지한 0.1.37 main 1239309 배포·실제 두 worker 검증·예약·CI 완료. Chrome 자연 인증 안전 로그에서 실제 제출과 연결 성공 확인. 오전 최초 실패의 정확한 원인은 여전히 미확정.
- 현재 재고 12/17 유지, 과거 수동 복구를 미래 적격 자연 회차 성공으로 기록하지 않음. 오늘 18시 추가 CSV 금지.

## 2026-12-18 — Chrome 인증 최초 실패 사유 미보존 (0.1.37 진단 보완)

- 08:05:02 유효 CSV 없음 → Edge 인계, 08:46 Chrome 로그인 화면 관측. Chrome 당일 최초 제출/오류 문구는 증거 부족으로 미확정. 12/16 실제 보호 중단과 구별. 쿠팡 외부 배치 지연은 Edge 수령 CSV의 12/17 행 누락으로 확인.
- 14:25 사용자 수동 신선 CSV 12/17까지 검증, 14:28 GitHub 게시, 14:34 8/8 대시보드 18개 모델 실제 비교 완료(ce1711b). 수동 복구 성공이 Chrome 자동 로그인 성공 또는 조건부 자연 회차 성공을 증명하지 않는다.
- 0.1.37 후보는 안전한 인증 관측을 브라우저 이력과 HOST 로컬 파일에 각각 보존. 제출 여부 미확인을 성공/실패 실제 제출로 오해하지 않고 보호 상태를 우회하지 않는다. 실제 자연 인증 시점에 파일 생성/상태 일치 검증 전 실운영 성공 단정 금지.

## 2026-12-18 — Edge worker busy 지속으로 Supplier 0.1.35 설치 보류

- 10:12 idle 영수증 후 Edge busy 재발, 11:12 재확인 busy, 11:30:58 Windows 예약/프로세스에는 수집·게시 활동 없음. owner watchOnly/blocked, 마지막 seenAt 11:13:07. 11시 신규 CSV/당일 출판 큐 확인되지 않음. 기존 health는 상태 원인을 개별 노출하지 않아 실제 근본 경로를 확정하지 못했다.
- 격리 재현: 0.1.35 DailyCsv 첫 load 거부 시 running=true 잔류 확인. 기존 코드의 terminal 저장을 await하지 않는 경계와 Edge inspect용 tabs.query/executeScript 대기 제한 부재도 확인. 후보 0.1.36에서 정리·저장 순서, 8초 관측 대기/늦은 결과 차단, busy 상세 영수증을 보완. 미종료 관측/인증/CSV는 여전히 busy. 실제 워커 고착 해소·설치 검증 전 운영 성공 선언 금지.

## 2026-12-18 — Edge 다운로드 성공, 전일 데이터 누락

- Chrome: 로그인 화면; Edge: 공식 재고 페이지에서 CSV 다운로드 성공(ID 3148595, 08:05:17~18, 202,563 bytes, 823행). 파일 basic_operation_rocket_2026120120261217.csv의 실제 최종 데이터 12/16, 요구 12/17. 오전 파일명/다운로드 성공만으로 최신성 확정 불가.
- 실제 오류는 전일 재고 미제공(배치 지연 증상). 쿠팡 내부 전산의 구체적 원인은 직접 확인하지 못했다. 12/17 게시분(12/16 기준)을 유지했고 오래된 재고를 새 게시하지 않았다.
- 재발 복구: 사용자 요청에 따라 08시 공식 CSV 검증으로 해당 지연이 증명된 날에만 11/14/18시 조건부 재접속·신규 CSV 탐색·유효 검증·게시. 당일 유효 큐 등록 이후 나머지 회차 제외. 인증/다운로드/Git 오류는 배치 지연 조건과 구분한다. 신규 자연 회차의 실제 성공은 이후 운영 기록으로 별도 확인.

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

## 2026-12-21 — Native 회귀 간헐적 exit 1

- 13:43와 14:29 격리 실행이 첫 fixture 생성 후 exit 1로 끝났으며 상세 원인 미기록. 15:35 동일 테스트 단계 출력 확인 exit 0, 15:39 최신 base 전체 8/8 통과. 이전 실패의 근본 원인은 미확정. 진단 표식 추가, 보호 조건 및 실제 Native 코드 변경 없음.

- 15:42 운영 gate: Chrome verified, 승인된 전용 Edge 정상 개방 뒤 verify nonce timeout. 원인 미확정이며 busy/인증 실패라고 단정하지 않음. 추가 재실행·재로드·강제 종료 없이 안전 중단. 가격 및 기존 Supplier 재수집 작업 보호.

## 2026-12-21 — Supplier Edge 프로필 교체 및 확장 runtime 미로드

- 15:47 기존 Default에 Secure Preferences 등록은 남았으나 사용자 화면 확장 누락. 15:48:47 Profile 1 생성과 Default 부재, 15:49 정상 UI로 동일 확장 복구. 저장 기록과 실제 로드를 구별한다. 변경의 근본 원인(Edge 내부 정책/프로필 작업 등)은 확정 불가. 사용자 승인된 Profile 1만 사용할 수 있도록 소스의 두 Edge 실행 경로에 fail-closed 검사 및 중복 시작 잠금 적용; 사용자가 별도로 승인하지 않은 자동 전환/강제 재로드 없음.

## 2026-12-21 16:09 — Edge 유지보수 cold wake와 daily tick 경합
- Profile 1의 자동 연결 설정 기본 off로 누락된 session 알람은 사용자 복원 후 정상; 재검증 Edge `daily_tick/state_load`, age 0ms, 두 알람, watch idle. Chrome idle. push/재로드 없이 안전 중단.
- 모듈 자체의 초기화 tick으로 단순 유지보수 조회 시에도 경쟁이 발생하는 소스 결함 및 모의 재현 확인. 후보에서 모듈 기동은 알람 복원만, 실제 작업 트리거와 Busy 판정은 보존. 실운영 시 해당 시점 경합 외 별도 장기 지연은 확인되지 않았으며, 운영 실증 전 해결 완료 처리 금지.

## 2026-12-21 16:24 이후 — 사용자 계정 프로필 삭제와 승인 대상 변경
- User 삭제 후 전용 Profile 1 사라지고 Profile 2만 남은 실제 Local State 및 Supplier 설치 소실 확인. 다른 업무용 Edge Default가 사용 중임을 확인했고 사용자 명시 선택으로 Supplier 소속을 일반 Edge Default로 변경. 새 정상 UI 수동 로드 및 자동 연결 확인 사용자 보고, HOST 확장 등록 확인. Microsoft 계정 정책/동기화 자체 원인까지는 단정하지 않음.
- 0.1.38 후보에서 자동 대체/재설치 없이 일반 root 및 Default 고정, 이미 열린 no-root 프로세스 구별, 이전 전용 루트 등록 재등장 차단. 실제 유휴 확인 없이는 운영 반영하지 않는다.

### 2026-12-22 13:04 KST Native fixture investigation
- Previous combined-run output stopped at synthetic_vault_self_test and the outer wrapper exited 1; no child exit value or stage exception was preserved. Application crash/hang/CLR event query for the relevant period returned no matching SupplierHubHost or PowerShell event. Exact historical cause remains unconfirmed.
- Independent unchanged fixture run (PID 20388) passed all stages, exit 0. Hardened test-supplier-native.ps1 to require an actual Process handle, explicit child exit code and bounded 30-second synthetic self-test; no retry or skip and no production native, credential, authentication or Supplier 0.1.38 source edits. Patched fixture (PID 15500) recorded synthetic exit=0 and passed origin, framing, bridge, installer and Edge-launch checks. No real credential or browser operation.
- Noon upload budget remains failed/exhausted=false, deadline 14:30 KST; do not deploy, force recovery or change scheduled tasks until independently terminal and safe. The previous Native failure is not evidence of a production login failure.


## 2026-12-26 noon upload and recurring competitor identity mismatch
- Noon: verified Whale collection 16/16; supervisor budget failed; 12:30 Scheduled Task exit 1 and PowerShell child engine start/stop approximately one second apart; no noon ordinary upload log, no confirmed crash/hang. Code inspection proved startup before worker catch and missing supervisor failed-child exit logging. Exact premature exit cause unknown; candidate addresses the diagnostic blind spot, not a claimed root-cause fix.
- BB1422SS-N: same IID mismatch on consecutive morning runs; HTTP 200, guard rejected before checkout. Do not amend PID/IID/VID or registered URL based on an observed alternate IID. Candidate logs passive matching evidence, no extra request. Root cause not established.

### 2026-12-26: explicit manual competitor collection (1.9.91 candidate)
The original 15:00 queue expired without competitor results and its terminal publication was preserved. An independently approved manual request uses a new request ID, records the prior request and original own-source lineage, and has its own bounded 15-minute collection/25-minute publication window, never extending the scheduled queue or upload budget. It requires a completed matching prior publication, exact canonical targets, clean/current repository, idle ownership and existing locks. It uses the ordinary competitor page and standard verified publisher, rejects replay/mode/time/identity mismatch, and does not change PID/IID/VID, access policy, scheduled collection, own price or Supplier 0.1.38. Manual results are explicitly marked in competitor evidence and phase metadata, not a natural scheduled collection. No retry or alternate launch on ambiguous start/result. Candidate only until actual regression, maintenance, deployment and publication evidence are recorded.

## 2026-12-30 16:49 KST — Stage 3 actual production release verification
- Approved release baseline f64ec2a723e92cd2fdb81b9acb75df56ced21bc2; exact deployed code 0b384c8b85db020de865bb71eee3ec8a52d057b3. Remote and HOST main fast-forward completed 16:41:35.978 KST. No force/reset or forced collection.
- Exact isolated diagnostic run 52701963424 (Windows 43/43, Ubuntu 12/12); https://github.com/kvicious23-eng/market-pulse-dashboard/actions/runs/52701963424. Production run 52705094658 successful: classify 7 success, Ubuntu 13 success/4 intentional skips, Windows 42 success/1 intentional skip, Pages 13 success/8 intentional skips. CF independent brand publish 52705803597 success; Redwolf 52705803684 success.
- Native shared price cooldown HOST registered for Chrome/Whale/Edge; binary SHA256 288623B4F97063D25B16EAD736946B5D7D9E8CD87B60E54A3229787FC4AD807A. Actual fresh 1.9.93 worker/manifest/nativePermission/nativeReady receipts: Chrome 16:42:12.374, Whale 16:42:59.297, Edge 16:43:03.856 KST; all eligible 1, cooldown untilMs 0, 15 matching active identity rows. User manually restored existing Edge registration. Whale/Edge catalog synchronization changed only archived Lenovo enabled true to false; 16 total / 15 active, PID/IID/VID/URL unchanged. Supplier remains 0.1.39.
- At 16:49:01 KST actual HTTP 200 readback: all 4 internal plus 4 external brand data files and all 5 dashboard app.js instances SHA256 exact. Redwolf HTTP 200 trackViews=true HTML SHA256 equals locally built output after CRLF to LF normalization (c7ef1e08ab9efa2d12f0c1d70126d4c3ca2ea3e9e92cfbc6dd5044ba6bfcbb60); initial raw byte mismatch was line endings only. Evidence retained outside repository under C:\MarketPulse-worktrees\stage3-release-{sites,redwolf}-proof-20261230.json and stage3-release-worker-proof-20261230.
- Post-release 16:48:13: 8 scheduled-task XML hashes unchanged, 6 brand/history file hashes unchanged; same-day Supplier queue, own scheduled budget, and competitor phase hashes unchanged. Existing 15:00 natural collection and 08:00 inventory successful before release. Next natural 20:00 price slot observation required; real 403 handoff and natural 15-minute x3 recovery remain UNPROVEN. CI stale check/deploy not fully atomic.
- Separate approved requests to stop post-publication Supplier automatic authentication and close only MP-owned browsers after terminal publication remain open; no production changes to either in this release. Do not close unrelated user/Etivers windows.

## 2026-12-30 17:31 KST — Edge developer mode permanent-install audit
- HOST Edge 159.0.4402.78, Windows WORKGROUP; PartOfDomain=false, AzureAdJoined/EnterpriseJoined/DomainJoined/WorkplaceJoined=NO. Official Microsoft Edge ExtensionSettings limits third-party force install on Windows to AD/Entra joined devices: https://learn.microsoft.com/en-us/deployedge/microsoft-edge-policies/extensionsettings . No unsupported local CRX force-install or browser security changes.
- Actual policy experiment: prior HKCU\Software\Policies\Microsoft\Edge value absent; non-elevated remote attempted write 17:20:36 denied UnauthorizedAccessException, no policy modification. User manually added ExtensionDeveloperModeSettings REG_DWORD 0, HOST verified 17:23:49. Restored both Edge extensions before restart 17:26:42. User executed edge://restart; new main PID 15376 (prior PID 4744), 17:28:54 policy still 0 and both eligible=1. User screenshot shows actual developer mode prompt returned; policy is ineffective for this goal. At 17:30:30 HOST confirms test value absent (user rollback); untouched Chrome/Whale policy. Backup: C:\MarketPulse-worktrees\edge-devmode-policy-test-20261230\before.json.
- Current observed registration at 17:30:30: Chrome price1/Supplier1, Whale price1 (Supplier not configured), Edge price1/Supplier1. Price ID kdamefecpbfjnhlflnophplopmhkkeab, Supplier ID djmlkkflbncanonpjhkdhghjmcompjnp; no ID change. Production package manifests price1.9.93, Supplier0.1.39; fresh Edge worker execution still not proved by this registration observation. No change to operational code, task XML, catalog, or queue.
- Permanent candidate: Microsoft Edge Add-ons signed installation, with Hidden listing if approved. Hidden suppresses discovery, not access by listing URL; publishing proprietary extension code externally needs separate explicit approval and Partner Center submission/certification. No code, credentials, raw data, signing key, or package uploaded. Official docs: https://learn.microsoft.com/en-us/microsoft-edge/extensions-chromium/publish/publish-extension .
- Critical migration constraints: price manifest lacks signing key; existing path-derived ID may change. Supplier has public manifest key but no tracked private signing key found, same ID not established. Current anchors are hard-coded in PriceCooldownHost.cs, prepare-price-cooldown-host.ps1, price-cooldown.ps1, browser-profile.ps1, supplier-after-edge.ps1, start-supplier-batch-retry.ps1, supplier-edge-profile.ps1, price manifest/background external Supplier ID. Existing eligibility uses unpacked absolute path. Four extension runtime entry points load locally generated request JSON from extension package directory: common-primary.js, primary.js, competitor-worker.js, fallback.js; host writes in common-primary.ps1, competitor-phase.ps1, edge-fallback.ps1, model-edge-recovery.ps1 and run-scheduled-scan.ps1. A signed immutable store package cannot assume these mutable paths. Migrate via scoped validated native read-only request transport keyed by browser/slot/request/nonce; use exact registered signed ID/origin and directory/version verification, preserve cooldown durability, existing ID/profile storage and Supplier native auth until migration validation, no dual scheduled collection.
- Do not declare permanent fix from one restart. Future gates: isolated packages exclude runtime JSON/catalog/credentials/private keys, verify signature and ID, allowlisted native origins and bidirectional extension messages, secure state migration (no user profile edit), exact isolated Windows/Ubuntu CI, non-production install/worker and full restart without warning, then separately approved production rollout in safe slot; actual next natural slot and Edge fallback readiness/receipt, 08 Supplier next day. No forced collection or access bypass. Chrome/Whale popup occurrence unobserved; do not change policies without evidence.
- Next natural 20:00 price observation and pending Supplier0.1.40/browser lifecycle remain separate; existing 20:35 follow-up and 21:50 log verification protect 22:30 hard cutoff and 23:00 shutdown.

## 2026-12-31 자동종료 결함 후속 실증

- Actual latest main/HOST/remote: d014e6208864268b07c19eb3a64393eb27214df2 (fast-forward only).
- Isolated candidate: d014e6208864268b07c19eb3a64393eb27214df2; diagnostic run 52876266430 Windows 45/45, Ubuntu 12/12 success.
- Main run 52878103933: classify/update/Windows 44/44/Pages success; CF run 52878669892 publish success; Redwolf run 52878670012 catalog success.
- Native PriceCooldownHost replaced atomically after exclusive lock and no live process: old 288623B4F97063D25B16EAD736946B5D7D9E8CD87B60E54A3229787FC4AD807A -> new 93984380A5D3EFEFDED4DA7691215B7DE4F2A694127701D651B89F32CAC1A199. Live cooldown.json B58B424946A3BC152CC226EAF4235D2CFFEF258E5DFE5F10EA60D870CD419DD5 and cooldown.lock 6E340B9CFFB37A989CA544E6BB780A2C78901D3FB33738768511A30617AFA01D unchanged.
- Activation atomically created: chrome-extension/runtime/owned-window-enabled.json {enabled:true,version:"1.9.94"}, SHA256 DB9CEA7776E7B6A8C73BF637BB0CF54D766D73EF8CCEAD001FA951E04A66E4A0.
- Chrome/Whale/Edge native read receipts: exit 0, ok true, untilMs 0; no credentials, URL, catalog, task, queue, budget or registry changes.
- Natural owned-window closure, natural 403 handoff, and 15-minute x3 recovery remain unforced/unverified.
## 2026-12-31 12:51 KST - owned-window downstream publication proof fix

- Root defect: runtime GitHub API name is the MP-CF/MP-REDWOLF marker, not the static workflow name. Restored e0a0a10 stable workflow-path matching, exact title/source SHA/Pages run and actual successful publish job checks; no weakening of closure gates.
- Noon natural upload completed 12:13:41 KST, data commit f89ab36e36c12a7b3eb4e3d95116ac7d63a30e95; Pages 52892223571 confirmed 12:19:23, Redwolf 52892943445, CF 52892943623 successful. Candidate matched all actual noon receipts.
- Isolated exact initial candidate 3bc6fc20025ba74832c43afe2aaccc5c03a806ca run 52887883169 Windows45/45 Ubuntu12/12. Rebased on latest natural noon main: code 6e87093 plus approved protection policy 61245e838e7d6e2318bceb8f5c5b6c042385aeb6, exact isolated nondeploy run 52894593269 Windows45/45 Ubuntu12/12, including owned-window observation fixtures.
- Actual FF remote/HOST 12:39:41 KST after terminal receipt and repository/upload/Blue locks. All 15 protected hashes identical (9 task XML, 6 queue/budget/activation/native state files); candidate diff only 2 scripts and PROJECT_RULES.md. Price1.9.94/Supplier0.1.41 and existing activation/native unchanged.
- Production run 52895468586 success: classify7, Windows44/1 conditional skip, Ubuntu13/4 conditional skips, Pages13/8 conditional skips. Actual CF publish 52895985961 (14 success/2 skips), Redwolf catalog 52895985949 (9 success/2 skips), exact source SHA and run markers. Before and after release, actual internal4/external4 data HTTP200 byte-exact against candidate.
- Natural noon Whale primary owned lease issued 12:00:37 (created=true/adopted=false). Blue's natural polls verified exact noon and Supplier downstream jobs 4/4 by 12:50. Runtime owned-window-proof-55a39218493e4a23b01245f04e1c5e16.json was actually written 12:50:09 KST. This proves publication authorization, not actual tab removal. No forced close, scan, login, profile or task change. Natural actual closure remains unverified; Supplier own closure, 403 handoff and 15-min x3 recovery remain separate.
- Approved protection window: 30 minutes before scheduled slot through confirmed publication; only operational changes prohibited. Isolated development, CI, docs and read-only checks continue. Apply promptly after publication. 22:30/23:00 shutdown cutoffs remain.

## 2026-12-31 15:42 KST - post-publication auth/preflight follow-up

- 15:00 price/competitor slot terminal: scheduled-upload budget ownStatus=completed, publication commit d0636cef113ebf354e15b51b4743fd991ac1819d; competitor phase uploaded with four designated targets and final commit 5044f827a53605c1d810b4cf2288f447840794be.
- Latest natural main before code integration was 5044f827a53605c1d810b4cf2288f447840794be. Supplier post-publication gate and extension-preflight safety fixes were rebased onto that exact base and applied as main 3bc3a2fae0117ebb9cf04962a7adfb7c46e9e279. Protected task check found 9 relevant tasks: 8 `Market Pulse ...` tasks plus `MarketPulse Log Archive`. Before/after export hash comparison covered the 8 prefixed tasks and all were unchanged; `MarketPulse Log Archive` remained Ready and was not modified, but its pre-hash was not captured in this run. Existing schedules, queue, budget, catalog, history, IDs, URLs, profiles and native state were not modified.
- Supplier candidate final isolated CI 52915821808 Windows45/45 and Ubuntu12/12 success; extension-preflight candidate final isolated CI 52915831053 Windows45/45 and Ubuntu12/12 success. Production main CI 52916721849 success: classify7/7, Windows44 success + 1 conditional skip, Ubuntu13 success + 4 conditional skips, deploy success. Cloudflare Pages run 52917364865 publish success (14 success/2 skips); Redwolf run 52917364833 catalog success (9 success/2 skips). Live byte-by-byte internal4/external4 readback for this new commit was not independently retained in a new observation receipt; downstream publish job success is not reported as a stronger claim.
- Supplier code now skips optional scheduled authentication after a same-day completed/published/unknown/failed/queued state; only a positive same-day not_queued proof can authorize scheduled auth. Manual CHECK/RETRY_LOGIN, daily tick and publication recovery remain.
- Extension preflight now distinguishes closed/background-only from an ambiguous live profile/worker and fails closed without cold launch, while retaining the bounded official maintenance reload for a positively identified existing worker. Chrome Supplier extension ID djmlkkflbncanonpjhkdhghjmcompjnp version0.1.42: official maintenance reload and worker verification passed. Edge has no running worker; no cold launch or automatic registration was performed, so Edge 0.1.42 worker receipt is unverified.
- Supplier-owned-window closure core 410e78f9211aeb3cb97d81d5b3e6d86725533f94 passed synthetic exact lease/topology/proof/race tests but remains un-wired/unactivated; no existing/user tab is closed. Remote alert delivery remains local NotifyIcon plus durable receipt only; no remote destination was selected or contacted.
- Natural 403 handoff and 15-minute x3 retry remain unforced and unverified.

## 2026-12-31 16:35 KST - Preflight warning receipt release and Supplier closure candidate
- Actual incident: 14:55:25 preflight warning (Whale worker-unverified), notification=pending, scheduled task result=1. PS5.1 temp-file reproduction proved File.Replace(temp,destination,$null) fails; exact historical exception/delivery not independently recorded. Existing receipt not rewritten.
- Isolated preflight fix b2f7e612ecd9e138324a7aee3cc80f5c6c0b9cd3, only three scripts, same-directory unique backup for atomic replacement. HOST 47 assertions; exact diagnostic 52923058858 Windows45/45 Ubuntu12/12. Normal remote/HOST FF at 16:28:40 KST under Blue/upload/preflight/repository mutexes; all 9 task XML and 10 protected file hashes unchanged (evidence preflight-receipt-release-20261231.json). No browser, native, schedule, URL/ID, catalog, data, queue or budget change.
- Operating exact CI 52923682119 success: classify7, Windows44+1 skip, Ubuntu13+4 skip, Pages13+8 skip. CF 52924226156 publish14+2 skip (actual publish step success), Redwolf 52924226217 catalog9+2 skip (actual publish step success), exact source b2f7e61. 16:34:20 readback eight HTTP 200 and exact SHA256; proof C:\MarketPulse-worktrees\preflight-receipt-release-sites-20261231.json. Actual next warning's dispatch/receipt update and remote delivery remain unproved.
- Supplier closure code fully integrated only in isolated C:\MarketPulse-worktrees\supplier-closure-final-20261231, base b2f7e61, exact candidate 9d1a3241a81356159c51ef6b01a1eb6e1adee20e (candidate 0.1.43). Explicit auto-only lease, session epoch, manual/adoption guards, exact owned tab IDs, read-only same-day queue and exact Pages/CF/Redwolf proof using shared cache, no process closure. Earlier 52922274005 failed old CSV mock; 52922623292 failed Windows proof; 52923254034/52923467035 isolated diagnostics found Node process exit1 after downstream-exact stage, not a server/access failure. Bounded streamed Supplier-specific stdin fixed target; final exact diagnostic 52923882145 Windows46/46 (163850262155), Ubuntu12/12 (163850261788) succeeded. HOST LF68/68 CRLF68/68, strict4, isolated internal30/public20/Redwolf7 and PS synthetic closure passed. Final release/activation NOT performed; actual Chrome/Edge ownership/foreground-independent premium/download and safe worker registration not certified; Edge closed, no forced browser launch. Running price1.9.94 and Supplier0.1.42 unchanged. Remote alert destination pending; no external transmission.
- 15:00 price budget completed, Supplier same-day published. Actual 16:31 price primary/competitor proof receipts issued; tab removal not independently proved. Natural 403 handoff and 15-minute x3 recovery remain unproven. No changes to periodic/paused/log archive tasks. Protected 20:00 slot remains.


## 2026-12-31 17:14 KST - Supplier 0.1.43 owned-tab lifecycle actual release and activation
- User completed separate Chrome/Edge fixture. Actual Chrome receipt 16:54:43 KST and Edge 16:56:15 KST each 11/11 passed, including inactive scripted local download, suppression of foreground activation, exact owned pair removal, preservation of runner and adopted/extra tabs. Exact core matched production SHA; fixture adapter changed only the closure origin to loopback. No actual Supplier site request, real inventory CSV, or natural closing was forced. Evidence copies: C:\MarketPulse-worktrees\supplier-browser-fixture-evidence-20261231.
- Latest base f7ca38e17aa96be28e1cbc723f688c5b8e6ff5b3; exact release code 8ff2ff4f98b88149506477ea2fe708a29361957c. Old candidate differs only five docs. HOST LF68/68 CRLF68/68, strict4, isolated internal30/public20/Redwolf7 and PS5.1 Supplier proof passed. Latest nondeploy diagnostic 52927513551 Windows46/46 job163862085002, Ubuntu12/12 job163862085230 both succeeded.
- Remote and HOST main normal FF completed 17:05:34.126 KST under Blue/upload/preflight/repository mutexes. Nine task XML and eleven protected files (catalog, histories, brand data, queue, budget, price activation) exact before/after hashes, no task/URL/ID/native/profile/credential changes. Supplier Chrome and Edge existing extension ID djmlkkflbncanonpjhkdhghjmcompjnp eligible1; 0.1.42 fresh idle proofs before release. Official maintenance path verified actual 0.1.43 worker Chrome 17:06:13.365 and Edge 17:06:23.933, empty busy reasons; no login or site access. Price1.9.94 unchanged. Proof files supplier-closure-release-20261231-proof.json and supplier-closure-release-workers-20261231.json outside repo.
- Actual production CI 52928394296: classify7/7, Ubuntu13 success/4 conditional skips, Windows44 success/1 conditional skip (job163865018754), Pages13 success/8 conditional skips (job163866818728, exact Deploy dashboard and published snapshot steps successful). CF 52929007649 publish job163866980772 14 success/2 skips, Redwolf 52929007670 catalog job163866980549 9 success/2 skips; exact run-name source and upstream run markers. Live 17:12:50 KST internal4/external4 eight HTTP200 byte-exact SHA256 against source/public projections. Evidence supplier-closure-release-ci-results-20261231.json and supplier-closure-release-sites-20261231.json. Log Archive 17:10 result0.
- First flag attempt stopped fail-closed at Chrome receipt predicate (PowerShell array-wrapping suspected; individual checks subsequently passed); no file created. Second stopped on actual Blue poll mutex, no file created. Blue Ready/LastTaskResult0 subsequently observed. Revalidated all evidence and safe mutexes, atomically created ignored local supplier-hub-extension/runtime/supplier-owned-window-enabled.json {"enabled":true,"version":"0.1.43"} at 17:14:43.319 KST, SHA256 A486D5111E81F95D1CAF14783C9C037E58743931D6394E71C65C9C925DBF1EAB; activation proof supplier-closure-activation-20261231.json. Rollback: remove only that exact flag in safe idle window; preserve existing Price activation.
- Behavior: only automatic newly created Supplier anchor+inactive target paired lease, never existing/reused/manual tabs or whole process/window. User activation/focus/navigation/moves/extra tabs invalidate ownership, exact terminal same-day publication plus shared cached downstream proof and idle checks required. Synthetic inactive click does not prove real Supplier page/export behavior. Browser adoption events are not transactionally atomic; conservative checks retain ambiguous windows. Actual activation read by worker, first natural Supplier inventory/export/closure (next 08:00), price natural closure, natural 403 handoff and 15-min x3 recovery remain UNVERIFIED; no forced run. Existing 18:00 conditional retry and 20:00 price protected. Remote alert destination unselected; local notification is not remote delivery proof.


## 2026-12-31 17:32 KST - ChatGPT preflight remote alert and archive interim restore
- User requested immediate remaining work. Independent ChatGPT condition watch "MP 사전점검 원격 경보" created and enabled with KST scheduled checks 06:57, 07:57, 11:57, 14:57, 19:57, first 2026-12-31 19:57. Read only exact corresponding slot receipt and scheduled task status; only warning/error/unconfirmed/offline alerts, no older repeated warning, no wake or collection/login/republication; no external messenger/email, credentials or raw data. This is a scheduled remote review, not guaranteed immediate push. Existing HOST scheduled tasks and existing ChatGPT regular/paused/archive tasks unchanged.
- Manual run-now test at 17:31:34 KST read actual historical 15:00 preflight receipt observed 14:55:25: Whale price eligible1/package1.9.94 worker-unverified, status warning, notification pending, scheduled LastTaskResult1; Chrome verified, Edge metadata-only. This is historical test only, not new fault. Current conversation received result, natural scheduled remote notification and phone push delivery remain unverified; no fake warning generated.
- Archive read-only interim at 17:30:56 KST: 132 receipt chain entries 2026-12-27 21:24:26 to 2026-12-31 17:10:20 (91.765h), zero receipt-chain breaks, non-ok batches, event gap flags, record-ID discontinuities, artifact missing/size errors across 1593 artifacts; sum recorded artifacts 2.925GiB (not total archive/restore overhead); latest four SHA256 exact. Root ACL only BUILTIN Administrators and Taegu_TP manag. Last natural archive 17:10 result0, next 17:40. Seven-day 168-hour continuity not yet established, existing Jan 3 final observation intact.
- Actual sample restore at 17:32:35 KST from batch 20261231T0810083694300Z into protected C:\MarketPulse-LogArchive\verification\restore-sample-20261231-1732, 4/4 byte SHA256 and copied-file checks passed; TaskScheduler 295 events RecordId36649..36943, PowerShell 2048 events RecordId2052794..2054841, two JSON reports parse-valid. Restore ACL same two principals, source untouched. Proof restore-proof.json in that directory. No raw logs externally transmitted. No operational code or extension/task changes.
