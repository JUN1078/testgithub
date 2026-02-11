# FuelAI MVP

AI-powered calorie and energy management platform that combines:

- Food intake logging
- InBody report parsing
- COROS dashboard screenshot parsing
- Daily calorie target and macro recommendations

## Monorepo Structure

- `backend/` Express API with calorie engine and parser services
- `frontend/` React + Vite web UI for MVP flows

## Phase-1 Features Included

- Food logging (`text`, `voice`, `photo`)
- InBody upload/parsing (OCR-ready parser interface)
- COROS screenshot upload/parsing (OCR-ready parser interface)
- Daily energy recommendation
- Weekly summary trends

## Quick Start

### 1) Backend

```bash
cd backend
npm install
npm run dev
```

Server runs at `http://localhost:4000`.

### 2) Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs at `http://localhost:5173`.

## API Endpoints

- `POST /auth/login`
- `POST /food/log`
- `POST /inbody/upload`
- `POST /coros/upload`
- `GET /daily/needs`
- `GET /weekly/summary`

## Notes

- OCR/vision and OpenAI calls are abstracted behind service files.
- Current MVP uses deterministic parsing from extracted text so the app works offline.
- Replace service internals in `backend/src/services/*` to connect production OCR/OpenAI.

