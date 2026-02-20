import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AnimatedButton } from './ui/AnimatedButton';
import { Filter } from './icons'; // Assuming existing Filter icon
import Colors from '../constants/Colors';

interface FilterButtonProps {
    isActive: boolean;
    onPress: () => void;
}

export const FilterButton = ({ isActive, onPress }: FilterButtonProps) => {
    return (
        <AnimatedButton
            variant="ghost"
            style={[styles.container, isActive && styles.active]}
            onPress={onPress}
            haptic="medium"
        >
            <Filter size={20} color={isActive ? Colors.white : Colors.primary} />
        </AnimatedButton>
    );
};

const styles = StyleSheet.create({
    container: {
        width: 50,
        height: 50,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
    },
    active: {
        backgroundColor: Colors.primary,
        borderColor: Colors.primary,
    }
});
