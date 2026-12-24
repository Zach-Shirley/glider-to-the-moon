#!/usr/bin/env bash
# Below-normal priority, two threads. run.sh craft.py 12
cd "$(dirname "$0")"; s=$1; shift
nice -n 10 "/c/Program Files/Blender Foundation/Blender 5.1/blender.exe" -b --factory-startup --python-use-system-env -t 2 -noaudio -P "$s" -- "$@" 2>&1 | grep --line-buffered -E "^T |^START|Error|Traceback|line [0-9]"
