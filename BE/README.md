# Moodies Inference API

## Setup

```bash
cd BE
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## Endpoints

- `GET /health`
- `POST /predict`
  - `multipart/form-data`
  - field name: `file`
