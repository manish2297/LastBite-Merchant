import React from 'react';
import { View, StyleSheet, Text } from 'react-native';

export default function FoodGraphic({ type, size = 110 }) {
  const renderGraphic = () => {
    switch (type?.toLowerCase()) {
      case 'bakery':
        return (
          <View style={[styles.plate, { width: size, height: size, borderRadius: size / 2, backgroundColor: '#FFFBEB' }]}>
            <Text style={{ fontSize: size * 0.48 }}>🧁</Text>
            <View style={styles.miniBadge}>
              <Text style={{ fontSize: size * 0.22 }}>🍪</Text>
            </View>
          </View>
        );

      case 'veg':
      case 'burger':
        return (
          <View style={[styles.plate, { width: size, height: size, borderRadius: size / 2, backgroundColor: '#F0FDF4' }]}>
            <Text style={{ fontSize: size * 0.52 }}>🍔</Text>
            <View style={styles.miniBadge}>
              <Text style={{ fontSize: size * 0.22 }}>🍟</Text>
            </View>
          </View>
        );

      case 'meals':
      case 'bowl':
        return (
          <View style={[styles.plate, { width: size, height: size, borderRadius: size / 2, backgroundColor: '#FAF5FF' }]}>
            <Text style={{ fontSize: size * 0.52 }}>🍱</Text>
            <View style={styles.miniBadge}>
              <Text style={{ fontSize: size * 0.22 }}>🥢</Text>
            </View>
          </View>
        );

      case 'pasta':
        return (
          <View style={[styles.plate, { width: size, height: size, borderRadius: size / 2, backgroundColor: '#FDF2F8' }]}>
            <Text style={{ fontSize: size * 0.52 }}>🍝</Text>
            <View style={styles.miniBadge}>
              <Text style={{ fontSize: size * 0.22 }}>🥖</Text>
            </View>
          </View>
        );

      case 'dessert':
      default:
        return (
          <View style={[styles.plate, { width: size, height: size, borderRadius: size / 2, backgroundColor: '#F0FDFA' }]}>
            <Text style={{ fontSize: size * 0.52 }}>🍰</Text>
            <View style={styles.miniBadge}>
              <Text style={{ fontSize: size * 0.22 }}>☕</Text>
            </View>
          </View>
        );
    }
  };

  return (
    <View style={styles.container}>
      {renderGraphic()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  plate: {
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    position: 'relative',
  },
  miniBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 3,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
});
