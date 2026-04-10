import io
from functools import lru_cache
from pathlib import Path
from typing import Dict

import numpy as np
import tensorflow as tf
from PIL import Image

MODEL_PATH = Path(__file__).resolve().parent.parent / "MoodiesModel" / "emotion_efficientnetb0_final.keras"
MODEL_INPUT_SIZE = (128, 128)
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
