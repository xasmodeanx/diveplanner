# Beta 9.13 · Edit the swim

JB-108 · A guide can change seven leg durations and the wall, truck and stop depths while following one elapsed swim on the map, trace and gauges.

Build a fresh stage with tools/stage.py. Set STAGE to its site folder and use Playwright with CHROME_PATH and CAPTURES outside Git. Run node tests/qa-browser/workshop.cjs with synthetic inputs. Open Settings → Pro → Replay a dive on a 320 px phone. Repeat using keyboard and larger text.

Select Edit swim. Set the circuit to 7.5 minutes and truck to 50 ft. Expect 32.5 minutes and 15.24 m. Seek from the truck to the stop and back. A blank duration hides the old gauges. Restore it and verify the same map position.
