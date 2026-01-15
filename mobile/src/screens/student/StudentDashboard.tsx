import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useAppContext } from '../../context/AppContext';
import { LinearGradient } from 'expo-linear-gradient';
import { ChevronRight, Percent, MapPin, CheckCircle, XCircle, AlertCircle } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { useLocationMonitor } from '../../components/LocationMonitor';

export default function StudentDashboard() {
    const { user, subjects, classes, joinedSubjects, getStudentAttendance, logout } = useAppContext();
    const navigation = useNavigation<any>();
    const { isMonitoring, currentStatus, debugInfo } = useLocationMonitor();

    // Find active class name for display
    const now = new Date();
    const currentTimeStr = now.toTimeString().slice(0, 5);
    const todayStr = now.toISOString().split('T')[0];

    const activeClass = classes.find(c =>
        c.date === todayStr &&
        currentTimeStr >= c.startTime &&
        currentTimeStr < c.endTime &&
        c.status !== 'cancelled'
    );
    const activeSubject = activeClass ? subjects.find(s => s.id === activeClass.subjectId) : null;

    // Get subjects the student has joined
    const mySubjects = subjects.filter(sub => joinedSubjects.some(j => j.subjectId === sub.id && j.studentId === user?.id));

    // Calculate overall attendance (mock logic or real)
    let totalClasses = 0;
    let totalPresent = 0;

    mySubjects.forEach(sub => {
        const stats = getStudentAttendance(sub.id);
        totalClasses += stats.total;
        totalPresent += stats.present;
    });

    const overallPercentage = totalClasses > 0 ? Math.round((totalPresent / totalClasses) * 100) : 0;

    return (
        <View className="flex-1 bg-slate-50">
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View className="bg-white pb-6 rounded-b-[40px] shadow-sm z-10 pt-16 px-6">
                    <View className="flex-row justify-between items-start mb-6">
                        <View>
                            <Text className="text-slate-400 text-xs font-bold uppercase tracking-wide">Welcome Student,</Text>
                            <Text className="text-3xl font-bold text-slate-800 mt-1">{user?.name.split(' ')[0]}</Text>
                        </View>
                        <TouchableOpacity onPress={() => logout()} className="bg-slate-100 px-4 py-2 rounded-full">
                            <Text className="text-xs font-bold text-slate-500">LOGOUT</Text>
                        </TouchableOpacity>
                    </View>

                    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="overflow-visible">
                        <LinearGradient
                            colors={['#0EA5E9', '#0284c7']}
                            className="p-5 rounded-2xl w-40 mr-4 shadow-lg shadow-sky-200"
                        >
                            <Text className="text-4xl font-extrabold text-white">{overallPercentage}%</Text>
                            <Text className="text-white/80 text-xs font-bold uppercase mt-1">Avg Attendance</Text>
                        </LinearGradient>

                        <View className="bg-white p-5 rounded-2xl w-40 border border-slate-100 mr-4 shadow-sm">
                            <Text className="text-4xl font-extrabold text-slate-800">{mySubjects.length}</Text>
                            <Text className="text-slate-400 text-xs font-bold uppercase mt-1">Joined Subjects</Text>
                        </View>
                    </ScrollView>
                </View>

                {/* Content */}
                <View className="p-6">
                    {/* Live Class Status */}
                    {isMonitoring && activeSubject ? (
                        <View className={`p-5 rounded-2xl border shadow-sm mb-8 relative overflow-hidden ${currentStatus === 'Absent' ? 'bg-red-50 border-red-100' : 'bg-white border-indigo-100'}`}>
                            <View className={`absolute top-0 left-0 w-1.5 h-full ${currentStatus === 'Absent' ? 'bg-red-500' : 'bg-indigo-500'}`} />
                            <View className="flex-row justify-between items-center mb-4">
                                <Text className={`${currentStatus === 'Absent' ? 'text-red-600' : 'text-indigo-600'} font-bold uppercase tracking-wider text-xs`}>Live Class Now</Text>
                                <View className="bg-red-100 px-2 py-1 rounded-md animate-pulse">
                                    <Text className="text-red-600 text-[10px] font-bold">● LIVE</Text>
                                </View>
                            </View>

                            <Text className="text-lg font-bold text-slate-800 mb-4">{activeSubject.name}</Text>

                            <View className="space-y-3">
                                {/* Location Status */}
                                <View className="flex-row items-center justify-between bg-slate-50 p-3 rounded-xl border border-slate-100">
                                    <View className="flex-row items-center space-x-3">
                                        <View className={`w-8 h-8 rounded-full items-center justify-center ${currentStatus === 'Absent' ? 'bg-red-100' : 'bg-green-100'}`}>
                                            <MapPin size={16} color={currentStatus === 'Absent' ? '#ef4444' : '#16a34a'} />
                                        </View>
                                        <Text className="font-semibold text-slate-700">Location</Text>
                                    </View>
                                    <View className={`flex-row items-center space-x-1.5 px-3 py-1.5 rounded-lg ${currentStatus === 'Absent' ? 'bg-red-100' : 'bg-green-100'}`}>
                                        <View className={`w-2 h-2 rounded-full ${currentStatus === 'Absent' ? 'bg-red-600' : 'bg-green-600'}`} />
                                        <Text className={`${currentStatus === 'Absent' ? 'text-red-700' : 'text-green-700'} font-bold text-xs uppercase`}>
                                            {currentStatus === 'Absent' ? 'OUT OF RANGE' : 'SHARING'}
                                        </Text>
                                    </View>
                                </View>

                                {/* Attendance Status */}
                                <View className="flex-row items-center justify-between bg-slate-50 p-3 rounded-xl border border-slate-100">
                                    <View className="flex-row items-center space-x-3">
                                        <View className={`w-8 h-8 rounded-full items-center justify-center ${currentStatus === 'Absent' ? 'bg-red-100' : (currentStatus === 'Present' ? 'bg-indigo-100' : 'bg-amber-100')}`}>
                                            {currentStatus === 'Absent' ? <XCircle size={16} color="#ef4444" /> : (currentStatus === 'Present' ? <CheckCircle size={16} color="#4f46e5" /> : <AlertCircle size={16} color="#d97706" />)}
                                        </View>
                                        <Text className="font-semibold text-slate-700">Attendance</Text>
                                    </View>
                                    <View className={`flex-row items-center space-x-1.5 px-3 py-1.5 rounded-lg ${currentStatus === 'Absent' ? 'bg-red-100' : (currentStatus === 'Present' ? 'bg-indigo-100' : 'bg-amber-100')}`}>
                                        <View className={`w-2 h-2 rounded-full ${currentStatus === 'Absent' ? 'bg-red-600' : (currentStatus === 'Present' ? 'bg-indigo-600' : 'bg-amber-600')}`} />
                                        <Text className={`${currentStatus === 'Absent' ? 'text-red-700' : (currentStatus === 'Present' ? 'text-indigo-700' : 'text-amber-700')} font-bold text-xs uppercase`}>
                                            {currentStatus}
                                        </Text>
                                    </View>
                                </View>

                                <Text className="text-[10px] text-slate-400 text-center mt-1">{debugInfo}</Text>
                            </View>
                        </View>
                    ) : (
                        <View className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm mb-8 items-center justify-center min-h-[120px]">
                            <Text className="text-slate-400 font-medium text-center">No active classes right now.</Text>
                            <Text className="text-slate-300 text-xs mt-1">Relax and enjoy your free time!</Text>
                        </View>
                    )}

                    <Text className="text-xl font-bold text-slate-800 mb-4">Your Classes</Text>

                    <View className="space-y-4 pb-10">
                        {mySubjects.length === 0 ? (
                            <View className="bg-white p-10 rounded-3xl border-2 border-dashed border-slate-200 items-center">
                                <Text className="text-slate-500 font-medium">No subjects joined.</Text>
                                <Text className="text-xs text-slate-400 mt-1">Ask your professor for a code.</Text>
                            </View>
                        ) : (
                            mySubjects.map((subject, idx) => {
                                const stats = getStudentAttendance(subject.id);
                                const percentage = stats.total > 0 ? Math.round((stats.present / stats.total) * 100) : 0;
                                const colorClass = percentage >= 75 ? 'text-green-600' : (percentage >= 60 ? 'text-amber-500' : 'text-red-500');

                                return (
                                    <TouchableOpacity
                                        key={subject.id}
                                        activeOpacity={0.8}
                                        onPress={() => navigation.navigate('StudentSubjectDetails', { subjectId: subject.id })}
                                        className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex-row items-center mb-4"
                                    >
                                        <View className="w-1.5 h-10 bg-sky-500 rounded-full mr-4" />
                                        <View className="flex-1">
                                            <Text className="text-lg font-bold text-slate-800">{subject.name}</Text>
                                            <View className="flex-row items-center mt-1">
                                                <Percent size={12} color="#64748b" />
                                                <Text className={`text-xs font-bold ml-1 ${colorClass}`}>{percentage}% Attendance</Text>
                                            </View>
                                        </View>
                                        <View className="w-10 h-10 bg-slate-50 rounded-full items-center justify-center">
                                            <ChevronRight size={20} color="#94a3b8" />
                                        </View>
                                    </TouchableOpacity>
                                );
                            })
                        )}
                    </View>
                </View>
            </ScrollView>
        </View>
    );
}
