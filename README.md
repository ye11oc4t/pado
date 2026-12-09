# PADO Maritime Demo

부산 기반 친환경 선박 투자·보험 흐름을 보여주는 모바일 앱 데모입니다. 기존 PADO 앱 화면을 유지하면서 Solana Devnet 상태 확인과 정산·투표 미리보기 API를 분리했습니다.

## 실행

Node.js 20 이상이 필요합니다.

```bash
cp .env.example .env
npm start
```

브라우저에서 `http://localhost:3000`을 엽니다. CSS를 다시 생성하려면 `npm install` 후 `npm run build`를 실행합니다.

## API

- `GET /api/health` — 서버 상태
- `GET /api/solana/status` — Solana RPC 상태, 슬롯, 코어 버전, 응답 시간
- `GET /api/ships` — 데모 선박 목록
- `POST /api/settlements/preview` — 운항 지연에 따른 보험 정산 미리보기
- `POST /api/votes/preview` — 가중치 투표 결과 미리보기

```bash
curl -X POST http://localhost:3000/api/settlements/preview \
  -H "content-type: application/json" \
  -d '{"delayDays":14,"amountUsdc":100}'
```

## Solana 경계

- 기본 RPC는 `https://api.devnet.solana.com`입니다.
- 다른 RPC를 사용할 때는 `SOLANA_RPC_URL`만 변경합니다.
- 서버는 상태 조회만 수행하며 개인키, 시드 문구, 지갑 서명 데이터를 저장하지 않습니다.
- 투자·정산·DAO 실행은 데모 미리보기입니다. 실제 온체인 트랜잭션을 전송하지 않습니다.

## 검증

```bash
npm test
```

## 구조

```text
public/index.html      모바일 앱 데모
server.mjs            정적 파일 및 API 서버
src/domain.mjs        선박·정산·투표 도메인 로직
src/solana.mjs        Solana JSON-RPC 상태 조회
test/domain.test.mjs  도메인 테스트
```
