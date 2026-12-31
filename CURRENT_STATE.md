# Market Pulse — 현재 상태 (CURRENT_STATE)

## Latest operating summary — 2026-12-31 20:52 KST

- Audit hardening candidate 72aa0d8 is deployed to operating main; production CI and publication succeeded.
- Document consolidation: d8f0f3f / 6d3c2db. CURRENT_STATE.md is the canonical operating record; core operating policies restored verbatim into PROJECT_RULES.md and verification procedures into QA_CHECKLIST.md on 2026-12-31.
- 2026-12-31 20:00 price slot published normally (data commit 68102ac), first natural slot after hardening deployment.
- Branch cleanup: 33 safe branches removed locally (20 of them also removed on remote); 38 branches needing individual review kept.
- Ruleset protect-main is active (restrict deletions, block force pushes, no bypass).
- Automatic push identity separated: HOST uses a fine-grained PAT scoped to this repository (Contents read/write). Token value is never recorded in documents.
- Remote alert path: Faye MP Monitor checks HOST extension preflight internally at each slot check and alerts on missing preflight, HOST unreachable, disabled extension, failed restoration, or error status.
- Natural proof still pending: 403 Edge handoff, 15-minute x3 recovery, Supplier owned-tab auto closure in a real morning slot, price owned-window auto closure, log backup 7-day retention final verification (2027-01-03).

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


- 19:56 합본 후보 f2c6449 기준 LF/CRLF 57/57·4개 데이터 검증 exit0, PS parser/BOM PASS; 전체 Windows는 12/32 후 Git 진단 exit1(직접 독립 실행은 exit0). 운영 main c6b774d(19:54 확인), 20시 정규 보호, 미배포.

## 2026-12-26 19:53 KST — Pages 범위 추가 감사
- 익명 HEAD 실제 HTTP200: PROJECT_RULES.md, CURRENT_STATE.md, scripts/run-scheduled-upload.ps1, chrome-extension/manifest.json, 기존 설치 ZIP. reports/scheduled-upload.log 404. 비밀 유출 확인 아님. 신규 allowlist staging 실제 30개 파일, 회귀에서 제외/바이트/신규 브랜드 확인. 운영 미반영.

## 2026-12-26 19:48 KST — 시스템 감사 진행 (격리 후보)
- HOST와 추적 브랜치 c6b774d clean(19:42), 실제 운영 가격 1.9.91, Supplier 0.1.38. 최근 실제 18:19:51 8개 사이트 16개 데이터 일치; 경쟁 4개 시도/검증 0개. 20시 정규 보호.
- 공유 로그 잠금 결함 가격/Supplier 재현 및 격리 보완, Blue 독립 ledger 유지 테스트 통과. 전체 후보 회귀 PID21980 진행 중; 운영 미반영. [감사 근거](SYSTEM_AUDIT_2026-12-26.md).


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


## 2026-12-25 오전 — 12/24 장애 후 자연 복구 및 경쟁모델 진단 보완

- 12/24 15시 Chrome 1.9.89 첫 PHN16S-I51-7496 HTTP403 이후 1/16 시도, Edge 인계 15:00:18~15:21:56 초기403 14·최종403 12·기타 미해결1; 게시 16 review-needed (접근 관련13, 상품 이용불가2, 주문서 미확인1). 9266034 정상 게시. 모델 단위 회복 두 회차 각각 0/16, 16:21:07~16:23:00 경쟁 Edge 결과 4/4 모두 access-check 실패(phase complete는 가격 성공 아님), 최종 1d7328b.
- 이후 12/24 20:00:18~20:11:33 Whale 1.9.89 자연 16/16 정본 정확·접근차단0·누락0, checkout11 captured/5 missing, e9e7386 게시 CI 51573039386/51573625199/51573625228 모두 success. 서버측 403 근본 원인은 불명.
- 12/25 07:00:06~07:11:19 Chrome 1.9.89 run6469b582f5054c208bc92bb7d8c372de, 정확 16/16, HTTP200 16, 초기/최종 차단·누락·미시도0, 인계 없음, Edge exact eligible1 ready. SHA256 D1439667900E1AFA92BE0EA5B8ADD8A3E31F468AB7B370E433E0C4F259BD87ED 영수증 일치. 주문서 12 captured, 4 buy button 미확인으로 품절 표시(SFG14-75-749N, 83N30046KR, AG14-I71M-972S, AG14-I71M-96C5); raw soldOut null, 실제 재고수량 추론 금지. 07:13:19 21a2e30 정상 push, 07:30 duplicate skip; Blue resolved16 retired8.
- 07 경쟁 Chrome 07:20:06~07:23:06, 3/4 정상, BB1422SS-N은 product-identifiers-mismatch (실제 itemId 29616452905 / 정본 26858848404). 가격 비교 제외 정상, 125f445 정상 게시. 변환기가 실패 종류를 product-unavailable로 일괄 기록한 결함 별도 보완; 과거 데이터 강제 수정/재수집 및 카탈로그 자동 변경 없음.
- Supplier 12/24 08시 파일 내부 집계 실제 12/22까지, csv_previous_day_missing; 08:05 validated_csv_missing, 11:00:43 grant→11:01:45 검증→11:02:05 017b180 게시, 14시 중복 생략. 12/25 Chrome 0.1.38 08:00:57 fresh CSV→08:01:14 c817d43 정상 게시, 집계일 12/24, 15개 총 재고768·일출고26·월출고503, Lenovo sku-not-found(미확인). 기존 검증/예약 동작 유지.
- c817d43 CI 51682760426 Windows/Ubuntu/Pages, 51683267362 Cloudflare, 51683267209 Redwolf success; 내부4/외부4 HTTP200, snapshot07:11:19, 16모델 identity 및 own price/Supplier/competitor 필드 mismatch0, Redwolf HTTP200. 가격과 Supplier 기존 런타임/데이터·예약 변경 없음.
- 보완 64acb716a6fceb9bb1d796708b4b4c8c02083bfe 09:50:18 KST 세 잠금/실제 remote base c817d43 확인 후 remote+HOST normal FF exit0. Windows 전체 실제 CI 동일 실행 30/30 exit0, JS LF/CRLF 각56/56, parser/BOM/data 검증 pass. 실제 CI 51696945205 Windows/Ubuntu/Pages success, 51697390594 Cloudflare4 publish/verify success, 51697390570 Redwolf publish/verify success. PID13348 09:58:30 exit0: 8/8 HTTP200 07:11:19 최신 16개 identity/own/Supplier/competitor/full product mismatch0(정상 공개 projection 및 명시 UTF8), Redwolf HTTP200. 새 분류 자연 실증은 향후 정상 경쟁 회차에서만 확인. 이전 검증된 3 worker 1.9.89·catalog16/16·observer/permission 및 Supplier0.1.38 보존, 변경된 확장 없음.


## 2026-12-23 12:47 KST — 1.9.89 최초 자연 수집·게시 최종 실증

- 12시 Whale 1.9.89 run 57fc98d12251418788eb2ef37dab552a, 12:00:04.848~12:11:58.913 KST complete 16/16; 정본 전체 brand/mtm/productId/itemId/vendorItemId diff0, unique16, 16개 초기 HTTP200, 접근차단/누락/미시도/기타 미해결0, Edge fallback ready eligible=1, 인계 없음. Result SHA256 DCAAD1F441599CC39698A8FAA6638F1F551498FB91F00BE0C3591422A8725FF4 영수증 일치, catalog SHA256 4D6C1259E4E64ADD19E2589D0169FE0C2F5D4CD64A729629FB46A188A140F3E1 불변. Raw all ok=true, checkout captured14, missing2(buy-now-button-not-found: Acer PHN16-73-9581, Lenovo 83N30046KR); 게시 상태 현재가 직접 확인14·품절2, raw soldOut null이므로 재고 수량 추론 금지.
- 12:13:21 정상 push b2f24eb58c00402f580b4c46e2c0f4b3c98bd9c6 (brand4/dist price-history 5 data-only), budget completed, 12:30:05 이미 게시 중복 생략. 실제 CI 51235521587 update/windows_history/deploy success, 51236088547 Cloudflare publish success, 51236088440 Redwolf catalog success(실사이트 assets verify 포함). 실제 내부4/외부4 HTTP200 snapshot 12:11:58, 16/16 identity 및 own-offer/supplierMetrics/competitorModels/full product mismatch0(정상 외부 projection 제외), Redwolf HTTP200. 12시 경쟁 phase scheduled-skip, HP 이전 4개 유지. Blue resolved12 retired8, awaiting-publication0, transaction 없음. 11시 Supplier 중복 생략 Result0·queue published, Supplier0.1.38. 다음 14시 Supplier/15시 가격·경쟁 정상 예약 유지. 최종 실증 완료.

## 2026-12-23 09:22 KST — 1.9.89 운영 카탈로그 정상화

- 09:15:59 source 3657f053114d1c7c99d8b4a652720882e405db29 main/remote FF, 세 worker 실제 1.9.89 Chrome 09:16:38, Whale 09:17:13, Edge 09:17:18. Whale sync 09:17:20 및 verify 09:17:22, Edge sync 09:17:23 및 verify 09:17:24, 각각 16/16 정확 신원 및 두 저장 파일 전체 제품 payload 동일, 정본 SHA256 4D6C1259E4E64ADD19E2589D0169FE0C2F5D4CD64A729629FB46A188A140F3E1 불변. HOST reports/price1989-maintenance-20261223.json.
- LF/CRLF 각56/56, PS 파서·3 BOM 검사 및 실제 writer 회귀 통과. CI 51206286924 Windows/Ubuntu/Pages, 51206844400 Cloudflare, 51206844435 Redwolf success. 09:21:51 내부4/외부4 HTTP200, 07:11:48 스냅샷 16개 모델 전체 필드 불일치0(공개 projection 제외), HP 경쟁 4개 complete, Redwolf HTTP200. Supplier0.1.38 및 예약 유지. 신규 patch 최초 자연 12시 검증만 별도 예정.

## 2026-12-23 09시 — 가격·경쟁모델 게시 정상화, 카탈로그 보완 후보

- 경쟁모델 자연 재개 08:47:11~08:50:34 Chrome 1.9.88 4/4, 원래 07시 run/nonce 보존, 08:52 push ccacc30. CI 51202077260 Windows/Ubuntu/Pages, 51202720932 Cloudflare, 51202721027 Redwolf 모두 success. 실제 내부4/외부4 16모델 가격·재고·경쟁 필드 및 전체 payload 불일치0, HP 경쟁 count4/complete, Blue resolved12 retired8. Supplier0.1.38 및 정규 예약 유지.
- 09:11 fresh worker 1.9.88 idle 확인 Chrome16 정본 일치, Whale17 identity diff13, Edge15 diff19. 기존 sync 영수증 timeout 근본 원인 미확정이나 실제 writer 의존 누락은 독립 재현: 원래 sync 구성 setTimeout 누락으로 settingsSaved=false, 수정 구성 persisted=true. 정상 저장/동기화 타이머 및 정확한 정본 gzip 운반 보완 1.9.89 후보; 운영 적용/두 파일·실제 worker readback/CI는 별도 증거.

## 2026-12-23 08:20 KST — 가격·재고 게시 복구 성공, 경쟁모델 후속 보완

- 08:10 950e479 main/remote FF. 실제 CI 51194453757 Windows/Ubuntu/Pages success, CF 51195232884 및 Redwolf 51195233114 success. 08:16 실제 내부4/외부4 16개 모델 07:11:48 가격, 최신 Supplier 필드 및 전체 payload(외부 공개 projection 제외) 일치, Blue resolved12 retired8. 확장 1.9.88/Supplier0.1.38 유지. Whale/Edge 카탈로그 영수증 미완료.
- 08:20 07시 경쟁 큐 waiting-deployment: 최초 0fb7886 CI 51183536076 failure, 후속 정상 게시에도 최초 SHA만 조회하던 조건 확인. 격리 후보 동일 source lineage/후속 성공 증명/현재 파일 및 실제 Pages 일치로 복구 허용; 실운영 시작·게시 증거 별도 확인. 09:00:03 수집 및 09:12:09 게시 기존 제한 유지.

## 2026-12-23 08시 — 1.9.88 게시 복구 진행

- 12/22 18:48~49 Chrome/Whale/Edge 1.9.88 실제 워커 확인. 20시 Whale 및 12/23 07시 Chrome 16/16 자연 수집, 07:13:17 가격 push 0fb7886. 08:01:14 전일 유효 Supplier CSV push b75068c. 실사이트는 12/22 15:12:08에 머물러 있으며 Windows CI 실패(51183536076, 51192772824). 카탈로그 동기화는 미확인 상태.
- b75068c 기준 격리 BOM 수정 45c401a, LF/CRLF 각각 56/56, PS 구문, 세 파일 본문 byte-identical, Edge profile/common primary/model Edge 3/3 통과. 전체 로컬 fixture는 test-git-diagnostics.ps1 자식 exit 1 stdout/stderr 없음(별도 재현), 근본 원인 미확정. 이전 BOM 후보 전체 30/30 통과와 현재 실패를 구분. 태구님 직접 게시 정상화 요청에 따라 최소 BOM 복구 및 기존 GitHub 전체 CI 게이트를 통한 게시 검증 예정.


**최신 관측 기준: 2026-12-21 16:37 KST Supplier 0.1.38 운영 설치 완료.** 11:36 재고 실제 배포 복구 및 Pages 분석은 아래 과거 관측으로 보존한다. 12/16 관측 기록은 아래 역사적 근거로 보존한다. 이 문서는 정책이 아니라 특정 시점의 증거를 기록한다. 최신 정책은 [PROJECT_RULES.md](PROJECT_RULES.md), 변경 이력은 [CHANGELOG.md](CHANGELOG.md), 장애는 [INCIDENT_HISTORY.md](INCIDENT_HISTORY.md), 완료 조건은 [QA_CHECKLIST.md](QA_CHECKLIST.md). 이후 작업 때 실제 관측 시각과 증거로 갱신한다.

## 2026-12-22 12:50 KST — 정규 회차 및 가격 결함 조사

- 07:12:16 Chrome 1.9.87 가격 16개 (15 검증, Lenovo 1 품절), 07:14:16 게시 완료. Supplier Chrome 0.1.38 실제 제출 08:00:53~56 connected, 신규 CSV 271817 bytes 08:01:44, 08:02:06 published 17b610e. 12/21 재고 기준, Lenovo SKU 미발견 별도. 11시 skip current_day_csv_already_queued. 오전 CI 50920648809, 50921310738, 50921310661 success; 내부4/외부4 전 16 모델 일치, Redwolf HTTP200.
- 12:00:35 Whale 시작 승인, 12:00:58 Edge 가격 등록 0개로 실패. 12:30:23 freeze receipt workerRestarted=true/edge-ready, progress starting 0/16, lastError scan-interrupted-by-browser-restart; 12:30:25 게시 실패. 일반 Edge Default에는 Supplier만 등록 확인. 브라우저 재시작의 외부 원인 미확정. 마지막 제어 탭 자동 종료 경합 확인 및 격리 후보 1.9.88에 보완, 운영 전 실제 설치·검증 필요.
- 16개 모델 07:12 가격과 12/21 재고 게시 유지. 12시 강제 재수집·중복 실행 금지.

## 2026-12-21 16:42 KST — Supplier 0.1.38 운영/CI 확인

- 15시 가격 게시 및 경쟁모델 완료 후 Chrome/Edge 0.1.37 fresh nonce idle 확인. 기존 3개 잠금 하에 source 81514607000b5a6ebb052e65e29fd048d8167b2b main/remote fast-forward. Chrome 16:37:03, 일반 Edge Default 16:37:26 실제 0.1.38 verified, busyReasons=[], 두 알람 정상, watchProbe idle/pending false.
- JS LF/CRLF 각각 55/55, PS5.1 8/8 exit 0. Native 및 profile-root 회귀 포함. 보호 가격/이력/대시보드 경로 diff 0, price 1.9.87, 기존 예약 유지.
- 16:38 실사이트 내부4/외부4 HTTP 200 및 전 모델 18개 필드 일치, 12/20 재고 및 15:13:42 가격 보존; 외부 redwolfPublic 제외는 설계대로. Redwolf HTTP 200. 16:42 source CI 50752704593 (update/windows_history/deploy), 50753267596 (catalog), 50753267649 (publish) 모두 success; 외부 validate job은 워크플로 조건상 skipped.
- HOST reports/supplier038-maintenance-ordinary-default-20261221-final.json, supplier038-site-verification-20261221.json, supplier038-ci-verification-20261221.json. 다음 자연 오전 인증/정상 인계 및 실제 조건 적격 재수집 실증 미완료; 금일 재고 이미 게시되어 추가 CSV 요청 없음. 0.1.37 일회성 관찰과 Windows 11/14/18 예약 유지.

## 2026-12-21 12시 — Supplier 0.1.38 격리 후보 (당시 운영 미반영)

- 08:00:30 Chrome 동일 버전 보호로 실제 제출 미실행, 08:05:12~16 Edge 자연 로그인 확인 후 재고 수집. 12/18 실제 제출 후 폼 잔류의 근본 원인은 미확정. 다음 날 오전 일반 실패에 한해 1회 허용하는 사용자 승인 정책을 별도 후보로 정비.
- 격리 복제본 C:\MarketPulse-worktrees\supplier-next-morning-20261221, base ba0f3a9, Chrome 오전 경로만 적용. 실제 제출/폼 잔류와 날짜 검증, 시도 전 소진, 불명확·추가 인증·접근 제한·계정 오류 보호 유지. 과거 정확한 로컬 이벤트 기록이 없으면 자동 이행하지 않음.
- 운영 12시 가격·경쟁 모델 진행 중이라 main/브라우저 재로드/로그인/예약 변경 안 함. 후보 테스트 및 운영 다음 오전 실증은 구분. 현재 설치 마지막 확인 0.1.37, 가격 1.9.87.

## 2026-12-21 11:36 KST — Supplier 재고 실사이트 배포 복구 / Pages 재시도 보완

- 08:05 Edge 정상 재고 CSV 257588 bytes/1048행, 12/20 전일 실제 57행; 08:05:38 queue published 및 Git eec6f238ca7031184a81cf06e15c9d325161492b. 오전 CI update/Windows 성공, Pages run 50692467620 attempt 1 실패; 실제 내부/외부는 12/19에 머물러 있었음. 11시 재수집은 조건 미성립 정상 skip.
- 11:34 승인 후 실패 job만 재실행; 동일 run attempt 2 성공 11:35:24, Redwolf 50715318104 성공, Cloudflare 50715318131 성공. 11:36 직접 HTTP 200 내부4+외부4에서 18개 모델 SupplierMetrics 원본 일치, 기준 12/20, Redwolf HTTP 200. 신규 다운로드/로그인/가격 수집 없음.
- Pages 보호 변경: service terminal deployment_failed 확인 시 URL 수신 여부와 무관하게 같은 artifact로 기존 제한 내 재시도, pending/unknown/content/cancel/lost 차단. 성공 후 실제 내부 snapshot 비교 gate 추가. 격리 Node 구문 검사, LF 55/55 및 CRLF 55/55, market-data 4개 검증, 기존 실제 내부 13/13 파일 일치 통과. 코드 변경의 새 CI/실운영 결과 및 자연 terminal 실패 복구는 별도 검증; 의도적으로 운영 실패를 만들지 않음. 가격 1.9.87 / Supplier 0.1.37 변경 없음.

## 2026-12-18 17:42 KST — Supplier 0.1.37 운영 반영 완료 / 자연 재수집 검증 대기

- 15시 가격·경쟁모델 게시 완료 후 사용자 승인으로 전용 Edge만 정상 창 종료(강제 종료 없음), 정상 개방 후 30초 초기화 대기. 17:35:10 Chrome / 17:35:11 Edge 0.1.35 stopped/verified. 0.1.37 후보를 최신 데이터-only base 03e41eb 위에 재적용, PS5.1 8/8·JS LF54/54·CRLF54/54·diff check 통과, 보호 대상 가격/이력/대시보드 변경 0.
- 기존 3개 잠금 하에 1239309d247ce84c4d51d28a8fd38ca1d6c8e17f를 main push 및 HOST fast-forward 완료. Windows/Ubuntu CI와 GitHub Pages run 50258221889 성공, Cloudflare run 50258811599 및 Redwolf run 50258811219 성공. 실제 내부4+외부4 데이터 8/8, 18개 모델, 12/17 재고 및 15시 가격 일치. 기존 공개 빌더의 redwolfPublic 제거 규칙 적용. Redwolf HTTP 200.
- Chrome 17:36:50 / 전용 Edge 17:37:22 실제 workerVersion 0.1.37 verified, busyReasons=[], watchProbe idle/pending=false, 두 알람 정상. reports/supplier037-maintenance-20261218.json.
- 17:38:09 Windows Market Pulse Supplier Batch Retry 등록, 11/14/18 KST trigger 정확, 기존 6개 작업 유지. 오늘 18시 plan current_day_csv_already_queued, ready=false. 실제 skip은 자연 회차에서 확인하며 새 CSV 요청 금지. reports/supplier037-batch-registration-20261218.json.
- Chrome 자연 인증 17:37:22 시작/17:37:25 종료, 실제 submitInvoked/submitObserved/submitted=true, connected/relogin_dashboard_confirmed, manualRetry=false. HOST 안전 기록 2건 생성, 비밀값 제외. Edge 별도 자연 인증 기록은 아직 없음. reports/supplier-auth-diagnostics/20261218/ 및 reports/supplier037-site-ci-verification-20261218.json.
- 다음 적격 배치 지연 자연 회차의 신규 다운로드/검증/큐/게시 실증은 미완료. 수동 성공 및 중복 차단을 자연 재수집 성공으로 환산하지 않음. 가격 1.9.87 유지.

## 2026-12-18 오후 — Supplier 0.1.37 인증 진단 후보 / 수동 재고 정상 복구

- 08:05:02 deadline `validated_csv_missing` 이후 Edge 정상 다운로드(08:05:17~18 ID 3148595). Chrome은 08:46 로그인 화면 관측; 오늘 최초 제출 여부/실패 사유는 미확정. 12/16의 `retry_blocked_until_credentials_updated`는 과거 증거이며 오늘과 동일 원인이라고 단정하지 않는다.
- 사용자가 14:21:45 공식 내보내기 ID 3150444를 직접 요청, 14:25:21 새 CSV 216,291 bytes/879행 수령. 실제 12/17까지 완전성 검증 후 기존 Publisher 14:28:34 push ce1711b3c610a1b22be24c6b2ec8ca73ebf76c73, 14:34:26 내부4+Cloudflare4 18개 모델 일치. 16개 수치 확인, HP 15-fb3420AX/Lenovo 83N30046KR 기존 SKU 미존재 유지. Windows/Ubuntu/Pages/Cloudflare/Redwolf 성공, 가격 1.9.87과 비재고 필드 불변. 영수증 reports/supplier-20261218-manual-inventory-site-verification.json. 현재 날짜 유효 큐 published; 오늘 추가 재고 요청 금지.
- 격리 worktree supplier-auth-audit-20261218에서 ce1711b 위에 0.1.36 후보 재적용 후 0.1.37 진단 추가. 초기 보호 플래그/동일 자격증명 버전 여부(값 자체 없이)/로그인 화면/Native 설정/실제 호출 및 제출 증거/최종 고정 오류 단계 구분. 로컬 당일 감사 이력 최초 30+최근 130 보존, HOST reports/supplier-auth-diagnostics/YYYYMMDD/ 개별 안전 JSON. HOST 기록 실패 시 브라우저 보존 기록을 확인하며 로그인 판단/후속 인계는 바꾸지 않는다.
- 14:17 Chrome 0.1.35 stopped/verified; Edge 최신 nonce 응답 없음/유휴 미확인. 11/14 회차 미실행 및 Windows 작업 미등록. 실제 운영 설치 및 자연 인증 진단/다음 적격 조건부 회차는 별도 검증. 강제 재로드/인증 보호 우회/기존 15시 가격 회차 충돌 금지.

## 2026-12-18 오전 후속 — Supplier worker busy 진단 (격리 0.1.36 후보)

- 10:13 main e2ac90f4a4e5752dc2d4340262c0c77b2339dd73에 0.1.35 소스 반영. 해당 Windows/Ubuntu CI, GitHub Pages/Cloudflare 4/Redwolf 성공; 8개 내부·외부 브랜드 페이지 가격/재고 핵심 필드 18개 모델 일치. 실제 확장 0.1.35 설치와 조건부 작업 등록은 Edge 0.1.34 busy로 미완료; 11시 자연 회차 신규 다운로드/게시 증거 없음. 유지 재고 12/16.
- 11:30:58 HOST 읽기 전용: 수집·게시 예약 Ready, Commander만 Running, 확인된 수집/게시 프로세스 없음. Edge 소유권 마지막 seenAt 11:13:07, watchOnly/blocked, 당일 큐 없음. 오전 다운로드는 08:05 ID 3148595, 12/16까지만 포함. 기존 0.1.34 health는 busy 플래그만 기록하므로 실제 고착 지점 확정 불가.
- 격리 worktree supplier-worker-idle-20261218 (base e2ac90f)에서 상태 최초 읽기 거부 시 running=true 잔류를 재현, 저장 순서 경쟁 및 Edge 비동기 확인 전용 호출 제한 부재를 보완. 0.1.36은 소스 후보이며 운영 설치·CI·자연 회차 성과와 구별한다. 실제 기저 관측 미종료이면 계속 busy; 강제 재로드/재수집/게시 금지. 가격 1.9.87 유지.

## 2026-12-18 조건부 재수집 변경 (Supplier 0.1.35)

- 08시 실제: Edge 공식 다운로드 ID 3148595, 08:05:17~18 완료, 파일 basic_operation_rocket_2026120120261217.csv (202,563 bytes, 823행), 데이터 12/16까지. 전일 12/17은 누락; 12/17에 게시한 12/16 기준 재고 유지. Chrome 로그인 화면과 Edge 다운로드 성공/최신성 실패는 각각 별도 상태다.
- 08시 공식 CSV로 전일 배치 지연이 증명된 경우에만 11시/14시/18시 KST 회차를 허용하도록 Supplier 0.1.35 및 Windows 예약 작업을 추가한다. 새 요청/다운로드 ID, 일자·소유권·양호한 기간, 미완료 요청/게시 큐 중복 차단, 10분 시작 창을 확인한다. 오전 0.1.34의 완료된 실제 다운로드도 증거 전용 재검증 가능하며 기존 파일을 재게시하지 않는다.
- 소스 및 규칙 변경과 실제 HOST 배포·확장 활성·예약 작업 상태·자연 회차 결과는 구분한다. 운영 반영은 별도 nonce/예약/CI 영수증, 자연 회차는 11/14/18 실제 요청·파일·큐·배포 결과로 검증한다. 이 문서 작성 시점에는 11시 자연 회차 전이다. 가격 확장 1.9.87과 기존 게시·집계 규칙은 유지한다.

## 1. 저장소·버전·PC (12/18 역사적 스냅샷 — 최신 운영은 문서 상단 참조)

| 구분 | 기준 또는 실제 확인 | 근거/검증 경계 |
|---|---|---|
| HOST | Taegu_TP, C:\MarketPulse, 연결 정상 | Desktop Commander 및 OS 기록 |
| 12/18 진단 정비 직전 main | e7970c5e401624f1ac81fa6f826668c6b82868d3 | 08:50 이후 Git HEAD와 원격 main 동일, clean. 진단 변경 커밋은 Git 이력으로 확인 |
| 가격 소스 | **1.9.87** | chrome-extension/manifest.json; 도입 d22dfc0 (12/10 11:24) |
| Supplier source | **0.1.37** (main 1239309; HOST 설치 확인) | supplier-hub-extension/manifest.json; conditional batch retry; actual runtime receipt separate |
| 가격 Chrome 실제 워커 | 12/18 07시 **1.9.87**, 18/18 대상 완료 | collectionEvidence, runId 642941d186a74eb99557dbe670a818ec, snapshot 07:12:45 |
| 가격 Edge·Whale 실제 워커 | 12/10 1.9.87 적용·검증 당시 확인; 이 문서 정비는 재로드 없이 진행 | 이후 가격 회차별 실제 브라우저/버전은 해당 원본으로 확인해야 함. 12/16 오전 새 워커 활성화 진단 미실행 |
| Supplier Chrome 실제 워커 | 12/18 17:36:50 **0.1.37**, verified | 17:37:25 자연 인증 connected / relogin_dashboard_confirmed, HOST 안전 기록 |
| Supplier Edge | 12/18 17:37:22 **0.1.37**, verified | 전용 profile, 두 알람 정상; watchProbe idle/pending=false |
| HOST 자동 켜짐 | 사용자 06:30 설정, 12/16 Windows LastBootUpTime **06:30:19** 확인 | BIOS 자체 값 읽기는 검증하지 않음. 실제 PC 부팅 기록과 BIOS 설정값을 혼동하지 않음 |
| HOST 자동 종료 | 운영 정책 23:00 | 종전 기록은 archive; 이번 점검에서 종료 예약 동작 자체 재검증하지 않음 |
| 원격 연결 | Commander Remote Running | 로컬 수집 성공의 필수 전제조건 아님 |

### 예약 실제 확인

| Windows 작업 | 실제 등록된 예약(KST) |
|---|---|
| Market Pulse Chrome Start | 07:00 / 12:00 / 15:00 / 20:00 (Ready) |
| Market Pulse Result Upload | 07:30 / 12:30 / 15:30 / 20:30 (Ready, 완료 즉시 업로드 후 누락 복구용) |
| Market Pulse Blue Model Recovery | 07:00 시작·PT1M (Ready) |
| Market Pulse Supplier Edge Standby | 08:05 (Ready) |
| Market Pulse Supplier Metrics | 08:31 (Ready, 보조 경로) |
| Market Pulse Supplier Batch Retry | 11:00 / 14:00 / 18:00 (Ready, 전일 단독 누락 적격일만) |

공유 routing policy: chrome-07-15-whale-12-20-v1, 효력 2026-11-06 15:00. Chrome 07/15, Whale 12/20, 경쟁 07/15. Supplier 08시 시작은 가격과 독립이다. 예약 Ready는 미래 회차 성공과 다르다.

## 2. 최신 실운영 증거

### 2026-12-18 오전 최신 운영 관측
- 07시 Chrome 가격 게시 dace460 (07:14:05), 완료 영수증 runId 642941d186a74eb99557dbe670a818ec, push 시각 07:14:16. 지정 경쟁 phase complete, e7970c5 (07:25:07). 오전 예약 업로드 및 경쟁 회차 종료, repository journal 없음. 12/17 exit 1은 이전 날 장애이며 12/18 자연 가격 업로드는 정상.
- Supplier 08:05 deadline validated_csv_missing 후 Edge 인계. 공식 업무 화면·요청 ID 3148595 (08:05:17~18 COMPLETED), 파일 08:06:08 수령. 2026120120261217.csv는 202,563 bytes, 823행, 실제 12/01~12/16, 12/17 행 없음, 전날 파일과 SHA-256 동일. csv_period_incomplete로 보호 차단. 신규 유효 재고 미게시. 최초 Chrome 로그인 실패 원인 미확정; 08:46 이후 실제 UI는 로그인 화면(비밀번호 필드 및 로그인 버튼) 관측.
- 마지막 정상 재고 12/17 08:05:41 (커밋 3709090; 데이터 기준 12/16). 12/18 오전 내부 4곳/Cloudflare 4곳 HTTP 200, 18개 상품의 supplierMetrics 정본 완전 일치. 오래된 저장 원본 기준일은 유지되며 현재일 수치와 혼동하지 않는다.
- 12/18 Git 진단 유지보수: Windows 공통 Git 호출의 실패만 관측(로컬 reports/git-diagnostics), 오류 메시지 안전 구문 분류와 명령/시각/회차/ID 기록; 기존 예외·종료 코드·수집·복구·가격·재고·예약·브라우저 버전 변경 없음. 신규 진단은 다음 자연 Git 오류에서 별도 확인; 격리 테스트 결과는 QA_CHECKLIST.md 참조.

### 과거 관측: 가격/경쟁모델 — 2026-12-16 07시

- 시작 07:00:04 KST, 완료 스냅샷 07:12:43, runId 64cea9a0beb245ad8fa9d7bd92bc5a95, Chrome 1.9.87. 18개 등록 대상 전체 원본·브랜드별 monitoring success. 이는 회차 완료/게시를 뜻하며 모든 개별 상품의 구매 가능을 뜻하지 않는다.
- 내 상품 가격 import/push 커밋 e407343 (07:14:05), 업로드 완료 로그 07:14:14, 07:30:04 동일 결과 중복 import 생략.
- 지정 경쟁모델 complete, 경쟁 게시 fd94b87 (07:25:07), HP에 지정 경쟁모델 4개. 실제 경쟁 phase 완료 기록 reports/competitor-phase-202612160700.json.
- 가격/경쟁모델, 쿠폰/카드/최종가·메타데이터/재고의 핵심 필드를 **내부 GitHub Pages 4곳 및 Cloudflare 독립 브랜드 4곳과 정본 대조**하여 8곳 일치 확인. 외부 배포본 전체 객체는 공개 투영 차이로 동일하지 않을 수 있으므로 공개 대상 핵심 필드를 대조했다. 이후 자연 12/15/20시 회차는 이 점검 범위 밖.

| 브랜드 | 내 상품 수 | 지정 경쟁모델 수 (게시된 연결) | 가격 스냅샷 | 게시 원본 재고 기준일 |
|---|---:|---:|---|---|
| Acer | 11 | 0 | 12/16 07:12:43 | 12/14 |
| Lenovo | 1 | 0 | 12/16 07:12:43 | 12/14 |
| Godox | 3 | 0 | 12/16 07:12:43 | 12/14 |
| HP | 3 | 4 | 12/16 07:12:43 | 12/14 |
| 합계 | 18 | 4 | 2026-12-16 07시 회차 | 2026-12-14 |

상품 수는 해당 게시 스냅샷의 실측이며 고정 카탈로그 규칙이 아니다.

### 과거 관측: Supplier — 2026-12-16 08시

| 단계 | Chrome | Edge |
|---|---|---|
| 공식 페이지 접속/인증 경로 | 08:01:05 | 08:05:10 |
| 로그인 | 08:01:06 보호 차단, 신규 로그인 성공 증거 없음 | 08:05:13 성공 |
| 업무 페이지 | 미실행/당일 진입 기록 없음 | 08:05:15 /rpd/web-v2/basic/rocket |
| CSV | 당일 다운로드 없음 | 08:05:20~21 완료, 175,956 bytes |
| 실제 데이터 날짜 | 미확보 | 12/01~12/14, 12/15 미포함 |
| 검증·분석·게시 | 당일 유효 파일 없음 | 오래된 CSV 배포 차단, 최신일 분석/신규 재고 게시 미실행 |

- CSV 명 basic_operation_rocket_2026120120261215.csv, 실제 SHA-256 F55DA2753C8C489CC49216138228C5219525D494EA81320E0C23C025A0CE800A. 12/15에 받은 2026120120261214.csv와 해시·크기 일치.
- reports/supplier-inventory-deadline.json: 08:05:02 publication_failed / validated_csv_missing / recoveryBrowser=edge. 당일 역사적 마감 기록; 실제 다운로드는 마감 후 성공했으나 전일 데이터 미포함.
- reports/supplier-daily-queue.json의 마지막 성공은 12/15, 데이터 12/14, 08:05:42 Git push 완료(커밋 272d9d7). 12/16 오전 최신일 큐/게시 없음. 8개 브랜드 사이트의 저장 원본 supplierMetrics 실제 기준일 12/14 일치 및 현재 일자 기준 화면 미확인/갱신 지연 처리 코드 확인.
- Edge owner는 10:36:07 blocked/watchOnly/claimed/reserved; 이 상태값만으로 이미 성공한 인증·CSV 수령을 실패로 판정하지 않는다. Chrome의 보호 차단 사유 retry_blocked_until_credentials_updated. 실제 잘못된 비밀번호라는 근거는 없다. 그 보호 로직은 우회 금지.
- 사용자 제공 정보: 쿠팡 자체 전일 배치 지연 사례가 있다고 확인. 현재 파일의 구데이터 제공은 실제 확인했지만 Coupang 내부 전산 원인은 독립적으로 검증하지 않았다. 12/15 데이터가 포함된 유효 파일을 얻기 전 최신 재고 강제 게시하지 않는다. Chrome 인증 보호 해제에는 정상 공식 인증 또는 사용자 승인 절차가 필요하다. 본 문서 정비는 수집 재시도나 인증 변경 작업이 아니다.

## 3. 운영 배포 주소 및 표시

| 브랜드 | 내부 GitHub Pages | 독립 Cloudflare Pages |
|---|---|---|
| Acer | https://kvicious23-eng.github.io/market-pulse-dashboard/brand/acer/ | https://market-pulse-acer.pages.dev/ |
| Lenovo | https://kvicious23-eng.github.io/market-pulse-dashboard/brand/lenovo/ | https://market-pulse-lenovo.pages.dev/ |
| Godox | https://kvicious23-eng.github.io/market-pulse-dashboard/brand/godox/ | https://market-pulse-godox.pages.dev/ |
| HP | https://kvicious23-eng.github.io/market-pulse-dashboard/brand/hp/ | https://market-pulse-hp.pages.dev/ |

- Legacy market-pulse-public.pages.dev는 11/10 이후 정상 콘텐츠 정기 배포 대상이 아니다. config/legacy-public-retirement.json 및 public-dashboard.yml의 명시적 redirect-only 전환이 근거다.
- 소비자용 https://redwolfcorp.pages.dev/ 유지. 별도 사용자 도메인/유료 플랜 추가하지 않는 사용자 결정. config/redwolf-public.json showPrices=true 확인. D1 집계 구현과 VIEWS 바인딩 정책은 현행; 이번 읽기전용 점검에서 실제 D1 증가를 발생시키거나 토큰, 개별 실시간 카운트 검사를 실행하지 않았다.
- 현재 저장소 CSS의 폰트는 본문 Malgun Gothic / Apple SD Gothic Neo / system-ui / sans-serif, 모델·가격 Segoe UI 우선. 현행 SNS 안내 문구와 실제 HTML을 대조했다.
- 고객 공개 코드 배포는 GitHub/Cloudflare 성공과 실제 파일 비교가 필요하다. 문서 정비는 사이트 데이터를 갱신하거나 새 운영 수집을 요구하지 않는다.

## 4. 남은 확인 및 갱신 원칙

- 12/16 최신 Supplier CSV/배치 지연 및 Chrome 인증 보호 차단은 해결되지 않았다. 별개의 장애이며 추가 인증·중복 요청 보호를 우회하지 않는다.
- 다음 가격 자연 회차, 새 전일 유효 재고 및 실제 웹 반영은 별도 증거로 상태 갱신. 문서 정비와 운영 성공을 혼동하지 않는다.
- 실제 실행 증거(브라우저/버전/시각/결과) 없는 설치 또는 계획을 성공으로 수정하지 않는다. 문서 버전 번호는 manifest와 일치해야 하지만 실제 워커 설치 성공을 대신하지 않는다.

### 2026-12-16 추가 문서 대조

- Redwolf 폰트: 과거 사용자가 요청한 Pretendard 우선 선호와 실제 최신 소스의 CSS 폰트 스택(Malgun Gothic / Apple SD Gothic Neo / system-ui / sans-serif, 모델명·가격 Segoe UI 우선)은 다르다. 이 차이를 정책이 구현됐다고 단정하지 않고 기록했다. 이번 문서 정비 중 CSS 변경은 하지 않았다.

## 2026-12-21 15:39 KST — 0.1.38 최신 격리 회귀

- 13:43, 14:29 Native 테스트는 첫 fixture 생성 이후 exit 1, 상세 오류 및 cleanup 증거 없음; Native 소스/테스트는 로그인 후보에서 변경되지 않았고 이전 실패의 정확한 원인은 미확정. 15:35 동일 합성 테스트 단계 출력과 함께 재현 검사 exit 0. 실제 자격증명 변경 없음.
- 정상 15시 가격 및 경쟁 모델 data-only d95fb87 기준으로 격리 재적용; 15:39:33 JS LF 55/55, CRLF 55/55, PS5.1 8/8 exit 0. Native 단계/예외 진단만 보강, 기존 assert 유지. 운영 설치, CI, 자연 오전 실증은 별도 기록.

## 2026-12-21 15:42 KST — 운영 반영 보류

- 12시 Blue Recovery expired(14:28:08 원래 기한), 15시 가격 15:13:46 verified/15:15:20 upload completed, 경쟁 phase complete d95fb87, 15:30 중복 생략. 15:41 Chrome 0.1.37 maintenance verified, 두 알람, busyReasons=[], watch idle. 사용자 승인 전용 Edge 1회 정상 개방/30초 안정화 후 nonce d880441a9bde4cf4b767efac9eca4d1d verify 30초 timeout. 실제 유휴 미확인, 원인 미확정. reports/supplier038-maintenance-20261221.json에 실제 Chrome 영수증. push/reload/운영 설치/신규 CI 없음, HOST main/tracking d95fb87, 가격 1.9.87/Supplier 0.1.37. 후보의 전체 회귀 성공과 운영 미반영을 분리한다.

## 2026-12-21 — 전용 Edge 프로필 변경 복구 (0.1.38 후보)

- 15:47 Default의 등록 정보·원본·개발자 모드는 정상이나 실제 확장 목록에 Supplier 없음. 사용자 화면과 HOST 확인으로 15:48:47 Profile 1 생성, Default 폴더 소실, Local State sole last/active Profile 1, 15:49 사용자 정상 UI로 0.1.37 로드. 15:51 기존 Default 전제 유지보수 차단. 근본 원인 미확정. 태구님 승인으로 Profile 1을 새 운영 프로필로 고정하고 기존 프로필/실제 설치 검증 및 중복 실행 차단 보강; 실제 설치는 후속 영수증으로 기록.

## 2026-12-21 16:09 KST — Supplier cold wake Busy 추가 수정 후보
- 사용자 Profile 1 자동 연결 옵션 복원 후 두 알람 확인. Chrome 0.1.37 verified/stopped, Edge 0.1.37 busy `daily_tick/state_load`, age 0ms, watchProbe idle. 운영 push/reload 중단. `reports/supplier038-maintenance-profile1-20261221-final.json` 실증.
- 기존 모듈 평가 시 `schedule().then(()=>daily.tick())`가 단순 health 기동에도 수집 tick을 시작하는 경로를 재현했다. 새 후보는 기동 시 알람만 복원하고 실제 startup/알람/다운로드/복구 경로와 보호는 보존. 운영 설치 및 자연 회차 검증은 별도 실증 전 미완료다.

## 2026-12-21 16:28 이후 — Supplier Edge 대상 재승인 (후보)
- Profile 1 삭제·Profile 2 생성 및 기존 전용 루트 Supplier 등록 없음 확인. 사용자가 일반 업무용 Edge 사용을 승인. 일반 `%LOCALAPPDATA%\Microsoft\Edge\User Data\Default` last/active Default, Profile 3 별도 등록, Supplier 정상 UI 수동 설치/자동 연결 체크 보고 및 HOST에서 정확한 ID 활성 등록 확인. 이전 전용 루트 재사용 없음.
- 후보의 Edge 실행 두 경로 및 테스트를 일반 Default 고정으로 교체. 일반 실행에 root flag 없을 때도 이미 실행 중으로 인식, 다른 data root를 구별, 다중 프로필 및 이전 전용 루트 설치를 fail closed. 실제 HOST 읽기 전용 계획 Default, ShouldLaunch=false. 운영 배포 및 자연 회차는 아직 실증 전.

### 2026-12-22 13:01 KST candidate verification (not deployed)
- Price 1.9.88 candidate: LF 55/55, CRLF 55/55; common-primary JS and Edge profile fixture passed. Windows common-primary 24 cases (6 slots x 4 modes) exited 0, with morning Supplier-resume fixture warnings; the diagnostic-only preflight catch was added during this run. Worker probe, access-stop and Supplier Edge launch fixtures passed. Four market-data files validated. Separate unchanged Supplier Native synthetic vault self-test exited 1; cause unconfirmed; no credential changes/retries. Do not label full regression green.
- Operator restored the normal Edge Default price extension; read-only exact-path check at 13:01 returned ready/count=1. Noon upload budget still failed, exhausted=false, deadline 14:30 KST; no forced collection/recovery or production changes. Deployment and CI require a terminal recovery budget, actual browser idle and final regression. Existing morning Supplier 0.1.38 is untouched.

### 2026-12-22 13:04 KST Native fixture investigation
- Previous combined-run output stopped at synthetic_vault_self_test and the outer wrapper exited 1; no child exit value or stage exception was preserved. Application crash/hang/CLR event query for the relevant period returned no matching SupplierHubHost or PowerShell event. Exact historical cause remains unconfirmed.
- Independent unchanged fixture run (PID 20388) passed all stages, exit 0. Hardened test-supplier-native.ps1 to require an actual Process handle, explicit child exit code and bounded 30-second synthetic self-test; no retry or skip and no production native, credential, authentication or Supplier 0.1.38 source edits. Patched fixture (PID 15500) recorded synthetic exit=0 and passed origin, framing, bridge, installer and Edge-launch checks. No real credential or browser operation.
- Noon upload budget remains failed/exhausted=false, deadline 14:30 KST; do not deploy, force recovery or change scheduled tasks until independently terminal and safe. The previous Native failure is not evidence of a production login failure.


## 2026-12-26 diagnostic candidate 1.9.90 (historical pre-deployment evidence)
- 12:00 Whale 1.9.89 finished 16/16 (run 5eb63e2063464435945a0ebc4ffb7359) 12:11:26 KST; completion dispatch 12:12:05; budget failed, not exhausted, deadline 14:12:09; 12:30 task exit 1. At 13:02 HOST main/tracking 0518e7d clean; noon publication unverified. No live changes or forced retry.
- BB1422SS-N 12/25 and 12/26 07:00: requested registered PID/IID/VID, HTTP 200, different IID at read; result rejected before checkout. Server redirect versus page-side navigation remains unconfirmed; registered identity unchanged.
- Candidate adds bounded passive route evidence and upload bootstrap/child-exit diagnostics. Supplier 0.1.38 and schedules/data unchanged. Deployment recorded above; real natural round validation pending.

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
## 2026-12-30 21:49 KST - latest main isolated price-owned window integration
Base 9d45f2d9b8da3f8aa13708cd8ea651c672ba7625. Earlier exact CI 52727106590 Windows 44/44, Ubuntu 12/12; initial 52726567204 Windows native fixture failure not independently explained. New candidate reuses latest extension preflight and data unchanged; exact downstream job/source-SHA checks and preflight idle gate added. PowerShell observation fixture passed. Price 1.9.94, Supplier 0.1.41 read-only idle handshake only; Supplier window closure not implemented. No activation until exact CI, fresh registered workers, three real browser synthetic fixtures and production publication verification. Natural closure remains unproven and historical pre-marker deployments cannot authorize closure. No force collection, login, close, profile or schedule changes.

## 2026-12-30 21:56 KST - actual Windows CI failure, Whale preflight correction
Run 52753481699 Ubuntu 12/12 passed; Windows stopped at LF native cooldown fixture, public check annotation identifies test-price-cooldown-native.mjs, detailed job log request HTTP 403 (not retried). HOST standalone native fixture 3/3 passed; cause remains unconfirmed. Added bounded native error annotation without weakening any assertions. Confirmed actual Whale versioned executable 5.41.429.7 differs from installed launcher; actual worker 1.9.93 verified 21:55:10 via same-session Default profile, no product or Supplier requests. Corrected preflight executable and case-sensitive profile metadata checks; 41 assertions passed, actual path positively identified. Chrome/Edge price and both Supplier workers also verified idle/current. New exact nondeploy CI required.

## 2026-12-30 22:19 KST - actual operating deployment and remaining activation gate
Operating code cadecab124d112c42efaa8ff7c2b98c32a88395d was fast-forwarded to remote main and HOST at 22:02:13. All 21 protected hashes matched (9 task XML and 12 data/history/catalog/queue/budget files). Actual isolated CI 52754563707: Windows45/45, Ubuntu12/12. Actual operating CI 52755464584: Windows44 success/1 conditional skip, Ubuntu13 success/4 conditional skip, Pages13 success/8 conditional skip; actual Pages snapshot published and verified. CF52756347815 publish and Redwolf52756347801 catalog actual verification steps succeeded. All four internal and four external public data files returned HTTP200 and byte-exact SHA256 matches to expected source. Price workers Chrome/Whale/Edge 1.9.94 with native shared cooldown verified; Supplier Chrome/Edge workers 0.1.41 verified, same IDs, eligible1. Actual browser synthetic own-tab closure and extra-tab protection 3/3 passed at 22:05. Supplier own closure remains unimplemented; no forced collection, Supplier login, process termination, profile/policy/ID or schedule changes.
Automatic browser closure activation remains OFF (runtime/owned-window-enabled.json absent). Actual downstream API name returns run marker, so fixed workflow path matching in isolated e0a0a104d30f927f659c25f3337100ce2242764b; actual prior publication proof passed. Isolated CI52757057622 failed native concurrency assertion (six extends, one cooldown-unavailable; exact underlying error unknown) despite Ubuntu12/12. New isolated native correction 0ed0008c9075bb583738fe3d72c492a97d1b59f7 passed HOST native 5x6 concurrent writes/max fixture; exact diagnostic run52757733547 Ubuntu12/12 passed, Windows still in progress at 22:19. Live native binary not replaced; SHA256 288623B4F97063D25B16EAD736946B5D7D9E8CD87B60E54A3229787FC4AD807A, protected ACL, read succeeded. No approval bypass or false completed activation. 22:30/23:00 protection retained. Existing 12/31 08:45 read-only natural verification updated, new one-time 12/31 10:00 KST automatic closure final application follow-up Automation_e1a3c9b4b4a481919bb7d26f369a52f2 registered, 11:15 cutoff before 12:00. Regular schedules and paused tasks unchanged. Natural closure, 403 handoff, 15min x3 recovery unproven.

### 22:22 KST actual final isolated result
Exact native/path correction candidate 0ed0008c9075bb583738fe3d72c492a97d1b59f7 diagnostic head 15ed39abc1f755ece4fe616446cd86311d1fee58, run 52757733547 completed: Windows2022 job 163290337355 all 45/45 steps successful and Ubuntu job 163290336854 all 12/12 successful. No native replacement or closure activation tonight: remaining safe time before 22:30 insufficient for fresh latest-main full CI, live native atomic replacement and operating publication/worker verification. Existing 12/31 10:00 one-time task registered, 11:15 hard cutoff. Natural operation remains unproven.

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
