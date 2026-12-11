import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TextInput, TouchableOpacity, StatusBar, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { theme } from '../theme';
import Toast from '../components/Toast';
import SwipeToClaim from '../components/SwipeToClaim';
import FoodGraphic from '../components/FoodGraphic';
import { INITIAL_DROPS } from '../data/mockDrops';
import { publishDropToBackend, fetchDropsFromBackend, updateDropStockInBackend } from '../services/api';

export default function MerchantApp() {
  const [activeTab, setActiveTab] = useState('inventory'); // 'inventory' | 'create' | 'scan' | 'analytics'
  const [drops, setDrops] = useState(INITIAL_DROPS);
  const [toastMsg, setToastMsg] = useState(null);
  const [isPublishing, setIsPublishing] = useState(false);

  // Form states for creating a new drop
  const [itemName, setItemName] = useState('');
  const [origPrice, setOrigPrice] = useState('');
  const [discPrice, setDiscPrice] = useState('');
  const [qty, setQty] = useState('');
  const [category, setCategory] = useState('Bakery');
  const [pickupWindow, setPickupWindow] = useState('19:30 - 21:00');

  // Counter verification state
  const [verifyCode, setVerifyCode] = useState('');
  const [verifiedOrder, setVerifiedOrder] = useState(null);

  // Sync drops with local backend
  const syncDrops = async () => {
    try {
      const liveDrops = await fetchDropsFromBackend();
      if (liveDrops && liveDrops.length > 0) {
        setDrops(prev => {
          const backendIds = new Set(liveDrops.map(d => d.backendId));
          const existingMock = prev.filter(d => !d.backendId && !backendIds.has(d.id));
          return [...liveDrops, ...existingMock];
        });
      }
    } catch (e) {
      console.warn('Backend sync error:', e);
    }
  };

  useEffect(() => {
    syncDrops();
    const timer = setInterval(syncDrops, 4000);
    return () => clearInterval(timer);
  }, []);

  const handlePublish = async () => {
    if (!itemName || !origPrice || !discPrice || !qty) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setToastMsg('⚠️ Please fill in all drop details');
      return;
    }

    setIsPublishing(true);

    const payload = {
      storeName: 'City Centre Bakehouse',
      address: 'Shoppers Alley, City Centre, Durgapur',
      itemTitle: itemName,
      originalPrice: parseInt(origPrice),
      discountedPrice: parseInt(discPrice),
      quantityLeft: parseInt(qty),
      category: category,
    };

    let backendId = null;
    try {
      const res = await publishDropToBackend(payload);
      if (res && res.id) {
        backendId = res.id;
      }
    } catch (err) {
      console.warn('Backend offline or unreachable, continuing locally:', err.message);
    }

    const newDrop = {
      id: backendId ? `backend_${backendId}` : 'drop_' + Date.now(),
      backendId: backendId,
      storeId: 'store_1',
      storeName: 'City Centre Bakehouse',
      address: 'Shoppers Alley, City Centre, Durgapur',
      itemTitle: itemName,
      subtitle: 'Fresh evening surplus box',
      originalPrice: parseInt(origPrice),
      discountedPrice: parseInt(discPrice),
      quantityLeft: parseInt(qty),
      pickupWindow: pickupWindow,
      category: category,
      foodEmoji: category === 'Bakery' ? '🥐' : category === 'Veg' ? '🥗' : '🍱',
      rating: 4.9,
    };

    setDrops(prev => [newDrop, ...prev]);
    setIsPublishing(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setToastMsg(`🎉 Flash Drop "${itemName}" Published Live!`);
    setItemName('');
    setOrigPrice('');
    setDiscPrice('');
    setQty('');
    setActiveTab('inventory');
    syncDrops();
  };

  const handleUpdateStock = (dropId, delta) => {
    Haptics.selectionAsync();
    let targetBackendId = null;
    let newQty = 0;

    setDrops(prev => prev.map(d => {
      if (d.id === dropId) {
        newQty = Math.max(0, d.quantityLeft + delta);
        if (d.backendId) targetBackendId = d.backendId;
        return { ...d, quantityLeft: newQty };
      }
      return d;
    }));

    if (targetBackendId) {
      updateDropStockInBackend(targetBackendId, newQty);
    }
  };

  const handleVerifyCode = () => {
    if (!verifyCode.trim()) {
      setToastMsg('⚠️ Please enter pickup code (e.g. #LB-4821)');
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setVerifiedOrder({
      code: verifyCode.toUpperCase(),
      customerName: 'Anirban Das',
      item: 'Bakery Surprise Box (Pack of 4)',
      quantity: 1,
      totalPaid: '₹160',
      status: 'VERIFIED',
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.colors.background} />
      <Toast message={toastMsg} onHide={() => setToastMsg(null)} />

      {/* Top Store Header */}
      <View style={styles.header}>
        <View style={styles.topRow}>
          <View style={styles.locationPill}>
            <Text style={{ fontSize: 13, marginRight: 5 }}>🏪</Text>
            <Text style={styles.locationText}>City Centre Bakehouse</Text>
            <Text style={styles.verifiedCheck}>✓</Text>
          </View>

          <View style={styles.statusPill}>
            <Text style={styles.statusDot}>●</Text>
            <Text style={styles.statusText}>Open for Pickups</Text>
          </View>
        </View>

        {/* Hero Title */}
        <View style={styles.titleContainer}>
          <Text style={styles.mainTitle}>Manage Great Food</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={styles.mainTitle}>Near </Text>
            <Text style={{ fontSize: 26, marginHorizontal: 2 }}>👨‍🍳</Text>
            <Text style={styles.mainTitle}> You</Text>
            <View style={styles.partnerTag}>
              <Text style={styles.partnerTagText}>PARTNER</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Content depending on active tab */}
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {activeTab === 'inventory' && (
          <View>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Active Surplus Boxes</Text>
              <TouchableOpacity
                style={styles.addDropBtn}
                onPress={() => setActiveTab('create')}
              >
                <Text style={styles.addDropBtnText}>+ New Box</Text>
              </TouchableOpacity>
            </View>

            {drops.map((drop) => {
              const categoryConfig = theme.colors.cards[drop.category] || theme.colors.cards.Bakery;
              return (
                <View key={drop.id} style={[styles.card, { backgroundColor: categoryConfig.bg }]}>
                  <View style={styles.cardTopRow}>
                    <View style={styles.tagPill}>
                      <Text style={styles.tagPillText}>{drop.category.toUpperCase()}</Text>
                    </View>
                    <Text style={styles.timingsText}>🕒 {drop.pickupWindow}</Text>
                  </View>

                  <View style={styles.cardCenter}>
                    <FoodGraphic type={drop.category} size={90} />
                    <View style={{ flex: 1, marginLeft: 14 }}>
                      <Text style={styles.cardTitle}>{drop.itemTitle}</Text>
                      <View style={styles.priceRow}>
                        <Text style={styles.discPrice}>₹{drop.discountedPrice}</Text>
                        <Text style={styles.origPrice}>₹{drop.originalPrice}</Text>
                      </View>
                    </View>
                  </View>

                  <View style={styles.cardFooter}>
                    <View>
                      <Text style={styles.stockLabel}>STOCK AVAILABLE</Text>
                      <Text style={styles.stockCount}>{drop.quantityLeft} boxes remaining</Text>
                    </View>

                    <View style={styles.stockControls}>
                      <TouchableOpacity
                        style={styles.stockBtn}
                        onPress={() => handleUpdateStock(drop.id, -1)}
                      >
                        <Text style={styles.stockBtnText}>−</Text>
                      </TouchableOpacity>
                      <Text style={styles.stockNumber}>{drop.quantityLeft}</Text>
                      <TouchableOpacity
                        style={styles.stockBtn}
                        onPress={() => handleUpdateStock(drop.id, 1)}
                      >
                        <Text style={styles.stockBtnText}>+</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {activeTab === 'create' && (
          <View style={styles.formContainer}>
            <Text style={styles.formHeaderTitle}>Create New Surplus Drop</Text>
            <Text style={styles.formHeaderSub}>
              List fresh daily unsold food boxes for customers to collect before closing.
            </Text>

            <View style={styles.formCard}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>SURPRISE BOX TITLE</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Evening Croissant & Pastry Box"
                  placeholderTextColor="#9CA3AF"
                  value={itemName}
                  onChangeText={setItemName}
                />
              </View>

              <View style={styles.inputRow}>
                <View style={[styles.inputGroup, { flex: 0.48 }]}>
                  <Text style={styles.inputLabel}>ORIGINAL PRICE (₹)</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="450"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="number-pad"
                    value={origPrice}
                    onChangeText={setOrigPrice}
                  />
                </View>

                <View style={[styles.inputGroup, { flex: 0.48 }]}>
                  <Text style={styles.inputLabel}>RESCUE PRICE (₹)</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="150"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="number-pad"
                    value={discPrice}
                    onChangeText={setDiscPrice}
                  />
                </View>
              </View>

              <View style={styles.inputRow}>
                <View style={[styles.inputGroup, { flex: 0.48 }]}>
                  <Text style={styles.inputLabel}>QUANTITY (BOXES)</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="4"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="number-pad"
                    value={qty}
                    onChangeText={setQty}
                  />
                </View>

                <View style={[styles.inputGroup, { flex: 0.48 }]}>
                  <Text style={styles.inputLabel}>PICKUP WINDOW</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="19:00 - 20:30"
                    placeholderTextColor="#9CA3AF"
                    value={pickupWindow}
                    onChangeText={setPickupWindow}
                  />
                </View>
              </View>

              {/* Category Pills */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>FOOD CATEGORY</Text>
                <View style={styles.categoryPillsRow}>
                  {['Bakery', 'Veg', 'Meals', 'Pasta', 'Dessert'].map((cat) => (
                    <TouchableOpacity
                      key={cat}
                      style={[styles.catPill, category === cat && styles.catPillActive]}
                      onPress={() => {
                        Haptics.selectionAsync();
                        setCategory(cat);
                      }}
                    >
                      <Text style={[styles.catPillText, category === cat && styles.catPillTextActive]}>
                        {cat}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <TouchableOpacity
                style={[styles.publishBtn, isPublishing && { opacity: 0.7 }]}
                activeOpacity={0.85}
                onPress={handlePublish}
                disabled={isPublishing}
              >
                {isPublishing ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={styles.publishBtnText}>Publish Flash Drop Now</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        )}

        {activeTab === 'scan' && (
          <View style={styles.formContainer}>
            <Text style={styles.formHeaderTitle}>Counter Verification</Text>
            <Text style={styles.formHeaderSub}>
              Enter or scan the customer's pickup code when they arrive to hand over the box.
            </Text>

            <View style={styles.formCard}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>ENTER PICKUP CODE</Text>
                <TextInput
                  style={[styles.input, styles.codeInput]}
                  placeholder="#LB-4821"
                  placeholderTextColor="#9CA3AF"
                  autoCapitalize="characters"
                  value={verifyCode}
                  onChangeText={setVerifyCode}
                />
              </View>

              <TouchableOpacity style={styles.publishBtn} activeOpacity={0.85} onPress={handleVerifyCode}>
                <Text style={styles.publishBtnText}>Verify Customer Pass</Text>
              </TouchableOpacity>

              {verifiedOrder && (
                <View style={styles.verifiedPassCard}>
                  <View style={styles.verifiedBadge}>
                    <Text style={styles.verifiedBadgeText}>✓ PASS VALIDATED</Text>
                  </View>

                  <Text style={styles.verifiedCustomerName}>{verifiedOrder.customerName}</Text>
                  <Text style={styles.verifiedItemName}>{verifiedOrder.item}</Text>
                  <Text style={styles.verifiedPaid}>{verifiedOrder.totalPaid} (Paid Online via UPI)</Text>

                  <View style={{ height: 16 }} />
                  <SwipeToClaim
                    onClaim={() => {
                      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                      setToastMsg('🥡 Box handed over to customer successfully!');
                      setVerifiedOrder(null);
                      setVerifyCode('');
                    }}
                  />
                </View>
              )}
            </View>
          </View>
        )}

        {activeTab === 'analytics' && (
          <View style={styles.formContainer}>
            <Text style={styles.formHeaderTitle}>Store Impact</Text>
            <Text style={styles.formHeaderSub}>
              Track food waste prevented and revenue recovered from surplus meals.
            </Text>

            <View style={styles.statsCard}>
              <View style={styles.statsRow}>
                <View style={styles.statBox}>
                  <Text style={styles.statNum}>148</Text>
                  <Text style={styles.statLabel}>Boxes Saved</Text>
                </View>
                <View style={styles.statBox}>
                  <Text style={styles.statNum}>₹22,450</Text>
                  <Text style={styles.statLabel}>Revenue Made</Text>
                </View>
              </View>
              <View style={[styles.statsRow, { marginTop: 12 }]}>
                <View style={styles.statBox}>
                  <Text style={styles.statNum}>74 kg</Text>
                  <Text style={styles.statLabel}>CO₂ Prevented</Text>
                </View>
                <View style={styles.statBox}>
                  <Text style={styles.statNum}>4.9 ⭐</Text>
                  <Text style={styles.statLabel}>Store Rating</Text>
                </View>
              </View>
            </View>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Bottom Navigation Bar */}
      <View style={styles.bottomNav}>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => {
            Haptics.selectionAsync();
            setActiveTab('inventory');
          }}
        >
          <Text style={[styles.navEmoji, activeTab === 'inventory' && styles.navEmojiActive]}>📦</Text>
          <Text style={[styles.navLabel, activeTab === 'inventory' && styles.navLabelActive]}>Boxes</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => {
            Haptics.selectionAsync();
            setActiveTab('create');
          }}
        >
          <Text style={[styles.navEmoji, activeTab === 'create' && styles.navEmojiActive]}>⚡</Text>
          <Text style={[styles.navLabel, activeTab === 'create' && styles.navLabelActive]}>New Drop</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => {
            Haptics.selectionAsync();
            setActiveTab('scan');
          }}
        >
          <Text style={[styles.navEmoji, activeTab === 'scan' && styles.navEmojiActive]}>🔍</Text>
          <Text style={[styles.navLabel, activeTab === 'scan' && styles.navLabelActive]}>Verify</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => {
            Haptics.selectionAsync();
            setActiveTab('analytics');
          }}
        >
          <Text style={[styles.navEmoji, activeTab === 'analytics' && styles.navEmojiActive]}>📊</Text>
          <Text style={[styles.navLabel, activeTab === 'analytics' && styles.navLabelActive]}>Impact</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 14,
    backgroundColor: theme.colors.background,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    ...theme.shadow.card,
  },
  locationText: {
    fontSize: 13,
    fontWeight: '800',
    color: theme.colors.textPrimary,
  },
  verifiedCheck: {
    color: '#16A34A',
    fontWeight: '900',
    fontSize: 12,
    marginLeft: 6,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  statusDot: {
    color: '#16A34A',
    fontSize: 10,
    marginRight: 4,
  },
  statusText: {
    color: '#15803D',
    fontSize: 11,
    fontWeight: '800',
  },
  titleContainer: {
    marginTop: 4,
  },
  mainTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: theme.colors.textPrimary,
    letterSpacing: -0.5,
  },
  partnerTag: {
    backgroundColor: theme.colors.forestGreen,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginLeft: 10,
  },
  partnerTagText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: theme.colors.textPrimary,
  },
  addDropBtn: {
    backgroundColor: theme.colors.forestGreen,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
  },
  addDropBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  card: {
    borderRadius: 26,
    padding: 18,
    marginBottom: 16,
    ...theme.shadow.card,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  tagPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tagPillText: {
    fontSize: 11,
    fontWeight: '800',
    color: theme.colors.textPrimary,
  },
  timingsText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4B5563',
  },
  cardCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 6,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: theme.colors.textPrimary,
    marginBottom: 4,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  discPrice: {
    fontSize: 22,
    fontWeight: '900',
    color: theme.colors.textPrimary,
  },
  origPrice: {
    fontSize: 13,
    color: '#6B7280',
    textDecorationLine: 'line-through',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.05)',
  },
  stockLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: '#6B7280',
    letterSpacing: 0.5,
  },
  stockCount: {
    fontSize: 12,
    fontWeight: '800',
    color: theme.colors.forestGreen,
  },
  stockControls: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 16,
    padding: 2,
  },
  stockBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    ...theme.shadow.card,
  },
  stockBtnText: {
    fontSize: 16,
    fontWeight: '900',
    color: theme.colors.textPrimary,
  },
  stockNumber: {
    fontSize: 14,
    fontWeight: '900',
    color: theme.colors.textPrimary,
    paddingHorizontal: 12,
  },
  formContainer: {
    marginTop: 4,
  },
  formHeaderTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: theme.colors.textPrimary,
    marginBottom: 4,
  },
  formHeaderSub: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 18,
    marginBottom: 16,
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: '#ECEEE7',
    ...theme.shadow.card,
  },
  inputGroup: {
    marginBottom: 14,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#6B7280',
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderRadius: 14,
    padding: 13,
    fontSize: 14,
    color: theme.colors.textPrimary,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  inputRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  categoryPillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  catPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 14,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  catPillActive: {
    backgroundColor: theme.colors.forestGreen,
    borderColor: theme.colors.forestGreen,
  },
  catPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4B5563',
  },
  catPillTextActive: {
    color: '#FFFFFF',
  },
  publishBtn: {
    backgroundColor: theme.colors.forestGreen,
    paddingVertical: 16,
    borderRadius: theme.borderRadius.pill,
    alignItems: 'center',
    marginTop: 8,
    ...theme.shadow.button,
  },
  publishBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
  },
  codeInput: {
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 2,
    textAlign: 'center',
  },
  verifiedPassCard: {
    backgroundColor: '#F0FDF4',
    borderRadius: 20,
    padding: 18,
    marginTop: 18,
    borderWidth: 1.5,
    borderColor: '#86EFAC',
    alignItems: 'center',
  },
  verifiedBadge: {
    backgroundColor: '#22C55E',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    marginBottom: 10,
  },
  verifiedBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '900',
  },
  verifiedCustomerName: {
    fontSize: 18,
    fontWeight: '900',
    color: theme.colors.textPrimary,
    marginBottom: 2,
  },
  verifiedItemName: {
    fontSize: 14,
    color: '#4B5563',
    fontWeight: '600',
    marginBottom: 4,
  },
  verifiedPaid: {
    fontSize: 13,
    color: theme.colors.forestGreen,
    fontWeight: '800',
  },
  statsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    ...theme.shadow.card,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderRadius: 18,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ECEEE7',
  },
  statNum: {
    fontSize: 24,
    fontWeight: '900',
    color: theme.colors.textPrimary,
  },
  statLabel: {
    fontSize: 11,
    color: '#6B7280',
    fontWeight: '700',
    marginTop: 2,
  },
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 8,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: '#ECEEE7',
    ...theme.shadow.card,
  },
  navItem: {
    alignItems: 'center',
    paddingHorizontal: 14,
  },
  navEmoji: {
    fontSize: 20,
    opacity: 0.5,
  },
  navEmojiActive: {
    opacity: 1,
    transform: [{ scale: 1.1 }],
  },
  navLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#9CA3AF',
    marginTop: 2,
  },
  navLabelActive: {
    color: theme.colors.forestGreen,
    fontWeight: '800',
  },
});
