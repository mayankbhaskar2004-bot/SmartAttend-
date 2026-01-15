import { useState, useEffect, useRef } from 'react';
import * as Location from 'expo-location';
import { useAppContext } from '../context/AppContext';
import { getDistance } from 'geolib';

// 6 minutes * 60 seconds / 30 seconds interval = 12 checks
const CONSECUTIVE_FAIL_THRESHOLD = 12;
const PROXIMITY_RADIUS_METERS = 200;
const CHECK_INTERVAL_MS = 30000; // 30 seconds

export function useLocationMonitor() {
    const { classes, user, markAttendance } = useAppContext();
    const [isMonitoring, setIsMonitoring] = useState(false);
    const [currentStatus, setCurrentStatus] = useState<'Present' | 'Absent' | 'Checking' | 'Idle'>('Idle');
    const [debugInfo, setDebugInfo] = useState('');

    // Refs to keep track of state inside interval without stale closures
    const outsideCounterRef = useRef(0);
    const activeClassRef = useRef<any>(null);

    useEffect(() => {
        if (!user || user.role !== 'student') return;

        console.log("Starting Location Monitor...");

        const checkLocation = async () => {
            try {
                // 1. Find if there is an active class RIGHT NOW
                const now = new Date();
                const currentTimeStr = now.toTimeString().slice(0, 5); // HH:mm
                const todayStr = now.toISOString().split('T')[0]; // YYYY-MM-DD

                // Mock logic for demo if needed, but here's the real logic:
                // Match date and time window
                const activeClass = classes.find(c => {
                    return c.date === todayStr &&
                        currentTimeStr >= c.startTime &&
                        currentTimeStr < c.endTime &&
                        c.status !== 'cancelled';
                });

                if (!activeClass) {
                    setIsMonitoring(false);
                    setCurrentStatus('Idle');
                    setDebugInfo('No active class');
                    activeClassRef.current = null;
                    return;
                }

                // If class changed (or just started), reset counter? 
                // Simple logic: if ID changes, reset.
                if (activeClassRef.current?.id !== activeClass.id) {
                    outsideCounterRef.current = 0;
                    activeClassRef.current = activeClass;
                    setCurrentStatus('Checking');
                }

                setIsMonitoring(true);

                // 2. Check Permissions & Location
                const { status } = await Location.getForegroundPermissionsAsync();
                if (status !== 'granted') {
                    setCurrentStatus('Absent'); // No permission = Absent
                    setDebugInfo('Permission denied');
                    return;
                }

                const location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
                const { latitude, longitude } = location.coords;

                // 3. Calculate Distance
                // If class has no coords, we can't check. Assume present or ignore?
                if (!activeClass.coordinates) {
                    setDebugInfo('Class has no location set');
                    return;
                }

                const dist = getDistance(
                    { latitude, longitude },
                    { latitude: activeClass.coordinates.lat, longitude: activeClass.coordinates.lng }
                );

                setDebugInfo(`Dist: ${dist}m | Class: ${activeClass.subjectId}`);

                // 4. Update Status Logic
                if (dist > PROXIMITY_RADIUS_METERS) {
                    outsideCounterRef.current += 1;

                    if (outsideCounterRef.current >= CONSECUTIVE_FAIL_THRESHOLD) {
                        // Mark Absent
                        setCurrentStatus('Absent');
                        if (user.rollNumber) {
                            markAttendance(activeClass.id, user.rollNumber, 'absent');
                        }
                    } else {
                        // Still in warning zone, but show what? 
                        // Maybe keep showing "Present" until confirmed Absent? 
                        // Or show "Warning"? Let's stick to "Present" until threshold hit to avoid panic.
                        // Or "Checking..."
                    }
                } else {
                    // Inside radius
                    outsideCounterRef.current = 0; // Reset counter
                    setCurrentStatus('Present');
                    if (user.rollNumber) {
                        markAttendance(activeClass.id, user.rollNumber, 'present');
                    }
                }

            } catch (err) {
                console.error("Location Monitor Error:", err);
                setDebugInfo('Error checking location');
            }
        };

        // Initial check
        checkLocation();

        // Interval
        const intervalId = setInterval(checkLocation, CHECK_INTERVAL_MS);

        return () => clearInterval(intervalId);
    }, [classes, user]); // Re-create if classes update (e.g. new sync)

    return { isMonitoring, currentStatus, debugInfo };
}
