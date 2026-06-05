import { useState } from 'react'
import { Calculator, ChevronDown, ChevronUp, RotateCcw, Zap } from 'lucide-react'

// ── Maths utilities ──────────────────────────────────────────────────────────

function round4(x: number): number {
  if (!Number.isFinite(x)) return x
  return Math.round(x * 1e4) / 1e4
}

function fmt(x: number): string {
  if (!Number.isFinite(x)) return String(x)
  const v = round4(x)
  if (Math.abs(v - Math.round(v)) < 1e-14) return Math.round(v).toString()
  return v.toFixed(4)
}

function deepCopy(a: number[][]): number[][] {
  return a.map(r => [...r])
}

type Step = { label: string; matrix: number[][]; isSwap?: boolean }
type Result = { x: number[]; steps: Step[] }

function gaussAutoSwap(A_in: number[][]): Result {
  const n = A_in.length
  const A = deepCopy(A_in)
  const steps: Step[] = []
  steps.push({ label: 'Initial matrix', matrix: deepCopy(A) })

  for (let i = 0; i < n; i++) {
    if (Math.abs(A[i][i]) < 1e-14) {
      for (let k = i + 1; k < n; k++) {
        if (Math.abs(A[k][i]) > 1e-14) {
          ;[A[i], A[k]] = [A[k], A[i]]
          steps.push({ label: `Auto-swap R${i + 1} ↔ R${k + 1}`, matrix: deepCopy(A), isSwap: true })
          break
        }
      }
    }
    if (Math.abs(A[i][i]) < 1e-14) continue
    for (let k = i + 1; k < n; k++) {
      const f = round4(A[k][i] / A[i][i])
      for (let j = i; j <= n; j++) {
        A[k][j] = round4(A[k][j] - round4(f * A[i][j]))
      }
      steps.push({ label: `R${k + 1} = R${k + 1} − ${fmt(f)}·R${i + 1}`, matrix: deepCopy(A) })
    }
  }

  const x = Array(n).fill(0)
  for (let i = n - 1; i >= 0; i--) {
    let s = 0
    for (let j = i + 1; j < n; j++) s = round4(s + round4(A[i][j] * x[j]))
    x[i] = round4((A[i][n] - s) / A[i][i])
    steps.push({ label: `Back sub: x${i + 1} = (${fmt(A[i][n])} − ${fmt(s)}) / ${fmt(A[i][i])} = ${fmt(x[i])}`, matrix: deepCopy(A) })
  }
  return { x, steps }
}

function gaussPartialPivot(A_in: number[][]): Result {
  const n = A_in.length
  const A = deepCopy(A_in)
  const steps: Step[] = []
  steps.push({ label: 'Initial matrix', matrix: deepCopy(A) })

  for (let i = 0; i < n; i++) {
    let max = i
    for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[max][i])) max = r
    if (max !== i) {
      ;[A[i], A[max]] = [A[max], A[i]]
      steps.push({ label: `Pivot: swap R${i + 1} ↔ R${max + 1}`, matrix: deepCopy(A), isSwap: true })
    }
    if (Math.abs(A[i][i]) < 1e-14) continue
    for (let k = i + 1; k < n; k++) {
      const f = round4(A[k][i] / A[i][i])
      for (let j = i; j <= n; j++) {
        A[k][j] = round4(A[k][j] - round4(f * A[i][j]))
      }
      steps.push({ label: `R${k + 1} = R${k + 1} − ${fmt(f)}·R${i + 1}`, matrix: deepCopy(A) })
    }
  }

  const x = Array(n).fill(0)
  for (let i = n - 1; i >= 0; i--) {
    let s = 0
    for (let j = i + 1; j < n; j++) s = round4(s + round4(A[i][j] * x[j]))
    x[i] = round4((A[i][n] - s) / A[i][i])
    steps.push({ label: `Back sub: x${i + 1} = (${fmt(A[i][n])} − ${fmt(s)}) / ${fmt(A[i][i])} = ${fmt(x[i])}`, matrix: deepCopy(A) })
  }
  return { x, steps }
}

// ── Sub-components ────────────────────────────────────────────────────────────

function MatrixTable({ matrix, n }: { matrix: number[][]; n: number }) {
  return (
    <div className="overflow-x-auto">
      <table className="text-sm border-collapse mx-auto">
        <thead>
          <tr>
            {Array.from({ length: n }, (_, j) => (
              <th key={j} className="px-3 py-1.5 text-xs font-semibold text-indigo-400 uppercase tracking-wider border border-slate-700/60 bg-slate-800/60">
                x{j + 1}
              </th>
            ))}
            <th className="px-3 py-1.5 text-xs font-semibold text-amber-400 uppercase tracking-wider border border-slate-700/60 bg-slate-800/60">b</th>
          </tr>
        </thead>
        <tbody>
          {matrix.map((row, i) => (
            <tr key={i} className="hover:bg-slate-700/20 transition-colors">
              {row.map((val, j) => (
                <td
                  key={j}
                  className={`px-3 py-2 text-center font-mono text-sm border border-slate-700/60 ${
                    j === n ? 'text-amber-300 bg-amber-950/20' : 'text-slate-200'
                  }`}
                >
                  {fmt(val)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function StepCard({ step, index, n }: { step: Step; index: number; n: number }) {
  const [open, setOpen] = useState(false)
  const isBackSub = step.label.startsWith('Back sub')
  const isSwap = step.isSwap
  const isInitial = step.label === 'Initial matrix'

  return (
    <div
      className={`rounded-xl border transition-all ${
        isSwap
          ? 'border-red-500/40 bg-red-950/20'
          : isBackSub
          ? 'border-emerald-500/40 bg-emerald-950/20'
          : isInitial
          ? 'border-indigo-500/40 bg-indigo-950/20'
          : 'border-slate-700/60 bg-slate-800/30'
      }`}
    >
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className={`flex-shrink-0 w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center ${
              isSwap
                ? 'bg-red-500/20 text-red-400'
                : isBackSub
                ? 'bg-emerald-500/20 text-emerald-400'
                : isInitial
                ? 'bg-indigo-500/20 text-indigo-400'
                : 'bg-slate-700 text-slate-300'
            }`}
          >
            {isInitial ? '★' : index}
          </span>
          <span
            className={`text-sm font-medium truncate ${
              isSwap ? 'text-red-300' : isBackSub ? 'text-emerald-300' : 'text-slate-200'
            }`}
          >
            {step.label}
          </span>
        </div>
        {open ? (
          <ChevronUp size={14} className="flex-shrink-0 text-slate-500" />
        ) : (
          <ChevronDown size={14} className="flex-shrink-0 text-slate-500" />
        )}
      </button>
      {open && (
        <div className="px-4 pb-4">
          <MatrixTable matrix={step.matrix} n={n} />
        </div>
      )}
    </div>
  )
}

function ResultPanel({ result, n, title, color }: { result: Result; n: number; title: string; color: 'indigo' | 'violet' }) {
  const [showSteps, setShowSteps] = useState(false)
  const isIndigo = color === 'indigo'
  const badgeClass = isIndigo
    ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300'
    : 'bg-violet-500/10 border-violet-500/30 text-violet-300'
  const btnClass = isIndigo
    ? 'bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 hover:text-indigo-200'
    : 'bg-violet-500/10 hover:bg-violet-500/20 border border-violet-500/30 text-violet-300 hover:text-violet-200'

  return (
    <div className="flex flex-col gap-4">
      <div className={`inline-flex self-start items-center gap-2 px-3 py-1 rounded-full border text-xs font-semibold uppercase tracking-wider ${badgeClass}`}>
        {title}
      </div>

      <div className="grid grid-cols-3 gap-3">
        {result.x.map((val, i) => (
          <div key={i} className="bg-slate-800/60 border border-slate-700/60 rounded-xl p-3 text-center">
            <div className="text-xs text-slate-500 mb-1">x{i + 1}</div>
            <div className="text-xl font-bold font-mono text-white">{fmt(val)}</div>
          </div>
        ))}
      </div>

      <button
        onClick={() => setShowSteps(s => !s)}
        className={`flex items-center gap-2 text-sm px-4 py-2.5 rounded-xl font-medium transition-all self-start ${btnClass}`}
      >
        {showSteps ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        {showSteps ? 'Hide' : 'Show'} Steps ({result.steps.length})
      </button>

      {showSteps && (
        <div className="flex flex-col gap-2">
          {result.steps.map((step, i) => (
            <StepCard key={i} step={step} index={i} n={n} />
          ))}
        </div>
      )}
    </div>
  )
}

// ── Main App ──────────────────────────────────────────────────────────────────

const DEFAULT_MATRIX = [
  [1, -1, 1, 3],
  [2, 1, -1, 0],
  [3, 2, 2, 15],
]

export default function App() {
  const n = 3
  const [values, setValues] = useState<number[][]>(DEFAULT_MATRIX.map(r => [...r]))
  const [results, setResults] = useState<{ autoSwap: Result; partial: Result } | null>(null)

  const handleChange = (i: number, j: number, val: string) => {
    setValues(prev => {
      const next = prev.map(r => [...r])
      next[i][j] = parseFloat(val) || 0
      return next
    })
    setResults(null)
  }

  const solve = () => {
    setResults({
      autoSwap: gaussAutoSwap(values),
      partial: gaussPartialPivot(values),
    })
  }

  const reset = () => {
    setValues(DEFAULT_MATRIX.map(r => [...r]))
    setResults(null)
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      <div className="max-w-5xl mx-auto px-4 py-10">

        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-600 shadow-lg shadow-indigo-500/30 mb-5">
            <Calculator className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-white mb-2">Gauss Elimination</h1>
          <p className="text-slate-400 text-base max-w-md mx-auto">
            Solve a 3×3 system of linear equations with step-by-step working.
            Uses strict 4 d.p. half-up rounding at every operation.
          </p>
        </div>

        {/* Matrix Input */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-6">
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-5 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 inline-block"></span>
            Augmented Matrix [A|b]
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <td className="w-8 pb-2"></td>
                  {Array.from({ length: n }, (_, j) => (
                    <td key={j} className="text-center text-xs font-semibold text-indigo-400 pb-2 px-2">x{j + 1}</td>
                  ))}
                  <td className="text-center text-xs font-semibold text-amber-400 pb-2 px-2">b</td>
                </tr>
              </thead>
              <tbody>
                {values.map((row, i) => (
                  <tr key={i}>
                    <td className="text-center text-xs text-slate-600 pr-2 font-mono align-middle">R{i + 1}</td>
                    {row.map((val, j) => (
                      <td key={j} className="px-1.5 py-1.5">
                        <input
                          type="number"
                          value={val}
                          onChange={e => handleChange(i, j, e.target.value)}
                          className={`w-full text-center font-mono text-sm rounded-lg px-2 py-2.5 border outline-none focus:ring-2 transition-all bg-slate-800 ${
                            j === n
                              ? 'border-amber-600/40 text-amber-300 focus:border-amber-500 focus:ring-amber-500/20'
                              : 'border-slate-700 text-slate-100 focus:border-indigo-500 focus:ring-indigo-500/20'
                          }`}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex gap-3 mt-5">
            <button
              onClick={solve}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white font-semibold px-5 py-2.5 rounded-xl transition-all shadow-lg shadow-indigo-500/20"
            >
              <Zap size={16} />
              Solve
            </button>
            <button
              onClick={reset}
              className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-300 font-medium px-4 py-2.5 rounded-xl border border-slate-700 transition-all"
            >
              <RotateCcw size={14} />
              Reset
            </button>
          </div>
        </div>

        {/* Results */}
        {results && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <ResultPanel result={results.autoSwap} n={n} title="Auto-Swap" color="indigo" />
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <ResultPanel result={results.partial} n={n} title="Partial Pivoting" color="violet" />
            </div>
          </div>
        )}

        {/* Legend */}
        <div className="mt-8 flex flex-wrap gap-4 justify-center text-xs text-slate-500">
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-red-500/40 inline-block"></span>Row swap</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-emerald-500/40 inline-block"></span>Back substitution</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-indigo-500/40 inline-block"></span>Initial matrix</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-slate-700 inline-block"></span>Elimination step</span>
        </div>

        <p className="text-center text-slate-600 text-xs mt-4 pb-6">
          All intermediate values rounded to 4 decimal places using half-up rounding.
        </p>
      </div>
    </div>
  )
}
