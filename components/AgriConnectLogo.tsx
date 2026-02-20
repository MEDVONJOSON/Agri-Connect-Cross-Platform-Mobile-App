import React, { useEffect, useRef } from 'react';
import { View, Animated, Easing } from 'react-native';
import Svg, { Circle, Path, G, Line, Rect } from 'react-native-svg';

interface LogoProps {
    width?: number;
    height?: number;
}

export default function AgriConnectLogo({ width = 120, height = 120 }: LogoProps) {
    const pulseAnim = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        const pulse = Animated.loop(
            Animated.sequence([
                Animated.timing(pulseAnim, {
                    toValue: 1.06,
                    duration: 1800,
                    easing: Easing.inOut(Easing.sin),
                    useNativeDriver: true,
                }),
                Animated.timing(pulseAnim, {
                    toValue: 1,
                    duration: 1800,
                    easing: Easing.inOut(Easing.sin),
                    useNativeDriver: true,
                }),
            ])
        );
        pulse.start();
        return () => pulse.stop();
    }, []);

    return (
        <Animated.View style={{
            width,
            height,
            alignItems: 'center',
            justifyContent: 'center',
            transform: [{ scale: pulseAnim }],
        }}>
            <Svg width={width} height={height} viewBox="0 0 100 100">

                {/* === BACKGROUND === */}
                {/* Outer dark navy circle */}
                <Circle cx="50" cy="50" r="50" fill="#0f172a" />
                {/* Subtle inner ring for depth */}
                <Circle cx="50" cy="50" r="46" fill="none" stroke="#1e293b" strokeWidth="1.5" />

                {/* === GLOW BLOOM (soft green behind leaf) === */}
                <Circle cx="50" cy="48" r="22" fill="#22c55e" opacity="0.12" />

                {/* === MAIN LEAF BODY === */}
                {/* Leaf shape: pointed top, round bottom, tilted slightly */}
                <G rotation="-10" origin="50, 50">
                    {/* Shadow / underside of leaf */}
                    <Path
                        d="M50 72 C 30 60, 24 38, 44 22 C 56 14, 72 28, 68 48 C 64 62, 54 72, 50 72 Z"
                        fill="#15803d"
                    />
                    {/* Main leaf surface */}
                    <Path
                        d="M50 72 C 32 60, 26 38, 46 22 C 58 15, 72 30, 68 48 C 63 63, 52 72, 50 72 Z"
                        fill="#22c55e"
                    />
                    {/* Highlight on leaf (top-left catch light) */}
                    <Path
                        d="M48 24 C 44 30, 38 40, 40 52"
                        stroke="#86efac"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        fill="none"
                        opacity="0.6"
                    />
                    {/* Central Vein */}
                    <Path
                        d="M50 70 Q 52 52, 56 32"
                        stroke="#ffffff"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        fill="none"
                        opacity="0.4"
                    />
                    {/* Side veins */}
                    <Path
                        d="M52 55 Q 60 52, 65 46"
                        stroke="#ffffff"
                        strokeWidth="1"
                        strokeLinecap="round"
                        fill="none"
                        opacity="0.25"
                    />
                    <Path
                        d="M51 46 Q 60 43, 64 37"
                        stroke="#ffffff"
                        strokeWidth="1"
                        strokeLinecap="round"
                        fill="none"
                        opacity="0.25"
                    />
                    <Path
                        d="M50 38 Q 56 36, 60 30"
                        stroke="#ffffff"
                        strokeWidth="1"
                        strokeLinecap="round"
                        fill="none"
                        opacity="0.25"
                    />
                </G>

                {/* === STEM === */}
                <Path
                    d="M50 72 Q 50 80, 50 82"
                    stroke="#16a34a"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    fill="none"
                />

                {/* === CONNECTIVITY NODES (circuit dots at bottom) === */}
                {/* Left branch */}
                <Path
                    d="M50 82 Q 40 85, 35 82"
                    stroke="#4ade80"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    fill="none"
                    opacity="0.7"
                />
                <Circle cx="35" cy="82" r="2.2" fill="#4ade80" opacity="0.9" />

                {/* Right branch */}
                <Path
                    d="M50 82 Q 60 85, 65 82"
                    stroke="#4ade80"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    fill="none"
                    opacity="0.7"
                />
                <Circle cx="65" cy="82" r="2.2" fill="#4ade80" opacity="0.9" />

                {/* Center node */}
                <Circle cx="50" cy="82" r="2.5" fill="#86efac" />

                {/* === OUTER RING ACCENT === */}
                <Circle cx="50" cy="50" r="48" fill="none" stroke="#22c55e" strokeWidth="0.5" opacity="0.3" />

            </Svg>
        </Animated.View>
    );
}
