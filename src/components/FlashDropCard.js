import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import * as Haptics from 'expo-haptics';

export default function FlashDropCard({ storeName, itemTitle, originalPrice, discountedPrice, quantityLeft, targetTime, onReserve }) {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const calculateTime = () => {
      const difference = new Date(targetTime) - new Date();
      if (difference <= 0) {
        setTimeLeft('EXPIRED');
        return;
      }
      const minutes = Math.floor((difference / 1000 / 60) % 60);
      const seconds = Math.floor((difference / 1000) % 60);
      setTimeLeft(`${minutes}m ${seconds}s`);
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);
    return () => clearInterval(interval);
  }, [targetTime]);

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <Text style={styles.storeName}>{storeName}</Text>
        <View style={styles.timerBadge}>
          <Text style={styles.timerText}>⏳ {timeLeft}</Text>
        </View>
      </View>
      <Text style={styles.itemTitle}>{itemTitle}</Text>
      <View style={styles.footerRow}>
        <View>
          <Text style={styles.originalPrice}>₹{originalPrice}</Text>
          <Text style={styles.discountedPrice}>₹{discountedPrice}</Text>
        </View>
        <View style={styles.actionContainer}>
          <Text style={styles.stockText}>{quantityLeft} boxes left</Text>
          <TouchableOpacity 
            style={styles.claimButton} 
            activeOpacity={0.8} 
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onReserve();
            }}
          >
            <Text style={styles.claimButtonText}>Reserve Box</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#141414', borderRadius: 16, padding: 18, borderWidth: 1, borderColor: '#262626', marginBottom: 16 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  storeName: { color: '#A0A0A0', fontSize: 13, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  timerBadge: { backgroundColor: '#2E1A1A', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, borderWidth: 1, borderColor: '#592020' },
  timerText: { color: '#FF6B6B', fontSize: 12, fontWeight: '700' },
  itemTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '700', marginBottom: 16 },
  footerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  originalPrice: { color: '#777777', fontSize: 13, textDecorationLine: 'line-through' },
  discountedPrice: { color: '#00E676', fontSize: 22, fontWeight: '800' },
  actionContainer: { alignItems: 'flex-end' },
  stockText: { color: '#FFA726', fontSize: 11, fontWeight: '600', marginBottom: 6 },
  claimButton: { backgroundColor: '#00E676', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  claimButtonText: { color: '#000000', fontWeight: '700', fontSize: 13 }
});