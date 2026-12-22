import unittest
from unittest.mock import patch
from pydantic import ValidationError
from schemas import Dataset
import functions as f

class EvaluationTests(unittest.TestCase):
    def test_data_and_metrics(self):
        x = f.get_configuration_metrics("RAG")
        self.assertEqual((x.sample_size, x.correct, x.successful), (100, 92, 93))
        self.assertTrue(x.synthetic)
        self.assertEqual(x.accuracy_percent, 92)

    def test_index_all(self):
        expected = {"BASELINE": 63.6, "LLM": 75.6, "RAG": 88.4, "KG_LLM": 90.2}
        for config, score in expected.items():
            with self.subTest(config=config):
                self.assertAlmostEqual(f.calculate_efficiency(config).efficiency_index, score)

    def test_comparison_direction(self):
        a = f.compare_configurations("RAG", "BASELINE")
        b = f.compare_configurations("BASELINE", "RAG")
        self.assertEqual(a.accuracy_delta_pp, 27)
        self.assertEqual(a.success_delta_pp, 23)
        self.assertAlmostEqual(a.efficiency_delta, 24.8)
        self.assertAlmostEqual(a.latency_reduction_percent, 46.153846)
        self.assertEqual(b.latency_delta_seconds, -a.latency_delta_seconds)
        self.assertEqual(b.efficiency_delta, -a.efficiency_delta)
        self.assertLess(b.latency_reduction_percent, 0)

    def test_invalid_configuration(self):
        with self.assertRaises(f.EvaluationError):
            f.get_configuration_metrics("OTHER")
        with self.assertRaises(f.EvaluationError):
            f.compare_configurations("RAG", "RAG")

    def test_invalid_datasets(self):
        original = f.load_dataset().model_dump()
        for kind in ["bad_count", "duplicate", "zero_time", "bad_weights", "non_synthetic", "missing"]:
            with self.subTest(kind=kind):
                import copy
                data = copy.deepcopy(original)
                if kind == "bad_count": data["configurations"][0]["correct"] = 101
                elif kind == "duplicate": data["configurations"][0]["id"] = "RAG"
                elif kind == "zero_time": data["configurations"][0]["mean_latency_seconds"] = 0.0
                elif kind == "bad_weights": data["scoring"]["weights"]["speed"] = 0.8
                elif kind == "non_synthetic": data["synthetic"] = False
                elif kind == "missing": data["configurations"].pop()
                with self.assertRaises(ValidationError):
                    Dataset.model_validate(data)

    def test_speed_clamps_at_zero(self):
        data = f.load_dataset().model_dump()
        data["configurations"][0]["mean_latency_seconds"] = 15.0
        with patch("functions.load_dataset", return_value=Dataset.model_validate(data)):
            self.assertEqual(f.calculate_efficiency("BASELINE").speed_normalized, 0)
            self.assertAlmostEqual(f.calculate_efficiency("BASELINE").efficiency_index, 54)

if __name__ == "__main__":
    unittest.main()
