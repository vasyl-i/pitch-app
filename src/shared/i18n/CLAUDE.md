# Localization rules

- Languages (`SUPPORTED_LANGUAGES`, picker order): en, es, fr, de, it, pt (European, i18next `pt-PT`), ptBR (`pt-BR`), nl, pl, cs, ro, sv, da, nb (Norwegian Bokmål), tr, id, uk. Default = phone language if supported (`resolveLanguage(languageCode, regionCode)`): `pt` + region `BR` → Brazilian, `no`/`nn` → `nb`, anything else unsupported → English. A manual pick in Account → Language (`setAppLanguage()`, MMKV key `settings.language`) overrides it. Applied in `App.tsx` via `applyPreferredLanguage()`; strings, content and fonts switch live
- **Never hardcode UI copy.** Add the key to `locales/en/<area>.ts` and to every other `locales/<lang>/<area>.ts`; each catalog is typed by its plural family, so a missing/stale key fails `npm run typecheck`: `SimpleLocaleShape<typeof en>` (one/other: de nl sv da nb tr id), `ManyLocaleShape` (+`_many`: es fr it ptBR), `FewLocaleShape` (+`_few`: ro), `LocaleShape` (+`_few/_many`: uk pl cs), `PtLocaleShape` (+`_many`: pt-PT)
- Components: `const { t } = useTranslation()`; non-React code: `import { t } from '@/shared/i18n'`. Module-level label tables use `translatedRecord()` so they're read lazily
- Plurals: English `_one/_other`; extra forms per language follow the CLDR family above (enforced by the type). Rules are pinned in `pluralRules.ts` (checked against `Intl` in tests); add a language there too
- Domain content (exercise titles, categories, skill tree, ear drills, plans, benefits) keeps English inline; per-language overlays live in `locales/<lang>/content.ts`, wired with `localizeContent()`. The i18n test fails if a new item has no translation
- **Song titles are never translated** (exercise category `melody`, see `isSong()` in `entities/exercise/library.ts`) -- add only `source`/`hint` to the overlays for a new song
- Dates/times/numbers via `formatDate`/`formatTime`/`formatHour`/`formatNumber` (Intl), key names via `formatKeyName`
- Native strings (app name, mic permission) in `assets/locales/*.json`; RevenueCat paywall/Customer Center copy is localized in the RevenueCat dashboard
- Dev screens (`screens/dev`) are intentionally English-only

