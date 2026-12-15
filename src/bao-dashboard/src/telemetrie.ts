export type Geste = 'bercer' | 'souffler' | 'serrer' | 'secouer'
export type Source = 'parcours' | 'capteurs' | 'simulation'
export interface Detection { id: number; date: string; geste: Geste; source: Source; signal: string }
const journal: Detection[] = []
const abonnes = new Set<(events: Detection[]) => void>()
let id = 0
function notifier() { abonnes.forEach(fn => fn([...journal])) }
export function enregistrer(geste: Geste, source: Source, signal: string) {
  journal.unshift({ id: ++id, date: new Date().toISOString(), geste, source, signal })
  notifier()
}
export function abonner(fn: (events: Detection[]) => void) {
  abonnes.add(fn); fn([...journal]); return () => { abonnes.delete(fn) }
}
export function effacer() { journal.length = 0; notifier() }
