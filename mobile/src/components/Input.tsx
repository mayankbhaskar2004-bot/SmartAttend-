import React from 'react';
import { View, Text, TextInput, TextInputProps } from 'react-native';

interface InputProps extends TextInputProps {
    label?: string;
}

export default function Input({ label, ...props }: InputProps) {
    return (
        <View className="mb-4 w-full">
            {label && <Text className="text-slate-600 font-medium mb-1.5 ml-1">{label}</Text>}
            <TextInput
                className="w-full h-14 bg-white border border-slate-200 rounded-xl px-4 text-slate-800 text-base"
                placeholderTextColor="#94a3b8"
                {...props}
            />
        </View>
    );
}
