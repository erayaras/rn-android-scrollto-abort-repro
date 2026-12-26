# Android: an animated `scrollTo` goes on after a later `scrollTo` without animation

`ReproducerApp` is the [community template](https://github.com/react-native-community/reproducer-react-native) with three files changed or added:

- `App.tsx`: one list and the button **Run**. It calls `scrollTo({ y: 600, animated: true })` and, 60 ms later, `scrollTo({ y: 0, animated: false })`. One second later it prints every offset that `onScroll` reported, on the screen and in the log (`[repro]`).
- `android/…/RepairedScrollView.kt`: React Native's own scroll view with the proposed repair, switched on by the button **ScrollView: as released / repaired** (`nativeID="repaired"`). Switched off it only calls `super`, so one build shows both.
- `android/…/MainApplication.kt`: one line that adds the package of that view.

## Run

```bash
cd ReproducerApp
yarn install
yarn android
```

Press **Run**, then **ScrollView: as released** (it becomes **repaired**), then **Run** again. The table below comes from a release build (`./gradlew :app:assembleRelease` in `android`).

## Result

Release build for arm64, Android 16 emulator (Pixel 8, API 36), React Native 0.89.1, 12 runs each:

| ScrollView | The list ends at | Offsets that `onScroll` reports after the second call (one run) |
| --- | --- | --- |
| as released | 600 in 12 of 12 | `25 0 100 149 207 270 330 393 451 500 543 575 593 600` |
| repaired | 0 in 12 of 12 | `25 0` |

Expected: the second call wins and the list ends at 0. One offset of the animation is still reported before the 0.
