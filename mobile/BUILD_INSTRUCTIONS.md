# Building the SmartAttend Android App

This project is set up as a **React Native (Expo)** application in the `mobile/` directory.

## Prerequisites

1.  **Node.js** installed.
2.  **Expo CLI**: Install globally via `npm install -g expo-cli`.
3.  **EAS CLI**: Install globally via `npm install -g eas-cli` (Required for building APKs).
4.  **Expo Account**: Sign up at [expo.dev](https://expo.dev) and login via `eas login`.

## Running Locally (Emulator)

1.  Navigate to the mobile directory:
    ```bash
    cd mobile
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the app:
    ```bash
    npx expo start
    ```
4.  Press `a` to open in Android Emulator (Must have Android Studio installed and emulator running).

## Building the APK (for Play Store or Sideloading)

To generate an `.apk` (for direct install) or `.aab` (for Play Store):

1.  **Configure EAS**:
    ```bash
    eas build:configure
    ```
    Select `Android` when prompted.

2.  **Modify `eas.json`**:
    Ensure your `eas.json` has a `preview` or `production` profile.
    Example for direct APK:
    ```json
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    }
    ```

3.  **Run the Build**:
    ```bash
    eas build -p android --profile preview
    ```
    This will upload your code to Expo's build servers and generate a downloadable `.apk` link.

## Important Notes

*   **API URL**: The app is currently configured to look for the backend at `http://10.0.2.2:3000` (Android Emulator loopback).
    *   If you build the APK and run it on a real phone, **this will fail** because the phone cannot reach your localhost.
    *   **Solution**: You MUST deploy the Next.js backend (the `root` folder of this project) to a public URL (like Vercel) and update `API_URL` in `src/screens/LoginScreen.tsx` before building the APK.

*   **NativeWind**: The project uses NativeWind v4 for styling. Ensure `metro.config.js` and `global.css` are preserved.
