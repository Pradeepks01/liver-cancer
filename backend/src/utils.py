import pandas as pd
import numpy as np
from pathlib import Path

def load_processed(path="data/processed_india.csv"):
    return pd.read_csv(path)

def ensure_dirs():
    Path("results").mkdir(exist_ok=True)
    Path("models").mkdir(exist_ok=True)
    Path("logs").mkdir(exist_ok=True)
