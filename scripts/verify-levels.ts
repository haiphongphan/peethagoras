import { compileFunction } from '../src/engine/parse.ts'
import { countStars } from '../src/engine/scoring.ts'
import { simulate } from '../src/engine/simulate.ts'
import type { Level } from '../src/engine/types.ts'
import { LEVELS } from '../src/levels/index.ts'

function verify(level: Level) {
  const { evaluate, error } = compileFunction(level.solution)
  if (error) return { ok: false, row: { id: level.id, result: `REJECTED: ${error.message.en}`, solution: level.solution } }

  const shot = simulate(level, evaluate)
  const total = level.collectibles.length
  return {
    ok: shot.result === 'win' && shot.collected.length === total,
    row: {
      id: level.id,
      result: shot.reason ? `lose (${shot.reason})` : 'win',
      length: shot.energyUsed.toFixed(2),
      energy: level.energy.toFixed(1),
      time: shot.timeline.at(-1)?.toFixed(2),
      collected: `${shot.collected.length}/${total}`,
      stars: countStars(level, shot, level.solution),
      tier: level.difficulty.tier + (level.difficulty.boss ? ' (boss)' : ''),
      solution: level.solution,
    },
  }
}

const reports = LEVELS.map(verify)
console.table(Object.fromEntries(reports.map(({ row: { id, ...columns } }) => [id, columns])))

const failed = reports.filter(({ ok }) => !ok).map(({ row }) => row.id)
console.log(failed.length === 0 ? 'ALL OK' : `FAILED: ${failed.join(', ')}`)
process.exitCode = failed.length === 0 ? 0 : 1
