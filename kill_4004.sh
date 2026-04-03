#!/bin/bash

# Script to kill process running on port 4004

PORT=4004

pid=$(lsof -ti :$PORT)
if [ -z "$pid" ]; then
    echo "No process found running on port $PORT"
else
    echo "Killing process $pid running on port $PORT"
    kill -9 $pid
fi