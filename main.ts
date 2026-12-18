import { cpSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts'

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993, game_max_bytes: 50331648, game_path_max_bytes: 1000
}
const out=process.env.MAKEFUN_OUTPUT_DIR ?? '/output'
try {
  mkdirSync(out,{recursive:true})
  for(const folder of ['game','screenshots']){
    cpSync(new URL('./'+folder+'/',import.meta.url),join(out,folder),{recursive:true})
  }
  writeFileSync(join(out,'dossier.json'),buildDossier(out,caps))
} catch(error) {
  if(!(error instanceof DossierError)) throw error
  console.error(error.message)
  process.exitCode=1
}
