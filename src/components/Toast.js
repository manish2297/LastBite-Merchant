import React, { useEffect, useRef } from 'react';
import { StyleSheet, Text, Animated } from 'react-native';

export default function Toast({ message, onHide }) {
    const translateY = useRef(new Animated.Value(-100)).current;

    useEffect(() => {
        if (message) {
            Animated.spring(translateY, {
                toValue: 50,
                useNativeDriver: true,
            }).start();

            const timer = setTimeout(() => {
                Animated.timing(translateY, {
                    toValue: -100,
                    duration: 300,
                    useNativeDriver: true,
                }).start(() => onHide());
            }, 3000);

            return () => clearTimeout(timer);
        }
    }, [message]);

    if (!message) return null;

    return (
        <Animated.View style={[styles.toastContainer, { transform: [{ translateY }] }]}>
            <Text style={styles.toastText}>{message}</Text>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    toastContainer: {
        position: 'absolute',
        top: 0,
        alignSelf: 'center',
        backgroundColor: '#1A1A1A',
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 30,
        borderWidth: 1,
        borderColor: '#00E676',
        zIndex: 999,
        shadowColor: '#00E676',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    toastText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '700',
    }
});