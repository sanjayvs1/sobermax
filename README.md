# SoberMax

A simple, private sobriety tracker built with Expo (iOS, Android and web). It tracks how long you've stayed away from anything you choose. All data stays on the device.

Its features match the [Sobriety](https://github.com/KiARC/Sobriety) Android app.

## Features

- **Trackers.** Track as many things as you like. Each has a live timer and a priority (high, medium or low), and the list is sorted by priority.
- **Relapse, stop or schedule.** Log a relapse to start a new streak, or stop tracking. A tracker can also start at a future date and time, and it begins on its own when that time comes.
- **Summary.** A progress bar for each time unit, from years down to seconds.
- **Recent average.** The average length of your last N finished attempts (N is set in Settings).
- **Timeline.** Every attempt with its start, end and length. You can pick attempts to average.
- **Daily notes.** A note for any date. After a relapse the app can offer to start one for you.
- **Milestones.** Goals in hours, days, weeks, months or years, with progress and the date each one is reached.
- **Savings.** Time saved per day and other daily savings (money, cigarettes and so on), with totals for the current streak.
- **Settings.** Light, dark or system theme; date format; note and milestone sort order; option to hide completed milestones.
- **Import and export.** JSON backups. The format works with the Sobriety Android app's export, so you can bring your data over.

## Run it

```bash
npm install
npx expo start
```

## Code layout

- `app/`: screens (expo-router). `tracker/[id]/` holds the detail screen, timeline, notes, milestones and savings.
- `lib/addiction.ts`: tracker logic (relapse, stop, averages, milestones).
- `lib/time.ts`: calendar-aware duration formatting.
- `lib/serialize.ts`: JSON import and export that works with the Sobriety app.
- `lib/store.tsx`: app state, saved with AsyncStorage.
- `components/ui/`: [shadcn/ui](https://ui.shadcn.com) components in their React Native form ([React Native Reusables](https://reactnativereusables.com)): Button, Card, Dialog, AlertDialog, Input, Textarea, Label, Switch, Progress, Badge, Separator, ToggleGroup, RadioGroup, Checkbox, Text and Icon. They're styled with NativeWind (Tailwind). Theme tokens are in `global.css`.
- `components/app.tsx`: app-level pieces built from those components (screen wrapper, list rows, choice dialog).
