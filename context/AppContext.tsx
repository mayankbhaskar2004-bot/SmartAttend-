'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

// --- Types ---
export type Role = 'professor' | 'student';

export interface User {
    id: string;
    name: string;
    email: string;
    role: Role;
    rollNumber?: string; // Only for students
}

export interface Subject {
    id: string;
    name: string;
    semester: string;
    professorId: string;
    credits?: number;
}

export interface ClassSession {
    id: string;
    subjectId: string;
    date: string; // YYYY-MM-DD
    startTime: string; // HH:mm
    endTime: string; // HH:mm
    location: string;
    status: 'scheduled' | 'completed' | 'cancelled';
    day: string; // Monday, etc.
    coordinates?: { lat: number; lng: number };
}

export interface AttendanceRecord {
    classId: string;
    studentRoll: string;
    status: 'present' | 'absent';
}

export interface StudentSubject {
    studentId: string;
    subjectId: string;
}

interface AppContextType {
    user: User | null;
    subjects: Subject[];
    classes: ClassSession[];
    attendance: AttendanceRecord[];
    joinedSubjects: StudentSubject[];

    // Auth
    login: (email: string, role: Role, name: string, rollNumber?: string) => void;
    logout: () => void;

    // Professor Actions
    addSubject: (name: string, semester: string, credits: number, initialSchedules?: { day: string, startTime: string, endTime: string, location: string }[]) => string;
    updateSubject: (id: string, updates: Partial<Subject>) => void;
    deleteSubject: (id: string) => void;
    addClassSession: (subjectId: string, day: string, timeStart: string, timeEnd: string, location: string, coordinates?: { lat: number, lng: number }) => void;
    cancelClass: (classId: string) => void;

    // Student Actions
    joinSubject: (subjectCode: string) => boolean; // Returns success
    getStudentAttendance: (subjectId: string) => { present: number; total: number; history: { date: string; status: 'present' | 'absent' }[] };
    markAttendance: (classId: string, studentRoll: string, status?: 'present' | 'absent') => boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// --- Mock Data ---
// Start with empty arrays to ensure clean slate for new users
// In a real app, this would come from a backend.

// --- Provider ---
export function AppContextProvider({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);

    // Initialize state from localStorage or empty
    const [subjects, setSubjects] = useState<Subject[]>([]);
    const [classes, setClasses] = useState<ClassSession[]>([]);
    const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
    const [joinedSubjects, setJoinedSubjects] = useState<StudentSubject[]>([]);

    // 1. Load User
    useEffect(() => {
        const storedUser = localStorage.getItem('smart_attend_user');
        if (storedUser) setUser(JSON.parse(storedUser));
    }, []);

    // 2. Load Data (Simulating persistence)
    useEffect(() => {
        const load = (key: string, setter: any) => {
            const data = localStorage.getItem(`smart_attend_${key}`);
            if (data) setter(JSON.parse(data));
        };
        load('subjects', setSubjects);
        load('classes', setClasses);
        load('attendance', setAttendance);
        load('joined_subjects', setJoinedSubjects);
    }, []);

    // 3. Save Data on Change
    useEffect(() => localStorage.setItem('smart_attend_subjects', JSON.stringify(subjects)), [subjects]);
    useEffect(() => localStorage.setItem('smart_attend_classes', JSON.stringify(classes)), [classes]);
    useEffect(() => localStorage.setItem('smart_attend_attendance', JSON.stringify(attendance)), [attendance]);
    useEffect(() => localStorage.setItem('smart_attend_joined_subjects', JSON.stringify(joinedSubjects)), [joinedSubjects]);

    const login = (email: string, role: Role, name: string, rollNumber?: string) => {
        const newUser: User = {
            id: role === 'professor' ? (email.includes('admin') ? 'prof_1' : `prof_${Date.now()}`) : `stud_${Date.now()}`,
            // Simple hack: if email has 'admin', give fixed ID to simulate resuming session, else new ID
            // But user wants "clean slate if coming for first time". 
            // Actually, if we use random ID every time, previous data won't map unless we persist User ID across sessions.
            // The User is already persisted in 'smart_attend_user'.
            name,
            email,
            role,
            rollNumber
        };

        // If logging in as a NEW user (not in storage), we effectively get a clean view because filter by ID won't match old subjects.
        // But we need to ensure the ID is consistent if it's the SAME "person" logging in again.
        // For this prototype, I will trust the storedUser logic above to keep ID.
        // If they logout, storedUser is cleared.
        // If they sign in again with SAME email, should they see old data? 
        // The request says: "Once a class is added, it should remain in the professor's account even if professor logout".
        // This implies data persistence keyed by Email or fixed ID.

        // Let's rely on Email to generate/retrieve distinct ID, or just use Email as ID for simplicity in this no-backend prototype.
        // But I'll stick to a simple deterministic ID based on email hash or just email itself for now to ensure persistence.
        newUser.id = email;

        setUser(newUser);
        localStorage.setItem('smart_attend_user', JSON.stringify(newUser));

        if (role === 'professor') {
            router.push('/professor/dashboard');
        } else {
            router.push('/student/dashboard');
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('smart_attend_user');
        router.push('/');
    };

    // ... (rest of functions like addSubject, etc.)
    // Helper to generate classes for a semester
    const generateSemesterClasses = (subjectId: string, semester: string, day: string, startTime: string, endTime: string, location: string, coordinates?: { lat: number, lng: number }): ClassSession[] => {
        const year = 2026;
        let startDate = new Date(year, 0, 1);
        let endDate = new Date(year, 5, 30);

        const sem = semester.toLowerCase();
        if (sem.includes('autumn')) {
            startDate = new Date(year, 6, 1); // July 1st
            endDate = new Date(year, 11, 31); // Dec 31st
        }

        const newClasses: ClassSession[] = [];
        const dayMap: { [key: string]: number } = {
            'Sunday': 0, 'Monday': 1, 'Tuesday': 2, 'Wednesday': 3, 'Thursday': 4, 'Friday': 5, 'Saturday': 6
        };
        const targetDay = dayMap[day];

        if (targetDay === undefined) return [];

        let current = new Date(startDate);
        while (current <= endDate) {
            if (current.getDay() === targetDay) {
                const dateStr = current.toISOString().split('T')[0];
                newClasses.push({
                    id: `cls_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`, // Ensure unique ID
                    subjectId,
                    date: dateStr,
                    startTime,
                    endTime,
                    location,
                    status: 'scheduled',
                    day,
                    coordinates
                });
            }
            current.setDate(current.getDate() + 1);
        }
        return newClasses;
    };

    const addSubject = (name: string, semester: string, credits: number, initialSchedules?: { day: string, startTime: string, endTime: string, location: string }[]) => {
        const id = `sub_${Date.now()}`;
        const newSubject: Subject = {
            id,
            name,
            semester,
            professorId: user?.id || '',
            credits
        };

        let initialClasses: ClassSession[] = [];
        if (initialSchedules && initialSchedules.length > 0) {
            initialSchedules.forEach(sch => {
                const classes = generateSemesterClasses(id, semester, sch.day, sch.startTime, sch.endTime, sch.location);
                initialClasses = [...initialClasses, ...classes];
            });
        }

        setSubjects(prev => [...prev, newSubject]);
        if (initialClasses.length > 0) {
            setClasses(prev => [...prev, ...initialClasses]);
        }
        return id;
    };

    const updateSubject = (id: string, updates: Partial<Subject>) => {
        setSubjects(prev => prev.map(sub => sub.id === id ? { ...sub, ...updates } : sub));
    };

    const deleteSubject = (id: string) => {
        setSubjects(prev => prev.filter(sub => sub.id !== id));
        // Also cleanup classes or other related data if needed
    };

    const addClassSession = (subjectId: string, day: string, timeStart: string, timeEnd: string, location: string, coordinates?: { lat: number, lng: number }) => {
        const subject = subjects.find(s => s.id === subjectId);
        if (!subject) return;

        const newClasses = generateSemesterClasses(subjectId, subject.semester, day, timeStart, timeEnd, location, coordinates); // Pass coords
        setClasses(prev => [...prev, ...newClasses]);
    };

    const cancelClass = (classId: string) => {
        setClasses(classes.map(c => c.id === classId ? { ...c, status: 'cancelled' } : c));
    };

    const joinSubject = (subjectCode: string) => {
        // Mock logic: subjectCode is just ID
        const subject = subjects.find(s => s.id === subjectCode);
        if (!subject) return false;

        // Check if already joined
        if (joinedSubjects.some(j => j.studentId === user?.id && j.subjectId === subjectCode)) return true;

        setJoinedSubjects([...joinedSubjects, { studentId: user?.id || 'stud_1', subjectId: subjectCode }]);
        return true;
    };

    const getStudentAttendance = (subjectId: string) => {
        const subjectClasses = classes.filter(c => c.subjectId === subjectId && c.status === 'completed');
        const myAttendance = attendance.filter(a => subjectClasses.some(c => c.id === a.classId) && a.studentRoll === user?.rollNumber);

        const present = myAttendance.filter(a => a.status === 'present').length;

        const history = subjectClasses.map(c => {
            const record = myAttendance.find(a => a.classId === c.id);
            return {
                date: c.date,
                status: record ? record.status : 'absent' // Default to absent if no record found
            };
        });

        return {
            present,
            total: subjectClasses.length,
            history
        };
    };

    const markAttendance = (classId: string, studentRoll: string, status: 'present' | 'absent' = 'present') => {
        // Check if already marked
        const existingIndex = attendance.findIndex(a => a.classId === classId && a.studentRoll === studentRoll);

        if (existingIndex >= 0) {
            // If already exists, update status if different
            if (attendance[existingIndex].status !== status) {
                const newAttendance = [...attendance];
                newAttendance[existingIndex] = { ...newAttendance[existingIndex], status };
                setAttendance(newAttendance);
                return true;
            }
            return false;
        }

        const newRecord: AttendanceRecord = {
            classId,
            studentRoll,
            status
        };
        setAttendance(prev => [...prev, newRecord]);
        return true;
    };

    return (
        <AppContext.Provider value={{
            user,
            subjects,
            classes,
            attendance,
            joinedSubjects,
            login,
            logout,
            addSubject,
            updateSubject,
            deleteSubject,
            addClassSession,
            cancelClass,
            joinSubject,
            getStudentAttendance,
            markAttendance
        }}>
            {children}
        </AppContext.Provider>
    );
}

export function useAppContext() {
    const context = useContext(AppContext);
    if (context === undefined) {
        throw new Error('useAppContext must be used within an AppContextProvider');
    }
    return context;
}
