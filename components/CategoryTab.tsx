import React from 'react';
import { TouchableOpacity, Text, View, StyleSheet } from 'react-native';
import Colors from '../constants/Colors';

interface CategoryTabProps {
    label: string;
    isActive: boolean;
    onPress: () => void;
}

export const CategoryTab = ({ label, isActive, onPress }: CategoryTabProps) => {
    return (
        <TouchableOpacity
            style={styles.container}
            onPress={onPress}
            activeOpacity={0.7}
        >
            <Text style={[styles.text, isActive && styles.textActive]}>
                {label}
            </Text>
            {isActive && <View style={styles.underline} />}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        paddingVertical: 12,
        paddingHorizontal: 4,
        alignItems: 'center',
        position: 'relative',
        marginRight: 20,
    },
    text: {
        fontSize: 15,
        fontWeight: '600',
        color: '#64748B',
    },
    textActive: {
        color: '#10B981',
        fontWeight: 'bold',
    },
    underline: {
        position: 'absolute',
        bottom: 0,
        width: '100%',
        height: 3,
        backgroundColor: '#10B981',
        borderTopLeftRadius: 3,
        borderTopRightRadius: 3,
    },
});
