# AR Measure

**An augmented-reality tape measure for Android.** Point your phone at the world, tap two points, and get the distance between them. Save each measurement to a room so a whole flat can be measured before shopping for furniture.

![Platform](https://img.shields.io/badge/platform-Android%20(ARCore)-3DDC84)
![Expo](https://img.shields.io/badge/Expo%20SDK-58-000020)
![React Native](https://img.shields.io/badge/React%20Native-0.88-61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6)
![License](https://img.shields.io/badge/license-MIT-blue)

## Download

**[⬇ Download the latest APK](https://github.com/Yasas770/ar-measure/releases/latest)** (Android, needs an [ARCore-supported phone](https://developers.google.com/ar/devices))

---

## The real-world problem

Measuring a room is a small, annoying job: you need a tape measure, a second pair of hands for long walls, and a scrap of paper that always gets lost. Then you stand in a shop wondering whether the sofa fits.

AR Measure turns the phone you already carry into the measuring tool and the notebook:

- **No tape needed.** The phone's camera and motion sensors work out where surfaces are in 3D space.
- **Measurements are kept, grouped by room.** For example: "Bedroom → Window width 1.42 m".
- **Metric or imperial,** switchable at any time.
- **Works offline and keeps your data on the phone.** No account, no server.

## AI-augmented, in two ways

This project uses AI on two levels.

### 1. On-device perception (the app)

The app sees the world through **Google ARCore**, which combines classic computer vision with machine-learned models:

| Capability | What it does for the app |
|---|---|
| **Visual-inertial odometry (SLAM)** | Tracks where the phone is in 3D on every camera frame by fusing camera feature points with gyroscope and accelerometer data. |
| **Plane detection** | Finds floors, tables and walls, so a tap lands on a real surface. |
| **Depth API (depth-from-motion)** | Estimates a depth map from the moving camera, so points can be placed even before a full plane is found. |
| **Tracking-state reasoning** | Reports *why* tracking is poor (too fast, too dark, not enough texture). The app turns that into plain-language coaching. |

### 2. AI-augmented engineering (how it was built)

The app was built by a human developer working with an AI coding agent ([Claude Code](https://claude.com/claude-code)) as a pair programmer. The split of work was deliberate:

- **The human** chose the problem, set the product direction, tested on a real phone, and judged results against the physical world ("this laptop is not 38 cm").
- **The AI agent** scaffolded the project, read the native library's type definitions to match its real API, set up the Android toolchain, and debugged native crashes from device logs. For example, it traced an emulator crash to ARCore expecting camera ID `0` while Android 15 emulators expose camera `10`.

The result is a loop where real-world testing drives each iteration. The AI speeds up the build–diagnose–fix cycle, and the human keeps it honest against reality.

## Features

- Live AR view with a center reticle that turns **yellow when a point can be placed**
- Tap **+** for the start and end points, with a live line and distance label in 3D while you aim
- **Steady points:** each point is the median of the steady frames just before the tap, preferring detected surfaces; if the dot was still sliding, the app asks you to hold still instead of guessing
- Every measurement shows an estimated **± error** (e.g. `39.4 cm ±0.9 cm`), saved with it
- **Check accuracy** mode: measure an A4 sheet, a bank card or a length you taped, see how far off the app was, and keep a running record (average error, how often it fell inside the ±, and whether the phone reads long or short)
- **Undo**, then **Save** with a label to an existing or new room; the sheet stays above the keyboard
- **Rooms** tab listing every saved measurement; long-press to delete
- Metric (cm/m) ↔ imperial (ft/in) toggle
- Smart hints driven by ARCore tracking state
- Checks ARCore support and camera permission up front, with a clear message instead of a crash

## Tech stack

| Layer | Technology |
|---|---|
| Language | TypeScript (strict) |
| App framework | React 19 + React Native 0.88 |
| Toolchain | Expo SDK 58 (Continuous Native Generation, config plugins) |
| AR engine | [ViroReact](https://github.com/ReactVision/viro) `@reactvision/react-viro` 3.5 (declarative 3D/AR for React Native) |
| AR platform | Google ARCore (motion tracking, plane detection, Depth API) |
| Storage | `@react-native-async-storage/async-storage` |
| Resilience | `react-error-boundary` |
| Layout | `react-native-safe-area-context` |
| Build | Gradle, JDK 17, Android SDK 37, NDK 27 |

## How a measurement works

```mermaid
flowchart LR
    A[Camera + IMU] --> B[ARCore tracking<br/>SLAM / VIO]
    B --> C[Plane detection<br/>+ Depth API]
    C --> D[Hit test from screen center<br/>every frame]
    D --> E{"Pick best hit<br/>plane → depth → feature point"}
    E --> F[Reticle position<br/>world coordinates, metres]
    F -->|tap +| G[Point A, Point B]
    G --> H["Euclidean distance<br/>√(dx² + dy² + dz²)"]
    H --> I[3D line + label<br/>and save to room]
```

1. Every frame, the AR scene asks ARCore what lies under the screen center (`onCameraARHitTest`).
2. It picks the most reliable result: a known plane first, then a depth point, then an estimated plane, then a raw feature point.
3. The reticle is redrawn only when it moves more than 3 mm, which avoids re-rendering the scene on every frame.
4. Tapping **+** takes the frames from the half-second *before* the tap (the tap itself shakes the phone), keeps plane hits if there are enough, and uses the per-axis median as the point. If those frames spread more than 1 cm, the aim was still moving and the tap is refused with a hint.
5. Each point gets an error estimate from its spread and its distance from the camera; the length adds a small scale term. Together they give the ± shown on screen.
6. With two points, the distance With two points, the distance is computed in metres and formatted for the chosen unit.

## Project structure

```
App.tsx                      Root: tabs, unit state, error boundary
src/
  ar/
    MeasureScene.tsx         The AR scene: hit testing, reticle, points, line, label
    MeasureSceneContext.ts   Typed bridge between React UI and the AR scene
  components/
    ArGate.tsx               Checks ARCore support + camera permission first
    MeasureScreen.tsx        AR view + overlay (hints, +, Undo, Save, Check)
    KeyboardSheet.tsx        Bottom sheet that stays above the keyboard
    SaveSheet.tsx            Label + room picker
    CheckSheet.tsx           Pick a reference object, see past checks
    CheckResult.tsx          App vs real size, error and verdict
    RoomsScreen.tsx          Saved measurements by room
    TabBar.tsx, ErrorScreen.tsx
  hooks/
    useRooms.ts              Reducer + AsyncStorage persistence
    useAccuracyChecks.ts     Stored accuracy-check results
    useMeasureSession.ts     Points, capture problems and check mode
    useKeyboardHeight.ts     Keyboard height for edge-to-edge Android
    useArReady.ts            AR support / permission state machine
  utils/                     Steady-point filter, error estimate, check summary, geometry, formatting
```

**Design note:** ViroReact's types declare scene components as taking no props, so instead of its untyped `viroAppProps`, the scene reads its state from a React context. That keeps the whole AR ↔ UI boundary fully typed.

## Getting started

**You need:** Node 22+, JDK 17, Android SDK (platform 37, build-tools 37, NDK 27), and an [ARCore-supported Android phone](https://developers.google.com/ar/devices).

```bash
git clone https://github.com/Yasas770/ar-measure.git
cd ar-measure
npm install
```

Run on a phone connected over USB with USB debugging enabled:

```bash
npx expo run:android
```

Build a standalone APK that runs without the dev server:

```bash
npx expo prebuild --platform android
cd android && ./gradlew assembleRelease
```

The APK is written to `android/app/build/outputs/apk/release/app-release.apk`.

> **Emulator on Apple Silicon:** ARCore only works on an **API 31 (Android 12)** Google Play arm64 image with the back camera set to `virtualscene`. Newer emulator images number the camera `10`, and ARCore fails to start. Install *Google Play Services for AR* from the [ARCore SDK releases](https://github.com/google-ar/arcore-android-sdk/releases).

## Accuracy: honest status

Phones without a LiDAR sensor estimate depth from camera motion, so AR measurements are **approximate**. In real-device testing (moto g84 5G), a laptop roughly 30–35 cm wide measured as **38 cm**. The likely causes are known:

- Points placed **on edges** can slip onto the surface behind the object.
- **Tracking drift** between placing the first and second point.

Since then, each point is filtered over several frames, detected surfaces are preferred, and every reading carries a ± estimate. The new **Check accuracy** mode exists to measure the real error on real phones instead of guessing it; results will be published here once collected.

**Tips for now:** hold the phone 30–50 cm from the object, let it see some texture for a few seconds first, and place points just *inside* the edges.

## Roadmap

- [x] Median-filter each point over the steady frames before the tap
- [x] Prefer plane hits when there are enough of them
- [ ] Anchor points to ARCore anchors so they follow map corrections
- [ ] Enable **+** only once tracking has been stable for a moment
- [x] Show uncertainty per reading (e.g. `31.2 cm ±0.8 cm`)
- [x] **Check accuracy mode:** measure an A4 sheet (29.7 cm), bank card (8.56 cm) or a taped length and report the error %
- [ ] Per-phone calibration from check results, if a steady bias shows up
- [ ] Bluetooth laser distance meter support (Bosch GLM, Leica DISTO) for millimetre readings
- [ ] In-app measuring tips
- [ ] Multi-segment measurements (room perimeter, area)

## Privacy

- No network calls, analytics or accounts.
- Measurements are stored only on the device (AsyncStorage).
- ViroReact's anonymous usage ping is **disabled** in `app.json` (`"telemetry": false`).
- The camera is used only for live AR. No images are saved.

## Author

Built by **[Yasas770](https://github.com/Yasas770)**, a full-stack developer who works mainly with React and TypeScript. This project explores how **AR and AI-assisted engineering** together can take an everyday task from idea to a working app on a real phone.

## License

[MIT](LICENSE)
