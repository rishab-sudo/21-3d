#!/usr/bin/env bash
set -euo pipefail
project="$PWD"
target="$project/dist/21-Maneuvers-Studio.zip"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
folder="$tmp/21-Maneuvers"
mkdir -p "$folder/dist" "$folder/art" "$folder/src"
cp art/{gallery.mjs,storyboard.mjs,office.py,workroom.py,render.sh} "$folder/art/"
cp src/{agency.js,atlas.js,engine.js,film.js,pins.js,seats.js,posters.js,roles.js,tour.jsx} "$folder/src/"
cp package*.json build.mjs verify.mjs README.md package-offline.sh "$folder/"
cp -r dist/model dist/gallery.html dist/index.html dist/site.css dist/walkthrough.css dist/office dist/media "$folder/dist/"
ln -s "$project/node_modules" "$folder/node_modules"
(
  cd "$folder"
  node build.mjs --offline
  node art/storyboard.mjs
  sed -i 's/<a class="download"[^>]*>[^<]*<\/a>//g' dist/index.html
  sed -i 's|<a class="under downloadAll"[^>]*>[^<]*</a>||g' dist/gallery.html
  node verify.mjs
  unlink node_modules
  cd "$tmp"
  zip -q -r -4 "$tmp/latest.zip" 21-Maneuvers
  mv "$tmp/latest.zip" "$target"
)
(cd dist && zip -q -0 21-Studio-Photos.zip office/*.webp)
unzip -tq dist/21-Studio-Photos.zip
unzip -tq "$target"
