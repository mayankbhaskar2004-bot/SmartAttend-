import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAppContext } from '../context/AppContext';
import { View, ActivityIndicator } from 'react-native';

// Screens
import LoginScreen from '../screens/LoginScreen';
import ProfessorDashboard from '../screens/professor/ProfessorDashboard';
import StudentDashboard from '../screens/student/StudentDashboard';
import AddSubjectScreen from '../screens/professor/AddSubjectScreen';
import SubjectDetailsScreen from '../screens/professor/SubjectDetailsScreen';
import StudentSubjectDetailsScreen from '../screens/student/StudentSubjectDetailsScreen';

const Stack = createNativeStackNavigator();

function AuthStack() {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Login" component={LoginScreen} />
        </Stack.Navigator>
    );
}

function ProfessorStack() {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="ProfessorDashboard" component={ProfessorDashboard} />
            <Stack.Screen name="AddSubject" component={AddSubjectScreen} />
            <Stack.Screen name="SubjectDetails" component={SubjectDetailsScreen} />
        </Stack.Navigator>
    );
}

function StudentStack() {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="StudentDashboard" component={StudentDashboard} />
            <Stack.Screen name="StudentSubjectDetails" component={StudentSubjectDetailsScreen} />
        </Stack.Navigator>
    );
}

export default function AppNavigator() {
    const { isAuthenticated, user, isLoading } = useAppContext();

    if (isLoading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color="#6366F1" />
            </View>
        );
    }

    return (
        <NavigationContainer>
            {!isAuthenticated ? (
                <AuthStack />
            ) : user?.role === 'professor' ? (
                <ProfessorStack />
            ) : (
                <StudentStack />
            )}
        </NavigationContainer>
    );
}
