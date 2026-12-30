# Market Pulse — 운영 변경 및 검증 기록

## 2026-12-30 16:18 KST / 3단계 조건부 적용 후보
- 태구님 승인: 가격 확장 1.9.93 공유 Retry-After 쿨다운, 데이터 보호·CI 복구·접근 제한 구조. 운영 적용은 정확 후보 CI와 안전 조건 충족 후에만.
- 운영 main/HOST/remote: f64ec2a723e92cd2fdb81b9acb75df56ced21bc2 (15시 자연 가격/경쟁 게시 완료). 현재 운영 가격 확장 1.9.91, Supplier 0.1.39.
- 신규 격리 브랜치: audit/stage3-shared-cooldown-release-20261230. 직전 검증 후보 c65956f4c7b7416deda47bb93b6728ce8b297a7d; 15시 자연 데이터 커밋 이후 개별 통합, 보호 데이터 diff 0.
- 직전 실제 격리 CI 52680805624: Ubuntu 12/12, Windows 43/43 성공. Chrome→Edge→Whale 네이티브 공유 상태 read/extend/read 실제 검증 완료 (QA_STAGE3_SHARED_COOLDOWN_20261230.md). 새 정확 후보 CI는 별도 확인 필요.
- 실제 운영 네이티브 설치, 가격 확장 등록, 운영 CI/Pages/CF/Redwolf 및 8개 사이트 검증: 아직 미실행. 403 자연 인계, 15분×3 자연 복구 미실증.
- 추가 승인: 수집/게시 후 MP 소유 브라우저 창 정상 종료 및 당일 08시 Supplier 재고 게시 완료 후 자동 로그인 중지. 별도 격리 검증/커밋으로 관리, 현재 미구현.
- 기존 정규 예약·데이터·식별자/URL·브라우저 프로필 및 업무 창 보존. 17:15 작업 종료 목표, 22:30 하드 마감, 23시 자동 종료.

## 2026-12-30 16:49 KST — Stage 3 actual production release verification
- Approved release baseline f64ec2a723e92cd2fdb81b9acb75df56ced21bc2; exact deployed code 0b384c8b85db020de865bb71eee3ec8a52d057b3. Remote and HOST main fast-forward completed 16:41:35.978 KST. No force/reset or forced collection.
- Exact isolated diagnostic run 52701963424 (Windows 43/43, Ubuntu 12/12); https://github.com/kvicious23-eng/market-pulse-dashboard/actions/runs/52701963424. Production run 52705094658 successful: classify 7 success, Ubuntu 13 success/4 intentional skips, Windows 42 success/1 intentional skip, Pages 13 success/8 intentional skips. CF independent brand publish 52705803597 success; Redwolf 52705803684 success.
- Native shared price cooldown HOST registered for Chrome/Whale/Edge; binary SHA256 288623B4F97063D25B16EAD736946B5D7D9E8CD87B60E54A3229787FC4AD807A. Actual fresh 1.9.93 worker/manifest/nativePermission/nativeReady receipts: Chrome 16:42:12.374, Whale 16:42:59.297, Edge 16:43:03.856 KST; all eligible 1, cooldown untilMs 0, 15 matching active identity rows. User manually restored existing Edge registration. Whale/Edge catalog synchronization changed only archived Lenovo enabled true to false; 16 total / 15 active, PID/IID/VID/URL unchanged. Supplier remains 0.1.39.
- At 16:49:01 KST actual HTTP 200 readback: all 4 internal plus 4 external brand data files and all 5 dashboard app.js instances SHA256 exact. Redwolf HTTP 200 trackViews=true HTML SHA256 equals locally built output after CRLF to LF normalization (c7ef1e08ab9efa2d12f0c1d70126d4c3ca2ea3e9e92cfbc6dd5044ba6bfcbb60); initial raw byte mismatch was line endings only. Evidence retained outside repository under C:\MarketPulse-worktrees\stage3-release-{sites,redwolf}-proof-20261230.json and stage3-release-worker-proof-20261230.
- Post-release 16:48:13: 8 scheduled-task XML hashes unchanged, 6 brand/history file hashes unchanged; same-day Supplier queue, own scheduled budget, and competitor phase hashes unchanged. Existing 15:00 natural collection and 08:00 inventory successful before release. Next natural 20:00 price slot observation required; real 403 handoff and natural 15-minute x3 recovery remain UNPROVEN. CI stale check/deploy not fully atomic.
- Separate approved requests to stop post-publication Supplier automatic authentication and close only MP-owned browsers after terminal publication remain open; no production changes to either in this release. Do not close unrelated user/Etivers windows.
