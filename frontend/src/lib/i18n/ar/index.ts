// Egyptian Arabic for every English UI string, keyed by the English text. One file per area, so
// each area's strings stay next to each other; a duplicate key must have the same translation.
import { adminArabic } from './admin'
import { commonArabic } from './common'
import { storeArabic } from './store'

export const arabic: Readonly<Record<string, string>> = { ...commonArabic, ...storeArabic, ...adminArabic }
