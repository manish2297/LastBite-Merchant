import React, { useRef, useState } from 'react';
import { StyleSheet, Text, View, Animated, PanResponder } from 'react-native';
import * as Haptics from 'expo-haptics';

const SLIDER_WIDTH = 280;
const THUMB_WIDTH = 60;
const MAX_TRAVEL = SLIDER_WIDTH - THUMB_WIDTH;

export default function SwipeToClaim({ onClaim }) {
  const pan = useRef(new Animated.ValueXY()).current;
  const [isClaimed, setIsClaimed] = useState(false);
  const lastHapticX = useRef(0);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dx > 0 && gestureState.dx < MAX_TRAVEL) {
          pan.setValue({ x: gestureState.dx, y: 0 });
          
          if (gestureState.dx - lastHapticX.current > 40) {
            Haptics.selectionAsync(); 
            lastHapticX.current = gestureState.dx;
          } else if (gestureState.dx < lastHapticX.current) {
             lastHapticX.current = gestureState.dx;
          }
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        lastHapticX.current = 0; 
        
        if (gestureState.dx > MAX_TRAVEL * 0.75) {
          Animated.timing(pan, {
            toValue: { x: MAX_TRAVEL, y: 0 },
            duration: 200,
            useNativeDriver: false,
          }).start(() => {
            setIsClaimed(true);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            onClaim(); 
          });
        } else {
          Animated.spring(pan, {
            toValue: { x: 0, y: 0 },
            friction: 5,
            useNativeDriver: false,
          }).start();
        }
      },
    })
  ).current;

  return (
    <View style={styles.container}>
      <Text style={styles.trackText}>
        {isClaimed ? "CLAIMED ✓" : "SWIPE TO CLAIM >>"}
      </Text>
      <Animated.View
        style={[
          styles.thumb,
          { transform: [{ translateX: pan.x }] }
        ]}
        {...panResponder.panHandlers}
      >
        <Text style={styles.thumbIcon}>🍔</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: SLIDER_WIDTH,
    height: 60,
    backgroundColor: '#141414',
    borderRadius: 30,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#333',
    overflow: 'hidden',
  },
  trackText: {
    position: 'absolute',
    alignSelf: 'center',
    color: '#666',
    fontWeight: '800',
    letterSpacing: 2,
    fontSize: 12,
  },
  thumb: {
    width: THUMB_WIDTH,
    height: 52,
    backgroundColor: '#00E676',
    borderRadius: 26,
    position: 'absolute',
    left: 4,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#00E676',
    shadowOpacity: 0.4,
    shadowRadius: 5,
  },
  thumbIcon: {
    fontSize: 20,
  }
});