# PitchGym: product and growth plan

## Context

PitchGym 1.3.9 is live on iOS and Android in English, Ukrainian and Portuguese. The goal is to decide what to build next and how to bring in more users, using three inputs: the best singing apps, how vocal teachers structure training, and ClearSing (the app you linked).

The short version: the pitch engine, adaptive learning and ear training are already stronger than most competitors. The gaps are **content volume, real vocal-technique material, in-app growth loops, and discoverability**. Those come first.

Assumptions (correct me if wrong): small team, little or no paid marketing budget, no usage numbers reviewed yet. I did not look at Amplitude data, so priorities below come from competitor and pedagogy research, not from your funnel.

## Where PitchGym stands

| Area | PitchGym today | ClearSing | Simply Sing / Yousician / Sing Sharp |
|---|---|---|---|
| Exercises | 28 (4 free warm-ups, 10 melodies, 14 premium) + 9 ear drills | 183 to 193 in 11 categories | Hundreds, plus licensed songs |
| Technique content | Scales, arpeggios, modes, belt, agility | Lip trills, sirens, breath, long notes, vibrato, mix, riffs | Video-led breathing and technique lessons |
| Songs | 10 public-domain tunes, no lyrics | Short melodies with scrolling lyrics | Licensed pop catalogue (not available to us) |
| Feedback | Live pitch canvas, template coach, weak spots | Per-note colour and percent, tip per exercise, "Ask AI coach" chat | AI mentor (Sing Sharp) |
| Unique to us | Own-instrumental grading by key and chords, skill tree, spaced repetition, vocal monitor | none of these | none of these |
| Languages | 3 | 27 | Many |
| Web | One landing page | Full web app, 4 free tools, blog | Marketing sites |
| Account | Required to sync; onboarding ends in paywall | No account needed to practise | Quiz, then paywall |
| Price (US) | $2.99/wk, $4.99/mo, $24.99/yr, 7-day trial | $3.99/mo, $19.99/yr | $60 to $100/yr |
| Growth loops in app | None: no share, no rating prompt, no referral | Not visible | Heavy paid ads |

ClearSing ships roughly weekly (four releases in the first half of November).

## What vocal teaching practice says

- **A lesson has a shape:** gentle warm-up, technique work, repertoire, cool-down. PitchGym's daily plan picks exercises by skill, not by this shape.
- **Warm-ups are semi-occluded sounds:** lip trills, humming, straw phonation, sirens. Research on them is mixed but they are the best-supported warm-up tool and every teacher uses them. PitchGym has none.
- **Real-time visual feedback helps most for inaccurate singers**, and only when it clearly says right or wrong. Studies also warn about the mental load of decoding a display. This supports our simple colour feedback and the "no raw cents in free tier" rule.
- **Listening back to yourself** is standard teacher practice (this is from general knowledge; my searches did not return research on it). PitchGym has no playback of a take.
- **Short daily practice beats long rare sessions**, which our streaks, reminders and weekly plan already support.

## Product changes, highest priority first

### P0: fast wins (days each)

1. **Rating prompt.** Ask for a store rating after a clearly good moment (personal best, streak day 3 or 7), at most once per version. Add `expo-store-review`; trigger from `src/screens/session/complete/PracticeCompleteScreen.tsx`. Ratings drive store ranking and conversion more than anything else here.
2. **Shareable result card.** A branded image after a session or streak milestone ("7-day streak", "new highest clean note", song score) shared through the system sheet. Render with Skia (already installed), share with `expo-sharing`. This is the only organic loop the app will have.
3. **First note within 60 seconds.** Onboarding is goals, range, rhythm, reminders, then paywall. Move one real "sing this note and see it turn green" moment before the questions, and keep the paywall after the range result. Files: `src/screens/onboarding/*`.
4. **Bluetooth headphone latency compensation** (see the section below). A headphone hint and route detection already exist (`src/shared/audio/outputRoute.ts`, `routeWatcher.ts`); latency compensation does not.
5. **Review the funnel in Amplitude** before building P1: install to first sung note, onboarding completion, paywall view to trial, day-1 and day-7 retention. If one step is badly broken, it jumps the queue.

### P1: close the content and technique gap (2 to 4 weeks)

6. **Warm-up and technique pack, free tier.** New categories in `src/entities/exercise/categories.ts` with exercises in `library.ts`: lip trills, humming, sirens, sustained notes, five-note patterns on vowels, cool-down slides. Most reuse existing note-target grading with different instructions. Sirens and sustained notes need a new "glide" and "hold steady" evaluation; I have not checked whether `entities/exercise/evaluation.ts` can express those, so that needs a short spike first.
7. **Lesson-shaped daily plan.** Change `src/features/learning/lib/lessonGenerator.ts` and `weeklyPlan.ts` so each day runs warm-up, skill work, song, cool-down, with a one-line intro card per step saying what to do and why.
8. **Many more exercises.** Target 100+ by generating families from data (every scale, arpeggio and interval pattern across three difficulty levels) instead of hand-writing each. The catalogue, i18n overlays and tier gating already read from the category registry.
9. **More songs, with lyrics.** Public-domain folk songs and carols, including Ukrainian and Portuguese ones (a local advantage no big competitor has). Add a scrolling lyric line under the notes. Titles stay untranslated per the existing rule.
10. **Listen back to your take.** Record the mic locally during an exercise and offer playback beside the guide melody on the results screen. Audio stays on the device, so hard constraint 5 holds. Storage: keep only the last take per exercise.
11. **Range growth as a headline metric.** Track "highest and lowest clean note" over time and show it on Progress. This is the progress number beginners care about, and it makes a good share card.

### P2: differentiation (1 to 2 months)

12. **AI coach.** The paywall already promises personalised feedback, but `learning/lib/coach.ts` is templates. Send structured session stats only (never audio) to Claude through a Supabase edge function and return a short written note, with a follow-up question box. This is the Pro feature in the original PRD and ClearSing just shipped its version.
13. **Make the own-instrumental feature the hero.** No competitor grades you against your own backing track. Polish the import flow, add a per-section recap, and lead store screenshots with it.
14. **Song-first paths.** "Prepare this song": a warm-up in the song's key, its hard intervals as drills, then the song.
15. **Programmes with an end.** "Sing in tune in 4 weeks", "Extend your range", "Find your mix". The Journey screen already has the structure; add a "Continue" card on Today.
16. **More languages.** Spanish, Polish, German, French first (Satoshi covers all four). Localise the store listing before the app; listing localisation alone lifts installs.

### P3: later

17. Breath and sustain timer drills, vibrato detection.
18. Web version of the practice loop (the YIN code is plain TypeScript).
19. Home-screen widget for the streak, seasonal themes.
20. Teacher mode: a coach assigns exercises and sees a student's progress.

### Not doing

Licensed pop songs, vocal separation, matching against an original vocalist, pulling audio from streaming services. These stay excluded for the legal reasons in `docs/LEGAL_AND_COMPLIANCE.md`.

## Bringing in more users

Ordered by expected return for the effort.

1. **Store listing (this week).** Put search phrases in the title and subtitle ("learn to sing", "vocal training", "pitch", "ear training"); the name alone says none of that. Rebuild screenshots around outcomes with captions, starting with the live pitch line and own-song feature. Add an app preview video. Localise listings for the P2 languages. Use the store's built-in A/B tests for icon and first screenshot.
2. **Ratings.** The P0 prompt, plus replying to every review.
3. **Free web tools for search traffic.** ClearSing's whole acquisition model is four free tools and a blog. Build on `web/`: a vocal range test, an online pitch detector, and a "can you sing in tune?" test, each ending in a result card and a store link. Reuse `src/features/pitch-detection/lib/yin.ts`. Publish each in EN, UK and PT. The sitemap currently has 4 URLs.
4. **Own domain.** `pitchgym.anyabedrytska.com` is a subdomain of a personal site, which is weak for search and brand. Move to a dedicated domain with redirects before investing in content.
5. **Articles that answer beginner questions**, each linking to a tool: how to find your vocal range, how to sing in tune, a daily warm-up routine, a 4-week beginner plan. Ukrainian and Portuguese versions face far less competition.
6. **Short video.** TikTok, Reels and Shorts using screen recordings of the pitch line: "can you hit this note?", "day 1 vs day 30", "tone-deaf test". Three to five a week from one account per language. The share card feeds this.
7. **Vocal teachers and small creators.** Give teachers free Premium and an affiliate code (RevenueCat offer codes) so they recommend it to students. Start with Ukrainian and Portuguese-speaking teachers, where there is little competition.
8. **Communities.** Useful posts, not ads, in r/singing, choir groups, Ukrainian and Brazilian music Facebook and Telegram groups. Launch on Product Hunt when the AI coach ships.
9. **Referral.** "Give a friend 1 month of Premium, get 1 month". Build after the share card proves people share at all.
10. **Paid, last.** Small Apple Search Ads tests on exact keywords only after onboarding and paywall conversion are measured, so cost per trial is known.

**Pricing note.** We are already near ClearSing and far below the big apps, so price is not the blocker. Test paywall copy and the weekly plan's position in the RevenueCat dashboard before changing prices. One thing to check: memory notes say product IDs `monthly_499` and `yearly_2499` were never verified against App Store Connect.

## Bluetooth headphone latency

Pitch accuracy is not affected by Bluetooth. Only timing is: the singer hears each note late (typically 150 to 300 ms) and sings in time with what they hear, so the voice lands late on the app's clock and is graded as late.

Found in the code:
- While the mic runs, the iOS session is `playAndRecord` with only `defaultToSpeaker` (`src/features/pitch-detection/lib/pitchEngine.ts:107`). `allowBluetoothA2DP` is not set, so Bluetooth headphones are probably not used for output during practice on iOS. Not tested on a device.
- No output latency is read anywhere. `react-native-audio-api` has no device-latency call, so it must come from our own module `modules/pitch-native`.
- Grading already has a fixed detection lag (`entities/exercise/evaluation.ts`, `staff-practice/model/runController.ts`) and per-frame delivery lag (`staff-practice/lib/deliveryLag.ts`), so there is one clear place to add an output offset.

Approach:
1. **Always record from the phone's built-in mic, play through Bluetooth A2DP.** Add `allowBluetoothA2DP`, never `allowBluetoothHFP`. The headset mic would force low-quality 16 kHz audio both ways and hurt pitch detection.
2. **Read the output latency** in `pitch-native`: `AVAudioSession.outputLatency` on iOS (reliable, includes AirPods delay); the reported value on Android as a first guess only.
3. **Apply one offset `L` per output route:** shift the grading timeline by `L`, and delay the playhead and note visuals by `L` so the eye and the ear agree. Re-read on every route change (`routeWatcher.ts`).
4. **Calibration for Android and odd headphones**, stored per device name in MMKV: hold one earbud to the phone mic for two seconds while the app plays clicks and measures the delay itself; fallback is a tap-along test. Entry in Sound settings, offered automatically the first time an unknown Bluetooth device connects.
5. **Slightly wider timing tolerance on Bluetooth**, because the delay jitters by roughly 20 ms and cannot be predicted.

Expected result: timing within about 20 to 30 ms of wired on iOS, similar on Android after calibration. Not perfect; wired headphones stay the recommendation for strict rhythm work. Needs a native rebuild and testing on real devices with real headphones (AirPods plus one Android set), which you would have to do.

## Execution for this session

Scope chosen: P0 items 1, 2, 3, the Bluetooth work above, and P1 items 6, 7, 8.

Order:
1. Copy this plan to `docs/PRODUCT_GROWTH_PLAN.md` so it lives in the repo.
2. Rating prompt, share card, onboarding first note (P0 1 to 3).
3. Bluetooth latency: session option, native latency read, offset in grading and visuals, calibration screen.
4. Spike on glide and hold evaluation, then warm-up pack (6), lesson-shaped daily plan (7), generated exercise families (8).

Model split, as requested:
- **Fable (this session):** design decisions, the evaluation and latency code, exercise specifications, review of everything delegated, running typecheck and tests.
- **Haiku 5.5 subagents:** mechanical work from a written spec: entering exercise data, uk and pt overlay strings in `locales/{uk,pt}/content.ts`, i18n keys across the three locale files, test scaffolds. Each gets exact file paths and an example to copy. Ukrainian and Portuguese text from Haiku needs your eye before release.
- Switching to Opus later is `/model`; the docs copy of this plan carries the context across.

New dependencies: `expo-store-review`, `expo-sharing` (versions to be taken from the Expo 57 docs). Both need a native rebuild.

Marketing items 1, 3 and 4 need your decisions on keywords, domain and screenshots, and can run in parallel.

## Verification

- `npm run typecheck` and `npm run test` after each item (known baselines: 20 type errors, 6 failing tests, so only new failures count).
- New exercises: the i18n test must pass with uk and pt overlays; run each new exercise type on a device with a real voice.
- `npm run benchmark:check` if evaluation code changes.
- Growth: track in Amplitude the events `share_card_shared`, `review_prompt_shown`, onboarding step completion, and day-7 retention before and after each release.

## Sources

- ClearSing: App Store listing (id6820885964) and https://clearsing.app
- https://americansongwriter.com/simply-sing-review/
- https://americansongwriter.com/yousician-singing-review/
- https://apps.apple.com/app/id772052329 (Sing Sharp)
- https://singingcarrots.com/blog/best-learn-to-sing-apps-2026/ (a competitor's own ranking, treated with caution)
- https://pmc.ncbi.nlm.nih.gov/articles/PMC8297736 (visual feedback for poor-pitch singers)
- https://ses.library.usyd.edu.au/handle/2123/1526 (real-time visual feedback and pitch accuracy)
- https://kariragan.com/wp-content/uploads/2014/02/The-Efficacy-of-Vocal-Cool-Down-Exercises-JOS-2018.pdf
- https://adapty.io/blog/creators-vs-paid-ads-for-subscription-apps/
- https://setapp.com/how-to/advertise-app-without-paid-ads
