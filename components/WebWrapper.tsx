import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import Colors from '../constants/Colors';

interface WebWrapperProps {
    children: React.ReactNode;
}

export const WebWrapper = ({ children }: WebWrapperProps) => {
    if (Platform.OS !== 'web') {
        return <>{children}</>;
    }

    return (
        <View style={styles.container}>
            <View style={styles.deviceFrame}>
                <View style={styles.deviceNotch} />
                <View style={styles.content}>
                    <View style={styles.screen}>
                        {children}
                    </View>
                </View>
                <View style={styles.homeBar} />
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1e293b', // Dark background for the "desk"
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        minHeight: (Platform.OS === 'web' ? '100vh' : '100%') as any,
    },
    deviceFrame: {
        width: 390, // iPhone 14 Pro width
        height: 844, // iPhone 14 Pro height
        maxHeight: '95%',
        backgroundColor: '#000',
        borderRadius: 50,
        padding: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 20 },
        shadowOpacity: 0.5,
        shadowRadius: 40,
        elevation: 20,
        position: 'relative',
        borderWidth: 4,
        borderColor: '#334155',
    },
    content: {
        flex: 1,
        backgroundColor: '#fff',
        borderRadius: 40,
        overflow: 'hidden',
    },
    screen: {
        flex: 1,
        height: '100%',
    },
    deviceNotch: {
        position: 'absolute',
        top: 12,
        alignSelf: 'center',
        width: 120,
        height: 35,
        backgroundColor: '#000',
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20,
        zIndex: 100,
    },
    homeBar: {
        position: 'absolute',
        bottom: 20,
        alignSelf: 'center',
        width: 140,
        height: 5,
        backgroundColor: '#fff',
        borderRadius: 100,
        zIndex: 100,
        opacity: 0.5,
    }
});
