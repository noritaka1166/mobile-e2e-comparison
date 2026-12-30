export function stats(rows) {
  const values = rows.filter(r => r.status === 'passed').map(r => r.seconds).sort((a,b) => a-b)
  const n = values.length
  const mean = values.reduce((a,b) => a+b,0) / n
  const sd = n > 1 ? Math.sqrt(values.reduce((a,b) => a+(b-mean)**2,0)/(n-1)) : NaN
  const rank = q => values[Math.ceil(q*n)-1]
  const summary = [rank(.5),rank(.95),values[0],values.at(-1),mean,sd]
  return [n, rows.length-n, ...summary.map(x => Number.isFinite(x) ? x.toFixed(2) : '—')]
}
