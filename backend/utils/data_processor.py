import pandas as pd
import numpy as np
from typing import List, Dict, Any
from datetime import datetime

class DataProcessor:
    @staticmethod
    def calculate_statistics(data: List[float]) -> Dict[str, float]:
        if not data:
            return {
                'mean': 0.0,
                'median': 0.0,
                'std': 0.0,
                'min': 0.0,
                'max': 0.0,
                'variance': 0.0
            }

        arr = np.array(data)
        return {
            'mean': float(np.mean(arr)),
            'median': float(np.median(arr)),
            'std': float(np.std(arr)),
            'min': float(np.min(arr)),
            'max': float(np.max(arr)),
            'variance': float(np.var(arr))
        }

    @staticmethod
    def normalize_scores(scores: List[float], min_val: float = 0, max_val: float = 100) -> List[float]:
        if not scores:
            return []

        arr = np.array(scores)
        min_score = np.min(arr)
        max_score = np.max(arr)

        if max_score == min_score:
            return [min_val for _ in scores]

        normalized = ((arr - min_score) / (max_score - min_score)) * (max_val - min_val) + min_val
        return normalized.tolist()

    @staticmethod
    def calculate_percentile(value: float, data: List[float]) -> float:
        if not data:
            return 0.0

        arr = np.array(data)
        percentile = (np.sum(arr <= value) / len(arr)) * 100
        return float(percentile)

    @staticmethod
    def detect_outliers(data: List[float], threshold: float = 1.5) -> List[int]:
        if not data:
            return []

        arr = np.array(data)
        q1 = np.percentile(arr, 25)
        q3 = np.percentile(arr, 75)
        iqr = q3 - q1

        lower_bound = q1 - threshold * iqr
        upper_bound = q3 + threshold * iqr

        outlier_indices = np.where((arr < lower_bound) | (arr > upper_bound))[0]
        return outlier_indices.tolist()

    @staticmethod
    def calculate_trend(data: List[float]) -> Dict[str, Any]:
        if len(data) < 2:
            return {
                'slope': 0.0,
                'direction': 'insufficient_data',
                'strength': 0.0
            }

        x = np.arange(len(data))
        y = np.array(data)

        coefficients = np.polyfit(x, y, 1)
        slope = float(coefficients[0])

        correlation = np.corrcoef(x, y)[0, 1] if len(data) > 2 else 0.0

        if slope > 0.5:
            direction = 'improving'
        elif slope < -0.5:
            direction = 'declining'
        else:
            direction = 'stable'

        return {
            'slope': slope,
            'direction': direction,
            'strength': float(abs(correlation))
        }

    @staticmethod
    def prepare_student_dataframe(students_data: List[Dict], marks_data: List[Dict]) -> pd.DataFrame:
        marks_df = pd.DataFrame(marks_data)

        if marks_df.empty:
            return pd.DataFrame()

        marks_df['percentage'] = (marks_df['marks_obtained'] / marks_df['total_marks']) * 100

        student_aggregates = marks_df.groupby('student_id').agg({
            'marks_obtained': 'sum',
            'total_marks': 'sum',
            'percentage': 'mean',
            'status': lambda x: 'Pass' if all(x == 'Pass') else 'Fail'
        }).reset_index()

        students_df = pd.DataFrame(students_data)
        result_df = students_df.merge(student_aggregates, left_on='id', right_on='student_id', how='left')

        return result_df

    @staticmethod
    def calculate_correlation_matrix(features: Dict[str, List[float]]) -> Dict[str, Dict[str, float]]:
        df = pd.DataFrame(features)

        if df.empty:
            return {}

        corr_matrix = df.corr()
        return corr_matrix.to_dict()

    @staticmethod
    def group_by_performance(percentages: List[float]) -> Dict[str, int]:
        arr = np.array(percentages)

        return {
            'excellent': int(np.sum(arr >= 80)),
            'good': int(np.sum((arr >= 60) & (arr < 80))),
            'average': int(np.sum((arr >= 40) & (arr < 60))),
            'poor': int(np.sum(arr < 40))
        }

    @staticmethod
    def calculate_moving_average(data: List[float], window_size: int = 3) -> List[float]:
        if len(data) < window_size:
            return data

        arr = np.array(data)
        moving_avg = np.convolve(arr, np.ones(window_size)/window_size, mode='valid')
        return moving_avg.tolist()

    @staticmethod
    def encode_grades(grades: List[str]) -> List[int]:
        grade_mapping = {
            'A+': 10, 'A': 9, 'B+': 8, 'B': 7,
            'C+': 6, 'C': 5, 'D': 4, 'F': 0
        }
        return [grade_mapping.get(grade, 0) for grade in grades]

    @staticmethod
    def calculate_consistency_score(marks: List[float]) -> float:
        if len(marks) < 2:
            return 1.0

        std_dev = np.std(marks)
        mean_val = np.mean(marks)

        if mean_val == 0:
            return 0.0

        cv = std_dev / mean_val
        consistency = max(0, 1 - cv)

        return float(consistency)
