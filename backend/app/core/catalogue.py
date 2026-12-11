import json
from pathlib import Path
from typing import Any


_CATALOGUE_PATH = Path(__file__).resolve().parents[3] / "shared" / "catalogue.json"


def _load_catalogue() -> dict[str, list[dict[str, Any]]]:
    with _CATALOGUE_PATH.open(encoding="utf-8") as catalogue_file:
        return json.load(catalogue_file)


CATALOGUE = _load_catalogue()
SUBJECTS = CATALOGUE["subjects"]
SIMULATIONS = CATALOGUE["simulations"]
AVAILABLE_SIMULATIONS = tuple(
    simulation for simulation in SIMULATIONS if simulation["status"] == "available"
)
