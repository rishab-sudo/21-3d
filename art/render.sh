#!/bin/bash
set -euo pipefail
blender -b -t 8 --factory-startup --python-exit-code 1 --python art/office.py
for image in /tmp/studio[0-9][0-9].png; do
 file=$(basename "$image" .png)
 quality=81
 if [ "$file" = studio00 ]; then quality=92; fi
 convert "$image" -strip -quality "$quality" "dist/model/$file.webp"
done
blender -b dist/model/Studio.blend -t 8 --python-exit-code 1 --python art/workroom.py
convert /tmp/table.png -strip -quality 92 dist/model/table.webp
