from typing import Dict, List

from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    status: str = "ok"


class PredictionResponse(BaseModel):
    class_id: int = Field(ge=0)
    label: str
    confidence: float = Field(ge=0.0, le=1.0)
    probabilities: Dict[str, float]
    model_input_size: List[int]
