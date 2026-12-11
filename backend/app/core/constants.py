"""Shared application constants."""

from app.core.catalogue import AVAILABLE_SIMULATIONS

CORE_TOPICS = [
    {"topic_id": simulation["id"], "title": simulation["title"]}
    for simulation in AVAILABLE_SIMULATIONS
]

