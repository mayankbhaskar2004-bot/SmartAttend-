import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useAppContext } from '../../context/AppContext';
import { LinearGradient } from 'expo-linear-gradient';
import { Plus, ChevronRight, BookOpen } from 'lucide-react-native';
import Button from '../../components/Button';
import { useNavigation } from '@react-navigation/native';

export default function ProfessorDashboard() {
    const { user, subjects, classes, logout } = useAppContext();
    const navigation = useNavigation<any>();

    const mySubjects = subjects.filter(sub => sub.professorId === user?.id);

    // Calculate classes this week (simplified logic for demo)
    const activeClasses = classes.filter(c => mySubjects.some(s => s.id === c.subjectId) && c.status === 'scheduled').length;

    return (
        <View className="flex-1 bg-slate-50">
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View className="bg-white pb-6 rounded-b-[40px] shadow-sm z-10 pt-16 px-6">
                    <View className="flex-row justify-between items-start mb-6">
                        <View>
                            <Text className="text-slate-400 text-xs font-bold uppercase tracking-wide">Welcome back,</Text>
                            <Text className="text-3xl font-bold text-slate-800 mt-1">Prof. {user?.name.split(' ')[0]}</Text>
                        </View>
                        <TouchableOpacity onPress={() => logout()} className="bg-slate-100 px-4 py-2 rounded-full">
                            <Text className="text-xs font-bold text-slate-500">LOGOUT</Text>
                        </TouchableOpacity>
                    </View>

                    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="overflow-visible">
                        <LinearGradient
                            colors={['#6366F1', '#4F46E5']}
                            className="p-5 rounded-2xl w-40 mr-4 shadow-lg shadow-indigo-200"
                        >
                            <Text className="text-4xl font-extrabold text-white">{mySubjects.length}</Text>
                            <Text className="text-white/80 text-xs font-bold uppercase mt-1">Active Subjects</Text>
                        </LinearGradient>

                        <View className="bg-white p-5 rounded-2xl w-40 border border-slate-100 mr-4 shadow-sm">
                            <Text className="text-4xl font-extrabold text-slate-800">{activeClasses}</Text>
                            <Text className="text-slate-400 text-xs font-bold uppercase mt-1">Classes This Week</Text>
                        </View>
                    </ScrollView>
                </View>

                {/* Content */}
                <View className="p-6">
                    <View className="flex-row justify-between items-center mb-4">
                        <Text className="text-xl font-bold text-slate-800">Your Subjects</Text>
                        <TouchableOpacity
                            onPress={() => navigation.navigate('AddSubject')}
                            className="bg-indigo-600 px-4 py-2 rounded-full flex-row items-center space-x-1"
                        >
                            <Plus size={16} color="white" />
                            <Text className="text-white font-bold text-xs ml-1">Add New</Text>
                        </TouchableOpacity>
                    </View>

                    <View className="space-y-4 pb-10">
                        {mySubjects.length === 0 ? (
                            <View className="bg-white p-10 rounded-3xl border-2 border-dashed border-slate-200 items-center">
                                <View className="w-16 h-16 bg-slate-50 rounded-full items-center justify-center mb-4">
                                    <BookOpen size={24} color="#94a3b8" />
                                </View>
                                <Text className="text-slate-500 font-medium">No subjects yet.</Text>
                            </View>
                        ) : (
                            mySubjects.map((subject, idx) => (
                                <TouchableOpacity
                                    key={subject.id}
                                    activeOpacity={0.8}
                                    onPress={() => navigation.navigate('SubjectDetails', { subjectId: subject.id })}
                                    className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex-row items-center mb-4"
                                >
                                    <View className="w-1.5 h-10 bg-indigo-500 rounded-full mr-4" />
                                    <View className="flex-1">
                                        <Text className="text-lg font-bold text-slate-800">{subject.name}</Text>
                                        <View className="bg-slate-100 self-start px-2 py-1 rounded-md mt-1">
                                            <Text className="text-[10px] font-bold text-slate-500 uppercase">{subject.semester}</Text>
                                        </View>
                                    </View>
                                    <View className="w-10 h-10 bg-slate-50 rounded-full items-center justify-center">
                                        <ChevronRight size={20} color="#94a3b8" />
                                    </View>
                                </TouchableOpacity>
                            ))
                        )}
                    </View>
                </View>
            </ScrollView>
        </View>
    );
}
