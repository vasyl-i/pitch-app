# Localization rules

- Languages: English, Ukrainian, Portuguese (European, i18next code `pt-PT`). Default = phone language: `uk` → Ukrainian, `pt` → Portuguese, anything else → English. A manual pick in Account → Language (`setAppLanguage()`, MMKV key `settings.language`) overrides it. Applied in `App.tsx` via `applyPreferredLanguage()`; strings, content and fonts switch live
- **Never hardcode UI copy.** Add the key to `locales/en/<area>.ts`, `locales/uk/<area>.ts` and `locales/pt/<area>.ts`; uk/pt files are typed `LocaleShape` / `PtLocaleShape<typeof en>`, so a missing/stale key fails `npm run typecheck`
- Components: `const { t } = useTranslation()`; non-React code: `import { t } from '@/shared/i18n'`. Module-level label tables use `translatedRecord()` so they're read lazily
- Plurals: English `_one/_other`, Ukrainian also `_few/_many`, Portuguese also `_many` (enforced by the type)
- Domain content (exercise titles, categories, skill tree, ear drills, plans, benefits) keeps English inline; Ukrainian/Portuguese overlays live in `locales/{uk,pt}/content.ts`, wired with `localizeContent()`. The i18n test fails if a new item has no translation
- **Song titles are never translated** (exercise category `melody`, see `isSong()` in `entities/exercise/library.ts`) -- add only `source`/`hint` to the uk/pt overlays for a new song
- Dates/times/numbers via `formatDate`/`formatTime`/`formatHour`/`formatNumber` (Intl), key names via `formatKeyName`
- Native strings (app name, mic permission) in `assets/locales/*.json`; RevenueCat paywall/Customer Center copy is localized in the RevenueCat dashboard
- Dev screens (`screens/dev`) are intentionally English-only

