# Market Pulse — 버전 및 문서 변경 이력 (CHANGELOG)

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


- 19:56 검증: 합본 JS 57/57 양쪽·데이터 4개 PASS; Windows 전체 12/32에서 실패(독립 Git 진단 PASS), 전체 재검증/운영 반영 미완료.

## 2026-12-26 — 내부 Pages 게시 최소화 후보
- 명시 허용 목록 기반 artifact 및 실제 제외 경로 검증 gate. 기존 대시보드, 공유 자산, 기존 설치 ZIP과 레거시/redwolf 경로 유지. 운영문서/스크립트/확장 소스 제외. CI와 실제 게시 미완료.

## 2026-12-26 — 시스템 감사 격리 후보 (버전 변경 없음)
- 가격 업로드의 공유 로그와 transcript 분리, 프로세스별 fallback. 가격 시작/Blue/경쟁/재고 게시·재시도·resume 진단 실패 비치명 처리. 데이터 및 운영 예산·잠금·비즈니스 상태 검증 변경 없음. 신규 Windows 회귀 2개 및 CI 대상 추가. 운영 미반영, 전체 검증 진행 중.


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


## 2026-12-25 — 경쟁모델 실패 진단 보존

- `scripts/competitor-data.mjs`의 실패 변환이 실제 access-check/product-identifiers-mismatch를 product-unavailable로 덮는 현상을 재현하여 고정 allowlist로 보존하도록 보완. 기존 실패의 현재가격·차액/알림 차단, 날짜 있는 이전 검증가 및 미확인 사유 fallback 유지.
- `scripts/test-competitor-history.mjs` 회귀: 두 사유 및 알 수 없는 사유, 실패 시 가격·알림 차단 및 원본 상세 ID 비게시, syncData에서 이전 검증가 보존 검증. 가격 확장 1.9.89, Supplier 0.1.38, 카탈로그, 가격/재고/경쟁 기존 데이터 및 정규 예약 불변. 추가 자연 경쟁모델 실행 때 새 분류 확인.
- 실제 09:50:18 normal FF 64acb71, Windows/Ubuntu/Pages 51696945205, CF 51697390594 및 Redwolf 51697390570 성공, 09:58:30 실제 사이트 8/8 최신 16모델 전체 필드 일치(정상 projection 제외). 본 최종 기록은 문서-only.


## 2026-12-23 — 가격 1.9.89 최초 자연 회차 실증 완료

- 12시 정규 Whale 실제 1.9.89 16/16, 접근차단/누락/미시도0, 정본 일치; data-only b2f24eb 정상 게시, CI 51235521587/51236088547/51236088440 success, 내부4/외부4 12:11:58 최신 전체 필드 일치. 운영 변경·재수집·예약 변경 없이 완료 확인. 본 갱신은 문서-only.

## 2026-12-23 — 가격 1.9.89 운영 적용

- 3657f05 운영 실제 동기화/파일·worker 재확인 16/16, 정본 불변. CI 51206286924 / 51206844400 / 51206844435 success, 실사이트 8/8 및 Redwolf 확인. 예약/가격/경쟁/재고 데이터 변경 없음.

## 2026-12-23 — 가격 1.9.89 카탈로그 저장 후보

- 두 catalog writer 생성 경로의 timer/wait 계약 보완, 실제 writer 통합 회귀 추가. 압축 UTF-8 fragment, 무결성/상한, 실패 영수증을 추가. 수집/가격/재고/이력·Supplier 버전과 예약 변경 없음.

## 2026-12-23 — 지정 경쟁모델 복구 게시 게이트

- 최초 실패 이후 검증된 동일 회차 후속 커밋의 실제 Pages 게시를 인정하는 제한적 복구 경로 추가. 기존 성공·예산·잠금·nonce·중복 방지 유지. 가격/재고/이력·확장 runtime 변경 없음.

## 2026-12-23 — 가격 1.9.88 게시 CI 복구

- 가격 파일 3개의 UTF-8 BOM 복원, 본문 바이트 동일. 최신 07시 가격 및 08시 Supplier 재고 커밋을 그대로 보존. 확장 재로드/강제 수집 없음.


기준: 2026-12-16, 문서 정비 직전 main [c8cc4a5](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/c8cc4a579d74c289de7e371646742e80a24242a0). 이 문서는 과거 변경 이력이다. 현재 정책은 [PROJECT_RULES.md](PROJECT_RULES.md), 운영 증거는 [CURRENT_STATE.md](CURRENT_STATE.md), 장애는 [INCIDENT_HISTORY.md](INCIDENT_HISTORY.md). 원본 [PROJECT_RULES_ARCHIVE_20261216.md](PROJECT_RULES_ARCHIVE_20261216.md)는 그대로 보존한다.

## 2026-12-22 — 가격 1.9.88 후보

- 공통 시작/probe 페이지 마지막 탭 종료 경합 보호, Edge 가격 확장 등록 사전 경고(별도 Supplier 설치 오인 금지), 기존 인계 및 시간 예산/정지 근거/수집 로직 유지. 운영 적용 및 자연 회차 증거 별도 기록.

## 2026-12-21 — Supplier 0.1.38 운영 적용

- 오전 인증 정책에 MV3 cold-wake daily_tick/state_load 경합 수정 및 일반 Edge Default 고정/검증 추가. 자동 프로필 생성/전환/재설치 없이 어긋난 등록이나 root는 fail closed. 실제 미종료 작업 Busy 보호 유지.
- Source 8151460 Chrome/Edge 16:37 실제 worker 검증, JS LF/CRLF 55/55, PS5.1 8/8. CI 50752704593 / 50753267649 / 50753267596 success. 다음 자연 오전/조건 적격 회차는 별도 관찰.

## 2026-12-21 — Supplier 0.1.38 후보

- Chrome 오전 08:00~08:04:59 KST 정규 재고 인증에서 전날 실제 제출/폼 잔류가 증명된 동일 버전 차단만 1회 갱신. 성공 세션 재사용, 강제 로그아웃 없음. 보호/감사·Edge 인계/재고 재수집/가격 정책 보존. 모호한 legacy 차단은 유지. 새 고정 감사 사유 daily_retry_attempt_started. 운영 설치/CI/자연 오전 실증 별도 확인.

## 2026-12-21 — Pages terminal deployment failure recovery

- 기존 deploy-pages v5의 page_url 수신 후 terminal failure를 재시도하지 않던 조건을 수정. Pages build SHA 상태 API allowlist 및 bounded retry, 상태 미확인/콘텐츠 오류/취소 보호 유지. 기존 artifact 이름/8회 가시성 확인 및 두 번 재시도 예산 유지.
- 실제 내부 HTTPS 데이터/HTML 및 공유 가격·경쟁 이력/자산 일치 검증을 Pages 성공 후 gate로 추가. 관련 모의 테스트: test-pages-deploy-guard.mjs. 가격/재고/이력 데이터 및 확장 버전 불변.

## 2026-12-18 — Supplier Hub 0.1.37 후보: 인증 실패 단계·보호 상태 감사 진단

- 0.1.36 busy 보완을 포함한다. 인증 시도 시작 및 종결 시각, 최초/현재 상태·이유, 공식 화면의 안전 관측, Native 설정 여부, 보호 플래그 및 동일 버전 비교 결과, 실제 제출 호출/결과/이벤트 확인을 별개 기록한다. 값 미관측은 null/unknown.
- 당일 브라우저 감사 이력을 별도 보존, 기존 native daily_status의 독립 진단 분기가 HOST 로컬 개별 JSON 기록. 고정 허용값/타입/시간·브라우저 검증, 임의 경로/원문/계정/비밀번호/토큰/자격증명 버전 값 금지. 실패 기록은 인증이나 게시를 허가하지 않으며 저장 실패가 재시도를 만들지 않는다. 기존 08:05 인계, 11/14/18 조건, 가격 데이터/로직 보존.
- 격리 테스트와 운영 활성/자연 증거는 구분한다. 기존 0.1.35/0.1.36 구후보를 별개 운영 설치하지 않는다.

## 2026-12-18 — Supplier Hub 0.1.36 후보: worker busy 진단 및 정리 경합 보완

- 초기 storage read 거부와 저장 완료 전 cleanup 진입 오류 경계를 보완; 8초 Edge 관측 대기 + 중복/지연 결과 차단. 유지보수 busy 원인·단계·경과 및 pending 관측 기록 추가. 미종료 작업은 여전히 busy, 기존 인증/다운로드/최신성·회차 검증·가격 1.9.87 변경 없음.
- 격리 재현/회귀 및 실운영 증거를 별도 기록한다. 후보 버전은 실제 브라우저 설치를 뜻하지 않는다.

## 2026-12-18 — Supplier Hub 0.1.35: 전일 배치 지연 조건부 복구

- 오전 공식 CSV가 정상 다운로드되었으나 전일만 누락되고 데이터가 전전일까지 완전한 경우에만 11/14/18시 KST 재접속, 새 CSV 확인 및 검증 후 즉시 게시. 오래된 CSV 게시/인증 우회/중복 내보내기 금지. 당일 유효 큐 등록 이후 남은 회차 생략; 재게시 오류는 기존 복구 정책 유지.
- 새 스케줄러, 단일 소유권·요청 ID·파일 최신성·회차 ledger 및 legacy 다운로드 증거 전용 검증; PowerShell/JS 및 Windows CI 회귀 추가. 가격 확장 1.9.87, 가격 수집·계산·이력·기존 일정 유지. 실제 11시 자연 회차 및 운영 설치는 별도 증거로 확인.

## 2026-12-18 — Windows Git 오류 진단 보완
- 12/17 07:13:26 업로드 exit 1의 실패 명령/원문 오류가 누락된 사건을 계기로 git-timeout.ps1 공통 지점의 진단을 강화했다. 실행/예산/시간초과 및 비정상 종료를 구분하고 안전한 오류 구문과 고유 ID를 로컬 JSON/호출 로그에 기록한다. 민감 원문 및 임의 인자는 제외한다.
- Git 실행·기존 복구·가격 계산·재고 검증·카탈로그·대시보드 데이터, 확장 manifest 및 예약은 변경하지 않는다. 가격 확장 1.9.87 / Supplier Connector 0.1.34 유지. 새 Windows 진단 회귀를 market-pulse.yml CI에 추가했다. 세부 근거/검증은 INCIDENT_HISTORY.md, CURRENT_STATE.md, QA_CHECKLIST.md 참조.

## 2026-12-16 문서 관리 정비

- 직전 원본 PROJECT_RULES.md: 348,871 bytes, 1,351개 내용 행(마지막 개행 분리 시 1,352개 항목); 과거/current 혼재를 분리. SHA-256 C048A7821095652CD18D1EB141048A7D505CF2ED92F6060D1C6A6E3C3DD7A160.
- 원본 변경 커밋 267건, 2026-09-16~12-16, 47일. 월별 9월 86, 10월 104, 11월 51, 12월 26. 아래 267건 전체 해시와 당시 커밋 제목을 보존한다.
- 11/1~12/16 main first-parent 기술 변경 90건(운영 코드·설정 경로 기준, 데이터-only 커밋 제외). 같은 커밋에서 PROJECT_RULES 변경 64건(71.1%), 미변경 26건(28.9%): 11월 41/49, 12월 23/41. 미변경이 곧 규칙 미반영이라는 뜻은 아니며 일부는 후속 변경으로 보완되었다. 아래 대상 26건은 감사 추적용이다.
- 12/11~12/15 35건은 데이터-only 자동 갱신으로 확인했다. 라이브 데이터 변동마다 규칙을 고치지 않으며 정책 변경 시 관련 문서 동시 갱신이 필요하다.
- 낡은 현행 요약(10/30 작성, 11/3 버전 1.9.64/0.1.23)을 1.9.87/0.1.34, 07·12·15·20시/06:30 전원, 브라우저별 결과, 경쟁 배송비 제거 및 Redwolf 최신 정책으로 교체한다. 버전과 실제 운영 확인은 분리한다.
- 새 문서는 현행 규칙, 상태, 변경, 장애, QA, 보존본으로 나누고 README를 진입점으로 맞춘다. 코드·운영 데이터·확장 설치·대시보드 배포는 변경하지 않는다.

## 1. 가격 확장 manifest 버전 이력 (main first-parent)

각 행은 해당 경로 manifest의 버전 값이 실제로 달라진 최초 main 커밋이며 날짜는 Git 기록(+0900 등 원문 오프셋). 동일 버전 내 후속 변경은 Git 및 원본 세부 이력 참조. 릴리스/실제 설치/실행 성공을 동일한 것으로 간주하지 않는다.

| 버전 | Git 날짜 | 커밋 | 원래 커밋 제목 |
|---|---|---|---|
| 1.9.87 | 2026-12-10 11:24:18 +0900 | [d22dfc0](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/d22dfc04b460e7a87e2d371e00e37ea8e81ef980) | fix: remove delivery charge handling for designated Rocket competitors |
| 1.9.86 | 2026-12-02 14:03:27 +0900 | [03711c0](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/03711c0103beb0196d714e1e0ec17812a492947f) | Raise the product nickname limit to 18 characters |
| 1.9.85 | 2026-12-01 20:58:30 +0900 | [d3ec068](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/d3ec068180ab910c049b3f62e13582a74320403e) | Add catalog nicknames and preserve official model spelling |
| 1.9.84 | 2026-12-01 17:52:53 +0900 | [8404ce0](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/8404ce0ad8968d58f35284e9ea1b2533e51e7dc2) | Replace display specifications with SSD across product management and dashboards |
| 1.9.83 | 2026-12-01 17:43:11 +0900 | [bf07986](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/bf0798680338cd26f252abc91c967b75b8e9d4bc) | Move the Redwolf checkbox into the product card header |
| 1.9.82 | 2026-12-01 13:40:38 +0900 | [57985c5](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/57985c5d8ed80be909a4d3ed26c2e3a889e0fe07) | Publish managed CPU, RAM, graphics, display and OS specifications |
| 1.9.81 | 2026-12-01 13:10:24 +0900 | [41efe81](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/41efe8103610d3ec380858a587fa596668bbbb50) | Place Redwolf disclosure control next to the product model field |
| 1.9.80 | 2026-12-01 12:51:20 +0900 | [ce83fd6](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/ce83fd65b01db1be99a26673bbfd5b79497f60c8) | Publish opt-in Redwolf consumer catalog through Cloudflare Pages |
| 1.9.79 | 2026-11-20 11:37:11 +0900 | [d59f5ec](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/d59f5ece03018c0d97571febf1866529c06ce2a8) | fix: select maximum card discount across mixed offer rates |
| 1.9.78 | 2026-11-09 16:03:16 +0900 | [c3fa6b4](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/c3fa6b4d92caa4fc261319432b56efc634c0bd23) | fix: remeasure card info control after browser activation before one click (#71) |
| 1.9.77 | 2026-11-06 14:12:15 +0900 | [4c355b0](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/4c355b0bf57cfaf608d2095d87d7450122c5ec68) | Release 07/12/15/20 scans and 07/15 competitor surveys (#63) |
| 1.9.76 | 2026-11-05 13:27:26 +0900 | [c4a8bed](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/c4a8bed714adedf4cdf02047783c0ec3eb2cb02f) | Merge pull request #55 from kvicious23-eng/fix/competitor-worker-lifecycle |
| 1.9.75 | 2026-11-05 12:35:31 +0900 | [3019e44](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/3019e44908f5f0fabfe587222e83e7ff4e510c9d) | Add competitor display brands and widen model names (#52) |
| 1.9.74 | 2026-11-04 22:12:27 +0900 | [d7761b2](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/d7761b2769142826e9eb2663e943a298f94b041a) | Read rendered card iframe rows and dismiss the owned popup (#50) |
| 1.9.73 | 2026-11-04 18:43:26 +0900 | [1678932](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/1678932cfd9372359a56f71b00b0e5c129fe62ce) | Audit and harden diagnostic, financial and competitor source boundaries (#49) |
| 1.9.72 | 2026-11-04 18:02:06 +0900 | [52de983](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/52de983507ddcdb2f04e39e30dbc7888996a618e) | Stabilize buy-button layout before single checkout entry (#47) |
| 1.9.71 | 2026-11-04 17:03:03 +0900 | [b1b2920](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/b1b29205d4c4128dd58b44df1a82d9274ebdf28f) | Keep common-primary scans on their pinned targets and scheduled cadence (#46) |
| 1.9.70 | 2026-11-04 16:46:35 +0900 | [3da6503](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/3da6503fd4fc1b569a2bf8018ab814b2458d02bb) | Pass explicit null for absent script-injection price parameters (#45) |
| 1.9.69 | 2026-11-04 15:34:40 +0900 | [881fce6](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/881fce6108debc46d9a526c9d550cc273dd098a9) | Audit and harden catalogue transactions and competitor recovery phases (#44) |
| 1.9.68 | 2026-11-04 14:43:50 +0900 | [aeefc16](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/aeefc16c3ddbd410189973b55e4a8da86fc997ef) | Make catalogue saving visible, bounded and recoverable (#43) |
| 1.9.67 | 2026-11-04 14:14:12 +0900 | [77053e3](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/77053e3971db49d21bff01fd809d568406bd0f83) | Preserve management SKUs and competitor links during collection (#42) |
| 1.9.66 | 2026-11-04 13:46:27 +0900 | [88e3904](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/88e3904ae48615317e3ae2dc9f49a2b90d837456) | Merge pull request #41 from kvicious23-eng/feat/coupang-competitor-phases |
| 1.9.65 | 2026-11-03 18:49:34 +0900 | [1585b35](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/1585b351b1f14db6b1fecb647c19f7f886553154) | Merge pull request #40 from kvicious23-eng/fix/single-pass-product-1965 |
| 1.9.64 | 2026-11-03 15:39:03 +0900 | [3efb971](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/3efb97162a4e28b54ac9f8331509496191f4a9bb) | Merge pull request #35: unified process re-audit 1.9.64 |
| 1.9.63 | 2026-11-03 14:13:44 +0900 | [581bdbf](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/581bdbf47bd20b97ff290f7e412ca78782d87b96) | Merge pull request #34 from kvicious23-eng/fix/unified-process-audit |
| 1.9.62 | 2026-11-03 13:20:28 +0900 | [505b2a5](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/505b2a5ea6551f92849a8585361cdda6b5bb602e) | Merge pull request #33 from kvicious23-eng/fix/direct-worker-handoff |
| 1.9.61 | 2026-11-03 12:54:57 +0900 | [2c16ff7](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/2c16ff7d2bdec7ea4ecf5854a4298a50ecb18dcf) | Merge pull request #32 from kvicious23-eng/feat/common-primary-monitor |
| 1.9.60 | 2026-11-03 11:23:54 +0900 | [4f955b5](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/4f955b58ea0cf7c09d01e6883fad54935c3e2a46) | Merge pull request #31 from kvicious23-eng/fix/audit-worker-159 |
| 1.9.59 | 2026-11-03 09:25:32 +0900 | [88ae635](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/88ae63559dd4b2be2c572e4336cff121766bee3e) | Merge pull request #30 from kvicious23-eng/fix/cadence-worker-lifecycle |
| 1.9.58 | 2026-11-02 14:04:44 +0900 | [b1889a3](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/b1889a3a3a6a6bb5b01de7a3b5895474397221a9) | Merge pull request #29 from kvicious23-eng/fix/chrome-cadence-week |
| 1.9.57 | 2026-11-02 12:42:37 +0900 | [98999a5](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/98999a5481b808213adbd77110e1d748ee3ca34c) | Merge pull request #27 from kvicious23-eng/fix/chrome-cadence-abba |
| 1.9.56 | 2026-10-30 17:40:02 +0900 | [92a5f4f](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/92a5f4f3dc86a42ffe9ae5868309d2e9e02b62dd) | Merge pull request #25 from kvicious23-eng/fix/recovery-audit-156 |
| 1.9.55 | 2026-10-30 17:20:06 +0900 | [e42f1ce](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/e42f1ce833aebad4350c28aa3905a1b03978696a) | Merge pull request #24 from kvicious23-eng/fix/access-denied-fast-fallback |
| 1.9.54 | 2026-10-28 14:30:25 +0900 | [123e8fa](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/123e8fa55432aa4f606c01fac404bad087d60093) | Merge pull request #22 from kvicious23-eng/feat/blue-retry-10min-154 |
| 1.9.53 | 2026-10-28 13:26:44 +0900 | [e29ccbc](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/e29ccbcf96cf24a18400d6a4f723d472e87bffee) | Merge pull request #21 from kvicious23-eng/fix/recovery-flow-audit-153 |
| 1.9.52 | 2026-10-28 12:16:00 +0900 | [9109fa1](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/9109fa14ed08617736d27e32a75cf6d50969985f) | Retry only published blue models ten minutes after full Edge Pages deployment |
| 1.9.51 | 2026-10-28 10:00:29 +0900 | [e1519d3](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/e1519d30c41ce87b71a7f3ddce46f46f20bf3ce4) | Record private checkout navigation evidence and clean up owned tabs after lost acknowledgements |
| 1.9.50 | 2026-10-26 13:43:40 +0900 | [0f1decd](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/0f1decd7ced157c446f3a8ccaaca06d858405e4e) | Harden split-browser operation budgets, profile selection and busy guards (1.9.50) |
| 1.9.49 | 2026-10-26 13:00:48 +0900 | [8396448](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/8396448f8adff14e273756400fb52a82daf2c9a0) | Route 20:00 collection to Whale with isolated slot evidence (1.9.49) |
| 1.9.48 | 2026-10-26 11:36:07 +0900 | [ecf7c7d](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/ecf7c7d7edb53a0d946a91d8f8747dda064e5c43) | Keep Whale supervision alive when receipt downloads fail (1.9.48) |
| 1.9.47 | 2026-10-21 14:33:25 +0900 | [829ff1d](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/829ff1d5013069792acec8d560a9028d3b855001) | Keep timed-out Whale operations busy until they actually settle |
| 1.9.46 | 2026-10-21 14:15:37 +0900 | [26687fb](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/26687fbb56c181b8a30a69afa0ccf4b1204525cb) | Harden Whale noon supervision and evidence-based recovery |
| 1.9.45 | 2026-10-21 13:20:47 +0900 | [43b23b8](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/43b23b8ff7e49b98fa52a0672025ae47e2a99cb3) | Fix Whale noon launch transport and report missing start evidence promptly |
| 1.9.44 | 2026-10-20 17:32:49 +0900 | [76d4315](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/76d431533989769584a68408927b1d5f31a29208) | Fix Whale zero-size collection tabs and route the noon scan through verified Whale requests |
| 1.9.43 | 2026-10-20 14:31:51 +0900 | [cb63c98](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/cb63c9807474449a0bbd886c22270218638de7f3) | Prepare Whale as an isolated manual validation browser without production scheduling |
| 1.9.42 | 2026-10-20 09:02:02 +0900 | [8afab6a](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/8afab6a2c24eb7b969d49aa15e31cb7cc9372abe) | Classify permission denials and release repository locks during price collection waits |
| 1.9.41 | 2026-10-19 11:32:20 +0900 | [c404a09](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/c404a093bdb24b5d2972e51fc44261df219710d1) | Anchor card detail controls to the actual benefit row and support wrapped labels on both sides |
| 1.9.40 | 2026-10-16 17:15:09 +0900 | [ca3dddb](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/ca3dddb800a7fd6e916bc69ed9b9664294fd529f) | Publish verified models with blue per-model collection errors and bounded tab edit retries |
| 1.9.39 | 2026-10-14 17:55:51 +0900 | [7048887](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/704888780c3b79e19bd2ab393081df5cb4021e11) | Recover completed scan save failures with bounded Chrome retry and proved Edge handoff |
| 1.9.38 | 2026-10-10 13:44:34 +0900 | [74bdad1](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/74bdad18f9305cbd3f2551aa1fe24e8b9b9c2f70) | Preserve passive access-denied diagnostics across retries and Edge recovery |
| 1.9.37 | 2026-10-08 12:40:59 +0900 | [7c1fe04](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/7c1fe04ec7b444a7351d6a7dd38472a9e3af48a1) | fix: isolate instant card discount section from unrelated amounts |
| 1.9.36 | 2026-10-08 11:56:59 +0900 | [e57ca46](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/e57ca46c08dbb0325e5101b8e83d0bf2a432d24a) | fix: extract rendered card evidence and persist verified fallback terms |
| 1.9.35 | 2026-10-08 11:34:21 +0900 | [443bb3f](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/443bb3f06140902efc03e5b73f4b97a82586d302) | fix: isolate Supplier CSV downloads and verify price JSON paths |
| 1.9.34 | 2026-10-07 19:41:12 +0900 | [5049900](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/5049900598bcc19b4649aa291cc3a3bb7814a5a3) | fix: start daily Supplier Hub export after verified morning Edge recovery |
| 1.9.33 | 2026-10-07 19:05:34 +0900 | [69acaca](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/69acaca0a41b89ded295184e71ee42f23d00e19f) | feat: recover Chrome process exits with verified full Edge recollection |
| 1.9.32 | 2026-10-07 17:37:12 +0900 | [99835ce](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/99835ce1512dc4a47d95a8daddf114558625b49a) | feat: run daily Supplier Hub CSV after morning price collection |
| 1.9.31 | 2026-10-07 15:05:56 +0900 | [7d6a4a2](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/7d6a4a2826e9b646cebba73c29507b810e54b94a) | feat: restore single SKUID registration for Supplier CSV matching |
| 1.9.30 | 2026-10-07 14:52:39 +0900 | [8eac6ed](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/8eac6ed9e786a7ef2ccf28448b4a4d4e18238505) | fix: reuse existing product codes without duplicate SKU input |
| 1.9.29 | 2026-10-07 14:42:03 +0900 | [d154e87](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/d154e878f00933d806c3f684cfb7c46e7762f011) | feat: map Supplier Hub CSV by registered SKU ID |
| 1.9.28 | 2026-10-06 15:21:30 +0900 | [8f39a72](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/8f39a7207b2e09e69d3d9f818ecb8d010529f01c) | feat: hide scheduled upload console and scan four times daily (1.9.28) |
| 1.9.27 | 2026-10-01 15:28:52 +0900 | [f4a157e](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/f4a157e0aa52ea6a9935ca382c9b3f7446748816) | Fix competitor identity and shipping evidence; sync Edge fallback catalog (1.9.27) |
| 1.9.26 | 2026-09-27 23:49:29 +0900 | [edb8eb9](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/edb8eb9d9c2c23ed94d38ab375d61f2276eaac1e) | Calculate maximum card discount per card after checkout coupons |
| 1.9.25 | 2026-09-27 23:20:18 +0900 | [6abfdb3](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/6abfdb3151361cc8ca1575c30fff06931cf92610) | Record observed access check type and Chrome retry outcome |
| 1.9.24 | 2026-09-27 22:35:57 +0900 | [38c1c99](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/38c1c99f47a44ff7db21d248c1dd73137516c711) | Fix scheduled Chrome to Edge fallback and card benefit calculation |
| 1.9.23 | 2026-09-27 22:08:18 +0900 | [3191c98](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/3191c987fa8bab4197660ed6af953e400faba4ec) | fix: keep Edge enabled without duplicate scheduled scans |
| 1.9.22 | 2026-09-27 21:53:35 +0900 | [4a6bdd3](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/4a6bdd3b7afaa4c61204e8c85b5231be12abcb83) | feat: retry blocked Chrome scans in Edge before upload |
| 1.9.21 | 2026-09-27 18:12:15 +0900 | [6339c65](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/6339c65006091913672c6131cc6ac09b4d2a3f0d) | fix: include Godox C100 in fresh scanner catalog |
| 1.9.20 | 2026-09-27 16:51:20 +0900 | [664bcd8](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/664bcd88c67a6c79a92d69fab42cf9e40282bf3a) | fix: query Chrome tabs with supported filter and reject broken 1.9.19 scans |
| 1.9.19 | 2026-09-27 16:17:55 +0900 | [7ce3489](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/7ce34891e845b1e12ae78fdcd8c5b86b827b8ea7) | fix: foreground checkout scan and trace child order tabs |
| 1.9.18 | 2026-09-27 12:02:55 +0900 | [57412ed](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/57412ed3983e9b67cfcd68580b60d4f2fabef1e6) | fix: use uppermost visible product-page price as reference |
| 1.9.17 | 2026-09-27 11:18:12 +0900 | [8b6a54c](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/8b6a54c6e8f5351c23dc51042089ebde02d080bc) | fix: require active product anchor for crossed-out prices |
| 1.9.16 | 2026-09-27 10:50:08 +0900 | [ef06e22](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/ef06e222bd6899752e6cfab22dad5db83ba208ea) | fix: separate checkout coupons from product-page price and card benefits |
| 1.9.15 | 2026-09-26 11:06:20 +0900 | [ea4f6d3](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/ea4f6d3fb22e499c73b6574a588017b75643395d) | fix: recover first scheduled scan when Chrome has no current window |
| 1.9.14 | 2026-09-25 17:49:54 +0900 | [f7c96d3](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/f7c96d3b26126fb69e3fe5b11c3f51e6d1aa395a) | fix: harden scheduled scan and pin verified deployment |
| 1.9.13 | 2026-09-25 15:20:51 +0900 | [9d47739](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/9d4773990e0511a5778e532c28e2f17d9bb07e86) | fix: bound stalled Chrome scan steps and expose progress |
| 1.9.12 | 2026-09-25 10:57:05 +0900 | [6766d76](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/6766d76dd52167f6f9f187de8fa5bac2e24eaee5) | refactor: remove Naver competitor collection |
| 1.9.11 | 2026-09-24 21:32:50 +0900 | [1392272](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/13922721521069e9a55f079e1e4ed1ff825ccdb5) | feat: compare verified competitor listings and export brand history |
| 1.9.10 | 2026-09-24 21:05:33 +0900 | [365991f](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/365991f3a5db8858ebc7297f05831bca10367a2d) | fix: exclude overseas and cash-only competitor prices |
| 1.9.9 | 2026-09-24 19:28:04 +0900 | [35fb2c6](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/35fb2c66a7ae23cdc2bc7abbd079184dc649bc89) | fix: use confirmed checkout as availability observation |
| 1.9.8 | 2026-09-24 11:24:52 +0900 | [7c961d6](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/7c961d67afc313d84b4b8534b9a4906e5d39eece) | fix: recheck checkout availability and flag reported Godox stock |
| 1.9.7 | 2026-09-24 10:30:26 +0900 | [4de3eb8](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/4de3eb89f671a270482a1e7a80415e78f489a57e) | fix: recover new-brand import and reject unrelated low-price strike |
| 1.9.6 | 2026-09-23 19:17:11 +0900 | [744463f](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/744463f7cb538208734ee7e9ac8e9015b07278f4) | fix: support Godox camera pricing and category dashboard |
| 1.9.5 | 2026-09-23 15:50:44 +0900 | [09ea49a](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/09ea49a181db1ea826844f08b0857f6d131f9606) | fix: ignore checkout benefit aggregate and highlight unverified statuses |
| 1.9.4 | 2026-09-23 10:23:34 +0900 | [4122a64](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/4122a6499e54487830f75fb9eb443022cd31c13f) | feat: add 14:00 daily collection |
| 1.9.3 | 2026-09-22 17:11:54 +0900 | [1089e2e](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/1089e2e11bb4662a0d10c6fea7131d0b6669d700) | fix: harden scan and deployment integrity |
| 1.9.2 | 2026-09-22 16:17:08 +0900 | [6dc9d2c](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/6dc9d2c46e44e2e80048c6bb6b57347b8fd0063f) | fix: ignore checkout coupon section heading |
| 1.9.1 | 2026-09-22 15:55:47 +0900 | [bb5556b](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/bb5556b57259243e82a541d1c21f170442ff2da6) | fix: parse split checkout discount rows |
| 1.9.0 | 2026-09-22 15:00:16 +0900 | [16d9a87](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/16d9a87066238d1a82136d444d0e019959276218) | fix: require parseable checkout discount evidence |
| 1.8.9 | 2026-09-22 14:45:02 +0900 | [083d815](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/083d8151830df83d81816bb7ac8e9d3fc50ca688) | fix: accept compact wow discount labels |
| 1.8.8 | 2026-09-22 14:25:47 +0900 | [2fcd41a](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/2fcd41ae1e631c63c38ed5bd8a62eb6d38bc93ef) | fix: capture checkout coupon change labels |
| 1.8.7 | 2026-09-22 13:53:25 +0900 | [8e53cd5](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/8e53cd5584fd6f29dc887ab7cd565e3298ecf7ce) | fix: collect three checkout discount layers |
| 1.8.6 | 2026-09-22 12:05:52 +0900 | [9c68d36](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/9c68d3676c421be9eae0fe2a6d23783ffda84d7c) | fix: standardize discounts and harden daily deployment |
| 1.8.5 | 2026-09-21 16:49:18 +0900 | [e2ef8fc](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/e2ef8fcd9480d150334b4685e933962794d2816f) | refine: harden collection integrity and deployment validation |
| 1.8.4 | 2026-09-21 16:21:12 +0900 | [e5af8ad](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/e5af8ad17ee69b157a8e5b5722f650db6bf51a6e) | refine: harden Market Pulse validation and price eligibility |
| 1.8.3 | 2026-09-21 15:17:07 +0900 | [86930dc](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/86930dc0bff79c7eb9bcfd86e7e9a9b97502bfc5) | fix: reconcile layered checkout discounts |
| 1.8.2 | 2026-09-21 14:46:12 +0900 | [01bd4fa](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/01bd4faa83a6f2c2a156557db07c62a0400ec2f8) | fix: handle checkout discount label variations |
| 1.8.1 | 2026-09-17 16:34:13 +0900 | [97986d2](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/97986d2fc11cd2bc9670f7dba57315d61e38a49d) | feat: refine price basis and dashboard layout |
| 1.8.0 | 2026-09-17 15:29:03 +0900 | [83e3f2f](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/83e3f2f42c7874d7ace236c0800787375a9f4c39) | refactor: remove inventory functionality |
| 1.7.5 | 2026-09-17 14:05:27 +0900 | [171b17b](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/171b17b7487252d53f07596c1cf87f039da438ff) | fix: stabilize Supplier login redirect |
| 1.7.4 | 2026-09-17 13:49:47 +0900 | [339b0a3](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/339b0a3255256146dba108e5a8b288439d37cad6) | fix: inspect live Supplier auth document |
| 1.7.3 | 2026-09-17 13:43:36 +0900 | [cff2a7c](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/cff2a7ce502d8cb615e61f4e0cd052e0ff923305) | feat: submit saved Supplier Hub login |
| 1.7.2 | 2026-09-17 13:12:49 +0900 | [b160879](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/b160879fb1c07a22c271a5a017c012d9323360ee) | fix: classify checkout discounts and supplier auth |
| 1.7.1 | 2026-09-17 12:39:29 +0900 | [9eee879](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/9eee879fbac3ecc78a9fb06631405a382311fc97) | fix: diagnose inventory and checkout automation |
| 1.7.0 | 2026-09-16 21:33:53 +0900 | [e00d136](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/e00d1366235141544034921b1443c4113dc5299d) | feat: automate checkout discount collection |
| 1.6.9 | 2026-09-16 18:41:11 +0900 | [1bfca67](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/1bfca67911d6a9c0f42d7c86382c7bf958f4d9ff) | fix: allow checkout page diagnostics |
| 1.6.8 | 2026-09-16 18:35:21 +0900 | [b0617ad](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/b0617ada67a7e04e42123b1f19e455afeeec8d13) | fix: keep checkout diagnostic response alive |
| 1.6.7 | 2026-09-16 18:19:05 +0900 | [22c6f0c](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/22c6f0c5e11e02f539d898c48f1f8b1592a3d438) | feat: add read-only checkout discount diagnostics |
| 1.6.6 | 2026-09-16 16:38:25 +0900 | [4a8b3dc](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/4a8b3dc00aadccf30e20e44ca26a1d31011dfb94) | feat: automate Supplier Hub inventory JSON collection |
| 1.6.5 | 2026-09-16 15:21:38 +0900 | [9cf1b79](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/9cf1b792dce75952413e95807625669f1fccc473) | feat: add local Supplier Hub diagnostics |
| 1.6.4 | 2026-09-16 14:57:39 +0900 | [5d573eb](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/5d573ebb383a331049af0b20d35b3cfcfca6c642) | feat: move daily collection to 08:00 KST |
| 1.6.3 | 2026-09-16 11:32:12 +0900 | [a5f9ade](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/a5f9ade2c51da50f9d458b0ab91fcf638fa3ee74) | Broaden and diagnose card info icon targeting |
| 1.6.2 | 2026-09-15 18:52:31 +0900 | [ab214ca](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/ab214ca20b6b4aa7642d3e2d63df1253038b2d9e) | Scan all relevant card snapshot text without truncation |
| 1.6.1 | 2026-09-15 18:30:25 +0900 | [afb0505](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/afb0505ae6b15d26d52bdbcade895f0b9143ebae) | Record card debugger channel diagnostics |
| 1.6.0 | 2026-09-15 18:11:33 +0900 | [ea6e4f6](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/ea6e4f6ac32c2e70e982635d9aa391efac67a8ca) | Read card limits from accessibility and DOM snapshots |
| 1.5.2 | 2026-09-15 17:34:54 +0900 | [345bda8](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/345bda84961e9e9d8f37fa59b08b9186a2da8d5c) | Prevent recommendation rates from contaminating card discounts |
| 1.5.1 | 2026-09-15 17:09:37 +0900 | [6d282e3](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/6d282e3dcfcaa4a892cda55c720de565eb12a4b5) | Detect card details from newly visible popup text |
| 1.5.0 | 2026-09-15 16:41:28 +0900 | [6031850](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/6031850ab36518a0f84785419727664b03f8a67d) | Collect card popups with scoped trusted clicks |
| 1.4.1 | 2026-09-15 16:16:42 +0900 | [21bfc8e](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/21bfc8e8b8f430eb6ddf962507df649d57cf8883) | Target card tooltip by rendered coordinates |
| 1.4.0 | 2026-09-15 15:47:45 +0900 | [b886467](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/b8864677c90d57ac63a97b57e5c5fe67e5903ecb) | Anchor card info click to visible Wow text |
| 1.3.9 | 2026-09-15 15:25:43 +0900 | [ef6d85e](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/ef6d85e842c6ab5dcdd645a1dc686c842fb0f382) | Click only the exact Coupang card info icon |
| 1.3.8 | 2026-09-15 14:48:11 +0900 | [741149e](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/741149e7039f1ad9ca8adf67c5f8af15a8f3d998) | Target Coupang card detail controls |
| 1.3.7 | 2026-09-15 14:17:29 +0900 | [8e152db](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/8e152dbd28f9cf86aa26656e17dd72b8306a6083) | Parse card caps without reward false positives |
| 1.3.6 | 2026-09-15 13:34:40 +0900 | [ac5b56a](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/ac5b56a3cd40da930d3238f1875b5712919c6683) | Capture Coupang card popup limits |
| 1.3.5 | 2026-09-15 13:01:56 +0900 | [058406c](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/058406c802a51cd859afed8af4d0e3d41f0a85e4) | Handle uncapped Coupang card discounts |
| 1.3.4 | 2026-09-14 17:00:57 +0900 | [1fbba3f](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/1fbba3f0b8baef1360a18122a516317a0215807c) | Prevent scanner from opening unrelated product links |
| 1.3.3 | 2026-09-14 16:40:33 +0900 | [220b328](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/220b32825ba66e335f0df5a00129788e7e85c3c2) | Preserve SRP values across extension path migration |
| 1.3.2 | 2026-09-14 16:36:12 +0900 | [fc1dc88](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/fc1dc88151388871e4a3c769bbf052a3d24deaf4) | Stabilize card states and multi-brand dashboards |
| 1.3.1 | 2026-09-14 15:48:24 +0900 | [6357129](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/635712965d215baddd9d9728cfbe664f36e9c95a) | Complete SRP and card evidence logic across dashboards |
| 1.3.0 | 2026-09-14 15:38:19 +0900 | [f49d1bd](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/f49d1bdcaf82e838410114e071692f1ca1bbc61d) | Generate dashboards automatically for every brand |
| 1.2.3 | 2026-09-14 15:21:07 +0900 | [b0c6abe](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/b0c6abe625b45bb34612a944e77d9d7056138bdb) | Fix Coupang price basis and card benefit capture |
| 1.2.2 | 2026-09-14 14:34:47 +0900 | [d23104a](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/d23104ab8947c2031016bb93d085d47c75a1945f) | feat: collect and apply best Coupang card discount |
| 1.2.1 | 2026-09-14 13:44:54 +0900 | [19840f3](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/19840f30553e9b3685eba9a5333b5e070cd4498e) | fix: use correct Coupang crossed-out price |
| 1.2.0 | 2026-09-14 12:44:39 +0900 | [c989332](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/c9893322153e32c07b06b9e5aead89160282145e) | feat: add integrated product management screen |
| 1.1.5 | 2026-09-11 18:38:38 +0900 | [9bcec1c](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/9bcec1c66d96b824429bc9ee0aa861d298658712) | chore: release scanner 1.1.5 |
| 1.1.4 | 2026-09-11 18:31:51 +0900 | [189478d](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/189478da7ffa6f408a6b49d38725c995104c5966) | schedule: move daily scan to 10:00 KST |
| 1.1.3 | 2026-09-11 18:15:07 +0900 | [f13fdab](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/f13fdab1cbb08255f189fece3107d55644812d48) | chore: release scanner 1.1.3 |
| 1.1.2 | 2026-09-11 18:05:05 +0900 | [475e1c9](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/475e1c9639386684e3147df56c82584f8610dafb) | chore: release scanner 1.1.2 |
| 1.1.1 | 2026-09-11 17:55:56 +0900 | [5eb2e10](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/5eb2e108a93b2f4d96b5e67d8b8d81817c1d2d67) | chore: release scanner 1.1.1 |
| 1.1.0 | 2026-09-11 17:36:39 +0900 | [ea4e8b5](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/ea4e8b5b143f158a442b69064bd86a0a052869aa) | feat: collect Acer seller channels in Chrome |
| 1.0.1 | 2026-09-11 16:55:42 +0900 | [ea583d2](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/ea583d2216bf28a6d3d166b303f986edd467afee) | fix: scan visible Coupang pages with price diagnostics |
| 1.0.0 | 2026-09-11 16:44:08 +0900 | [a0a6e69](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/a0a6e69a3cee68772d0d250847a626a71f33bb4a) | feat: add visible Chrome Coupang price collector |

## 2. Supplier Hub manifest 버전 이력 (main first-parent)

| 버전 | Git 날짜 | 커밋 | 원래 커밋 제목 |
|---|---|---|---|
| 0.1.34 | 2026-12-09 18:20:40 +0900 | [346753d](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/346753dbc46b8d1996d51f1e446457065376d4ac) | fix: restore Supplier Edge native launch environment and readiness diagnostics |
| 0.1.33 | 2026-12-09 15:45:46 +0900 | [315be6d](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/315be6d3e4b3a87000f01ac7438d10b1b94e7213) | fix: verify Supplier Hub CSV readiness and diagnose login failures |
| 0.1.32 | 2026-12-04 12:12:11 +0900 | [a357acc](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/a357acc809c45e8f34767112eacc8033f4529bf1) | Open Supplier Hub at the official Korean dashboard |
| 0.1.31 | 2026-12-04 11:48:29 +0900 | [51c37a4](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/51c37a4018e876a5f4740f942bbcddde1281b84c) | Recover Supplier inventory across locale and duplicate export names |
| 0.1.30 | 2026-12-01 12:27:47 +0900 | [0bd4a14](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/0bd4a14eda83f85e9e0772a9552183d788044093) | Audit Supplier recovery alarms and inventory queue contention |
| 0.1.29 | 2026-12-01 11:56:30 +0900 | [cada75f](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/cada75f880ee61dd2a0b1b6edcbacbde7c7bda0d) | fix: resume Edge inventory publication after confirmed Supplier access recovery |
| 0.1.28 | 2026-12-01 11:52:25 +0900 | [a834006](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/a834006d5224ce16bc108b8692e55968b2dc028e) | feat: hand blocked Supplier runs to Edge for official session checks |
| 0.1.27 | 2026-12-01 11:46:26 +0900 | [2b3a479](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/2b3a479385fe86bf932586ea30792fe018e912bf) | fix: release unclassified pre-request Supplier failures to Edge |
| 0.1.26 | 2026-12-01 11:38:36 +0900 | [65e5c38](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/65e5c3889bf8349e2a1b522a67a83be4193351ed) | feat: hand off pre-request Supplier inventory collection to Edge |
| 0.1.25 | 2026-11-09 08:42:08 +0900 | [749a59e](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/749a59e930ce426a91d62cf50cfd88433476cee5) | fix: dismiss Supplier notice popups and recover browser tabs (#69) |
| 0.1.24 | 2026-11-07 12:11:54 +0900 | [3dd0b02](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/3dd0b02f8be6700ab8ac9d190da1822eae912472) | Fix Supplier connection recovery and distinguish failed operations (#65) |
| 0.1.23 | 2026-11-01 14:42:15 +0900 | [9162991](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/9162991e8b1ce44021881a7ac24527b13ccd4df1) | Merge pull request #26 from kvicious23-eng/fix/supplier-month-boundary |
| 0.1.22 | 2026-10-29 14:58:39 +0900 | [78f59a8](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/78f59a8ce0c64687547b11d5ff33943ea743ef37) | Merge pull request #23 from kvicious23-eng/fix/supplier-login-022 |
| 0.1.21 | 2026-10-24 13:19:54 +0900 | [f26e08c](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/f26e08c53df46b295237eeb326751b191c14247d) | Handle Supplier optional password reminders before confirming authentication |
| 0.1.20 | 2026-10-14 17:55:51 +0900 | [7048887](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/704888780c3b79e19bd2ab393081df5cb4021e11) | Recover completed scan save failures with bounded Chrome retry and proved Edge handoff |
| 0.1.19 | 2026-10-14 09:20:46 +0900 | [13593d6](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/13593d602626bbd6d019487441da9127b4aa2add) | Validate daily Supplier CSV exports by KST calendar date instead of clock time |
| 0.1.18 | 2026-10-14 09:01:12 +0900 | [87e1d90](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/87e1d906a83d51a3827b1358e16027c0631a404d) | Align Supplier export request matching to whole-second history timestamps |
| 0.1.17 | 2026-10-09 09:48:54 +0900 | [38277b9](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/38277b96cc6e643ef654c5fe00718d01a67e732b) | Recover completed Supplier CSV exports |
| 0.1.16 | 2026-10-08 13:34:15 +0900 | [ccfee85](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/ccfee8571daaf8bf3c5024be66e5a5a5eee6251a) | Receive the exact generated Supplier CSV by request ID and time |
| 0.1.15 | 2026-10-08 13:24:01 +0900 | [404dadc](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/404dadc126d31f6a9d2d85c6663c3c95e58d1465) | Confirm Supplier export request once without changing reason or filename |
| 0.1.14 | 2026-10-08 13:16:26 +0900 | [eaa959c](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/eaa959c338f0118ba2b53e31e5d72493a7ff2037) | Wait for Supplier CSV readiness and recover confirmed no-click jobs |
| 0.1.13 | 2026-10-08 11:34:21 +0900 | [443bb3f](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/443bb3f06140902efc03e5b73f4b97a82586d302) | fix: isolate Supplier CSV downloads and verify price JSON paths |
| 0.1.12 | 2026-10-07 19:41:12 +0900 | [5049900](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/5049900598bcc19b4649aa291cc3a3bb7814a5a3) | fix: start daily Supplier Hub export after verified morning Edge recovery |
| 0.1.11 | 2026-10-07 17:37:12 +0900 | [99835ce](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/99835ce1512dc4a47d95a8daddf114558625b49a) | feat: run daily Supplier Hub CSV after morning price collection |
| 0.1.10 | 2026-10-07 15:05:56 +0900 | [7d6a4a2](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/7d6a4a2826e9b646cebba73c29507b810e54b94a) | feat: restore single SKUID registration for Supplier CSV matching |
| 0.1.9 | 2026-10-07 14:52:39 +0900 | [8eac6ed](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/8eac6ed9e786a7ef2ccf28448b4a4d4e18238505) | fix: reuse existing product codes without duplicate SKU input |
| 0.1.8 | 2026-10-07 14:42:03 +0900 | [d154e87](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/d154e878f00933d806c3f684cfb7c46e7762f011) | feat: map Supplier Hub CSV by registered SKU ID |
| 0.1.7 | 2026-10-07 14:11:49 +0900 | [92077eb](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/92077eb45c5edc394ef8af51ab38346852480651) | feat: request Supplier Hub CSV export and process selected files locally |
| 0.1.6 | 2026-10-07 13:44:19 +0900 | [42e0496](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/42e0496ff67aa681d978f6237e4982ede9b04f26) | fix: verify requested Supplier Hub route without requiring a page title |
| 0.1.5 | 2026-10-07 13:35:13 +0900 | [638d88b](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/638d88b4bcbc6eed3011ed3e44ca86c8c09669f1) | feat: open and inspect Supplier Hub Premium Data 2.0 separately |
| 0.1.4 | 2026-10-07 13:12:24 +0900 | [e3825ea](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/e3825eab41540619c7200ec932e88b92f6bc5018) | fix: wait for Supplier Hub pending navigation before checking the page |
| 0.1.3 | 2026-10-07 13:02:45 +0900 | [bb2ebc3](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/bb2ebc3e9259634c345d91a89aebf36ea38204d5) | diagnostics: expose Supplier Hub probe version and safe DOM evidence |
| 0.1.2 | 2026-10-07 12:54:44 +0900 | [f0c97f9](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/f0c97f9340894596c6813dd29aee801b495915a8) | fix: recognize rendered Supplier Hub dashboard when logout is hidden |
| 0.1.1 | 2026-10-07 12:47:15 +0900 | [ce3641a](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/ce3641a821bac7d1e4e38831bc7723721f560ab3) | ui: distinguish Supplier Hub connector name and SH icon |
| 0.1.0 | 2026-10-07 11:17:31 +0900 | [fc701c1](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/fc701c11fd16d0c35ade29b7230869c4dbe1500d) | feat: isolate Supplier Hub session recovery with local Windows credential management |

## 3. 같은 커밋에서 PROJECT_RULES 변경이 없던 기술 변경 26건

이 목록은 감사 당시 기준이며 해당 커밋의 원문 제목을 보존한다. 실제 동작/검증 및 현행 정책 여부는 관련 버전과 후속 커밋에서 확인한다. 12/16 정비에서 현재 유효 정책을 다시 대조했으며 과거 기록을 현재 규칙으로 되살리지 않는다.

| Git 날짜 | 커밋 | 원래 커밋 제목 |
|---|---|---|
| 2026-12-09 15:45:46 +0900 | [315be6d](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/315be6d3e4b3a87000f01ac7438d10b1b94e7213) | fix: verify Supplier Hub CSV readiness and diagnose login failures |
| 2026-12-02 08:50:02 +0900 | [6271791](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/6271791334457e6a2c29b814a2ab8f5ccccc8e81) | Keep Supplier browser ownership state under reports |
| 2026-12-01 19:13:10 +0900 | [9d2dbce](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/9d2dbce6f7c59cf248d1265b4efdb65663cafc53) | Correct Redwolf Squad spelling and social heading spacing |
| 2026-12-01 19:08:19 +0900 | [5920508](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/5920508f755151345464d6504b288ac0ff3793c8) | Use Windows fonts for Redwolf text, model names, and prices |
| 2026-12-01 18:59:49 +0900 | [4e628b6](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/4e628b68f019e9ff9ccc61b21e51d51943dd4072) | Align Redwolf notice lines with the inline safety message |
| 2026-12-01 18:45:32 +0900 | [e57d803](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/e57d803296b26157eacdbac0f166134129c59cda) | Format the Redwolf shopping and price notices with Coupang branding |
| 2026-12-01 18:34:42 +0900 | [1c18934](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/1c18934352dc0a9fda9514909c85b4b2eecfc575) | Add the Young4ty logo and display confirmed sold-out status |
| 2026-12-01 18:20:20 +0900 | [8367e43](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/8367e43515ccac69400479eacfe710cc10251307) | Refresh the Redwolf SNS catalog and expose listed prices |
| 2026-12-01 17:43:11 +0900 | [bf07986](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/bf0798680338cd26f252abc91c967b75b8e9d4bc) | Move the Redwolf checkbox into the product card header |
| 2026-12-01 17:33:54 +0900 | [d9c287e](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/d9c287e436860a91f118c53a2d9b304928469b92) | Discover Redwolf D1 binding from the default Pages config |
| 2026-12-01 17:08:01 +0900 | [e616251](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/e61625128ababd438f2bb9a26525456f8a238bfd) | Keep counter initialization outside the deployment verification loop |
| 2026-12-01 17:07:40 +0900 | [5f9872b](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/5f9872be17709cc0140b663595a218a078a029f7) | Keep catalog deployments active until D1 credentials are configured |
| 2026-12-01 17:05:29 +0900 | [e312fee](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/e312feea34d8bfaf134b61b0e841348d44b62090) | Count Redwolf page opens and model visits with Cloudflare D1 |
| 2026-12-01 15:50:47 +0900 | [cfc41ad](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/cfc41ad803aedf53ceaa0fd0948754ac9ea32622) | Place consumer price disclosure under the header introduction |
| 2026-12-01 15:24:03 +0900 | [cea030f](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/cea030f51684caf4bc66ec0c03f5701d310c52f0) | Validate brand exports when live Redwolf selections are present |
| 2026-12-01 13:10:24 +0900 | [41efe81](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/41efe8103610d3ec380858a587fa596668bbbb50) | Place Redwolf disclosure control next to the product model field |
| 2026-12-01 12:53:54 +0900 | [4b945fb](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/4b945fb154270031fc8d4a033afbf01646e439de) | Report Cloudflare Pages alias assignment during Redwolf deployment |
| 2026-12-01 11:40:29 +0900 | [7d51135](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/7d511354751e2c79039554fbfe6b0c6d0bdd95c3) | fix: locate Edge from Windows system drive |
| 2026-11-24 21:22:56 +0900 | [1650f19](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/1650f19c0ab72976ac2fec6f1cad31b6a67855f5) | fix: retry GitHub Pages deployment startup |
| 2026-11-23 11:40:35 +0900 | [a06d191](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/a06d191d8de116f2e1a5af5b391324c36a69cc38) | fix: preserve inventory before CSV refresh and wait for Pages artifact |
| 2026-11-16 15:49:43 +0900 | [33ab062](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/33ab062b53237eadb02b1b995755509abc60a7f8) | test: include coupon policy dependency in isolated competitor publication |
| 2026-11-10 16:40:02 +0900 | [e01c78f](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/e01c78f33cc87a829ae778b97659eafd2df85c80) | Retire legacy public dashboards and publish independent brands only (#74) |
| 2026-11-10 16:02:03 +0900 | [08cbb24](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/08cbb241e1ca28ec7d1d3f48c336fd85985ab5ec) | fix: place previous price observation time below the final price (#73) |
| 2026-11-10 08:47:03 +0900 | [90adc62](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/90adc62e623a28398f6a0397377fc12dc5b8d40d) | fix: publish validated Supplier inventory immediately without 08:30 wait (#72) |
| 2026-11-06 15:54:12 +0900 | [3c30263](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/3c302632162807c23cd25a6503fa276c713d9da7) | Unify brand browser titles and persistent favicon colors (#64) |
| 2026-11-03 09:25:32 +0900 | [88ae635](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/88ae63559dd4b2be2c572e4336cff121766bee3e) | Merge pull request #30 from kvicious23-eng/fix/cadence-worker-lifecycle |

## 4. 정비 전 PROJECT_RULES.md 변경 커밋 전체 (267건, 최신순)

Git --follow 기준. 각 제목은 커밋의 실제 제목이며 제목만으로 테스트/배포 성공을 증명하지 않는다.

| Git 날짜 | 커밋 | 원래 커밋 제목 |
|---|---|---|
| 2026-12-16 10:33:25 +0900 | [c8cc4a5](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/c8cc4a579d74c289de7e371646742e80a24242a0) | docs: require evidence-based stage-by-stage error briefings |
| 2026-12-10 11:24:18 +0900 | [d22dfc0](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/d22dfc04b460e7a87e2d371e00e37ea8e81ef980) | fix: remove delivery charge handling for designated Rocket competitors |
| 2026-12-09 18:20:40 +0900 | [346753d](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/346753dbc46b8d1996d51f1e446457065376d4ac) | fix: restore Supplier Edge native launch environment and readiness diagnostics |
| 2026-12-05 09:53:44 +0900 | [29f0147](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/29f0147eb1dfa97b0d6a7969df397b62007dd4ba) | Preserve daily-sales sorting on Cloudflare brand dashboards |
| 2026-12-04 22:30:02 +0900 | [9100486](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/9100486c1111d5ffa3bb6031bc2fd77f34eddc36) | Rank private brand dashboards by verified daily sales |
| 2026-12-04 12:12:11 +0900 | [a357acc](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/a357acc809c45e8f34767112eacc8033f4529bf1) | Open Supplier Hub at the official Korean dashboard |
| 2026-12-04 11:52:19 +0900 | [5b992e9](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/5b992e98273139a81c99949b63f7771cb4250a7d) | Publish Supplier metrics while new catalog items await prices |
| 2026-12-04 11:48:29 +0900 | [51c37a4](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/51c37a4018e876a5f4740f942bbcddde1281b84c) | Recover Supplier inventory across locale and duplicate export names |
| 2026-12-02 20:34:23 +0900 | [f5701cb](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/f5701cb49a728a59da85eb8ffe78c37b9ae4bcea) | Rank Redwolf products by views and verified purchase price |
| 2026-12-02 14:03:27 +0900 | [03711c0](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/03711c0103beb0196d714e1e0ec17812a492947f) | Raise the product nickname limit to 18 characters |
| 2026-12-01 21:27:52 +0900 | [d27f99d](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/d27f99d52233662abefbb7ad9f857fb8ee9faf65) | Clarify nickname entry and publication in project rules |
| 2026-12-01 21:07:45 +0900 | [856b3f9](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/856b3f9a0d96dba64e85f076ae6af1783906e7fb) | Restore Redwolf reference list prices above purchase prices |
| 2026-12-01 20:58:30 +0900 | [d3ec068](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/d3ec068180ab910c049b3f62e13582a74320403e) | Add catalog nicknames and preserve official model spelling |
| 2026-12-01 19:48:03 +0900 | [80f6f45](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/80f6f456a25fde57eacf8e0f5af7e78d335363e9) | Document Redwolf D1 counters and price display rules |
| 2026-12-01 17:52:53 +0900 | [8404ce0](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/8404ce0ad8968d58f35284e9ea1b2533e51e7dc2) | Replace display specifications with SSD across product management and dashboards |
| 2026-12-01 14:07:55 +0900 | [82a8971](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/82a8971350e574c72371aa0c81e4ed07dea2c164) | Audit same-scan catalogue publication and consumer price labels |
| 2026-12-01 13:40:38 +0900 | [57985c5](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/57985c5d8ed80be909a4d3ed26c2e3a889e0fe07) | Publish managed CPU, RAM, graphics, display and OS specifications |
| 2026-12-01 12:56:48 +0900 | [e5b8015](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/e5b80150ec3cc20a7b441435004bdf8c165f8b45) | Deploy Redwolf on its own Pages address and include consumer fixtures in CI |
| 2026-12-01 12:51:20 +0900 | [ce83fd6](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/ce83fd65b01db1be99a26673bbfd5b79497f60c8) | Publish opt-in Redwolf consumer catalog through Cloudflare Pages |
| 2026-12-01 12:27:47 +0900 | [0bd4a14](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/0bd4a14eda83f85e9e0772a9552183d788044093) | Audit Supplier recovery alarms and inventory queue contention |
| 2026-12-01 12:10:46 +0900 | [cef2be9](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/cef2be98546f64e7bf33cbc7598802f6d71139a7) | Use Edge's own Supplier authentication for missing deadline CSV |
| 2026-12-01 12:00:48 +0900 | [dc3aca0](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/dc3aca0a4ccfbab9965e130d4c1628c1c7213cf2) | Recover missing morning inventory exports at the 08:05 deadline |
| 2026-12-01 11:56:30 +0900 | [cada75f](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/cada75f880ee61dd2a0b1b6edcbacbde7c7bda0d) | fix: resume Edge inventory publication after confirmed Supplier access recovery |
| 2026-12-01 11:52:25 +0900 | [a834006](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/a834006d5224ce16bc108b8692e55968b2dc028e) | feat: hand blocked Supplier runs to Edge for official session checks |
| 2026-12-01 11:46:26 +0900 | [2b3a479](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/2b3a479385fe86bf932586ea30792fe018e912bf) | fix: release unclassified pre-request Supplier failures to Edge |
| 2026-12-01 11:38:36 +0900 | [65e5c38](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/65e5c3889bf8349e2a1b522a67a83be4193351ed) | feat: hand off pre-request Supplier inventory collection to Edge |
| 2026-11-24 21:40:40 +0900 | [28f8021](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/28f80218e893682f35961e116ba9920a1ab502e7) | fix: restore Edge access evidence and clean schedule diagnostics |
| 2026-11-24 21:30:15 +0900 | [7601fde](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/7601fde2c27b72590928d2f9f64abf062675c949) | docs: record Pages deployment retry policy |
| 2026-11-20 11:37:11 +0900 | [d59f5ec](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/d59f5ece03018c0d97571febf1866529c06ce2a8) | fix: select maximum card discount across mixed offer rates |
| 2026-11-16 15:46:56 +0900 | [9a8d558](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/9a8d5589ab2784570b23894773413d58be9d28d5) | docs: align checkout coupon evidence with conditional display policy |
| 2026-11-16 15:44:00 +0900 | [0a62da6](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/0a62da6d2f508557ed3fb1182ead027bee5e427b) | fix: display WOW coupons only when checkout and product-page prices match |
| 2026-11-16 14:30:22 +0900 | [8a7c1da](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/8a7c1da436e191b63d1a1f1bbd59e089b0a97b90) | fix: base final prices on product pages and exclude checkout WOW coupons |
| 2026-11-09 16:03:16 +0900 | [c3fa6b4](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/c3fa6b4d92caa4fc261319432b56efc634c0bd23) | fix: remeasure card info control after browser activation before one click (#71) |
| 2026-11-09 08:59:01 +0900 | [aae562f](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/aae562f8dcea12fb4ddaf289c1eef115b669c90c) | fix: keep dashboard header status badges on one line (#70) |
| 2026-11-09 08:42:08 +0900 | [749a59e](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/749a59e930ce426a91d62cf50cfd88433476cee5) | fix: dismiss Supplier notice popups and recover browser tabs (#69) |
| 2026-11-07 17:21:42 +0900 | [cd83a28](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/cd83a28e27de0953bb1591a98e812492f6014136) | Remove duplicate reference caption beside final purchase prices (#68) |
| 2026-11-07 13:10:51 +0900 | [313b7f2](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/313b7f20ba6333b010374df83ee5007bffe14239) | Give all brand dashboards independent Cloudflare hostnames (#67) |
| 2026-11-07 12:42:48 +0900 | [4f3b4b7](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/4f3b4b788ac021914814e7e7b561989db5da5125) | Fix mobile Safari brand icons with per-brand PNG touch assets (#66) |
| 2026-11-07 12:11:54 +0900 | [3dd0b02](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/3dd0b02f8be6700ab8ac9d190da1822eae912472) | Fix Supplier connection recovery and distinguish failed operations (#65) |
| 2026-11-06 14:12:15 +0900 | [4c355b0](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/4c355b0bf57cfaf608d2095d87d7450122c5ec68) | Release 07/12/15/20 scans and 07/15 competitor surveys (#63) |
| 2026-11-05 15:34:19 +0900 | [c2c844a](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/c2c844af0a4e4a68010ca9546ead4eb2d0e4e66e) | docs: record verified automatic external deployment and remaining natural-cycle checks |
| 2026-11-05 15:28:51 +0900 | [8a8d735](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/8a8d735285bdefae2ea7797f729b2024db7776d9) | Publish isolated external dashboards after successful internal deployment (#60) |
| 2026-11-05 14:45:10 +0900 | [42d7ec9](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/42d7ec94f8b55668ec0d584bb125e31700b876ba) | Record approved audit fixes deployment and verified production preservation |
| 2026-11-05 14:31:07 +0900 | [fccc667](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/fccc66771deb5229d0cdf278f1e9111d57263281) | Release completion poll after bounded dispatch and verify current own publication before skipping |
| 2026-11-05 14:16:01 +0900 | [b40eac6](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/b40eac6a8bd5b843667e48852bf20bbe7f73ac88) | Record verified completion-trigger upload rollout and unchanged production data |
| 2026-11-05 14:04:25 +0900 | [0beff04](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/0beff04b2428ec31ef829d83c5459918bb519e65) | Upload verified completed own scans before scheduled fallback without duplicate imports |
| 2026-11-05 13:46:46 +0900 | [7da015a](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/7da015a1cc76e705c7b8d78f5519d32015b6f3f7) | Add Cafe24 public dashboard export and delivery rules (#56) |
| 2026-11-05 13:39:09 +0900 | [2d3fdd0](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/2d3fdd03d332cd93030ef0e8e81fa7c1a72078e8) | Record approved 1.9.76 rollout and verified competitor collection publication |
| 2026-11-05 13:24:15 +0900 | [5c272ba](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/5c272ba5d57ef18f6bcb16b3c575993abb428aac) | Document concurrent competitor rollout evidence and serialized activation rule |
| 2026-11-05 13:19:15 +0900 | [8a7dcb5](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/8a7dcb539518f4b916bcc6eb161d46059d41ab3d) | Keep competitor workers alive during bounded collection and finalize interrupted Edge attempts |
| 2026-11-05 12:35:31 +0900 | [3019e44](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/3019e44908f5f0fabfe587222e83e7ff4e510c9d) | Add competitor display brands and widen model names (#52) |
| 2026-11-05 11:42:20 +0900 | [c492092](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/c492092fe53eeea88782a66f7ba45371d32d2e05) | Wrap comparison status text within the viewport (#51) |
| 2026-11-04 22:12:27 +0900 | [d7761b2](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/d7761b2769142826e9eb2663e943a298f94b041a) | Read rendered card iframe rows and dismiss the owned popup (#50) |
| 2026-11-04 18:43:26 +0900 | [1678932](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/1678932cfd9372359a56f71b00b0e5c129fe62ce) | Audit and harden diagnostic, financial and competitor source boundaries (#49) |
| 2026-11-04 18:02:06 +0900 | [52de983](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/52de983507ddcdb2f04e39e30dbc7888996a618e) | Stabilize buy-button layout before single checkout entry (#47) |
| 2026-11-04 17:03:03 +0900 | [b1b2920](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/b1b29205d4c4128dd58b44df1a82d9274ebdf28f) | Keep common-primary scans on their pinned targets and scheduled cadence (#46) |
| 2026-11-04 16:46:35 +0900 | [3da6503](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/3da6503fd4fc1b569a2bf8018ab814b2458d02bb) | Pass explicit null for absent script-injection price parameters (#45) |
| 2026-11-04 15:34:40 +0900 | [881fce6](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/881fce6108debc46d9a526c9d550cc273dd098a9) | Audit and harden catalogue transactions and competitor recovery phases (#44) |
| 2026-11-04 14:43:50 +0900 | [aeefc16](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/aeefc16c3ddbd410189973b55e4a8da86fc997ef) | Make catalogue saving visible, bounded and recoverable (#43) |
| 2026-11-04 14:14:12 +0900 | [77053e3](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/77053e3971db49d21bff01fd809d568406bd0f83) | Preserve management SKUs and competitor links during collection (#42) |
| 2026-11-04 13:43:34 +0900 | [af563e2](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/af563e2ac5b3b403fdeca39f55caf8db84b945a7) | Replace seller comparison with designated Coupang competitor phases |
| 2026-11-03 18:45:58 +0900 | [47320b7](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/47320b77c03608efd3723ef2017b981436423881) | fix: collect product and checkout in one visit (1.9.65) |
| 2026-11-03 18:13:38 +0900 | [e6cf1a7](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/e6cf1a723458ce2e39964ec07f1673ae59f7e656) | fix: close publication and catalog boundaries in final process audit |
| 2026-11-03 17:32:05 +0900 | [e9812a6](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/e9812a6fb58e0558745eba43a200560f804a7237) | fix: compare Windows and browser deadline identity at whole UTC seconds |
| 2026-11-03 17:17:36 +0900 | [30a0def](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/30a0defbaeb22dccafeae4103a4e72c737c6543b) | docs: describe waiting for absent common requests |
| 2026-11-03 15:45:22 +0900 | [855d535](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/855d5358d3c5e2eef74733ceba2d97d5afc5da73) | test: verify actual child exit within bounded cleanup allowance |
| 2026-11-03 15:35:01 +0900 | [6ba4792](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/6ba4792dd700c37cb4574101644a0a9f05f9546e) | fix: harden unified publication recovery and morning handoff in 1.9.64 |
| 2026-11-03 14:10:54 +0900 | [723472d](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/723472db8175d4df6a5315b41469986002339110) | Recover interrupted price publication without rolling back committed results |
| 2026-11-03 13:59:01 +0900 | [c832c17](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/c832c1791ff6715423daa155dfd3542134d91963) | Audit unified collection ownership, late results and publication integrity |
| 2026-11-03 13:17:19 +0900 | [e2c3b29](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/e2c3b29bf95fa7d93ee1107c3c085c2099df6645) | Send both primary browsers directly to Edge after confirmed worker interruption |
| 2026-11-03 12:52:28 +0900 | [cfd010a](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/cfd010aee81bcda54228c56409f7a2c7390e2cc5) | Activate unified primary monitoring from November 3 16:00 KST |
| 2026-11-03 12:43:16 +0900 | [7b7c2b3](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/7b7c2b3aaebecdd23305cd33da2fe28e2b862136) | Unify primary browser launch with sparse Windows monitoring |
| 2026-11-03 11:10:14 +0900 | [e3ef400](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/e3ef40018ba72ff7e2a7b7431f9299b723671daa) | fix: audit worker recovery identity, freeze, completion and monitoring boundaries |
| 2026-11-02 14:02:18 +0900 | [5ec18d2](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/5ec18d221d8fcdc94e1522afa71a98863824f2dd) | fix: observe Chrome 40-second cadence November 3 through 9 |
| 2026-11-02 12:47:11 +0900 | [529020b](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/529020b0b9b634c5be8cbdba2cc07602c4159411) | docs: record verified cadence installation and current baseline |
| 2026-11-02 12:40:40 +0900 | [bd88c79](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/bd88c799747bba22d6b10120781437fb35edbe5c) | feat: fixed KST Chrome cadence ABBA experiment with local summaries |
| 2026-11-01 14:40:13 +0900 | [c283cfc](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/c283cfcc9945f9854de6583a9d587c885fe68557) | fix: receive completed Supplier exports across month boundaries |
| 2026-10-30 17:58:59 +0900 | [071edc4](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/071edc4998302a89439ef3bd6db42daf394b4781) | docs: update approved recovery rules for scanner 1.9.56 |
| 2026-10-30 17:18:17 +0900 | [897b385](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/897b385a73ce21def7e870e3e09b211e383bb231) | test: cover confirmed denial during primary retry |
| 2026-10-30 17:14:23 +0900 | [47462f0](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/47462f0482f0570f514e5a2852d85b3152e543ab) | fix: stop Chrome and Whale on confirmed 403 before full Edge recovery |
| 2026-10-29 15:03:58 +0900 | [4720a4f](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/4720a4fdc023887afd58e741c09bc88e9b9b7871) | docs: record Supplier 0.1.22 rollout and verification boundaries |
| 2026-10-29 14:56:25 +0900 | [b2abbd2](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/b2abbd2890796016f7fc3481df49da5ffd0f2305) | fix: verify Supplier login inputs and actual form submission |
| 2026-10-28 15:07:23 +0900 | [93c8857](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/93c8857bf40806ad4eb7da13966f9c2229f2f6c9) | docs: verify Godox P100 and CP220 in 17-model active catalog |
| 2026-10-28 14:42:27 +0900 | [340fc3c](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/340fc3c45d8b40c08f798d85fac1a665c4e94644) | docs: record v1.9.54 PC rollout and verification boundaries |
| 2026-10-28 14:26:13 +0900 | [fe65093](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/fe65093128247da24634a512cccdbe60d357196d) | Add bounded second blue-model retry after ten minutes and cross-run issue tracking |
| 2026-10-28 13:32:21 +0900 | [3c222ed](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/3c222edec0f2dae6886a6fed85d4f29e1870b055) | docs: record verified 1.9.53 rollout and actual recovery-test boundaries |
| 2026-10-28 13:24:25 +0900 | [71130c6](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/71130c6a58975a1a09b43703f4074386ce16ab3d) | Fix delayed Whale liveness and post-publication recovery validation |
| 2026-10-28 13:12:19 +0900 | [cfcb767](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/cfcb767b3cc417b99dc88925a4e3995a9bbdd461) | docs: clarify single blue retry and current versus historical verification |
| 2026-10-28 13:05:11 +0900 | [50b07a9](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/50b07a9c35209eb0968d623fc9f9e896599570c1) | docs: record authorized noon replay and verified 1.9.52 full collection |
| 2026-10-28 12:35:36 +0900 | [6a6eccf](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/6a6eccfd4362801271e41bdd9021651e2fd96990) | Record verified 1.9.52 rollout and distinguish natural-run evidence |
| 2026-10-28 12:23:59 +0900 | [440db66](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/440db66b4e4deb92a2444ec0dc95c255dce3b048) | Bind Whale transport to installed release and construct native task repetition |
| 2026-10-28 12:16:00 +0900 | [9109fa1](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/9109fa14ed08617736d27e32a75cf6d50969985f) | Retry only published blue models ten minutes after full Edge Pages deployment |
| 2026-10-28 10:04:19 +0900 | [d20444a](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/d20444a81505178d9d61223e7541c9b760d57e53) | Document verified 1.9.51 checkout diagnostics on Chrome Edge and Whale |
| 2026-10-28 10:00:29 +0900 | [e1519d3](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/e1519d30c41ce87b71a7f3ddce46f46f20bf3ce4) | Record private checkout navigation evidence and clean up owned tabs after lost acknowledgements |
| 2026-10-27 12:57:20 +0900 | [b9f3a72](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/b9f3a72d48e2fff9fb89fe0f44475e639446702c) | docs: reconcile applied versions, browser routing and recovery verification baseline |
| 2026-10-27 07:35:25 +0900 | [5ea04d6](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/5ea04d6010a8c05052ea9e9dc913433d45c3a490) | Record verified boot-time recovery-test rollout and independent inventory readiness |
| 2026-10-26 23:48:52 +0900 | [e987a45](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/e987a454dfc1857857dd7ef5aa4fcbd32e357f94) | Document boot-time application and independent price/inventory acceptance checks |
| 2026-10-26 23:34:42 +0900 | [74f88ba](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/74f88bab63c414cf9619bb9c9a3acdf0afcc4d43) | Keep isolated upload timeout scenarios inside their synthetic slot window |
| 2026-10-26 23:31:27 +0900 | [2f1c8b1](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/2f1c8b1cb3c120e268ce71722df7f01f88c9d45b) | Make recovery regression paths file-backed and slot clocks deterministic |
| 2026-10-26 13:57:01 +0900 | [c5284ff](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/c5284ff9788159ae3156159a41962c9e421233a2) | Record complete operating audit and verified 1.9.50 rollout |
| 2026-10-26 13:48:25 +0900 | [d9fd821](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/d9fd821c1deb2a2b92b99add8b154102a61c134d) | Admit empty Chrome runs only with an explicitly empty active catalog |
| 2026-10-26 13:43:40 +0900 | [0f1decd](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/0f1decd7ced157c446f3a8ccaaca06d858405e4e) | Harden split-browser operation budgets, profile selection and busy guards (1.9.50) |
| 2026-10-26 13:13:17 +0900 | [41accf9](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/41accf972b220e1d5c5469970bfe6c57e0e3e795) | Record Whale evening rollout, browser verification and operational limits |
| 2026-10-26 13:03:53 +0900 | [ded9ed9](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/ded9ed9ba7e4bf6ded66abd3574c55d9a1cf9ff3) | Include shared routing policy in isolated upload worker tests |
| 2026-10-26 13:00:48 +0900 | [8396448](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/8396448f8adff14e273756400fb52a82daf2c9a0) | Route 20:00 collection to Whale with isolated slot evidence (1.9.49) |
| 2026-10-26 11:41:52 +0900 | [7861cf8](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/7861cf8e6ad35548d897d4d6c74d2a95c2913edb) | Record 1.9.48 deployment and separate browser verification |
| 2026-10-26 11:36:07 +0900 | [ecf7c7d](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/ecf7c7d7edb53a0d946a91d8f8747dda064e5c43) | Keep Whale supervision alive when receipt downloads fail (1.9.48) |
| 2026-10-24 13:27:10 +0900 | [c80243e](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/c80243ee7b0f2b3aacdf16745e920be037f4d1e0) | Record Supplier reminder activation and inventory publication evidence |
| 2026-10-24 13:19:54 +0900 | [f26e08c](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/f26e08c53df46b295237eeb326751b191c14247d) | Handle Supplier optional password reminders before confirming authentication |
| 2026-10-21 14:48:05 +0900 | [6275844](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/6275844f77e88af122bf85476e4c331edff418e3) | Record Whale live validation and final three-browser activation evidence |
| 2026-10-21 14:37:44 +0900 | [c5e443b](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/c5e443b9284948d792f6ee81a9b6507723208fd9) | Reject mixed-version Whale supervision and old unsafe handoff evidence |
| 2026-10-21 14:33:25 +0900 | [829ff1d](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/829ff1d5013069792acec8d560a9028d3b855001) | Keep timed-out Whale operations busy until they actually settle |
| 2026-10-21 14:15:37 +0900 | [26687fb](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/26687fbb56c181b8a30a69afa0ccf4b1204525cb) | Harden Whale noon supervision and evidence-based recovery |
| 2026-10-21 13:25:05 +0900 | [cfaa09a](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/cfaa09a60d704f9585813e6d90edcbcbfbaa2d48) | Record Chrome noon recovery deployment and verified Whale short-URL transport |
| 2026-10-21 13:20:47 +0900 | [43b23b8](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/43b23b8ff7e49b98fa52a0672025ae47e2a99cb3) | Fix Whale noon launch transport and report missing start evidence promptly |
| 2026-10-20 17:40:03 +0900 | [a0be3d9](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/a0be3d9baf9a6dfb3bbeecaed5a2784e0d0c2d35) | Record three-browser 1.9.44 activation and live Whale checkout verification |
| 2026-10-20 17:32:49 +0900 | [76d4315](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/76d431533989769584a68408927b1d5f31a29208) | Fix Whale zero-size collection tabs and route the noon scan through verified Whale requests |
| 2026-10-20 16:00:30 +0900 | [e039575](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/e039575b256656c1fe27c2daea9b3b1feb4b7b0d) | Require Whale impact review and activation verification for Market Pulse updates |
| 2026-10-20 15:42:30 +0900 | [cab816f](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/cab816f189818232ccca5dfabe7d77731c6ad33f) | Record bounded Whale card and checkout compatibility verification |
| 2026-10-20 14:31:51 +0900 | [cb63c98](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/cb63c9807474449a0bbd886c22270218638de7f3) | Prepare Whale as an isolated manual validation browser without production scheduling |
| 2026-10-20 09:02:02 +0900 | [8afab6a](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/8afab6a2c24eb7b969d49aa15e31cb7cc9372abe) | Classify permission denials and release repository locks during price collection waits |
| 2026-10-20 08:50:24 +0900 | [6b8dcb2](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/6b8dcb20feb5783bef68cb208d73c43eabede47d) | Start daily Supplier inventory independently of price collection outcomes |
| 2026-10-19 11:32:20 +0900 | [c404a09](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/c404a093bdb24b5d2972e51fc44261df219710d1) | Anchor card detail controls to the actual benefit row and support wrapped labels on both sides |
| 2026-10-18 14:10:27 +0900 | [14dcb2d](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/14dcb2d21302ab4ac189b040121222a933595316) | Log per-slot initial and recovered access denials without interrupting price publication |
| 2026-10-16 21:24:43 +0900 | [f2baec4](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/f2baec44d3d71f992f5fafb2990bc83527c6bcc2) | Document verified 1.9.40 rollout, model-level failure publication and remaining diagnostics |
| 2026-10-16 17:15:09 +0900 | [ca3dddb](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/ca3dddb800a7fd6e916bc69ed9b9664294fd529f) | Publish verified models with blue per-model collection errors and bounded tab edit retries |
| 2026-10-14 17:55:51 +0900 | [7048887](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/704888780c3b79e19bd2ab393081df5cb4021e11) | Recover completed scan save failures with bounded Chrome retry and proved Edge handoff |
| 2026-10-14 17:20:45 +0900 | [516fb4c](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/516fb4c7e8f9c38c7c551529f20e846cfb027012) | Clarify result-save failures and validated manual recovery policy |
| 2026-10-14 09:20:46 +0900 | [13593d6](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/13593d602626bbd6d019487441da9127b4aa2add) | Validate daily Supplier CSV exports by KST calendar date instead of clock time |
| 2026-10-14 09:01:12 +0900 | [87e1d90](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/87e1d906a83d51a3827b1358e16027c0631a404d) | Align Supplier export request matching to whole-second history timestamps |
| 2026-10-10 13:50:52 +0900 | [506d4a8](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/506d4a8b54bc8b96e2da209249bd185aa1cc5a6b) | Add guarded extension self-reload and local runtime verification |
| 2026-10-10 13:44:34 +0900 | [74bdad1](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/74bdad18f9305cbd3f2551aa1fe24e8b9b9c2f70) | Preserve passive access-denied diagnostics across retries and Edge recovery |
| 2026-10-10 13:30:20 +0900 | [568c88b](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/568c88be1fe335d3ed77def181867d2c30a4b20a) | docs: record verified Supplier morning flow and Edge access recovery |
| 2026-10-09 16:49:20 +0900 | [323060b](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/323060bdb8f9f29f8361aa3506c2d98cecd626bd) | fix: simplify dashboard card conditions and wrap long text |
| 2026-10-09 09:51:08 +0900 | [d79f605](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/d79f605e7481cc43343089f305f5ac1f58fce969) | Restore full project rules after Supplier fix |
| 2026-10-09 09:48:54 +0900 | [38277b9](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/38277b96cc6e643ef654c5fe00718d01a67e732b) | Recover completed Supplier CSV exports |
| 2026-10-08 15:42:45 +0900 | [5ebfe8b](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/5ebfe8ba5da95f43c7066b827e944b3c40ed8622) | Record verified Commander automatic connection after Windows reboot |
| 2026-10-08 15:10:33 +0900 | [43821f7](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/43821f7ecfd7f4b202588c5b45d2e60d360c1018) | Reconcile final operating rules and document verified automation boundaries |
| 2026-10-08 14:58:30 +0900 | [3f67b39](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/3f67b39c2346b087a57d05884fec5e6e538153fc) | Make source regression checks portable across Windows line endings and audit evening recovery budget |
| 2026-10-08 14:51:31 +0900 | [2a750b0](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/2a750b0606ace0cd74dda29cd7d69578a21efd2d) | Document verified 23:00 PC shutdown and evening upload buffer |
| 2026-10-08 14:46:19 +0900 | [c7a021f](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/c7a021f7f9b1b227301f1bc93483a82c0f7e0558) | Keep delayed upload attempts before the next collection slot |
| 2026-10-08 14:42:50 +0900 | [2c2a55c](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/2c2a55ce0ee2587c68f6e4236388ea2859c22ca8) | Bound upload retries to two hours and stop stalled Git process trees |
| 2026-10-08 14:27:58 +0900 | [288268c](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/288268cdd06ccb8ffd3397fa575a02ba05225af0) | Display delayed Supplier updates without reusing prior quantities |
| 2026-10-08 14:26:31 +0900 | [8cffe83](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/8cffe839c633ed26795f1f898a2ad90c2700c52d) | Confirm unknown Supplier totals while current daily CSV is delayed |
| 2026-10-08 14:14:00 +0900 | [ca3b819](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/ca3b8197855bf1489ecf03d860f34116a729d003) | Record verified 22:00 Windows shutdown schedule |
| 2026-10-08 14:12:34 +0900 | [a14618c](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/a14618c52f5c9afcb235ea2c3af97bd3c805d502) | Clarify current automation evidence and unresolved recovery limits |
| 2026-10-08 13:55:23 +0900 | [9c6a8b4](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/9c6a8b4e268c2308d37373a6cccefe39a68a264b) | Start a hidden Commander supervisor at Windows logon |
| 2026-10-08 13:41:53 +0900 | [1803ed1](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/1803ed1cb42f25616972eda55cb4b39c4f4f709d) | Document verified Supplier CSV recovery and daily publication |
| 2026-10-08 13:34:15 +0900 | [ccfee85](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/ccfee8571daaf8bf3c5024be66e5a5a5eee6251a) | Receive the exact generated Supplier CSV by request ID and time |
| 2026-10-08 13:24:01 +0900 | [404dadc](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/404dadc126d31f6a9d2d85c6663c3c95e58d1465) | Confirm Supplier export request once without changing reason or filename |
| 2026-10-08 13:16:26 +0900 | [eaa959c](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/eaa959c338f0118ba2b53e31e5d72493a7ff2037) | Wait for Supplier CSV readiness and recover confirmed no-click jobs |
| 2026-10-08 12:44:55 +0900 | [6fa3967](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/6fa3967652d73009a62dae5500faa98565a31957) | docs: align current collector version with card scope fix |
| 2026-10-08 12:40:59 +0900 | [7c1fe04](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/7c1fe04ec7b444a7351d6a7dd38472a9e3af48a1) | fix: isolate instant card discount section from unrelated amounts |
| 2026-10-08 12:27:43 +0900 | [04da8c4](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/04da8c49a72314c7441ed4eb47c167e8cc7cf240) | fix: publish pre-card prices with blue card review notices |
| 2026-10-08 11:56:59 +0900 | [e57ca46](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/e57ca46c08dbb0325e5101b8e83d0bf2a432d24a) | fix: extract rendered card evidence and persist verified fallback terms |
| 2026-10-08 11:40:56 +0900 | [d857537](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/d85753711ca703a2033effcdc4eab6457ac49849) | fix: apply the same daily CSV validation to original downloads |
| 2026-10-08 11:34:21 +0900 | [443bb3f](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/443bb3f06140902efc03e5b73f4b97a82586d302) | fix: isolate Supplier CSV downloads and verify price JSON paths |
| 2026-10-07 19:41:12 +0900 | [5049900](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/5049900598bcc19b4649aa291cc3a3bb7814a5a3) | fix: start daily Supplier Hub export after verified morning Edge recovery |
| 2026-10-07 19:05:34 +0900 | [69acaca](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/69acaca0a41b89ded295184e71ee42f23d00e19f) | feat: recover Chrome process exits with verified full Edge recollection |
| 2026-10-07 18:14:04 +0900 | [e05f67c](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/e05f67c4bc61d99c45534666129b73bd8ad37c35) | fix: align sold-out card display and Edge profile discovery with operating rules |
| 2026-10-07 17:54:37 +0900 | [62401fd](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/62401fdd08aabf5870a058d71ff89d0dffae2aaa) | Add green Market Pulse extension icons |
| 2026-10-07 17:37:12 +0900 | [99835ce](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/99835ce1512dc4a47d95a8daddf114558625b49a) | feat: run daily Supplier Hub CSV after morning price collection |
| 2026-10-07 15:56:39 +0900 | [777d88d](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/777d88d54d60ffa50fa150588472e04505d40f29) | feat: publish SKU-matched Supplier stock and sales summaries |
| 2026-10-07 15:05:56 +0900 | [7d6a4a2](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/7d6a4a2826e9b646cebba73c29507b810e54b94a) | feat: restore single SKUID registration for Supplier CSV matching |
| 2026-10-07 15:00:51 +0900 | [4b38b66](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/4b38b66ab1baa93f4d210da71026eda42e538fd1) | docs: distinguish SKU export checks from actual matching |
| 2026-10-07 14:52:39 +0900 | [8eac6ed](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/8eac6ed9e786a7ef2ccf28448b4a4d4e18238505) | fix: reuse existing product codes without duplicate SKU input |
| 2026-10-07 14:42:03 +0900 | [d154e87](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/d154e878f00933d806c3f684cfb7c46e7762f011) | feat: map Supplier Hub CSV by registered SKU ID |
| 2026-10-07 14:11:49 +0900 | [92077eb](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/92077eb45c5edc394ef8af51ab38346852480651) | feat: request Supplier Hub CSV export and process selected files locally |
| 2026-10-07 13:48:45 +0900 | [bc0c406](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/bc0c406096f41b945094a322fb5ed19d03a0bf46) | docs: record verified Supplier Hub premium route opening on PC |
| 2026-10-07 13:44:19 +0900 | [42e0496](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/42e0496ff67aa681d978f6237e4982ede9b04f26) | fix: verify requested Supplier Hub route without requiring a page title |
| 2026-10-07 13:35:13 +0900 | [638d88b](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/638d88b4bcbc6eed3011ed3e44ca86c8c09669f1) | feat: open and inspect Supplier Hub Premium Data 2.0 separately |
| 2026-10-07 13:16:58 +0900 | [22de5b6](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/22de5b68352f55c7c09f642950038a87dd7ddc1f) | docs: record verified Supplier Hub 0.1.4 session recognition |
| 2026-10-07 13:12:24 +0900 | [e3825ea](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/e3825eab41540619c7200ec932e88b92f6bc5018) | fix: wait for Supplier Hub pending navigation before checking the page |
| 2026-10-07 13:02:45 +0900 | [bb2ebc3](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/bb2ebc3e9259634c345d91a89aebf36ea38204d5) | diagnostics: expose Supplier Hub probe version and safe DOM evidence |
| 2026-10-07 12:54:44 +0900 | [f0c97f9](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/f0c97f9340894596c6813dd29aee801b495915a8) | fix: recognize rendered Supplier Hub dashboard when logout is hidden |
| 2026-10-07 12:47:15 +0900 | [ce3641a](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/ce3641a821bac7d1e4e38831bc7723721f560ab3) | ui: distinguish Supplier Hub connector name and SH icon |
| 2026-10-07 12:32:26 +0900 | [1711126](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/1711126bd74dfc70530fdb70e8a860fadfda8188) | fix: resolve Supplier Hub installer root without trailing slash quoting |
| 2026-10-07 11:17:31 +0900 | [fc701c1](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/fc701c11fd16d0c35ade29b7230869c4dbe1500d) | feat: isolate Supplier Hub session recovery with local Windows credential management |
| 2026-10-06 15:38:33 +0900 | [3163396](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/31633964d7f708b836470a5b9665934bd043bfd0) | feat: archive empty brands and reconcile renamed catalogues with preserved history |
| 2026-10-06 15:21:30 +0900 | [8f39a72](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/8f39a7207b2e09e69d3d9f818ecb8d010529f01c) | feat: hide scheduled upload console and scan four times daily (1.9.28) |
| 2026-10-01 15:28:52 +0900 | [f4a157e](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/f4a157e0aa52ea6a9935ca382c9b3f7446748816) | Fix competitor identity and shipping evidence; sync Edge fallback catalog (1.9.27) |
| 2026-09-28 14:44:49 +0900 | [7d25f85](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/7d25f856b8598945ee768f4ba51a39add5ffb718) | Audit September 28 afternoon scan, deployment, card evidence and fallback boundaries |
| 2026-09-27 23:49:40 +0900 | [16885d7](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/16885d736d66d45520d08a1a33fc3f2bd0b6b9d6) | Calculate maximum card discount per card after checkout coupons |
| 2026-09-27 23:39:59 +0900 | [99e6e2c](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/99e6e2c572edc74139f9896ed35ac7a94e010123) | Match multi-rate guard to all-or-nothing publishing policy |
| 2026-09-27 23:36:56 +0900 | [eeda8df](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/eeda8df02ca8b40010df7e5092f30ea2bca8fa02) | Document Chrome diagnostic log retention during Edge fallback |
| 2026-09-27 23:35:31 +0900 | [fe720cc](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/fe720ccbb3b13ee45b3221ed9e5aad06f8ab9bec) | Document multi-rate card verification boundary |
| 2026-09-27 23:30:38 +0900 | [cea17ef](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/cea17ef47b4e4f73b28ef56f66e21b86fa82d95c) | Clarify current Edge snapshot and outstanding live validations |
| 2026-09-27 23:20:18 +0900 | [6abfdb3](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/6abfdb3151361cc8ca1575c30fff06931cf92610) | Record observed access check type and Chrome retry outcome |
| 2026-09-27 22:35:57 +0900 | [38c1c99](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/38c1c99f47a44ff7db21d248c1dd73137516c711) | Fix scheduled Chrome to Edge fallback and card benefit calculation |
| 2026-09-27 22:08:18 +0900 | [3191c98](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/3191c987fa8bab4197660ed6af953e400faba4ec) | fix: keep Edge enabled without duplicate scheduled scans |
| 2026-09-27 21:53:35 +0900 | [4a6bdd3](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/4a6bdd3b7afaa4c61204e8c85b5231be12abcb83) | feat: retry blocked Chrome scans in Edge before upload |
| 2026-09-27 20:13:57 +0900 | [e0b1803](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/e0b18036dc4af1ed764f5cb9ef9c497a6f47f5ed) | docs: record successful Edge scan upload and dashboard history |
| 2026-09-27 19:50:37 +0900 | [22efc47](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/22efc47f7d4085f3ff10df4e2e158b486480c4a3) | fix: reconcile audited history under Windows PowerShell 5.1 |
| 2026-09-27 18:12:15 +0900 | [6339c65](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/6339c65006091913672c6131cc6ac09b4d2a3f0d) | fix: include Godox C100 in fresh scanner catalog |
| 2026-09-27 17:54:18 +0900 | [df4dc63](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/df4dc632b4eabf68a5a03d0dbb4b7c83cea24bfe) | fix: deduplicate audited price history and guard future CSV imports |
| 2026-09-27 17:43:17 +0900 | [d4123a6](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/d4123a61beff50ae76e005709c7b9ac1e9a16643) | data: retire partial 14:17 scan and restore verified 12:28 dashboard |
| 2026-09-27 17:35:31 +0900 | [84e1bf2](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/84e1bf23006eed9adf6876344a717813da365932) | docs: distinguish last successful scan from later partial publication |
| 2026-09-27 17:30:52 +0900 | [87688ce](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/87688ce7b461537d2e5b83d8a6c4eeecebca7069) | docs: align stabilization baseline with scanner 1.9.20 and publication gate |
| 2026-09-27 17:19:42 +0900 | [5276774](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/527677482432d051e2cf430b3b1e4c61ded1c1b3) | fix: reject incomplete price and checkout scans before publication |
| 2026-09-27 16:51:20 +0900 | [664bcd8](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/664bcd88c67a6c79a92d69fab42cf9e40282bf3a) | fix: query Chrome tabs with supported filter and reject broken 1.9.19 scans |
| 2026-09-27 16:17:55 +0900 | [7ce3489](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/7ce34891e845b1e12ae78fdcd8c5b86b827b8ea7) | fix: foreground checkout scan and trace child order tabs |
| 2026-09-27 12:38:30 +0900 | [b751c52](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/b751c5235927d260f5d3f5430e466e79bc5393da) | docs: record 1.9.18 verified baseline and afternoon check |
| 2026-09-27 12:02:55 +0900 | [57412ed](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/57412ed3983e9b67cfcd68580b60d4f2fabef1e6) | fix: use uppermost visible product-page price as reference |
| 2026-09-27 11:36:35 +0900 | [760c29c](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/760c29cd32a279e9ccd92635e9d3451ff5ef203e) | docs: ground current C100 basis in morning scan JSON |
| 2026-09-27 11:33:50 +0900 | [525f09e](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/525f09e0505e4f976f4c2fbb2d3794bc9b94e54c) | data: show C100 visible price and SRP difference in current dashboard |
| 2026-09-27 11:18:12 +0900 | [8b6a54c](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/8b6a54c6e8f5351c23dc51042089ebde02d080bc) | fix: require active product anchor for crossed-out prices |
| 2026-09-27 10:50:08 +0900 | [ef06e22](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/ef06e222bd6899752e6cfab22dad5db83ba208ea) | fix: separate checkout coupons from product-page price and card benefits |
| 2026-09-27 10:02:39 +0900 | [882f3c7](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/882f3c759c5f298bb9dc2eb7dc0c3849eb093d5c) | fix: reconcile checkout-only WOW coupons and repair Sep 27 Acer history |
| 2026-09-26 11:06:20 +0900 | [ea4f6d3](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/ea4f6d3fb22e499c73b6574a588017b75643395d) | fix: recover first scheduled scan when Chrome has no current window |
| 2026-09-25 17:49:54 +0900 | [f7c96d3](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/f7c96d3b26126fb69e3fe5b11c3f51e6d1aa395a) | fix: harden scheduled scan and pin verified deployment |
| 2026-09-25 15:20:51 +0900 | [9d47739](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/9d4773990e0511a5778e532c28e2f17d9bb07e86) | fix: bound stalled Chrome scan steps and expose progress |
| 2026-09-25 10:57:05 +0900 | [6766d76](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/6766d76dd52167f6f9f187de8fa5bac2e24eaee5) | refactor: remove Naver competitor collection |
| 2026-09-24 21:32:50 +0900 | [1392272](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/13922721521069e9a55f079e1e4ed1ff825ccdb5) | feat: compare verified competitor listings and export brand history |
| 2026-09-24 21:05:33 +0900 | [365991f](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/365991f3a5db8858ebc7297f05831bca10367a2d) | fix: exclude overseas and cash-only competitor prices |
| 2026-09-24 19:39:20 +0900 | [5fdb26f](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/5fdb26fc954c07a607a1ca00f29398e757dd2ef2) | feat: scope each dashboard history download to its brand |
| 2026-09-24 19:28:04 +0900 | [35fb2c6](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/35fb2c66a7ae23cdc2bc7abbd079184dc649bc89) | fix: use confirmed checkout as availability observation |
| 2026-09-24 15:25:09 +0900 | [d8447f5](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/d8447f5af76cfb398a5d3ee8f980e47093744c42) | fix: deploy refreshed Godox stock after afternoon scan |
| 2026-09-24 11:24:52 +0900 | [7c961d6](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/7c961d67afc313d84b4b8534b9a4906e5d39eece) | fix: recheck checkout availability and flag reported Godox stock |
| 2026-09-24 10:51:37 +0900 | [8ea5aba](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/8ea5aba428a391e52bf8c747ce8bc3ca62c7d814) | fix: make Korean PowerShell scripts readable on Windows 5.1 |
| 2026-09-24 10:45:25 +0900 | [d27b93d](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/d27b93d56063a42d98f2bcf7527cc5a15f98754d) | data: restore audited 14-product morning scan and Godox dashboard |
| 2026-09-24 10:30:26 +0900 | [4de3eb8](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/4de3eb89f671a270482a1e7a80415e78f489a57e) | fix: recover new-brand import and reject unrelated low-price strike |
| 2026-09-23 19:17:11 +0900 | [744463f](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/744463f7cb538208734ee7e9ac8e9015b07278f4) | fix: support Godox camera pricing and category dashboard |
| 2026-09-23 16:19:36 +0900 | [1acd57c](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/1acd57c3c96d39530b4833a9f285a1b627c6010d) | data: reprocess audited Acer checkout and reconcile history |
| 2026-09-23 15:54:34 +0900 | [f3babca](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/f3babca190fa58450cc5144322736480c5d5fb88) | fix: suppress stale price breakdown for unverified scans |
| 2026-09-23 15:50:44 +0900 | [09ea49a](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/09ea49a181db1ea826844f08b0857f6d131f9606) | fix: ignore checkout benefit aggregate and highlight unverified statuses |
| 2026-09-23 15:29:12 +0900 | [7368ef7](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/7368ef7dfeb522da3c3cccc22506b38903929de4) | docs: record 1.9.4 validation and align twice-daily dashboard status |
| 2026-09-23 14:47:50 +0900 | [b11eed3](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/b11eed39eeb80bb2c877830b9db6b9bccf71b430) | fix: avoid false scheduled upload failure on Git progress output |
| 2026-09-23 12:37:34 +0900 | [c2f6c3e](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/c2f6c3edee18a69b55ecc56f725a63511f615c85) | fix: require current scan slot and preserve retry trends |
| 2026-09-23 12:29:10 +0900 | [07ba2e7](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/07ba2e7d8902b16251cbd9086058fbf90d336b70) | feat: publish price history from September 23 baseline |
| 2026-09-23 11:01:23 +0900 | [979c6bf](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/979c6bfccf8fe656e2f938b5146e1564f6e006d0) | docs: update latest collection validation baseline |
| 2026-09-23 10:23:34 +0900 | [4122a64](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/4122a6499e54487830f75fb9eb443022cd31c13f) | feat: add 14:00 daily collection |
| 2026-09-22 17:11:54 +0900 | [1089e2e](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/1089e2e11bb4662a0d10c6fea7131d0b6669d700) | fix: harden scan and deployment integrity |
| 2026-09-22 16:17:08 +0900 | [6dc9d2c](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/6dc9d2c46e44e2e80048c6bb6b57347b8fd0063f) | fix: ignore checkout coupon section heading |
| 2026-09-22 15:55:47 +0900 | [bb5556b](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/bb5556b57259243e82a541d1c21f170442ff2da6) | fix: parse split checkout discount rows |
| 2026-09-22 15:00:16 +0900 | [16d9a87](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/16d9a87066238d1a82136d444d0e019959276218) | fix: require parseable checkout discount evidence |
| 2026-09-22 14:45:02 +0900 | [083d815](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/083d8151830df83d81816bb7ac8e9d3fc50ca688) | fix: accept compact wow discount labels |
| 2026-09-22 14:25:47 +0900 | [2fcd41a](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/2fcd41ae1e631c63c38ed5bd8a62eb6d38bc93ef) | fix: capture checkout coupon change labels |
| 2026-09-22 13:53:25 +0900 | [8e53cd5](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/8e53cd5584fd6f29dc887ab7cd565e3298ecf7ce) | fix: collect three checkout discount layers |
| 2026-09-22 13:04:00 +0900 | [f4a8980](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/f4a89803584cb6b686ddd638b03343f2febd8d0d) | refactor: redirect legacy dashboard routes |
| 2026-09-22 12:05:52 +0900 | [9c68d36](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/9c68d3676c421be9eae0fe2a6d23783ffda84d7c) | fix: standardize discounts and harden daily deployment |
| 2026-09-21 16:49:18 +0900 | [e2ef8fc](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/e2ef8fcd9480d150334b4685e933962794d2816f) | refine: harden collection integrity and deployment validation |
| 2026-09-21 16:21:12 +0900 | [e5af8ad](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/e5af8ad17ee69b157a8e5b5722f650db6bf51a6e) | refine: harden Market Pulse validation and price eligibility |
| 2026-09-21 15:17:07 +0900 | [86930dc](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/86930dc0bff79c7eb9bcfd86e7e9a9b97502bfc5) | fix: reconcile layered checkout discounts |
| 2026-09-21 14:46:12 +0900 | [01bd4fa](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/01bd4faa83a6f2c2a156557db07c62a0400ec2f8) | fix: handle checkout discount label variations |
| 2026-09-21 12:44:10 +0900 | [a1d73a9](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/a1d73a939810a1c785da09a1bd6914dabefa74eb) | feat: visualize price changes and initialize history |
| 2026-09-21 11:30:25 +0900 | [75f4df1](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/75f4df181bab2ac41f1dcdf9f1d5cac1f8d7ad19) | fix: run local collection at 08:00 |
| 2026-09-18 15:27:43 +0900 | [f114a11](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/f114a116b3e06d8200d3e68af16e02267c4cb508) | feat: expand MTM pricing and track local history |
| 2026-09-17 17:08:37 +0900 | [7ddd43a](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/7ddd43a6cfe3c4e157da12a3e939cbd786d21be1) | data: publish verified Coupang prices |
| 2026-09-17 16:34:13 +0900 | [97986d2](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/97986d2fc11cd2bc9670f7dba57315d61e38a49d) | feat: refine price basis and dashboard layout |
| 2026-09-17 15:29:03 +0900 | [83e3f2f](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/83e3f2f42c7874d7ace236c0800787375a9f4c39) | refactor: remove inventory functionality |
| 2026-09-17 14:05:27 +0900 | [171b17b](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/171b17b7487252d53f07596c1cf87f039da438ff) | fix: stabilize Supplier login redirect |
| 2026-09-17 13:49:47 +0900 | [339b0a3](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/339b0a3255256146dba108e5a8b288439d37cad6) | fix: inspect live Supplier auth document |
| 2026-09-17 13:43:36 +0900 | [cff2a7c](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/cff2a7ce502d8cb615e61f4e0cd052e0ff923305) | feat: submit saved Supplier Hub login |
| 2026-09-17 13:12:49 +0900 | [b160879](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/b160879fb1c07a22c271a5a017c012d9323360ee) | fix: classify checkout discounts and supplier auth |
| 2026-09-17 12:39:29 +0900 | [9eee879](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/9eee879fbac3ecc78a9fb06631405a382311fc97) | fix: diagnose inventory and checkout automation |
| 2026-09-16 21:33:53 +0900 | [e00d136](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/e00d1366235141544034921b1443c4113dc5299d) | feat: automate checkout discount collection |
| 2026-09-16 18:41:11 +0900 | [1bfca67](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/1bfca67911d6a9c0f42d7c86382c7bf958f4d9ff) | fix: allow checkout page diagnostics |
| 2026-09-16 18:35:21 +0900 | [b0617ad](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/b0617ada67a7e04e42123b1f19e455afeeec8d13) | fix: keep checkout diagnostic response alive |
| 2026-09-16 18:19:05 +0900 | [22c6f0c](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/22c6f0c5e11e02f539d898c48f1f8b1592a3d438) | feat: add read-only checkout discount diagnostics |
| 2026-09-16 17:34:42 +0900 | [9d72cdf](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/9d72cdf8921f1bec74cf1a6aa69072e1373d24f5) | ops: prepare Supplier Hub session before scan |
| 2026-09-16 16:44:41 +0900 | [efb42aa](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/efb42aa88b4aa1a03466b4372849a4b02f872cb6) | data: publish verified previous-day inventory |
| 2026-09-16 16:38:25 +0900 | [4a8b3dc](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/4a8b3dc00aadccf30e20e44ca26a1d31011dfb94) | feat: automate Supplier Hub inventory JSON collection |
| 2026-09-16 15:21:38 +0900 | [9cf1b79](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/9cf1b792dce75952413e95807625669f1fccc473) | feat: add local Supplier Hub diagnostics |
| 2026-09-16 14:57:39 +0900 | [5d573eb](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/5d573ebb383a331049af0b20d35b3cfcfca6c642) | feat: move daily collection to 08:00 KST |
| 2026-09-16 14:41:29 +0900 | [d0f7a5f](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/d0f7a5fa68812bc85167c49acde1de4d1bcae261) | fix: synchronize verified price eligibility |
| 2026-09-16 14:31:22 +0900 | [7f16129](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/7f1612941b1e0431f2014d1226d50b5c7e17a778) | docs: preserve verified price display rules |
| 2026-09-16 12:48:45 +0900 | [0e3dd7f](https://github.com/kvicious23-eng/market-pulse-dashboard/commit/0e3dd7fb5278c9ecffa4944d5cb00271d38f551e) | docs: define Market Pulse operating rules |

- 2026-12-21 15:39 — 0.1.38 후보 Native fixture 단계 진단 보강(운영 Native 불변), 최신 data-only base에 재적용, 전체 JS 55/55 LF·CRLF 및 PS5.1 8/8 통과. 과거 원인 미확정.

- 0.1.38 후보 추가: 승인된 SupplierEdgeDaily Profile 1만 명시적으로 사용하도록 08:05 standby와 조건부 재수집 Edge 실행을 통일. Local State/원본/유일한 설치 검증, 중복 실행 mutex, 자동 load-extension 플래그 제거. 다른 프로필/누락 상태는 안전 중단. 가격·예약 시각·인증 보호 불변.

- 0.1.38 추가 후보: 워커 cold wake에서 수집 tick 자동 시작을 제거, 유지보수 health가 알람 복원 결과를 확인하도록 수정. 실제 startup/정규 알람 및 기존 다운로드·복구 경로 보존; 저장된 작업은 다음 daily 알람에서 복구. 실제 Busy 보호는 불변.

- 0.1.38 추가 후보: 사용자 재승인으로 SupplierEdgeDaily/Profile 1 대신 일반 Edge `Microsoft\Edge\User Data\Default` 고정. No-root 일반 프로세스 인식과 root 판독 경계 검증, 이전 전용 설치가 재등장할 경우 중단. 기존 브라우저 자동 전환·재설치 없음.

### 2026-12-22 13:04 KST Native fixture investigation
- Previous combined-run output stopped at synthetic_vault_self_test and the outer wrapper exited 1; no child exit value or stage exception was preserved. Application crash/hang/CLR event query for the relevant period returned no matching SupplierHubHost or PowerShell event. Exact historical cause remains unconfirmed.
- Independent unchanged fixture run (PID 20388) passed all stages, exit 0. Hardened test-supplier-native.ps1 to require an actual Process handle, explicit child exit code and bounded 30-second synthetic self-test; no retry or skip and no production native, credential, authentication or Supplier 0.1.38 source edits. Patched fixture (PID 15500) recorded synthetic exit=0 and passed origin, framing, bridge, installer and Edge-launch checks. No real credential or browser operation.
- Noon upload budget remains failed/exhausted=false, deadline 14:30 KST; do not deploy, force recovery or change scheduled tasks until independently terminal and safe. The previous Native failure is not evidence of a production login failure.


## 2026-12-26 candidate 1.9.90
- Price extension: passive registered-tab identity comparison, redirect target matches, URL change history, navigation redirect count; competitor result preserves failure reason in the diagnostic attempt.
- Upload supervisor: catch initialization exceptions and preserve safe role/stage/type; record nonzero child exit after persisting budget status. No collection, retry, deadline or publication policy change.
- Tests: synthetic bootstrap failure with actual child exit and privacy checks; identity redirect/URL mismatch and competitor no-checkout/unchanged-ID checks. Candidate pre-deployment evidence; see current deployment evidence above.

### 2026-12-26: explicit manual competitor collection (1.9.91 candidate)
The original 15:00 queue expired without competitor results and its terminal publication was preserved. An independently approved manual request uses a new request ID, records the prior request and original own-source lineage, and has its own bounded 15-minute collection/25-minute publication window, never extending the scheduled queue or upload budget. It requires a completed matching prior publication, exact canonical targets, clean/current repository, idle ownership and existing locks. It uses the ordinary competitor page and standard verified publisher, rejects replay/mode/time/identity mismatch, and does not change PID/IID/VID, access policy, scheduled collection, own price or Supplier 0.1.38. Manual results are explicitly marked in competitor evidence and phase metadata, not a natural scheduled collection. No retry or alternate launch on ambiguous start/result. Candidate only until actual regression, maintenance, deployment and publication evidence are recorded.

## 2026-12-30 16:49 KST — Stage 3 actual production release verification
- Approved release baseline f64ec2a723e92cd2fdb81b9acb75df56ced21bc2; exact deployed code 0b384c8b85db020de865bb71eee3ec8a52d057b3. Remote and HOST main fast-forward completed 16:41:35.978 KST. No force/reset or forced collection.
- Exact isolated diagnostic run 52701963424 (Windows 43/43, Ubuntu 12/12); https://github.com/kvicious23-eng/market-pulse-dashboard/actions/runs/52701963424. Production run 52705094658 successful: classify 7 success, Ubuntu 13 success/4 intentional skips, Windows 42 success/1 intentional skip, Pages 13 success/8 intentional skips. CF independent brand publish 52705803597 success; Redwolf 52705803684 success.
- Native shared price cooldown HOST registered for Chrome/Whale/Edge; binary SHA256 288623B4F97063D25B16EAD736946B5D7D9E8CD87B60E54A3229787FC4AD807A. Actual fresh 1.9.93 worker/manifest/nativePermission/nativeReady receipts: Chrome 16:42:12.374, Whale 16:42:59.297, Edge 16:43:03.856 KST; all eligible 1, cooldown untilMs 0, 15 matching active identity rows. User manually restored existing Edge registration. Whale/Edge catalog synchronization changed only archived Lenovo enabled true to false; 16 total / 15 active, PID/IID/VID/URL unchanged. Supplier remains 0.1.39.
- At 16:49:01 KST actual HTTP 200 readback: all 4 internal plus 4 external brand data files and all 5 dashboard app.js instances SHA256 exact. Redwolf HTTP 200 trackViews=true HTML SHA256 equals locally built output after CRLF to LF normalization (c7ef1e08ab9efa2d12f0c1d70126d4c3ca2ea3e9e92cfbc6dd5044ba6bfcbb60); initial raw byte mismatch was line endings only. Evidence retained outside repository under C:\MarketPulse-worktrees\stage3-release-{sites,redwolf}-proof-20261230.json and stage3-release-worker-proof-20261230.
- Post-release 16:48:13: 8 scheduled-task XML hashes unchanged, 6 brand/history file hashes unchanged; same-day Supplier queue, own scheduled budget, and competitor phase hashes unchanged. Existing 15:00 natural collection and 08:00 inventory successful before release. Next natural 20:00 price slot observation required; real 403 handoff and natural 15-minute x3 recovery remain UNPROVEN. CI stale check/deploy not fully atomic.
- Separate approved requests to stop post-publication Supplier automatic authentication and close only MP-owned browsers after terminal publication remain open; no production changes to either in this release. Do not close unrelated user/Etivers windows.
