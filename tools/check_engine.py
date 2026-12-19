"""JB-104. Reproduce the fixed synthetic fixtures with DecoTengu 0.14.1.

Optional offline check only. No profile input or runtime dependency.
Units are absolute bar, freshwater metres, minutes and O2/GF percent.
"""

import json
import sys

from decotengu.engine import Engine, GasMix, Step
from decotengu.model import ZH_L16C_GF

CASES = [
    # Station, O2, GF high, depth, minutes there after two minutes down.
    (0.85, 21, 85, 20, 0),
    (1.01325, 21, 85, 20, 0),
    (0.85, 32, 85, 20, 0),
    (0.85, 21, 75, 20, 0),
    (0.85, 21, 85, 20, 8),
    (0.85, 21, 85, 20, 30),
    (0.85, 21, 85, 30, 11),
    (0.85, 21, 85, 30, 15),
    (0.85, 21, 85, 10, 0),
]


def setup(station, oxygen, high, low=50):
    engine = Engine()
    engine.model = ZH_L16C_GF()
    engine.model.START_P_N2 = 0.79
    engine.model.gf_low = low / 100
    engine.model.gf_high = high / 100
    engine.surface_pressure = station
    engine._meter_to_bar = 0.0980665
    engine._p3m = 3 * engine._meter_to_bar
    engine.ascent_rate = 10
    if engine.model.water_vapour_pressure != 0.0627:
        raise ValueError("Unexpected water vapour constant")
    return engine, GasMix(0, oxygen, 100 - oxygen, 0)


def boundary(engine, step):
    """Try additional whole holds in order using native no-stop decisions."""
    for minutes in range(100):
        held = engine._step_next(step, minutes, step.gas) if minutes else step
        if engine._ndl_ascent(held, step.gas) is None:
            return minutes - 1 if minutes else "outside"
    return "capped"


def inspect(engine, step):
    gf = engine.model.gf_high
    limits = list(engine.model.gf_limit(gf, step.data))
    required = engine.model.ceiling_limit(step.data, gf)
    return {
        "pressure": step.abs_p,
        "n2": [n for n, _ in step.data.tissues],
        "required": required,
        "lead": limits.index(required) + 1,
        "ceiling": max(0, (required - engine.surface_pressure) / engine._meter_to_bar),
        "hold": boundary(engine, step),
    }


def example(case):
    station, oxygen, high, metres, minutes = case
    engine, gas = setup(station, oxygen, high)
    engine.descent_rate = metres / 2
    initial = engine.model.init(station)
    if initial.tissues != ((0.79 * (station - 0.0627), 0.0),) * 16:
        raise ValueError("Unexpected initial loading")
    step = engine._step_next_descent(Step("start", station, 0, gas, initial), 2, gas)
    if minutes:
        step = engine._step_next(step, minutes, gas)
    return {"input": case, **inspect(engine, step)}


if __name__ == "__main__":
    if len(sys.argv) != 1:
        raise SystemExit("Only the built-in examples are supported")
    for case in CASES:
        print(json.dumps(example(case), allow_nan=False, separators=(",", ":")))
