# Market Pulse 작업 시작 규칙

작업을 시작하기 전에 [PROJECT_RULES.md](PROJECT_RULES.md), [CURRENT_STATE.md](CURRENT_STATE.md), [CHANGELOG.md](CHANGELOG.md), [QA_CHECKLIST.md](QA_CHECKLIST.md)를 읽는다. 장애 관련 작업은 [INCIDENT_HISTORY.md](INCIDENT_HISTORY.md)도 읽는다. 보존본과 과거 날짜별 감사는 역사 자료이며 현행 규칙보다 우선하지 않는다.

- 실제 작업/예약 상태, 기존 잠금 및 유지보수 절차, pending 원격 명령을 먼저 확인한다. 진행 중이면 충돌하는 작업을 하지 않는다. 인증/보안 승인을 우회하지 않는다.
- 사용자 요청과 관련 코드/정책/버전 변경 및 검증·실제 운영 증거를 관련 문서에 같은 작업에서 갱신한다. 자동 데이터-only 커밋은 규칙 버전 변경과 구별한다.
- 오류를 브라우저별·단계별로 보고하고 확인되지 않은 단계를 성공으로 간주하지 않는다. 최신 유효 CSV가 없을 때 강제 재고 배포 금지.
- 사용자 요청에 존댓말을 사용하고 태구님으로 호칭한다.
