#!/usr/bin/env bash
# Below-normal priority, two threads. run.sh craft.py 12
cd "$(dirname "$0")"; s=$1; shift
nice -n 10 "/c/Program Files/Blender Foundation/Blender 5.1/blender.exe" -b -t 2 -noaudio -P "$s" -- "$@" 2>&1 | grep -E "^T |Error|Traceback|line [0-9]|^[A-Za-z]*Error" | head -200
