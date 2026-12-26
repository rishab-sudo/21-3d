import {build} from 'esbuild'
import {readFileSync,writeFileSync} from 'node:fs'
const offline=process.argv.includes('--offline')
await build({entryPoints:['src/tour.jsx'],splitting:!offline,chunkNames:'[name]',bundle:true,minify:true,format:offline?'iife':'esm',outdir:'dist',target:'es2020',legalComments:'eof'})
const tag=offline?'<script defer src="tour.js">':'<script type="module" src="tour.js">'
const page=readFileSync('dist/index.html','utf8').replace(/<script [^>]*src="tour.js">/,tag)
writeFileSync('dist/index.html',page)
const storyboard=readFileSync('Storyboard.html','utf8').replaceAll('dist/','')
writeFileSync('dist/storyboard.html',storyboard)
