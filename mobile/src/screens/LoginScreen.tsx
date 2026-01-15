import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert, SafeAreaView, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useAppContext } from '../context/AppContext';
import Input from '../components/Input';
import Button from '../components/Button';
import { LinearGradient } from 'expo-linear-gradient';

export default function LoginScreen() {
    const { login } = useAppContext();

    const [role, setRole] = useState<'student' | 'professor'>('student');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [rollNumber, setRollNumber] = useState('');

    const [otpSent, setOtpSent] = useState(false);
    const [generatedOtp, setGeneratedOtp] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSendOtp = async () => {
        if (!email) {
            Alert.alert("Error", "Please enter email first");
            return;
        }
        setLoading(true);
        try {
            // Android Emulator Loopback: 10.0.2.2
            // If running on physical device, replace with machine IP (e.g., 192.168.1.X)
            const API_URL = 'http://10.0.2.2:3000/api/send-otp';

            const response = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email }),
            });
            const data = await response.json();

            if (data.success) {
                setOtpSent(true);
                setGeneratedOtp(data.otp);
                Alert.alert("Success", "OTP Sent to your email!");
            } else {
                Alert.alert("Error", data.error || 'Failed to send OTP');
            }
        } catch (err: any) {
            console.error(err);
            Alert.alert("Error", "Failed to connect to backend. Ensure Next.js is running.");
        } finally {
            setLoading(false);
        }
    };

    const handleSignIn = async () => {
        if (!name || !email || !otp) {
            Alert.alert("Error", "Please fill all fields");
            return;
        }
        if (otp !== generatedOtp) {
            Alert.alert("Error", "Invalid OTP.");
            return;
        }
        if (role === 'student' && !rollNumber) {
            Alert.alert("Error", "Please enter roll number");
            return;
        }

        setLoading(true);
        await login(email, role, name, rollNumber);
        setLoading(false);
    };

    return (
        <View className="flex-1 bg-white">
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} className="flex-1">
                <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>

                    {/* Header Section */}
                    <View className="h-64 rounded-b-[40px] overflow-hidden relative shadow-xl">
                        <LinearGradient
                            colors={role === 'professor' ? ['#6366F1', '#4338ca'] : ['#0EA5E9', '#0284c7']}
                            className="absolute w-full h-full"
                        />
                        <View className="flex-1 items-center justify-center p-6">
                            <View className="w-20 h-20 bg-white/20 rounded-2xl items-center justify-center mb-4 border border-white/30 transform rotate-3">
                                <Text className="text-3xl">🎓</Text>
                            </View>
                            <Text className="text-3xl font-bold text-white tracking-tight">SmartAttend</Text>
                            <Text className="text-white/80 font-medium mt-1">Automated Attendance System</Text>
                        </View>
                    </View>

                    {/* Content Section */}
                    <View className="px-6 -mt-8">
                        {/* Role Selector */}
                        <View className="bg-white p-2 rounded-2xl shadow-lg flex-row mb-6 border border-slate-50">
                            <TouchableOpacity
                                className={`flex-1 py-3 items-center rounded-xl ${role === 'student' ? 'bg-sky-50' : ''}`}
                                onPress={() => setRole('student')}
                            >
                                <Text className={`font-bold ${role === 'student' ? 'text-sky-600' : 'text-slate-400'}`}>Student</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                className={`flex-1 py-3 items-center rounded-xl ${role === 'professor' ? 'bg-indigo-50' : ''}`}
                                onPress={() => setRole('professor')}
                            >
                                <Text className={`font-bold ${role === 'professor' ? 'text-indigo-600' : 'text-slate-400'}`}>Professor</Text>
                            </TouchableOpacity>
                        </View>

                        {/* Form */}
                        <View className="space-y-2">
                            <Input label="Full Name" placeholder="e.g. Alexis Carter" value={name} onChangeText={setName} />
                            <Input label="Email Address" placeholder="alexis@university.edu" keyboardType="email-address" autoCapitalize="none" value={email} onChangeText={setEmail} />

                            {otpSent && (
                                <View className="mt-2">
                                    <Input label="One-Time Password" placeholder="123456" keyboardType="numeric" value={otp} onChangeText={setOtp} />
                                </View>
                            )}

                            {role === 'student' && (
                                <Input label="Roll Number" placeholder="CS-2023-000" value={rollNumber} onChangeText={setRollNumber} />
                            )}
                        </View>

                        <View className="mt-8 mb-10">
                            <Button
                                title={otpSent ? "Sign In" : "Send OTP"}
                                onPress={otpSent ? handleSignIn : handleSendOtp}
                                loading={loading}
                                variant={role}
                                fullWidth
                                className="shadow-xl"
                            />

                            {otpSent && (
                                <TouchableOpacity onPress={handleSendOtp} disabled={loading} className="mt-4 items-center">
                                    <Text className="text-slate-500 font-medium">Doesn't receive code? <Text className={`${role === 'professor' ? 'text-indigo-600' : 'text-sky-600'} font-bold`}>Resend</Text></Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
}
