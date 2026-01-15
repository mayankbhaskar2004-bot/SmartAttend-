import React, { useEffect } from 'react';
import './global.css';
// import { ActionSheetProvider } from '@expo/react-native-action-sheet';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppContextProvider } from './src/context/AppContext';
import AppNavigator from './src/navigation/AppNavigator';
import { registerBackgroundTask } from './src/services/BackgroundTasks';
import * as Notifications from 'expo-notifications';
import * as Location from 'expo-location';

// Note: ActionSheetProvider is optional but good for modals if we add them later. 
// I haven't installed it, so I will remove it for now to avoid errors.

export default function App() {
    useEffect(() => {
        const init = async () => {
            // Request Permissions
            await Notifications.requestPermissionsAsync();
            await Location.requestForegroundPermissionsAsync(); // Background location might be needed for robust tracking but for this check foreground is mostly okay if app is background fetched

            await registerBackgroundTask();
        };
        init();
    }, []);

    return (
        <SafeAreaProvider>
            <AppContextProvider>
                <AppNavigator />
            </AppContextProvider>
        </SafeAreaProvider>
    );
}
