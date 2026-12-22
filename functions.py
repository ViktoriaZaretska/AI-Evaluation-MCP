"""Детерміновані обчислення; незалежні від MCP та LLM."""
from pathlib import Path
from pydantic import ValidationError
from schemas import ConfigID, Dataset, Metrics, Efficiency, Comparison

DATA_FILE = Path(__file__).resolve().parent / "data" / "configurations.json"
LIMITATION = (
    "Синтетична демонстрація. Ваги та масштаб часу є умовними "
    "параметрами; індекс не є валідованою науковою методикою. "
    "Не встановлює причинності або статистичної значущості."
)

class EvaluationError(ValueError):
    """Очікувана помилка вхідних параметрів або набору даних."""

def load_dataset() -> Dataset:
    try:
        return Dataset.model_validate_json(DATA_FILE.read_text(encoding="utf-8"))
    except (OSError, UnicodeError, ValidationError) as exc:
        raise EvaluationError("Некоректний або недоступний локальний набір даних.") from exc

def _metrics(dataset: Dataset, configuration: ConfigID) -> Metrics:
    record = next((r for r in dataset.configurations if r.id == configuration), None)
    if record is None:
        raise EvaluationError("Невідома конфігурація: BASELINE, LLM, RAG, KG_LLM.")
    n = dataset.sample_size
    return Metrics(dataset_id=dataset.dataset_id, id=record.id, label=record.label,
        sample_size=n, correct=record.correct, successful=record.successful,
        accuracy_percent=round(100 * record.correct / n, 6),
        success_percent=round(100 * record.successful / n, 6),
        mean_latency_seconds=record.mean_latency_seconds)

def get_configuration_metrics(configuration: ConfigID) -> Metrics:
    """Отримати показники однієї конфігурації з локальних синтетичних даних."""
    return _metrics(load_dataset(), configuration)

def _efficiency(dataset: Dataset, configuration: ConfigID) -> Efficiency:
    m = _metrics(dataset, configuration)
    a, s = m.correct / m.sample_size, m.successful / m.sample_size
    t = max(0.0, 1.0 - m.mean_latency_seconds / dataset.scoring.latency_limit_seconds)
    w = dataset.scoring.weights
    value = 100 * (w.accuracy * a + w.success * s + w.speed * t)
    return Efficiency(metrics=m, accuracy_normalized=round(a, 6),
        success_normalized=round(s, 6), speed_normalized=round(t, 6),
        weights=w, latency_limit_seconds=dataset.scoring.latency_limit_seconds,
        efficiency_index=round(value, 6), limitation=LIMITATION)

def calculate_efficiency(configuration: ConfigID) -> Efficiency:
    """Розрахувати демонстраційний індекс 0–100; більше означає краще."""
    return _efficiency(load_dataset(), configuration)

def compare_configurations(candidate: ConfigID, reference: ConfigID) -> Comparison:
    """Порівняти дві різні конфігурації (кандидат мінус еталон)."""
    if candidate == reference:
        raise EvaluationError("Оберіть дві різні конфігурації.")
    data = load_dataset()
    a, b = _efficiency(data, candidate), _efficiency(data, reference)
    am, bm = a.metrics, b.metrics
    return Comparison(candidate=a, reference=b,
        accuracy_delta_pp=round(100 * (am.correct - bm.correct) / am.sample_size, 6),
        success_delta_pp=round(100 * (am.successful - bm.successful) / am.sample_size, 6),
        latency_delta_seconds=round(am.mean_latency_seconds - bm.mean_latency_seconds, 6),
        latency_reduction_percent=round(100 * (bm.mean_latency_seconds - am.mean_latency_seconds)
            / bm.mean_latency_seconds, 6),
        efficiency_delta=round(a.efficiency_index - b.efficiency_index, 6),
        limitation=LIMITATION)
