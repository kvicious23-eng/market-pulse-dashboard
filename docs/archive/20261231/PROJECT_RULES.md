# Market Pulse — 현행 프로젝트 운영 규칙 (PROJECT_RULES)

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


- 19:56 검증 보충: 최종 합본 JS LF/CRLF 각57/57, 4개 데이터 파일 검증 PASS PID15588. 공통 PS 32개 명령 및 파일 일치 확인. 전체 Windows PID21980(19:48 시작) 12/32 후 Git 진단 success 단계 exit1. 같은 스크립트 별도 직접 호출(19:55, PID21980 재사용) exit0. 원인 미확정; 전체 통과 아님. 20시 정규 보호 위해 운영 FF/CI/재로드 미수행.

## 2026-12-26 — Pages 게시 범위 감사 (격리 후보)
- 대시보드와 의도된 설치 다운로드만 게시한다. 저장소 루트 전체 대신 명시적인 30개 자산(신규 브랜드 허용 규칙 유지)을 staging하고, 운영문서/스크립트/확장 소스/로컬 reports는 제외한다. 실제 게시 후 6개 제외 경로 404/410 확인 및 기존 실제 데이터 검증을 모두 요구한다. 이는 접근 인증을 새로 제공하는 것이 아니며, 운영 미반영 상태이다.

## 2026-12-26 — 시스템 감사: 운영 진단과 실제 업무 분리 (격리 후보)
- 운영 진단 로그/트랜스크립트 기록 실패는 업무 취소·실패 판정·재시도 소비의 원인이 되어서는 안 된다. 공유 파일 실패 시 프로세스별 fallback, 최종 stderr; 실제 import/publish/ledger의 반환값·검증·잠금·예산은 그대로 유지한다. 상태·거래·검증 영수증 기록은 계속 fail-closed.
- 전체 감사 근거 및 남은 위험: [SYSTEM_AUDIT_2026-12-26.md](../../../SYSTEM_AUDIT_2026-12-26.md). 현재 운영 1.9.91/0.1.38. 이번 후보의 브라우저·계정·ID·가격·재고·예약 변경 없음. 격리 검증 중, 운영 미반영.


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


## 2026-12-25 — 경쟁모델 오류 증거 보존 및 재고 검증 재확인

- 경쟁모델 결과에서 `ok=false`인 접근 차단(`access-check`) 및 상품 식별정보 불일치(`product-identifiers-mismatch`)는 게시 변환 시 별도 고정 코드로 보존한다. 다른 미확인 원인은 기존 `product-unavailable`로 처리하고 원본 상세/실제 상이 ID 등은 게시에 추가하지 않는다. 모든 실패는 현재 최종가 null, 비교·알림 비적격, 기존 검증가의 날짜가 있는 참고만 보존. 전체 phase 완료는 4건 모두 가격 검증 성공이라는 뜻이 아니다.
- HTTP403 서버 원인은 관측만으로 확정하지 않는다. 상품 옵션 식별정보 다름은 접근 차단/품절로 간주하거나 카탈로그를 자동 수정하지 않는다. 복구 우선권과 원래 예산·인계 유지. Supplier CSV는 파일명이 아니라 내부의 직전일 집계 존재로 검증; 최신 유효 CSV 없으면 강행 금지. 가격 1.9.89 / Supplier 0.1.38 및 기존 예약 유지.
- 09:50:18 KST 안전 FF 64acb71 운영 반영. 가격/Supplier 런타임 및 원본 가격·재고·이력·카탈로그·정규 예약 미변경. 실제 CI 및 8 사이트 검증 완료; 새 오류 분류는 다음 자연 경쟁 회차부터 적용되며 과거 데이터 변경 없음.


## 2026-12-23 — 가격 1.9.89 최초 정규 자연 회차 최종 검증 완료

- 12:00 Whale 정규 회차 실제 1.9.89 12:00:04.848~12:11:58.913 KST, 정본 16/16 정확 신원, 초기·최종 접근차단/누락/미시도/기타 미해결 0, Edge exact fallback ready eligible=1, 인계 없음. 12:13:21 정상 Git 게시 b2f24eb58c00402f580b4c46e2c0f4b3c98bd9c6, 12:30 중복 생략. Windows/Ubuntu/Pages 51235521587, Cloudflare4 51236088547, Redwolf 51236088440 실제 success 및 12:46 내부4/외부4 16모델 전체 필드 일치(정상 공개 projection 차이 제외). 1.9.88 이후 1.9.89 최종 자연 검증 완료. Supplier0.1.38 및 기존 정규 예약 유지. 동일 수집/게시·reload·sync 반복 금지.

## 2026-12-23 — 가격 1.9.89 운영 적용 및 카탈로그 실증

- Source 3657f05 정상 FF. Chrome/Whale/업무 Edge 실제 1.9.89 worker 검증, 09:17 Whale·Edge 각각 sync 및 별도 verify 16/16 전체 신원, 두 저장 파일 정본 전체 제품 payload 일치, Chrome 정본 SHA256 불변. Windows/Ubuntu/Pages/Cloudflare4/Redwolf CI success 및 내부4/외부4 전체 데이터 일치. 동일 작업 재수집·재로드·동기화 반복 금지. 1.9.88의 12/22 20시·12/23 07시 자연 증거와 1.9.89 최초 12시 자연 증거를 구분한다. Supplier0.1.38 및 예약 유지.

## 2026-12-23 — 가격 카탈로그 저장/동기화 복구 (1.9.89 후보)

- Chrome 정본을 변경하지 않고 Whale/일반 Edge Default에만 SHA-256 검증된 원본 UTF-8을 전달한다. 짧은 gzip/base64url fragment를 지원하며 압축 해제 크기 상한, 기존 sender/version/nonce/120초·유휴·제품 검증·backup/serial commit·readback 보호를 유지. 저장 타이머 의존 및 실제 대기 Promise를 두 경로에서 동일하게 연결하며 실패 영수증은 제한된 사유만 남긴다. 재수집/재로그인/프로필·예약 변경 없음. 실제 파일/worker 영수증/CI 확인 전 후보로 구분한다.

## 2026-12-23 경쟁모델 게시 복구 게이트 보완

- 최초 내 상품 커밋의 Pages 성공 경로 유지. 실패한 최초 커밋의 후속 성공은 main의 실제 성공 CI(update/windows_history/deploy), 최초 커밋→성공 커밋→현재 HEAD ancestry, 현재 브랜드·가격/경쟁이력 파일 동등성, 깨끗한 repo 및 잠금, 동일 sourceRunId/scanSlot 및 활성 카탈로그 전체, 실제 내부 Pages payload 동등성을 모두 검증해야만 경쟁모델 단계 시작 가능. 복구 성공 commit/runId를 큐에 기록; 원래 예산/nonce/후속복구/중복방지 그대로 유지. 미확인/다른 회차/불일치/잠금 충돌은 시작 금지.

## 2026-12-23 — 가격 1.9.88 Windows CI 인코딩 복구

- Windows PowerShell 5.1의 기존 UTF-8 BOM 게이트를 유지한다. browser-profile.ps1, edge-fallback.ps1, test-edge-profile.ps1의 BOM만 복원(본문 동일). 가격/재고/이력/수집 로직과 Supplier 0.1.38, 예약 유지. 기존 전체 CI 성공 및 실제 사이트 비교 후 게시 성공 판정.


**정비 기준일: 2026-12-21 KST.** 이 문서는 Market Pulse/레드울프의 현재 유효 규칙을 정의한다. 날짜별 관측·버전·테스트는 별도 문서에서 관리한다.

## 가격 공통 시작 페이지 종료 및 Edge 복구 사전검사 (2026-12-22, 1.9.88 후보)

- Chrome/Whale 공통 one-shot 페이지는 다른 실제 탭 존재가 확인될 때만 자신의 탭을 닫는다. 마지막 탭, 공통 제어 페이지만 존재 또는 조회 실패는 보존해 cold-start 초기 worker/첫 상품 진입 전 브라우저 종료 위험을 줄인다. 새 상품 요청·주기 타이머·재시도 추가 없음. 실제 사용자 종료/브라우저 자체 재시작은 기존 worker identity/정지 증거와 Edge 전체 인계 정책 그대로.
- 공통 회차 시작 전 일반 Edge root의 가격 확장 C:\MarketPulse\chrome-extension 정확 경로 및 활성 등록 개수를 읽기 전용 로그에 기록한다. Supplier Hub 설치와 가격 확장은 별개. 0개/복수면 Edge 인계 기존 fail-closed 유지, 정상 primary는 계속 허용. 자동 설치/프로필 선택/Preferences 편집 금지. 실제 1.9.88 worker 확인 전 운영 버전과 구분.
- 12/22 Supplier 0.1.38 실제 오전 Chrome 로그인 성공, 12/21 CSV 게시 및 11시 중복 생략. 기존 인증/재고/가격 산식/이력/예약 불변; 조건 적격 자연 재수집은 별도 증거 필요.

## Supplier 0.1.38 운영 확정 (2026-12-21)

- Source 81514607000b5a6ebb052e65e29fd048d8167b2b: Chrome 16:37:03, 일반 Edge Default 16:37:26 KST actual worker verified, Busy 없음 및 두 알람 정상. Native/PowerShell 8/8, JS LF/CRLF 각 55/55.
- CI source runs 50752704593 (Windows/Ubuntu/Pages), 50753267649 (Cloudflare), 50753267596 (Redwolf) success. 기존 가격 1.9.87, 18개 모델 및 예약 보존. 다음 실제 정규 오전과 조건 적격 회차 검증 전 별도 일회성 감시 유지; 금일 유효 CSV 이미 게시, 강제 다운로드/로그인 금지.

## Supplier 인증 실패 진단 보존 (0.1.37 도입, 0.1.38 운영 유지)

- 인증 진단은 실제 공식 화면, Native 상태, 보호 상태를 구별: 이전 pending/blocked 존재 및 동일 버전 여부는 boolean만 기록; 제출 함수 호출과 실제 submitted/submitObserved를 독립 기록, 미관측 null/unknown. 실제 제출 없이 차단되면 반복 로그인 실패로 보지 않는다.
- 각 확인 과정의 시작(실제 시도 armed)·종결 고정 상태/이유, 시각, 브라우저/버전, 진단 단계/종류, 안전한 화면 관측을 브라우저 당일 감사(첫 30+최신 130)와 HOST `reports/supplier-auth-diagnostics/YYYYMMDD/*.json`에 별도 기록. HOST 저장은 best-effort, 파일은 고정 허용값+형식·브라우저·시각·일별 상한 검증, 원본 HTML/URL/계정·암호·토큰/자격증명 버전 값 미저장, 공개 커밋 금지.
- 진단 전용 요청은 큐·소유권·예약·인증 상태를 건드리지 않는다. 진단 실패로 인증 재시도·인계·기존 제한·게시 정책을 변경하지 않는다. 근거 부족 시 원인 미확정. 0.1.36 busy 보호를 포함하고 운영 설치/정규 회차 확인 전 후보로 구분한다.

## Supplier 오전 인증 재시도 (0.1.38 운영, 사용자 승인 2026-12-21)

- 정상 세션은 재사용하며 매일 강제 로그아웃/로그인하지 않는다. 동일 자격증명 버전의 기존 차단은 실제 제출 및 제출 이벤트가 확인되고 종결 공식 로그인 폼 잔류(post_login_probe/login_form_persisted)가 확인된 일반 실패만 다음 KST 날짜의 Chrome 정규 오전 재고 인증 경로 08:00~08:04:59에 1회 갱신한다. 주기 세션 확인/11·14·18 재수집/Edge 경로는 이 예외를 사용하지 않는다.
- 재시도 허용은 제출 전 영속 차단 및 pending과 함께 소진; 같은 날 재제출 금지. 추가 인증·접근 제한·명시 계정 오류·중단·불명확한 판독/제출은 예외 대상이 아니며 기존 보호 유지. 세션 연결 확인 시 기존 정상 해제 규칙 유지. 과거 버전 상태는 실제 시작 및 종결 일치 기록과 안전한 후속 이력까지 남은 경우만 이행; 누락·오래된 오류 필드만으로 차단 해제 금지. HOST 감사 기록이 있다고 브라우저 상태를 임의 편집하지 않는다.
- daily_retry_attempt_started 고정 사유로 실제 재시도와 일반 확인을 구분하며 기존 감사 보존·민감값 금지. 운영 반영/자연 오전 결과는 별도 실증. 기존 08:05 Edge 인계 및 가격·조건부 CSV 재수집 정책 불변.

## 0. 작업 연속성과 우선순위

- 새 대화, 다른 담당자, Codex 및 자동화 작업은 먼저 **이 문서**, [CURRENT_STATE.md](../../../CURRENT_STATE.md), [CHANGELOG.md](../../../CHANGELOG.md), [QA_CHECKLIST.md](../../../QA_CHECKLIST.md)를 읽는다. 장애 작업은 [INCIDENT_HISTORY.md](../../../INCIDENT_HISTORY.md)도 확인한다.
- 기존 2026-09-16~12-16의 전체 원문은 [PROJECT_RULES_ARCHIVE_20261216.md](../../../PROJECT_RULES_ARCHIVE_20261216.md)에 바이트 단위로 보존했다. 과거 버전·시간표·가격/경쟁 정책은 당시 이력이며 현재 실행 지시가 아니다.
- 사용자의 최신 명시적 결정과 본 현행 규칙을 따른다. 세부 구현은 현재 main의 코드·테스트 및 해당 버전의 승인된 상세 기록으로 대조한다. 이전 문서의 시간표/버전/경쟁 배송비/인증 인계 내용이 현행과 충돌하면 적용하지 않는다. 반대로 기존 안전 검증·근거·복구 한계를 문서의 요약을 이유로 제거하거나 약화하지 않는다. 미확인 불일치는 작업을 중단하고 증거를 확보한다.
- HOST PC C:\MarketPulse와 GitHub kvicious23-eng/market-pulse-dashboard의 검증된 main을 기준으로 한다. 사용자 요청·결정, 정책 변경 이유, 버전·커밋, 회귀 결과, 실운영 확인과 미해결 리스크를 해당 문서에 같은 작업에서 갱신한다. 단순 자동 가격/재고 데이터 갱신은 정책 변경이나 새 릴리스가 아니다.

## 1. 운영 일정 및 브라우저

| 구분 | 현행 기준 (KST, 매일) |
|---|---|
| HOST PC | 사용자 설정 06:30 자동 전원, 자동 로그인; 23:00 종료 정책. BIOS 설정값 자체는 직접 확인 전까지 추정하지 않음 |
| 내 상품 | 07:00 Chrome / 12:00 Whale / 15:00 Chrome / 20:00 Whale |
| 지정 쿠팡 경쟁모델 | 07:00·15:00 내 상품의 Pages 성공 및 후속복구 종료 확인 후 별도 조사. 12·20시는 신규 경쟁 조사 없음 |
| 가격 업로드 | 검증 완료 파일을 다음 1분 감시 주기에 즉시 업로드; 07:30·12:30·15:30·20:30 예약은 누락 복구 |
| Supplier Hub | 독립 08:00 Chrome 우선, 08:05 유효 CSV/큐 미확보 시 Edge 담당, 검증 통과 즉시 게시; 08:31 보조 예약 ; 11:00 / 14:00 / 18:00 KST (07:00/12:00/15:00/20:00 existing price schedule unchanged; batch-lag recovery only, see 7.1) |
| 후속 감시 | 07~23시 1분 감시; 중복 실행은 기존 mutex·실행 ID·영수증으로 차단 |

- 현재 가격 기준 버전: **1.9.91**, Supplier Connector: **0.1.38 운영** (2026-12-21 16:37 KST Chrome/일반 Edge 실제 worker 및 두 알람 실증, source 8151460). 차기 자연 오전 인증·조건부 재수집 실증은 별도다. 세 가격 브라우저와 두 Supplier 브라우저의 실제 설치/실행 상태 및 자연회차 증거를 [CURRENT_STATE.md](../../../CURRENT_STATE.md)에서 각각 관리한다.
- Windows가 공통 요청과 진행 감시를 담당한다. 2026-11-06 15:00 이후의 회차 배정은 chrome-extension/scan-policy.js의 효력 시각별 정책을 사용한다. 과거 회차는 당시 정책으로 검증한다. 11/3~9 Chrome 40초 관찰은 종료되었으며 11/10부터 20초 간격으로 복귀했다.
- 수집/전체 Edge는 최초 시도+2시간, 다음 슬롯, 슬롯+140분 중 가장 이른 기한을 공유한다. 게시/후속복구는 최초 게시 시도+2시간, 다음 슬롯, 슬롯+150분 중 가장 이른 기한을 공유한다. 현재 시간표의 절대 상한은 수집 09:20/14:20/17:20/22:20, 게시 09:30/14:30/17:30/22:30이다. 지연 시작·재시도·전환·새 작업으로 예산을 연장하지 않는다. 실제 원래 마감과 남은 예산을 확인한다.
- Commander는 원격 지원·점검용이다. 로컬 예약 수집·검증·게시의 필수 실행 조건이 아니다. PC 켜짐·작업 예약 Ready 또는 브라우저 창 열림만으로 해당 회차 성공을 선언하지 않는다.

## 2. 상품·브랜드·카탈로그 정본

- 운영 목록은 현재 관리 Chrome 저장 카탈로그이며 매 회차 활성 목록의 식별자와 결과를 대조한다. 브랜드는 자동 발견·슬러그 충돌 검사·정규 경로 생성. 고정 모델 수를 강제하지 않는다. 삭제/변경 상품은 다음 검증된 게시에서 반영하고 과거 이력은 보존한다.
- 등록 URL의 productId, itemId, vendorItemId 모두 정확히 일치해야 한다. 동일 브랜드/MTM 또는 VendorItem ID 중복, 충돌하는 브랜드 슬러그, 요청과 다른 목록은 검증 실패다. SKU/상품코드는 관리 입력의 원문·앞자리 0·문자열을 유지한다.
- Chrome 관리 저장이 공용 운영 목록을 갱신한다. Edge/Whale 임시 검증 목록이나 수집 결과가 Chrome의 제품 설정, SRP, SKU, 경쟁모델, 활성 여부, 메모, 닉네임, 레드울프 체크를 덮어쓰지 못한다. 여러 탭의 오래된 저장, 부분 쓰기, 요청·응답 유실은 기존 카탈로그 거래/복구 검사로 처리한다.
- 제품명은 입력한 공식 모델 표기를 대소문자 그대로 보존한다. 구형 링크는 기존 정규화 규칙으로 찾되 표시명을 변형하지 않는다. SRP는 관리 화면에서 사용자만 입력하며 삭제한 값을 구형 수집에서 되살리지 않는다. 사양은 CPU → RAM → SSD → GPU → OS, 화면 사양 제외. 공란은 생략, 빈 폼 저장 시 기존 사양을 지움. 닉네임은 브랜드와 모델명 사이, 18자 제한 및 모바일 줄바꿈 지원.
- 동일 가격 회차를 재시도할 때 관리 메타데이터(상품 선택, 닉네임, 사양)의 정합성을 다시 확인하되 가격/가격 이력을 재계산하지 않는다.

## 3. 내 상품 가격 정의와 검증 (product-page-v1)

| 항목 | 현재 산식·판정 |
|---|---|
| SRP | 수기 기준가; 없으면 SRP 미입력 |
| 표시가 | 정확히 선택된 상품 가격 영역의 화면상 최상단 가격(최상단이 취소선이면 그 금액); 화면 위치 근거 필요 |
| 매칭차액 | 표시가 − SRP. 음수 허용; 어느 한쪽이 없으면 미확인 |
| 상품페이지 현재 가격 | 같은 회차, 동일 상품/옵션/판매자의 현재 상품금액. 카드할인 전 기준 |
| 쿠폰할인 총금액 | 표시가 − 상품페이지 현재 가격. 배송비·카드 제외. 주문서 세부 할인 항목 합계와 강제로 맞추지 않음 |
| 카드할인 전 금액 | 내 상품: 상품페이지 현재 가격 + 검증된 배송비. 지정 Rocket 경쟁모델: 상품페이지 현재 가격 |
| 카드할인 | 상품페이지 현재 상품금액에 검증 카드별 할인율·상한 적용, 가능한 최대 실제 할인액 선택 |
| 최종 실구매가 | 내 상품은 카드할인 전 금액 − 카드할인; 지정 Rocket 경쟁모델은 상품페이지 현재 가격 − 카드할인 |

- 기존 상품 가격 범위·ID·근거·파일 검증과 소수점 절사/정수 금액 및 최대 한도 처리를 유지한다. 정확한 가격 영역, 제목/현재가 연결·최상단 좌표의 근거 없이 취소선이나 CSS/JSON-LD만으로 기준가를 만들지 않는다. 추천, 타 옵션, 적립금, 보험/케어, 관련 상품 금액 제외. SRP와 표시가 관계만으로 이후 계산을 중단하지 않는다.
- 주문서의 일반쿠폰/와우 전용 즉시할인은 실제 해당 행에서 보존하는 상세 금액이다. 와우 전용 쿠폰은 카드/배송비 전 주문서 환산 상품금액이 상품페이지 가격과 같을 때 included; 더 낮으면 excluded(계정 귀속 가능, 계산 제외); 높거나 비교 불가면 unverified; 0원은 none. 관측 금액 및 treatment, 비교 금액을 별도로 보존한다. 표시된 쿠폰을 상품페이지 가격에서 재차 차감하지 않으며 차액을 임의 쿠폰 항목에 나누지 않는다.
- 관측 필드 observedWowCouponDiscount, wowCouponTreatment, checkoutPreCardItemPrice, wowCouponDiscount, excludedWowCouponDiscount를 기존 규칙대로 보존한다. 와우 회원 총 추가 혜택/와우 전용 카드 즉시할인은 쿠폰 계산과 교차 검증에 섞지 않는다. 쿠폰 총금액과 상세 근거는 다른 개념이다. 과거 원본/이력의 가격 산식을 소급 변경하지 않고, 산식 변경 첫 회차의 가격 변동 비교 기준을 분리한다.
- 가격에 관한 세부 경계·회귀 예시는 archive 481~566행, 710~761행 및 2026-11-16 정책, 현재 scripts/test-product-page-price.*, test-discount-rules.mjs, test-competitor-policy.mjs를 대조한다. 과거 주문서 기준금액을 재적용하지 않는다.

## 4. 상품페이지·주문서·카드 수집 안전

- 단일 상품페이지 방문에서 가격·쿠폰·카드 ⓘ를 확인한 다음 같은 탭에서 바로구매로 이어간다. 쿠팡이 새 자식 탭을 열면 해당 실행이 소유한 탭만 확인/정리한다. 정기/수동·전체/선별 복구는 동일 검증 함수를 사용한다.
- 구매 버튼 직전 정확한 세 ID, HTTPS 공식 상품, 수량 1, 케어 미선택, 활성·가림/위치 안정성 재검사. 버튼 클릭과 닫기는 검증된 단일 대상에 한 번. 주문/결제 화면과 결제하기 표시 확인 후 읽기만 한다. 실제 결제/주문 확정, 배송지·결제수단·옵션 변경 금지. 실패 또는 응답 유실 뒤 같은 바로구매를 반복하지 않는다. 탭을 임의 생성/종료하지 않는다.
- 바로구매 없음/비활성은 품절; 주문서 화면 미확인/진입 오류와 품절을 구분한다. 품절에는 주문서 쿠폰·현재 최종가 미확인, 카드 조건만 참고로 표시. 정상 주문서는 할인 영역 최대 4회 판독; 실제로 없는 항목만 0원; 라벨은 있으나 금액 불명·다른 라벨 경계 침범이면 unverified. 개인정보·결제정보 수집 금지.
- 카드 즉시할인 안내가 없으면 none=0원. 안내가 있으면 동일 상품 카드 행의 유일한 ⓘ만 찾아 화면 중앙으로 이동·활성화 후 새 좌표와 후보를 250ms 간격 최대 8회 안정 확인, 클릭 직전 재검사한다. 과거 좌표 재사용·무관 ⓘ·복수·가림·화면 밖 클릭 금지. 확인된 팝업/iframe/Accessibility/DOM 근거에서 카드사별 rate/limit/조건을 검증한다. 서로 다른 카드율은 각 조건의 실제 금액을 계산하여 최대값을 선택한다. 한도 미표기임이 확인된 경우에만 한도 없이 계산. 요약 최대 N%만으로 captured 판정하지 않는다.
- 카드 상세가 partial/unverified면 카드할인액과 최종가는 미확인. 구매 가능 및 주문서 검증된 상품은 파란 카드 재확인 상태와 카드 전 가격을 표시하되 현재 최종가 비교·변동 알림에서 제외한다. 품절에서는 조건만 표시한다. 안내/팝업·진단 원문에 개인 결제정보·토큰·추적 URL을 저장하지 않는다.

## 5. 가격 수집 실패·전체/모델별 복구

- 명시적 회차, 실제 시작, 원래 요청·실행 ID, 정확한 대상목록, 완료 JSON/시간/버전/결과 수와 증거를 대조한다. 공통 기본 요청은 고정 목록을 사용한다. 누락/손상/중복/신원/회차/영수증 불일치 등 회차 무결성 오류는 전체 게시 차단. 정상 전체 회차 안의 개별 모델 실패는 해당 모델만 파란 재확인, 정상 모델 게시; 오류 모델의 직전 검증가는 시각을 명시한 참고값으로만 남기고 현재 순위/차액/변동/알림 제외.
- Chrome/Whale의 확인된 HTTP403과 Access Denied, 확인된 프로세스/워커 중단 및 기존 증거 기반 전환 조건은 전체 Edge 재수집으로 인계한다. 확인된 워커 중단은 기본 브라우저 자체 재시도 없이 전환. 단순 응답 지연, 누락 파일, 열린 창·탭 유무만으로 종료나 차단을 단정하지 않는다. 실제 비실행·원래 요청/목록·마감 확인 후 인계하며 공통 mutex/소유권을 준수한다.
- 로컬 파일 저장 실패 경로는 고유 이름으로 저장 재시도·기존 기본 브라우저 전체 재수집 1회 후 실패 시 전체 Edge라는 별도 보존 규칙을 유지한다. 미확정 응답을 재실행 근거로 사용하지 않는다. Edge는 별도 요청, 영수증 및 전체 결과로 검증하고 늦게 온 원래 브라우저 결과와 섞지 않는다.
- 전체 Edge 결과의 첫 Pages 배포가 성공하면 10분 이상 뒤 당시 파란 오류 모델만 선별 Edge로 재수집한다. 첫 선별 뒤 해당 일시 오류가 남으면 완료 후 10분 이상 뒤 한 번 더(선별 최대 2회). 회차의 원래 기한·정상 모델 결과·이력·경쟁 조사 직렬화를 유지한다. 미해결은 이후 정기 회차에서 새로 확인한다. 실제 수집/게시·작업 종료를 구분하고 허위 성공을 만들지 않는다.
- 네트워크·권한·파일 저장·실제 브라우저 생존·상품별 오류를 별도 분류한다. 실행별 진단 수집은 허용된 고정 필드만 사용하며, 관측 부재는 0건이나 접근 차단의 증거가 아니다. 세부 경계는 COMMON_PRIMARY_RULES_1.9.62.md, UNIFIED_PROCESS_REAUDIT_1.9.64.md, PROCESS_BOUNDARY_AUDIT_2026-11-04.md 및 현재 테스트를 참조한다. 이들 문서의 시간표/버전은 역사적 기록이다.

## 6. 지정 쿠팡 경쟁모델 가격

- 사용자 지정 로켓배송 모델만 사용한다. 상품관리에서 각 내 상품의 브랜드·모델명·쿠팡 URL·비교 메모·활성값을 0개 이상 지정. 다나와·에누리·네이버 판매처 검색 및 구형 Top5/다른 판매처 경로는 폐기. 동일 Product/Item/VendorItem 구성을 여러 모델에 연결해도 회차당 한 번만 수집; 다른 옵션·판매자는 별도 대상.
- 07/15시 내 상품 정상 Pages 성공·후속복구 완료 후 별도 phase/nonce/완료 결과를 사용한다. 수집 브라우저는 해당 회차의 성공 소유 브라우저이고 확인된 기본 경쟁 워커 장애는 원래 예산에서 전체 Edge 1회 인계. 원래 기한·고유 실행 ID·직렬화·목록 일치·불명확 요청 중복 방지. 수집 시작에 남은 75초 미만이면 새 상품 시작 금지.
- 1.9.87부터 경쟁모델 배송비의 수집·필드·검증 게이트·가산·화면 컬럼·Excel/히스토리 컬럼은 제거한다. 로켓배송 전용이고 해당 항목은 0이라는 사용자 정책이다. 경쟁 최종가 = 상품페이지 현재 상품가격 − 검증된 카드할인. **내 상품 배송비·카드·쿠폰 및 기존 가격 로직을 변경하지 않는다.** 과거 schema 2의 0/null 배송비만 허용해 나머지 16필드/최종가격 보존한 schema 3으로 변환; 유료/비정상 값 발견 시 변환 중지. 구형 payload 배송비는 계산에 적용하지 않는다.
- 동일 회차 내 검증된 가격만 순위·내 상품 대비 차액에 사용. 실패/품절/미수집은 현재 비교에서 제외, 과거 정상가는 날짜 표시 참고값만 사용. 12/20시는 직전 경쟁 조사 참고값만 유지하며 현재 비교에서는 제외. 등록 없음 표시, 모든 지정 모델을 표시(Top5 제한 없음), 경쟁 SRP/SKU를 내 상품에서 복사하지 않는다.
- 내 상품의 offer, 가격/시각/이력·Supplier·카탈로그 메타데이터는 경쟁 단계 게시에서 그대로 보존한다. 기존 경쟁 가격 이력 중복 방지, 삭제/연결 변경은 최신 카탈로그를 우선한다.

## 7. Supplier Hub 인증·독립 수집·자동 인계

- 가격 및 Supplier 작업은 독립. 08:00 KST Chrome Supplier Connector로 공식 대시보드 https://supplier.coupang.com/dashboard/KR 접속, 공식 xauth.coupang.com 인증 경로 사용. 로그인 성공은 공식 대시보드 위젯/실제 업무 화면 증거로 확인하고 URL 또는 저장된 과거 연결 상태만으로 판정하지 않는다.
- 같은 프로필에 정상 기존 탭이 있으면 재사용. 탭 소실·탭/화면 판독 기술 오류는 기존 제한된 새 탭 1회 복구; 일반 창이 없으면 검증한 일반 창 생성. 로그인 제출 결과가 불분명하거나 동일 자격증명 버전 차단이면 자동 반복하지 않는다. 위 0.1.38 후보의 실증된 일반 실패 다음 날 Chrome 오전 정규 1회 예외만 허용한다. 비밀번호 갱신 필요, 추가 인증, 접근 제한은 공식 화면에서만 처리한다. 사용자의 명시적 1회 재시도 버튼과 보호 규칙을 우회하지 않는다. Native Host 연결 성공·계정 등록 여부와 실제 인증 성공을 구분한다.
- 식별된 공식 팝업의 단일 X/닫기(최대 3개)를 확인 후 닫고 실제 사라짐을 확인한다. 신청/구독, 추가 인증/접근 제한, CSV 요청/내역 대화상자를 임의로 닫지 않는다. 공식 선택 가능한 비밀번호 권고의 나중에 변경하기와 한국어 전환은 기존 승인된 안전 처리만 한다.
- **08:05 최신 유효 CSV/당일 게시 큐가 없으면** HOST의 deadline 검사로 Edge 독립 프로필 복구 담당권을 할당한다. Chrome에 로그인 차단·403·추가 인증이 있어도 Edge는 자기 공식 세션을 확인하여 허용된 로그인/수집을 수행할 수 있다. Chrome 복구가 전제조건이 아니다. Edge 자신의 인증/접근 제한은 대기하고 보안 승인을 우회하지 않는다. 미확정 기존 요청/예약은 복구하지 못했다고 중복 제출하지 않으며 날짜별 소유권·실제 요청 상태를 검사한다. 기존 보호 규칙과 하나의 당일 게시 큐를 유지한다.
- Edge 확인 전용(watchOnly) 및 blocked 상태는 실제 다운로드 성공 증거와 별개다. 08:05 실패 기록은 그 시각의 역사적 상태이고, 그날 최종 성공은 큐 상태와 실제 웹 반영으로 별도 확인한다. Edge의 자체 15분 세션 확인·1분 CSV 알람 등록 확인, 08:05 Windows 예약 실패 시 2분 간격 최대 두 번 로컬 재조정은 활성 CSV 예약을 초기화하지 않는다.
- 네이티브 통신 오류는 등록/금지/시작/조기 종료/프로토콜/시간초과 등 고정 분류로 기록하며 계정·토큰·비밀번호·원문 브라우저 오류를 남기지 않는다. 전용 Supplier Edge 자식 실행 시 정상 System32 cmd.exe를 프로세스 로컬 ComSpec에 복원, 종료 후 부모 값을 원복. 시스템·보안·타 프로필 설정 변경 금지. 0.1.34 적용 기준이다.
- 가격 확장과 Supplier Connector는 별도 확장/권한이다. 확장 설치 확인·활성 워커·실제 Native Host·인증·CSV 준비·수령·게시까지 각각 검증한다.

### 7.1 쿠팡 전일 배치 지연에만 적용하는 조건부 재수집 (0.1.35)

- 오전 08시 정규 회차(08:05 Edge 인계 포함)에서 공식 CSV 다운로드까지 완료되고, 검증 결과 전일까지의 기간 중 **전일(D-1)만 누락되어 실제 마지막 데이터가 전전일(D-2)** 이며 이전 필요 일자는 모두 정상인 경우에만 당일 11:00, 14:00, 18:00 KST 재접속·CSV 탐색/신규 다운로드를 허용한다.
- 오전 정규 다운로드의 브라우저, 요청 시각, 완료 다운로드 ID, CSV 날짜/수정 시각 및 독점 소유권을 기록한다. 인증 차단·로그인 실패·다운로드 실패·손상/내부 일자 누락·Git 게시 오류 또는 근거 없는 추정만으로는 이 회차를 활성화하지 않는다.
- 각각 정시부터 10분 이내에만 새 요청을 시작한다. 동일 브라우저의 기존 공식 인증 절차와 전용 프로필을 재사용하며, 한 회차당 새 내보내기 요청 1회, 새로운 다운로드 ID 및 요청 이후 파일만 인정한다. 진행 중이거나 완료 여부가 불명확한 이전 요청은 중복 실행하지 않는다. 재인증·보안 제한을 우회하지 않는다.
- 전일까지 유효한 CSV를 얻으면 기존 날짜·스키마·SKU 검증, 집계 및 게시 큐를 그대로 사용해 즉시 배포한다. 당일 유효 파일의 큐 등록/배포가 확인되면 나머지 회차는 생략하고, Git 오류는 기존 게시 재시도 절차로만 처리한다. 다시 전전일 CSV를 받으면 다음 예약 회차만 허용하고, 그 외 오류/미해결 요청이면 안전하게 중단한다. 18시 이후 당일 추가 재수집은 없으며 다음 날은 새 오전 근거로 판단한다.
- Windows 예약 작업 Market Pulse Supplier Batch Retry (11:00/14:00/18:00)는 기존 잠금과 동일 날짜 소유권/증거 검사를 먼저 수행한다. reports/supplier-batch-retry.json에 회차별 승인·지연·검증 결과를 남긴다. 오래된 CSV 강제 게시 금지, 기존 가격 수집·계산·스케줄·브랜드 데이터·이력 불변.

### 7.2 Supplier 유지보수 진단 (0.1.36 소스)

- DailyCsv 상태 읽기 실패도 반드시 tick 실행 잠금을 해제한다. 저장 완료 전에 후속 정리·유휴 처리하지 않는다. 알 수 없는 상태에 임의 저장/재요청하지 않는다.
- Edge 확인 전용 탭/DOM 관측의 호출자 대기는 8초로 제한한다. 늦은 관측 결과를 사용하지 않고 미종료 관측은 중복 시작하지 않는다. 관측 실패는 별도 고정 사유로 기록하며 인증 성공으로 간주하지 않는다. 탭 열기·저장·인증·CSV 작업 등 변경 동작에는 관측 제한을 적용하지 않는다.
- 유지보수 영수증에 실행 원인(daily tick, session/premium check, CSV click/download/validation, Edge watch/pending), daily phase/age 및 read-only probe 상태를 분리 기록한다. 기저 관측 호출이 미종료면 계속 busy이며, 실제 유휴 확인 전 재로드하지 않는다. 인증 제한·기존 중복/큐·시간 창을 우회하지 않는다.

## 8. CSV 수령·최신성·재고 계산·게시

- 정규 업무 페이지의 유효한 전체 데이터 다운로드 버튼을 실제 확인한 뒤 하루 한 요청의 상태를 먼저 기록한다. 공식 프리미엄 경로 진입과 버튼 준비 여부는 분리한다. 내보내기 사유·파일명을 임의 변경하지 않는다. 원래 요청의 공식 내역에서 파일명 및 KST 요청시각 ±10초로 유일한 요청 ID를 확보한 뒤 그 ID만 추적한다. 생성 대기 최대 65분, 파일 수령 후 다운로드 최대 20분이라는 기존 경계와 늦은 동일 요청 확인은 유지한다. 요청/수령 클릭이 불명확하거나 여러 후보면 중복 클릭/새 요청 금지.
- 실제 브라우저 다운로드 완료 이력, 공식 정상 출처, 요청 시각, 원본 이름과 파일을 확인한다. Downloads 루트/MarketPulse/MarketPulse/SupplierPending 허용 폴더만 사용, junction/symlink·위조/이전 파일 차단. 파일명 기간만 판단 근거로 쓰지 않는다. **KST 전일 실제 행 포함 및 당월 1일~전일 전 날짜 완전성**(월초 전월 말 및 당월 0 처리), 필수 열, SKU/센터/날짜 중복, 올바른 정수 수량, 원래 요청·파일 신선도 검증. 필요 시 SHA-256/크기 비교; 전전일 데이터는 새 이름이어도 거부한다.
- 정확한 SKU ID로 전체 센터 전일 현재재고수량·전일 출고수량·당월 출고수량 합산. 알 수 없는 SKU, 결측/충돌/불량 수량은 미확인. 해당 SKU의 검증 기간에 실제 행이 없는 경우의 기존 0 처리와 파일 자체 누락을 구분한다. 원본 CSV와 회사·계정·SKU 매핑·원가 등의 업무 원본은 HOST에서 처리하며 공개 배포에 포함하지 않는다.
- 유효 전일 CSV만 기존 게시 큐에 등록하고 **즉시** 기존 합계 게시 경로를 실행(08:30/08:31까지 대기하지 않음). 카탈로그 신규 모델이 아직 가격 미게시이면 기존 게시 신원이 모두 현재 활성 카탈로그와 일치할 때 기존 모델만 재고 갱신하고 신규 모델은 첫 가격 게시에서 합계를 받는다. 누락/충돌/중복/미게시 이름 변경은 기존 안전 게이트로 중단·기록. 같은 날짜/파일 재실행은 중복 커밋/이력 금지. 큐 게시 실패는 기존 간격/횟수와 repository lock에 따른다.
- 쿠팡 전일 배치 지연, 다른 날짜의 CSV, 로그인 실패, 다운로드 실패, 유효성 실패, GitHub push 실패, Pages 실패를 별개로 분류한다. 이전 정상 게시 재고의 실제 기준일을 원본에 보존한다. 화면에서는 당일 필요한 전일 기준이 아니면 세 수치를 미확인/갱신 지연으로 표시하여 오래된 수치를 현재값으로 보여주지 않는다. 정렬도 그날 확인된 판매값만 우선. 원본 보존과 현재 표시를 혼동하지 않는다. 외부 배치 지연이 해결될 때까지 잘못된 재고의 강제 배포 금지.
- 재고 전용 게시는 supplierMetrics·수량 기준일만 갱신하며 내 상품 가격/카드/쿠폰/시각/변동/가격·경쟁 이력은 보존한다. 정상 가격 업데이트는 Supplier 실패와 독립적으로 진행한다. 원본·큐·검증·push·실제 Pages/Cloudflare 데이터 대조까지 각각 확인한다.

## 9. 내부·브랜드 공개 대시보드와 Redwolf

- 정본은 brand/{slug}/market-data.js와 공유 자산·브랜드별 HTML. 기존 dist/market-data.js나 acer/market-data.js를 새 정본으로 사용하지 않는다. 현재 내부 브랜드 GitHub Pages는 https://kvicious23-eng.github.io/market-pulse-dashboard/brand/{slug}/, 외부 브랜드는 https://market-pulse-{slug}.pages.dev/ (신규 브랜드는 영속 슬러그/허용된 프로젝트명 규칙).
- 2026-11-10부터 market-pulse-public.pages.dev의 구형 브랜드 콘텐츠 정기 배포는 폐기했다. 기존 통합 프로젝트는 리디렉션 전환용으로만 유지(명시적 1회 전환 작업, legacy-public-retirement.json). 내부 GitHub 브랜드 URL은 유지한다. 외부 신규 브랜드의 페이지·PNG 터치 아이콘/고유 브라우저 제목을 공통 구조로 생성; 사유 없는 기존 프로젝트 삭제나 DNS 변경 금지.
- 사용자 결정: Cloudflare 무료 기본 pages.dev 주소 유지, 별도 사용자 도메인/유료 서비스 구매·연결하지 않는다. 카페24/Vercel 과거 대안은 현행 운영 경로가 아니다.
- 내 상품 overview의 정렬은 당일 전일 기준 확인된 Daily 출고량 내림차순. 0도 검증 판매량이고 미확인/오래된 데이터보다 우선. 동률은 기존 게시 순서. 링크로 선택한 모델은 보존. 내부·독립 브랜드 공개 사이트 모두 같은 정렬 정책. 가격 비교·경쟁 모델은 기존 표시 기준, 직전 가격 확인 시각은 최종 가격 밑 참고값으로 표시한다.
- 브랜드 제목은 브랜드명 + Price Dashboard. 현재 기존 브랜드 고정 배경색은 Lenovo 빨강, Acer 녹색, Godox 파랑, HP 진한 노랑; 신규 브랜드는 지속되는 고유 색, 같은 호스트 Safari 아이콘 충돌 방지용 브랜드별 180×180 PNG apple-touch-icon 유지. 상단 상태 배지 한 줄·모바일 겹침/넘침 방지. PRICE EVIDENCE에서 SRP/표시가/쿠폰/카드 조건과 실제 확인 시각을 근거와 함께 보존. 현재 가격 비교 불가 구분과 파란 재확인 표시는 숨기지 않는다.
- 소비자용 https://redwolfcorp.pages.dev/ 는 상품관리에서 레드울프 체크한 활성 상품만(기본 off), 브랜드/닉네임/공식 모델명/카테고리/사양/검증 가격/품절 및 관리 쿠팡 링크이다. 체크박스는 상품관리 카드 헤더 브랜드·모델명 영역. **재고, 판매량, 경쟁모델, 비공개 메모·가격이력, SKU·원본 CSV를 Redwolf에 노출하지 않는다.**
- 검증된 구매 가능 가격은 '~' 접두와 '최대 구매혜택가', 확인 품절은 '일시품절 중'. 검증 없는 가격은 표시하지 않는다. 소형 '표시가'는 양의 검증 표시가가 있으면 최종가 또는 품절 위에 표시. showPrices:false면 두 가격 모두 숨김, 품절 상태/링크는 유지. 실제 현재 설정은 CURRENT_STATE.md 참조.
- 현재 소비자 화면 문구: Young4ty Squad SNS 상품 바로가기 안내(로고 포함), 인스타그램 & YouTube 소개 상품, '상품을 클릭하면 [쿠팡 로고] 로켓배송에서' 다음 줄 '자세히 볼 수 있게 연결됩니다 (안전한 링크입니다👌)'. 마지막 마침표 없음. 실제 CSS 현재 스택은 본문 Malgun Gothic / Apple SD Gothic Neo / system-ui / sans-serif, 모델명·가격 Segoe UI 우선. 이전 폰트 후보나 디자인 시안은 역사적이며 현재 코드를 근거로 기록; 변경 시 사용자 결정과 문서를 함께 일치시킨다.
- D1 VIEWS 바인딩(redwolf-catalog-views)으로 KST Today/Month/전체 누적 페이지 열람(재방문 포함), 상품별 누적 방문 집계. 동일 출처 POST는 실제 열기/갱신, 상품 GET은 카운트 후 지정 쿠팡 링크 이동, HEAD·프리패치·프리렌더·read-only count GET는 집계하지 않음(프리렌더 활성화 시 한 번). 모델 누적 조회수 내림차순 → 동률 검증 가격 오름차순 → 품절/가격 미표기 뒤; 조회수 불가시 가격순. 기존 D1 환경/게시 검증 경계를 유지하고 토큰 미설정 시 다이렉트 링크/카운터 미노출 허용. 토큰을 읽거나 공개하지 않는다.

## 10. 안전 게시·원격 작업·검증

- 유지보수 전에 현재 슬롯, 수집/업로드/복구 진행 상태, 다음 예약·남은 시간, repo/main 상태와 원격 대조, 기존 잠금/작업 journal을 확인. 실제 작업 진행 중 강제 수정/재로드/중복 실행 금지. 원격 명령 pending 상태는 먼저 확인, 같은 명령을 중복 발행하지 않는다. 격리 worktree에서 검사 후 정해진 mutex와 운영 저장소 잠금으로 반영한다.
- 모든 게시(가격, 경쟁, 재고)는 기존 공유 저장소 잠금과 journal로 직렬화. 커밋 전 실패 시 이번 소유 출력만 복구, 검증된 커밋 이후 push 실패는 그 커밋 보존 후 재전송. 성공 영수증은 현재 원본/카탈로그 해시·실행ID·회차·커밋 계보·현재 상품/이력 지문을 대조해야 인정한다. 같은 데이터 중복 이력/커밋 금지, 정상 이전 데이터 및 삭제 상품의 히스토리 보존.
- 최초 완료→검증→로컬 결과/CSV/브랜드 데이터→Git push→Ubuntu/Windows CI→검증 커밋 GitHub Pages→성공한 내부 게시 원본에서 독립 Cloudflare 사이트 생성/전송/검사. 실제 사이트 데이터 일치 확인 후 게시 완료 보고. Actions 성공이나 코드 배포는 자연 수집 또는 사용자 기기 화면 성공과 별개다. Redwolf도 독립 workflow와 허용된 공개 자료로 검증한다.
- Pages 배포 파일은 실행 시도마다 고유 이름, 업로드 반환 ID와 만료 여부 최대 8회 조회(첫 회 즉시, 실패시에만 5초). 확인 즉시 배포. 배포 단계 실패 시 원래 파일을 재사용하고 첫 실패 후 10초, 두 번째 실패 후 20초 대기. 공식 Pages 상태 API에서 해당 build SHA의 deployment_failed가 명시적으로 확인되거나, URL 미수신과 연속 3회 HTTP 404로 생성 미확인이 확인되는 경우만 최대 2회 재시도(총 3회). URL 수신은 생성 증거이지 성공이 아니다. 진행 중·임시 오류·상태 API 오류/미확인·콘텐츠 오류·취소·lost 상태는 재배포하지 않으며 원래 실패로 기록한다. 재시도 소진은 실패. GitHub Pages 성공 후 검증 checkout과 실제 내부 브랜드별 market-data.js/HTML, 공유 앱·스타일·엑셀 및 가격/경쟁 이력 파일의 내용 일치를 최대 8회(첫 회 즉시, 실패 시 5초) 읽기 전용 확인하고 불일치 시 workflow 실패로 처리한다. 후속 Cloudflare/Redwolf 성공 및 실제 사이트 검증을 별도로 확인하며 로컬 Git push/큐 published를 실사이트 게시 완료와 혼동하지 않는다. Cloudflare는 성공한 내부 결과만 배포하고 실제 대상 파일의 HTTPS 응답·핵심 필드·원본 보존을 검사한다.
- 코드 수정 시 [QA_CHECKLIST.md](../../../QA_CHECKLIST.md)의 영향 범위 테스트/배포/실행 검증 및 문서 동시 갱신. Windows PowerShell 5.1 한글 스크립트 UTF-8 BOM, JavaScript LF/CRLF 테스트 유지. 세 가격 브라우저 확장 변경은 Chrome·Edge·Whale 동일 버전의 별도 nonce/실행 워커 검사까지, Supplier 변경은 Chrome·Edge를 분리 검사. 코드나 실행 설정이 바뀌지 않은 문서 변경은 확장 재로드·추가 로그인·실수집·수집 데이터 강제 배포를 요구하지 않는다.

- Git 실행 진단(2026-12-18, Windows 공통 git-timeout.ps1): 가격·경쟁·재고·복구의 Git 실패는 수집 실패와 별도 기록. 실패 명령(허용된 명령/옵션만), 종료 코드 또는 실행/예산/시간초과 단계, KST 시각, 경과시간, 회차(확인 가능한 경우), 호출 스크립트와 고유 진단 ID, stderr/stdout에서 확인된 안전한 오류 구문 및 관측 분류를 reports/git-diagnostics/YYYYMMDD/*.json과 호출 로그에 남긴다. 인증·권한·DNS/연결·TLS·원격 변경·충돌·잠금·Git 상태 등을 구분하되 복수 증거는 모두 기록하고 근본 원인으로 단정하지 않는다. 미인식 출력은 unclassified로 표시; URL, 사용자명, 토큰, 비밀번호, 파일명/임의 명령 인자 및 원본 스트림을 진단에 저장·출력하지 않는다. 정상 diff --quiet/--exit-code, merge-base --is-ancestor의 exit 1은 오류가 아니다. 진단 기록 실패가 원래 Git 반환값/예외, 제한 시간, 복구·재시도·mutex·journal 정책을 바꾸지 않는다.

## 11. 오류 브리핑 및 후속 조치 — 필수

- 실제 시각(KST)·로그·브라우저 이력·파일 상태·검증/게시 영수증으로 단계별 성공 / 실패 / 미실행 / 진행 중 / 미확인 구분. 전체 실패란 표현 대신 접속·인증·페이지·가격/CSV 요청·다운로드 완료·실제 데이터 기준일·검증·분석·큐·GitHub push·실제 배포를 개별 평가한다.
- 기본 브라우저와 복구 브라우저 별 결과, 이전 인증 차단/실제 로그인/다운로드, 직접 원인과 근본 원인(미규명 명시), 내부 시스템과 외부 서비스 요인(사용자 정보·추정·확정 근거 분리), 자동 복구 및 정상 보호 동작, 남은 조치와 재시도 조건을 보고한다. 원본/계정/비밀번호·세션·인증번호 등 민감정보 미공개.
- 예: 2026-12-16 Chrome은 인증 재시도 보호 중단, Edge 인계·로그인·CSV 수령 성공, 파일 내부가 전전일까지라 최신 재고 검증/게시 미완료, 오래된 데이터 보호는 정상. 전체를 Edge 복구 실패로 부르지 않는다. 증거 및 실제 다음 단계는 [INCIDENT_HISTORY.md](../../../INCIDENT_HISTORY.md)와 [CURRENT_STATE.md](../../../CURRENT_STATE.md)에 기록한다.

- Git 오류 브리핑은 위 진단 ID·실패 명령/단계·종료 코드·관측 오류 구문/분류를 먼저 확인한 뒤 최초 실패 시각, 동일 회차 기존 정상 수집 원본의 재사용 여부, Git push 영수증·커밋, 이후 실제 Pages 반영과 미해결 원인을 분리 확인한다. 과거 stderr가 누락되었거나 알려진 안전 구문이 없으면 원인은 미확정으로 남긴다.

## 12. 변경 기록과 관리 완료 조건

- 코드/운영 정책·화면·버전 변경은 본 규칙과 CURRENT_STATE/CHANGELOG 및 관련 문서의 같은 변경(동일 커밋 또는 명시적인 연계 커밋)으로 기록한다. 추후 보충을 남겨둔 경우 완료 보고에서 미완료를 표시한다. 버전은 실제 manifest와 릴리스 커밋에서 추출하며 임의 번호를 만들지 않는다.
- 장애는 INCIDENT_HISTORY에 단계·근거·해결 및 남은 위험, 검증은 QA_CHECKLIST에 해당 작업의 실제 검사 결과를 연결한다. 날짜별 기록은 시간과 관측 범위를 보존하며 이전 버전이나 실측을 최신 성공으로 바꾸지 않는다.
- 신규 기능/결정은 문서의 해당 현행 항목을 직접 교체하고 과거 기준은 변경 이력에 보존한다. '현재' 요약을 방치한 채 끝에만 추가하지 않는다. 자동 데이터 갱신은 별도 운영 로그와 Git 데이터 커밋을 사용하고 매번 운영 규칙 자체를 재작성하지 않는다.

### Native 회귀 검증 진단 (2026-12-21)

- Native 회귀는 합성 자격증명 별도 대상, 가짜 bridge·설치기 fixture만 사용. 컴파일, 합성 vault, origin 거절, 프레임, bridge 허용목록, CMD, Edge fixture 단계 표식과 실패 단계/예외 형식/행번호를 기록하며 기존 assertion과 exit code를 유지한다. 실패 원인 미확정 시 코드 결함으로 단정하거나 보호를 완화하지 않는다.

- 2026-12-21 15:42 실제 유지보수: Chrome 0.1.37 유휴 영수증은 정상, 전용 Edge 정상 개방 1회 후 fresh nonce 제한시간 내 미수신. 양쪽 유휴 확인 전 0.1.38 push/reload 금지. 승인된 개방을 반복하지 않으며 독립적 정상 상태 변화 또는 사용자 직접 확인으로만 재평가한다.

## 과거 승인 기록 — Supplier 전용 Edge Profile 1 (최종 일반 Default 결정으로 대체)

- 전용 데이터 루트 `MarketPulse\SupplierEdgeDaily`의 승인 프로필은 **Profile 1**. `Default`가 사라지고 새 Profile 1이 생성된 사실은 확인되나 외부 프로필 교체 근본 원인은 미확정. 프로필 변경은 실제 Edge 사용자 UI/Local State와 유일한 올바른 활성 확장 등록을 통해 확인하며 파일을 직접 편집하거나 자동 프로필 전환/신규 생성/자동 재설치하지 않는다.
- 08:05 standby 및 11/14/18 조건부 재수집의 Edge 실행은 동일 helper로 승인 폴더 존재, Local State last_used 및 active 프로필 일치, 예상 ID/경로의 유일한 활성 설치를 확인하고 승인 프로필을 명시한다. 모호/누락/비활성/다른 프로필이면 실패 종료. `--load-extension` 자동 주입을 하지 않으며 기존 세션 재사용, 실제 수집 성공은 별도 증거. 실행 mutex 및 전용 루트 프로세스 확인으로 중복 시작을 방지한다. 프로필의 외부 삭제/변경 자체는 강제 방지하지 않고 안전 중단한다.

## Supplier MV3 워커 기동·유지보수 경계 (0.1.38 운영, 2026-12-21)
- 단순 유지보수 조회로 서비스 워커가 깨어나더라도 모듈 초기화는 알람 복원만 수행한다. `daily.tick()`은 실제 브라우저 startup, 정규 daily/session 알람, 기존 다운로드/복구 이벤트에서만 수행한다. 재로드 뒤 저장된 작업은 다음 daily 알람(설정 1분)에서 복구하며 실제 미종료 작업 또는 CSV download/validating, watch/session/premium 보호는 그대로 Busy다.
- 유지보수 health는 알람 초기화 성공 후 실제 busy 플래그를 반환한다. 초기화 실패·시간초과·미종료 관측은 유휴로 추정하지 않는다. 2026-12-21 16:09 Edge 0.1.37의 `daily_tick/state_load`, age 0ms 및 두 알람 영수증과 일치하는 cold wake 경쟁을 격리 재현했다. 강제 종료/재로그인/재수집 없이 실제 유휴 확인 후에만 운영 적용한다.

## Supplier Edge 최종 승인 프로필 (2026-12-21 16:37 KST, 0.1.38 운영)
- 태구님의 명시적 일반 업무용 Edge 선택에 따라 위 Profile 1 전용 루트 정책을 대체한다. 승인 루트 `%LOCALAPPDATA%\Microsoft\Edge\User Data`, 프로필 **Default**, Supplier 확장 ID `djmlkkflbncanonpjhkdhghjmcompjnp`, 소스 `C:\MarketPulse\supplier-hub-extension` 고정. Profile 1 삭제 후 기존 전용 루트에 Profile 2만 남고 확장 등록 없음 확인; Microsoft 계정 동기화의 정확한 원인은 미확정. 계정 정보/세션 복제, 자동 다운로드, 강제 로그인 없음.
- 08:05 standby와 조건부 11/14/18 Edge 실행은 승인 프로필의 last_used/active/cache 및 유일한 활성 등록, 기존 프로세스의 데이터 루트를 검증한다. 기본 실행(명시 root 없음)도 일반 Edge로 인식하여 중복 개방하지 않는다. 다른 root/프로필·복수 active·확장 누락 또는 이전 전용 루트에 확장이 다시 등록되면 fail closed. 기존 일반 Edge가 정상 실행 중이면 창을 생성하거나 전환하지 않는다. 가격 Edge 경로·예약·버전 및 Chrome 별도 보호 불변.
- 브라우저/계정 자체의 프로필 삭제·변경은 코드가 금지할 수 없다. 의도적 변경 시 정상 UI 확인 및 새 승인 전 자동 대체하지 않는다. 업무용 Edge와 같은 프로필 사용은 사용자 선택이며 운영 유지보수 시 업무 창과의 충돌을 예방한다. 운영 설치는 16:37 Chrome/Edge 실제 worker 0.1.38 영수증으로 확정했다. CI와 자연 회차는 별도 검증한다.

### 2026-12-22 13:01 KST candidate verification (not deployed)
- Price 1.9.88 candidate: LF 55/55, CRLF 55/55; common-primary JS and Edge profile fixture passed. Windows common-primary 24 cases (6 slots x 4 modes) exited 0, with morning Supplier-resume fixture warnings; the diagnostic-only preflight catch was added during this run. Worker probe, access-stop and Supplier Edge launch fixtures passed. Four market-data files validated. Separate unchanged Supplier Native synthetic vault self-test exited 1; cause unconfirmed; no credential changes/retries. Do not label full regression green.
- Operator restored the normal Edge Default price extension; read-only exact-path check at 13:01 returned ready/count=1. Noon upload budget still failed, exhausted=false, deadline 14:30 KST; no forced collection/recovery or production changes. Deployment and CI require a terminal recovery budget, actual browser idle and final regression. Existing morning Supplier 0.1.38 is untouched.

### 2026-12-22 13:04 KST Native fixture investigation
- Previous combined-run output stopped at synthetic_vault_self_test and the outer wrapper exited 1; no child exit value or stage exception was preserved. Application crash/hang/CLR event query for the relevant period returned no matching SupplierHubHost or PowerShell event. Exact historical cause remains unconfirmed.
- Independent unchanged fixture run (PID 20388) passed all stages, exit 0. Hardened test-supplier-native.ps1 to require an actual Process handle, explicit child exit code and bounded 30-second synthetic self-test; no retry or skip and no production native, credential, authentication or Supplier 0.1.38 source edits. Patched fixture (PID 15500) recorded synthetic exit=0 and passed origin, framing, bridge, installer and Edge-launch checks. No real credential or browser operation.
- Noon upload budget remains failed/exhausted=false, deadline 14:30 KST; do not deploy, force recovery or change scheduled tasks until independently terminal and safe. The previous Native failure is not evidence of a production login failure.


## 2026-12-26 upload/identity diagnostic amendment (candidate)
- Record bootstrap stage and exception type and the actual child exit code when scheduled upload fails; do not print raw bootstrap exception messages. Retain the original slot, deadline, failure status, no forced retry or publication.
- For an exact registered product identity, record only PID/IID/VID match booleans (or unknown), enrolled-tab URL changes and HTTP redirect destination match evidence; keep the six-event bounds and no raw URL or identifier in diagnostic history. No ID rewrite, additional navigation, option click or bypass on mismatch. Missing first events before tab enrollment remain unknown.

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

## 2026-12-30 19:19 KST - extension preflight and popup acceptance (candidate)
- User decision: do not suppress or automate the developer-mode warning, do not publish to a store. Keep all existing Chrome/Whale/Edge registrations and browser security policies; monitor every approved price extension and both Supplier extensions.
- Independent limited interactive hidden task proposed: 06:55/07:55/11:55/14:55/19:55 KST, five minutes before price 07/12/15/20 and inventory 08. Existing tasks, intervals and collection logic stay unchanged. No wake or late catch-up. A missed preflight never starts collection.
- Read-only registration checks exact existing ID/path/Default profile, eligible count, explicit disable reasons, developer-mode metadata, package version and registered version when present. Metadata registration does not prove running worker version. If browser already running in the approved exact profile and regular tasks/queues idle, use nonce-matched local maintenance verification. For demonstrated stale worker version, one bounded official extension reload and separate verification; no browser restart, cold launch, product/Supplier site navigation, login, extension installation, preference/registry write or popup click. If disabled/missing/unconfirmed developer mode, no supported automatic restoration is established; alert immediately for manual restore. Do not bypass browser security. Unreadable transient metadata gets one reread.
- Existing local Windows NotifyIcon alert dispatch method plus durable reports/extension-preflight-YYYYMMDDHHmm.json. Local dispatch is not proven delivery to an absent operator. Closed or busy browsers are metadata-only, live worker version unverified. Warning does not start/stop/change scheduled collection.
- HOST audit-only at 19:14: Chrome/Whale/Edge price eligible1, developer mode true, package1.9.93; Chrome/Edge Supplier eligible1, developer mode true, package0.1.40. Stored registration version absent for all five; no live worker launched or login attempted. Chrome/Whale popup occurrence not established. Existing popup/policy unchanged.
- HOST synthetic preflight 35 assertions passed, existing Edge metadata/notification fixture passed, four new scripts PS parser passed, scheduled task dry-run five triggers correct UTC-to-KST. Exact isolated CI and actual task registration/natural first preflight/publication still pending. This is independent from the browser auto-closure candidate; no operating changes at candidate creation.
## 2026-12-31 - operator-confirmed production protection window

- The standard protection window begins 30 minutes before each scheduled price or inventory slot and ends at confirmed completion of that slot's publication.
- Only production mutations (main merge/push or HOST FF, extension registration, scheduled-task changes, native host replacement) are prohibited in this window. Isolated development, isolated CI, documentation preparation, and read-only inspection continue.
- Apply a fully verified isolated candidate immediately after publication confirmation in the safe window. Do not postpone simply because a future protection window will arrive. Preserve terminal queues, maintenance/repository locks, no forced collection/republication, and the 22:30 hard cutoff before 23:00 HOST shutdown.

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
