import katex from 'katex'
import { useMemo } from 'react'
import { compileFunction } from '../engine/parse.ts'
import { useGame } from '../store/game.ts'
import { COPY } from './copy.ts'
import { formulaToTex } from './formulaTex.ts'
import PissButton from './PissButton.tsx'

export default function FormulaInput() {
  const expr = useGame((state) => state.expr)
  const setExpr = useGame((state) => state.setExpr)
  const fire = useGame((state) => state.fire)
  const pissing = useGame((state) => state.shot !== null && !state.shotDone)

  const { error } = useMemo(() => compileFunction(expr), [expr])
  const formula = useMemo(
    () => (error ? null : katex.renderToString(`f(x) = ${formulaToTex(expr)}`, { throwOnError: false })),
    [error, expr],
  )
  const empty = expr.trim() === ''

  return (
    <form
      className="formula"
      onSubmit={(event) => {
        event.preventDefault()
        fire()
      }}
    >
      <label className="formula-label" htmlFor="formula">
        {COPY.inputLabel}
      </label>
      <div className="formula-row">
        <div className="formula-field">
          <span aria-hidden="true">f(x) =</span>
          <input
            id="formula"
            value={expr}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            aria-invalid={error !== null && !empty}
            aria-describedby="formula-feedback"
            onChange={(event) => setExpr(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') event.currentTarget.blur()
            }}
          />
        </div>
        <PissButton disabled={error !== null || pissing} />
      </div>
      <div id="formula-feedback" className="formula-feedback" aria-live="polite">
        {error && !empty && <span className="formula-error">{error.message.en}</span>}
        {formula && (
          <>
            <span className="formula-preview-label">{COPY.preview}</span>
            {/* KaTeX output for a formula that passed the allow-list parser */}
            <span dangerouslySetInnerHTML={{ __html: formula }} />
          </>
        )}
      </div>
    </form>
  )
}
