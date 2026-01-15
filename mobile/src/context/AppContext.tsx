import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// --- Types ---
export type Role = 'professor' | 'student';

export interface User {
    id: string;
    name: string;
    email: string;
    role: Role;
    rollNumber?: string;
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
    day: string;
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
    isAuthenticated: boolean;
    isLoading: boolean;

    login: (email: string, role: Role, name: string, rollNumber?: string) => Promise<boolean>;
    logout: () => Promise<void>;

    addSubject: (name: string, semester: string, credits: number, initialSchedules?: { day: string, startTime: string, endTime: string, location: string }[]) => Promise<string>;
    updateSubject: (id: string, updates: Partial<Subject>) => Promise<void>;
    deleteSubject: (id: string) => Promise<void>;
    addClassSession: (subjectId: string, day: string, timeStart: string, timeEnd: string, location: string) => Promise<void>;
    cancelClass: (classId: string) => Promise<void>;
    joinSubject: (subjectCode: string) => Promise<boolean>;
    markAttendance: (classId: string, studentRoll: string) => Promise<boolean>;
    getStudentAttendance: (subjectId: string) => { present: number; total: number; history: { date: string; status: 'present' | 'absent' }[] };
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppContextProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    const [subjects, setSubjects] = useState<Subject[]>([]);
    const [classes, setClasses] = useState<ClassSession[]>([]);
    const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
    const [joinedSubjects, setJoinedSubjects] = useState<StudentSubject[]>([]);

    // Load Data
    useEffect(() => {
        const loadData = async () => {
            try {
                const storedUser = await AsyncStorage.getItem('smart_attend_user');
                if (storedUser) {
                    setUser(JSON.parse(storedUser));
                    setIsAuthenticated(true);
                }

                const load = async (key: string, setter: any) => {
                    const data = await AsyncStorage.getItem(`smart_attend_${key}`);
                    if (data) setter(JSON.parse(data));
                };

                await Promise.all([
                    load('subjects', setSubjects),
                    load('classes', setClasses),
                    load('attendance', setAttendance),
                    load('joined_subjects', setJoinedSubjects)
                ]);
            } catch (e) {
                console.error("Failed to load data", e);
            } finally {
                setIsLoading(false);
            }
        };
        loadData();
    }, []);

    // Persistence Helpers
    const save = async (key: string, data: any) => {
        try {
            await AsyncStorage.setItem(`smart_attend_${key}`, JSON.stringify(data));
        } catch (e) {
            console.error(`Failed to save ${key}`, e);
        }
    };

    useEffect(() => { save('subjects', subjects); }, [subjects]);
    useEffect(() => { save('classes', classes); }, [classes]);
    useEffect(() => { save('attendance', attendance); }, [attendance]);
    useEffect(() => { save('joined_subjects', joinedSubjects); }, [joinedSubjects]);

    const login = async (email: string, role: Role, name: string, rollNumber?: string) => {
        const newUser: User = {
            id: email, // Simple ID
            name,
            email,
            role,
            rollNumber
        };
        setUser(newUser);
        setIsAuthenticated(true);
        await AsyncStorage.setItem('smart_attend_user', JSON.stringify(newUser));
        return true;
    };

    const logout = async () => {
        setUser(null);
        setIsAuthenticated(false);
        await AsyncStorage.removeItem('smart_attend_user');
    };

    const generateSemesterClasses = (subjectId: string, semester: string, day: string, startTime: string, endTime: string, location: string): ClassSession[] => {
        const year = 2026;
        let startDate = new Date(year, 0, 1);
        let endDate = new Date(year, 5, 30);

        const sem = semester.toLowerCase();
        if (sem.includes('autumn')) {
            startDate = new Date(year, 6, 1);
            endDate = new Date(year, 11, 31);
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
                    id: `cls_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                    subjectId,
                    date: dateStr,
                    startTime,
                    endTime,
                    location,
                    status: 'scheduled',
                    day
                });
            }
            current.setDate(current.getDate() + 1);
        }
        return newClasses;
    };

    const addSubject = async (name: string, semester: string, credits: number, initialSchedules?: { day: string, startTime: string, endTime: string, location: string }[]) => {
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

    const updateSubject = async (id: string, updates: Partial<Subject>) => {
        setSubjects(prev => prev.map(sub => sub.id === id ? { ...sub, ...updates } : sub));
    };

    const deleteSubject = async (id: string) => {
        setSubjects(prev => prev.filter(sub => sub.id !== id));
    };

    const addClassSession = async (subjectId: string, day: string, timeStart: string, timeEnd: string, location: string) => {
        const subject = subjects.find(s => s.id === subjectId);
        if (!subject) return;

        const newClasses = generateSemesterClasses(subjectId, subject.semester, day, timeStart, timeEnd, location);
        setClasses(prev => [...prev, ...newClasses]);
    };

    const cancelClass = async (classId: string) => {
        setClasses(prev => prev.map(c => c.id === classId ? { ...c, status: 'cancelled' } : c));
    };

    const joinSubject = async (subjectCode: string) => {
        const subject = subjects.find(s => s.id === subjectCode);
        if (!subject) return false;
        if (joinedSubjects.some(j => j.studentId === user?.id && j.subjectId === subjectCode)) return true;

        setJoinedSubjects(prev => [...prev, { studentId: user?.id || '', subjectId: subjectCode }]);
        return true;
    };

    const markAttendance = async (classId: string, studentRoll: string) => {
        if (attendance.some(a => a.classId === classId && a.studentRoll === studentRoll)) return false;

        const newRecord: AttendanceRecord = {
            classId,
            studentRoll,
            status: 'present'
        };
        setAttendance(prev => [...prev, newRecord]);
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
                status: record ? record.status : 'absent' as 'present' | 'absent'
            };
        });

        return { present, total: subjectClasses.length, history };
    };

    return (
        <AppContext.Provider value={{
            user, subjects, classes, attendance, joinedSubjects, isAuthenticated, isLoading,
            login, logout, addSubject, updateSubject, deleteSubject,
            addClassSession, cancelClass, joinSubject, markAttendance, getStudentAttendance
        }}>
            {children}
        </AppContext.Provider>
    );
}

export function useAppContext() {
    const context = useContext(AppContext);
    if (!context) throw new Error('useAppContext must be used within AppContextProvider');
    return context;
}
