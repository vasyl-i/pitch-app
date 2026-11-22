-- Singing level, the first practice day, and the onboarding goals.
--
-- All on learning_preferences, so they sync with the rest of the preferences
-- (one row, newest updated_at wins):
--   improvement_goals  what the singer wants to improve, chosen in onboarding
--                      ('sing-in-tune' | 'hit-notes' | 'feel-confident');
--                      weights the weekly plan. Was local-only until now.
--   singing_level      their answer to "How much singing experience do you
--                      have?"; null = never asked (asked once after updating)
--   detected_level     the level their first practice day measured, for
--                      someone who answered 'unsure'
--   first_day          the fixed first practice day:
--                      {status: 'pending' | 'done', startedAt: epoch ms,
--                       finishedOn: 'YYYY-MM-DD' | null}
--
-- daily_minutes stays an int: it is now set from the level (5–8), and still
-- accepts the older 10–30 values.

alter table public.learning_preferences
  add column if not exists improvement_goals text[],
  add column if not exists singing_level text,
  add column if not exists detected_level text,
  add column if not exists first_day jsonb;

alter table public.learning_preferences
  drop constraint if exists learning_preferences_singing_level_check,
  add constraint learning_preferences_singing_level_check
    check (singing_level is null or singing_level in ('newbie', 'rising-star', 'headliner', 'unsure'));

alter table public.learning_preferences
  drop constraint if exists learning_preferences_detected_level_check,
  add constraint learning_preferences_detected_level_check
    check (detected_level is null or detected_level in ('newbie', 'rising-star', 'headliner'));

alter table public.learning_preferences
  drop constraint if exists learning_preferences_first_day_check,
  add constraint learning_preferences_first_day_check
    check (first_day is null or (jsonb_typeof(first_day) = 'object' and first_day->>'status' in ('pending', 'done')));
