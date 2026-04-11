import io
from functools import lru_cache
from pathlib import Path
from typing import Dict

import cv2
import joblib
import numpy as np
import tensorflow as tf
from PIL import Image

MODEL_PATH = Path(__file__).resolve().parent.parent / "MoodiesModel" / "emotion_efficientnetb0_final.keras"
SVM_MODEL_PATH = Path(__file__).resolve().parent.parent / "MoodiesModel" / "mobilenetv2_svm.joblib"
MODEL_INPUT_SIZE = (128, 128)
SVM_INPUT_SIZE = (96, 96)
CLASS_LABELS = {
    0: "anger",
    1: "content",
    2: "disgust",
    3: "fear",
    4: "happy",
    5: "neutral",
    6: "sad",
    7: "surprise",
}


class InvalidImageError(ValueError):
    pass


def preprocess_image(image_bytes: bytes) -> np.ndarray:
    try:
        image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    except Exception as error:
        raise InvalidImageError("Uploaded file is not a valid image.") from error

    image = image.resize(MODEL_INPUT_SIZE)
    image_array = np.asarray(image, dtype=np.float32)
    image_array = tf.keras.applications.efficientnet.preprocess_input(image_array)
    return np.expand_dims(image_array, axis=0)


@lru_cache(maxsize=1)
def load_model() -> tf.keras.Model:
    if not MODEL_PATH.exists():
        raise FileNotFoundError(f"Model file not found at {MODEL_PATH}")

    return tf.keras.models.load_model(MODEL_PATH)


@lru_cache(maxsize=1)
def load_svm_model():
    if not SVM_MODEL_PATH.exists():
        raise FileNotFoundError(f"SVM Model file not found at {SVM_MODEL_PATH}")
    return joblib.load(SVM_MODEL_PATH)


@lru_cache(maxsize=1)
def load_mobilenet_extractor():
    return tf.keras.applications.MobileNetV2(
        include_top=False, weights='imagenet', pooling='avg', input_shape=(96, 96, 3)
    )


def predict_from_bytes(image_bytes: bytes) -> Dict[str, object]:
    model = load_model()
    batch = preprocess_image(image_bytes)
    raw_predictions = model.predict(batch, verbose=0)[0]
    probabilities = np.asarray(raw_predictions, dtype=np.float32)
    class_id = int(np.argmax(probabilities))
    label = CLASS_LABELS[class_id]

    probability_map = {
        CLASS_LABELS[index]: float(score)
        for index, score in enumerate(probabilities.tolist())
    }

    return {
        "class_id": class_id,
        "label": label,
        "confidence": float(probabilities[class_id]),
        "probabilities": probability_map,
        "model_input_size": list(MODEL_INPUT_SIZE),
    }


def predict_svm_from_bytes(image_bytes: bytes) -> Dict[str, object]:
    svm_model = load_svm_model()
    extractor = load_mobilenet_extractor()

    np_arr = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)

    if img is None:
        raise InvalidImageError("Invalid image")

    img = cv2.resize(img, SVM_INPUT_SIZE)
    img = tf.keras.applications.mobilenet_v2.preprocess_input(img)
    img = np.expand_dims(img, axis=0)

    features = extractor.predict(img, verbose=0)

    pred = svm_model.predict(features)[0]
    
    try:
        prob = svm_model.predict_proba(features)[0]
    except AttributeError:
        if hasattr(svm_model, "decision_function"):
            dec = svm_model.decision_function(features)[0]
            exp_dec = np.exp(dec - np.max(dec))
            prob = exp_dec / exp_dec.sum()
        else:
            prob = np.zeros(len(CLASS_LABELS), dtype=np.float32)
            prob[int(pred)] = 1.0

    class_id = int(pred)
    label = CLASS_LABELS.get(class_id, "unknown")

    probability_map = {
        CLASS_LABELS.get(index, str(index)): float(score)
        for index, score in enumerate(prob.tolist())
    }

    return {
        "class_id": class_id,
        "label": label,
        "confidence": float(np.max(prob)),
        "probabilities": probability_map,
        "model_input_size": list(SVM_INPUT_SIZE),
    }
