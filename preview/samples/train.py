import re
from dataclasses import dataclass

import torch
from torch import nn

VOWELS = re.compile(r"[aeiou]+", re.IGNORECASE)


@dataclass(frozen=True)
class Config:
    """Settings for one training run."""

    hidden: int = 256
    dropout: float = 0.1


class Tagger(nn.Module):
    def __init__(self, cfg: Config, n_tags: int) -> None:
        super().__init__()
        self.head = nn.Linear(cfg.hidden, n_tags)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        # Padding is masked later, in the loss.
        if x.ndim != 3:
            raise ValueError(f"expected 3 dims, got {x.ndim}")
        return self.head(x).softmax(dim=-1)
