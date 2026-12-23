B='--bundle --platform=node --format=esm --log-level=error --banner:js=import{createRequire}from"module";const/**/require=createRequire(import.meta.url);'
npx esbuild test/ae/run2.mjs $B --outfile=dist/run2.mjs; npx esbuild test/ae/drive.mjs $B --outfile=dist/drive.mjs
npx esbuild test/ae/err.mjs $B --outfile=dist/err.mjs
npx esbuild test/ae/bakejob.mjs $B --outfile=dist/bakejob.mjs
npx esbuild test/ae/flowjob.mjs $B --outfile=dist/flowjob.mjs
npx esbuild test/ae/driftjob.mjs $B --outfile=dist/driftjob.mjs
