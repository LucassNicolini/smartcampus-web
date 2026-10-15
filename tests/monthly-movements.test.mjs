import assert from 'node:assert/strict'
import { Buffer } from 'node:buffer'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import ts from 'typescript'

// Compile this pure helper in memory so the tests also run on Node 20 without a TS loader.
const source = readFileSync(new URL('../lib/monthly-movements.ts', import.meta.url), 'utf8')
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
})
const { monthlyMovements, movementYears } = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`
)
const point = (bucket, quantity = 1, count = 1) => ({ bucket, quantity, count })

test('always returns January through December, including months with no movements', () => {
  const months = monthlyMovements([], 2026)
  assert.equal(months.length, 12)
  assert.deepEqual(
    months.map((month) => month.month),
    ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'],
  )
  assert.ok(months.every((month) => month.quantity === 0 && month.count === 0))
})

test('sums every daily bucket in a month, without mixing years or accumulating months', () => {
  const series = [
    point('2026-02-20T00:00:00.000Z', 200, 4),
    point('2026-01-01T00:00:00.000Z', 10.5, 2),
    point('2025-01-01T00:00:00.000Z', 900, 3),
    point('2026-01-31T00:00:00.000Z', 4.25, 1),
    point('2026-12-31T00:00:00.000Z', 50, 1),
  ]
  const data = monthlyMovements(series, 2026)
  assert.equal(data[0].quantity, 14.75)
  assert.equal(data[0].count, 3)
  assert.equal(data[1].quantity, 200)
  assert.equal(data[11].quantity, 50)
  assert.equal(
    data.reduce((sum, month) => sum + month.quantity, 0),
    264.75,
  )
  assert.equal(monthlyMovements(series, 2025)[0].quantity, 900)
})

test('UTC midnight stays in the recorded month and invalid buckets are ignored', () => {
  const data = monthlyMovements(
    [
      point('2026-01-01T00:00:00.000Z', 20),
      point('2026-03-01T00:00:00.000Z', 30),
      point('invalid', 999),
      point('2026-13-01', 999),
    ],
    2026,
  )
  assert.equal(data[0].quantity, 20)
  assert.equal(data[1].quantity, 0)
  assert.equal(data[2].quantity, 30)
})

test('available years never precede the activity start year, even with older movements', () => {
  assert.deepEqual(
    movementYears([point('2020-01-01')], '2024-07-01', '2023-01-01', 2026),
    [2026, 2025, 2024],
  )
})

test('a missing start date falls back to creation, then the first movement, then current year', () => {
  assert.deepEqual(movementYears([point('2020-01-01')], null, '2025-01-01', 2026), [2026, 2025])
  assert.deepEqual(movementYears([point('2024-01-01')], null, null, 2026), [2026, 2025, 2024])
  assert.deepEqual(movementYears([], null, null, 2026), [2026])
})

test('a future start and future recorded years remain selectable without earlier years', () => {
  assert.deepEqual(movementYears([], '2028-01-01', null, 2026), [2028])
  assert.deepEqual(
    movementYears([point('2029-02-01')], '2027-01-01', null, 2026),
    [2029, 2028, 2027],
  )
})
