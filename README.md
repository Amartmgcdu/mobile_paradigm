# Mobile Paradigm App

## Project Description

Mobile Paradigm App is a React Native Expo application for IT Support issue reporting. It allows users to log in, report IT issues with automatic location tracking, and view a list of issues. The app is designed for quick reporting and easy management of IT support requests.


## Installation Steps

Follow these steps to set up and run the app:

1. **Clone the repository** (if you haven't already):
   ```bash
   git clone <repository-url>
   cd mobile_paradigm
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the Expo development server:**
   ```bash
   expo start
   ```

4. **Run the app:**
   - Use the Expo Go app on your mobile device to scan the QR code, or
   - Run on an emulator/simulator as prompted by Expo.

5. **(Optional) Run tests:**
   ```bash
   npm test
   ```

## Running on Android Emulator (Android Studio)

To run the app on an Android emulator using Android Studio:

1. **Install Android Studio**
   - Download and install Android Studio from [developer.android.com/studio](https://developer.android.com/studio).

2. **Set up an Android Virtual Device (AVD):**
   - Open Android Studio and go to **Tools > Device Manager**.
   - Click **Create Device** and select a device model (e.g., Pixel 4).
   - Choose a system image (preferably a recent version with Google APIs) and finish setup.
   - Start the emulator from the Device Manager.

3. **Ensure Android SDK is installed:**
   - In Android Studio, go to **Preferences > Appearance & Behavior > System Settings > Android SDK** and make sure the SDK is installed.

4. **Run the app on the emulator:**
   - With the emulator running, in your project directory, start Expo:
     ```bash
     expo start
     ```
   - In the Expo Dev Tools (browser window that opens), click **Run on Android device/emulator**.
   - The app will build and launch in the running emulator.

**Note:** Make sure your emulator is running before you select "Run on Android device/emulator" in Expo.

## App Structure

```
├── App.js                 # Main app with navigation setup
├── screens/
│   ├── LoginScreen.js     # Login with role selection
│   ├── ITSupportScreen.js # Main dashboard
│   ├── ListScreen.js      # FlatList with issues
│   └── ReportScreen.js    # Issue reporting with location
├── __tests__/
│   └── App.test.js        # Jest tests
├── package.json           # Dependencies and scripts
└── app.json               # Expo configuration
```