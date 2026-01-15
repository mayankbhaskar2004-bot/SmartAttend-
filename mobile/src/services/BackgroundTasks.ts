import * as TaskManager from 'expo-task-manager';
import * as BackgroundFetch from 'expo-background-fetch';
import * as Notifications from 'expo-notifications';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';

const TASK_NAME = 'CHECK_UPCOMING_CLASSES';

// Configure Notifications Handler
Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
    } as Notifications.NotificationBehavior),
});

TaskManager.defineTask(TASK_NAME, async () => {
    try {
        const now = new Date();
        // Look ahead 30 minutes (give or take 10 mins window to catch it)
        const targetTime = new Date(now.getTime() + 30 * 60000);

        // 1. Get Data
        const classesStr = await AsyncStorage.getItem('smart_attend_classes');
        const subjectsStr = await AsyncStorage.getItem('smart_attend_subjects');

        if (!classesStr || !subjectsStr) return BackgroundFetch.BackgroundFetchResult.NoData;

        const classes = JSON.parse(classesStr);
        const subjects = JSON.parse(subjectsStr);

        // 2. Filter Upcoming Classes
        // Logic: Same day, time within window
        const upcomingClasses = classes.filter((cls: any) => {
            if (cls.status !== 'scheduled') return false;

            // Reconstruct Class Date/Time
            // cls.date is YYYY-MM-DD
            // cls.startTime is HH:mm
            const classDateTimeStr = `${cls.date}T${cls.startTime}:00`;
            const classDate = new Date(classDateTimeStr);

            // Check if valid date
            if (isNaN(classDate.getTime())) return false;

            // Check if class is roughly 30 mins from now (e.g., between 20 and 40 mins)
            const diffMs = classDate.getTime() - now.getTime();
            const diffMins = diffMs / 60000;

            return diffMins >= 20 && diffMins <= 40;
        });

        if (upcomingClasses.length === 0) {
            return BackgroundFetch.BackgroundFetchResult.NoData;
        }

        // 3. Check Location Status
        const isLocationEnabled = await Location.hasServicesEnabledAsync();

        // 4. Send Notification for each class
        for (const cls of upcomingClasses) {
            const subject = subjects.find((s: any) => s.id === cls.subjectId);
            const subjectName = subject ? subject.name : 'Class';

            let body = `The class is about to begin in half an hour. Plz make sure that location sharing remains on throughout the class.`;
            let title = `Upcoming: ${subjectName}`;

            if (isLocationEnabled) {
                title = "Your location sharing is ON ✅";
            } else {
                title = "Your location sharing is OFF ⚠️";
                body = "Switch it on immediately! " + body;
            }

            await Notifications.scheduleNotificationAsync({
                content: {
                    title,
                    body,
                    data: { classId: cls.id },
                },
                trigger: null, // Immediate
            });
        }

        return BackgroundFetch.BackgroundFetchResult.NewData;
    } catch (error) {
        console.error("Background Task Error:", error);
        return BackgroundFetch.BackgroundFetchResult.Failed;
    }
});

export async function registerBackgroundTask() {
    try {
        const isRegistered = await TaskManager.isTaskRegisteredAsync(TASK_NAME);
        if (!isRegistered) {
            await BackgroundFetch.registerTaskAsync(TASK_NAME, {
                minimumInterval: 15 * 60, // 15 minutes
                stopOnTerminate: false,
                startOnBoot: true,
            });
            console.log("Background Task Registered");
        }
    } catch (err) {
        console.error("Task Register Failed:", err);
    }
}
