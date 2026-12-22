"""Валідація даних та контракти результатів MCP."""
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field, model_validator

ConfigID = Literal["BASELINE", "LLM", "RAG", "KG_LLM"]

class StrictModel(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True, allow_inf_nan=False, frozen=True)

class Weights(StrictModel):
    accuracy: float = Field(ge=0, le=1)
    success: float = Field(ge=0, le=1)
    speed: float = Field(ge=0, le=1)

    @model_validator(mode="after")
    def validate_sum(self):
        if abs(self.accuracy + self.success + self.speed - 1) > 1e-9:
            raise ValueError("Сума ваг має дорівнювати 1.")
        return self

class Scoring(StrictModel):
    weights: Weights
    latency_limit_seconds: float = Field(gt=0)

class Configuration(StrictModel):
    id: ConfigID
    label: str = Field(min_length=1, max_length=100)
    correct: int = Field(ge=0)
    successful: int = Field(ge=0)
    mean_latency_seconds: float = Field(gt=0)

class Dataset(StrictModel):
    dataset_id: str = Field(min_length=1)
    synthetic: Literal[True]
    sample_size: int = Field(gt=0)
    scope: str = Field(min_length=1)
    scoring: Scoring
    configurations: list[Configuration] = Field(min_length=1)

    @model_validator(mode="after")
    def validate_records(self):
        ids = [c.id for c in self.configurations]
        if len(ids) != len(set(ids)) or set(ids) != {"BASELINE", "LLM", "RAG", "KG_LLM"}:
            raise ValueError("Потрібні чотири унікальні конфігурації: BASELINE, LLM, RAG, KG_LLM.")
        for c in self.configurations:
            if max(c.correct, c.successful) > self.sample_size:
                raise ValueError("Кількість результатів перевищує обсяг вибірки.")
        return self

class Metrics(StrictModel):
    dataset_id: str
    synthetic: Literal[True] = True
    id: ConfigID
    label: str
    sample_size: int
    correct: int
    successful: int
    accuracy_percent: float
    success_percent: float
    mean_latency_seconds: float

class Efficiency(StrictModel):
    metrics: Metrics
    accuracy_normalized: float
    success_normalized: float
    speed_normalized: float
    weights: Weights
    latency_limit_seconds: float
    efficiency_index: float
    limitation: str

class Comparison(StrictModel):
    candidate: Efficiency
    reference: Efficiency
    accuracy_delta_pp: float
    success_delta_pp: float
    latency_delta_seconds: float
    latency_reduction_percent: float
    efficiency_delta: float
    limitation: str
