import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator } from 'react-native';
import { styled } from 'nativewind';

interface ButtonProps {
    onPress: () => void;
    title: string;
    variant?: 'professor' | 'student' | 'ghost' | 'secondary' | 'danger';
    loading?: boolean;
    fullWidth?: boolean;
    className?: string; // Allow overrides
}

export default function Button({ onPress, title, variant = 'student', loading, fullWidth, className }: ButtonProps) {
    let bgClass = 'bg-blue-600';
    let textClass = 'text-white';

    switch (variant) {
        case 'professor':
            bgClass = 'bg-indigo-600';
            break;
        case 'student':
            bgClass = 'bg-sky-500';
            break;
        case 'secondary':
            bgClass = 'bg-slate-200';
            textClass = 'text-slate-800';
            break;
        case 'danger':
            bgClass = 'bg-red-500';
            break;
        case 'ghost':
            bgClass = 'bg-transparent';
            textClass = 'text-slate-500';
            break;
    }

    return (
        <TouchableOpacity
            onPress={onPress}
            disabled={loading}
            className={`h-14 rounded-xl flex-row items-center justify-center ${fullWidth ? 'w-full' : 'px-6'} ${bgClass} ${className}`}
        >
            {loading ? (
                <ActivityIndicator color={textClass.includes('slate') ? '#000' : '#fff'} />
            ) : (
                <Text className={`font-bold text-base ${textClass}`}>{title}</Text>
            )}
        </TouchableOpacity>
    );
}
