import { readFileSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'
import { beforeAll, expect, it } from 'vitest'

// Ejecuta el esquema real en un Postgres en memoria, con los roles que trae Supabase.
let db
const f = async (nombre, ...args) => (await db.query(`select public.${nombre}(${args.map((_, i) => `$${i + 1}`)}) r`, args)).rows[0].r
beforeAll(async () => {
  db = new PGlite()
  await db.exec('create role anon; create role authenticated; grant usage on schema public to anon;')
  const sql = readFileSync('supabase/esquema.sql', 'utf8')
  await db.exec(sql); await db.exec(sql)
  await db.exec('set role anon')
}, 60000)

it('la llave pública no puede leer la tabla', async () => {
  await expect(db.query('select * from public.salas')).rejects.toThrow(/permission denied/)
})
it('dos jugadores entran, guardan y no se pisan', async () => {
  const a = await f('crear_sala', 'principe', { x: 1 })
  expect(a.codigo).toMatch(/^[A-HJ-NP-Z2-9]{6}$/)
  const b = await f('unirse_sala', a.codigo.toLowerCase())
  expect(b).toMatchObject({ rol: 'princesa', version: 0, estado: { x: 1 } })
  await expect(f('unirse_sala', a.codigo)).rejects.toThrow('SALA_LLENA')
  expect(await f('guardar_sala', a.codigo, b.token, 0, { x: 2 })).toEqual({ ok: true, version: 1 })
  expect(await f('guardar_sala', a.codigo, a.token, 0, { x: 9 })).toEqual({ ok: false, version: 1, estado: { x: 2 } })
  expect(await f('leer_sala', a.codigo, a.token)).toEqual({ version: 1, estado: { x: 2 } })
  await f('liberar_lugar', a.codigo, a.token)
  await expect(f('leer_sala', a.codigo, b.token)).rejects.toThrow('SIN_ACCESO')
  expect((await f('unirse_sala', a.codigo)).rol).toBe('princesa')
  expect((await f('leer_sala', a.codigo, a.token)).version).toBe(1)
})
it('rechaza intrusos, códigos falsos y estados enormes', async () => {
  const a = await f('crear_sala', 'princesa', {})
  const intruso = '00000000-0000-4000-8000-000000000000'
  await expect(f('leer_sala', a.codigo, intruso)).rejects.toThrow('SIN_ACCESO')
  await expect(f('guardar_sala', a.codigo, intruso, 0, {})).rejects.toThrow('SIN_ACCESO')
  await expect(f('leer_sala', a.codigo, null)).rejects.toThrow('SIN_ACCESO')
  await expect(f('unirse_sala', 'ZZZZZZ')).rejects.toThrow('SALA_NO_EXISTE')
  await expect(f('guardar_sala', a.codigo, a.token, 0, { t: 'a'.repeat(100001) })).rejects.toThrow('ESTADO_INVALIDO')
})
