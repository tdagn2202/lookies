import logging
import time
import joblib
from fastapi import FastAPI, File, HTTPException, UploadFile
import numpy as np
import cv2

from .model import InvalidImageError, load_model, load_svm_model, load_mobilenet_extractor, predict_from_bytes, predict_svm_from_bytes
from .schemas import HealthResponse, PredictionResponse

logger = logging.getLogger("moodies-inference")
logging.basicConfig(level=logging.INFO)

MAX_IMAGE_BYTES = 8 * 1024 * 1024
ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/png", "image/webp"}

app = FastAPI(title="Moodies Model API", version="1.0.0")

@app.on_event("startup")
def warm_up_model() -> None:
    load_model()
    load_svm_model()
    load_mobilenet_extractor()
    logger.info("Models loaded successfully.")


@app.get("/health", response_model=HealthResponse)
def health_check() -> HealthResponse:
    return HealthResponse()


@app.post("/predict", response_model=PredictionResponse)
async def predict(model: str = "efficientnet", file: UploadFile = File(...)) -> PredictionResponse:
    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(status_code=400, detail="Unsupported image content type.")

    image_bytes = await file.read()

    if not image_bytes:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    if len(image_bytes) > MAX_IMAGE_BYTES:
        raise HTTPException(status_code=400, detail="Uploaded file exceeds the 8MB limit.")

    started_at = time.perf_counter()

    try:
        if model.lower() == "svm":
            result = predict_svm_from_bytes(image_bytes)
        else:
            result = predict_from_bytes(image_bytes)
        logger.info("Inference completed in %.2f ms", (time.perf_counter() - started_at) * 1000)
        return PredictionResponse(**result)
    except InvalidImageError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error
    except FileNotFoundError as error:
        logger.exception("Model file is missing.")
        raise HTTPException(status_code=500, detail="Inference model is not available.") from error
    except Exception as error:
        logger.exception("Prediction failed.")
        raise HTTPException(status_code=500, detail="Prediction failed.") from error