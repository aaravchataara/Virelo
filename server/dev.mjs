import {spawn} from 'node:child_process'
const api=spawn(process.execPath,['server/api.mjs'],{stdio:'inherit'})
const vite=spawn(process.execPath,['node_modules/vite/bin/vite.js',...process.argv.slice(2)],{stdio:'inherit'})
let stopping=false
function stop(code=0){if(stopping)return;stopping=true;api.kill();vite.kill();process.exitCode=code}
api.on('exit',code=>{if(!stopping)stop(code||1)});vite.on('exit',code=>stop(code||0));process.on('SIGINT',()=>stop());process.on('SIGTERM',()=>stop())
