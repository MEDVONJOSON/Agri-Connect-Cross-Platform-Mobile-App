import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Animated,
} from 'react-native';
import { Mic, Activity, Trash2, Check } from '../icons';
import Colors from '../../constants/Colors';

interface AudioRecorderProps {
    onRecordingComplete: (audioUri: string) => void;
    label?: string;
}

export const AudioRecorder: React.FC<AudioRecorderProps> = ({ onRecordingComplete, label = "Record Field Update" }) => {
    const [isRecording, setIsRecording] = useState(false);
    const [pulseAnim] = useState(new Animated.Value(1));
    const [duration, setDuration] = useState(0);

    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (isRecording) {
            interval = setInterval(() => {
                setDuration(prev => prev + 1);
            }, 1000);

            Animated.loop(
                Animated.sequence([
                    Animated.timing(pulseAnim, { toValue: 1.2, duration: 500, useNativeDriver: true }),
                    Animated.timing(pulseAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
                ])
            ).start();
        } else {
            setDuration(0);
            pulseAnim.setValue(1);
        }
        return () => clearInterval(interval);
    }, [isRecording]);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    const handleToggleRecording = () => {
        setIsRecording(!isRecording);
        if (isRecording) {
            // Logic for actual recording module (e.g. expo-av) would go here
            onRecordingComplete('mock-uri-123.m4a');
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.label}>{label}</Text>

            <View style={styles.recorderBox}>
                <View style={styles.timeContainer}>
                    <Text style={[styles.timer, isRecording && { color: Colors.error }]}>
                        {formatTime(duration)}
                    </Text>
                    {isRecording && <Activity size={16} color={Colors.error} {...({} as any)} />}
                </View>

                <TouchableOpacity
                    onPress={handleToggleRecording}
                    activeOpacity={0.8}
                    style={styles.micButtonContainer}
                >
                    <Animated.View style={[
                        styles.micButton,
                        { transform: [{ scale: pulseAnim }] },
                        isRecording ? styles.recordingMic : styles.idleMic
                    ]}>
                        <Mic size={32} color={isRecording ? '#fff' : Colors.primary} {...({} as any)} />
                    </Animated.View>
                </TouchableOpacity>

                <Text style={styles.instruction}>
                    {isRecording ? "Tap to Finish" : "Tap Big Mic to Speak"}
                </Text>
            </View>

            {isRecording && (
                <TouchableOpacity style={styles.cancelBtn} onPress={() => setIsRecording(false)}>
                    <Trash2 size={20} color="#6B7280" {...({} as any)} />
                    <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        padding: 24,
        backgroundColor: '#fff',
        borderRadius: 24,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        marginVertical: 12,
    },
    label: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#111827',
        marginBottom: 20,
    },
    recorderBox: {
        alignItems: 'center',
        gap: 16,
    },
    timeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        height: 30,
    },
    timer: {
        fontSize: 24,
        fontWeight: 'bold',
        fontFamily: 'monospace',
        color: '#4B5563',
    },
    micButtonContainer: {
        marginVertical: 10,
    },
    micButton: {
        width: 80,
        height: 80,
        borderRadius: 40,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 10,
    },
    idleMic: {
        backgroundColor: '#F3F4F6',
        borderWidth: 2,
        borderColor: Colors.primary,
    },
    recordingMic: {
        backgroundColor: Colors.error,
    },
    instruction: {
        fontSize: 14,
        color: '#6B7280',
        fontWeight: '500',
    },
    cancelBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginTop: 20,
        padding: 10,
    },
    cancelText: {
        color: '#6B7280',
        fontWeight: 'bold',
    }
});
