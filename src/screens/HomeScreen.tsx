import React from 'react';
import {View, Text, FlatList, StyleSheet, StatusBar, TouchableOpacity} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {brands, Brand} from '../data/brands';

type RootStackParamList = {
  Home: undefined;
  IntroVideo: {brand: Brand};
  BrandWebView: {brand: Brand};
};

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

const HomeScreen: React.FC<Props> = ({navigation}) => {
  const handleBrandPress = (brand: Brand) => {
    navigation.navigate('IntroVideo', {brand});
  };

  const renderFloorItem = ({item}: {item: Brand}) => (
    <TouchableOpacity
      style={styles.floorRow}
      onPress={() => handleBrandPress(item)}
      activeOpacity={0.7}>
      <View style={[styles.floorBadge, {backgroundColor: item.color}]}>
        <Text style={styles.floorNumber}>{item.floor}</Text>
      </View>
      <View style={styles.floorInfo}>
        <Text style={styles.brandName}>{item.name}</Text>
        <Text style={styles.category}>{item.category}</Text>
      </View>
      <View style={styles.arrowContainer}>
        <Text style={styles.arrow}>{'>'}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor="#1A1A1A" />

      <View style={styles.directoryHeader}>
        <Text style={styles.mallName}>MyStyleGuru</Text>
        <View style={styles.divider} />
        <Text style={styles.directoryTitle}>STORE DIRECTORY</Text>
        <Text style={styles.directorySubtitle}>Select a floor to explore</Text>
      </View>

      <View style={styles.boardContainer}>
        <View style={styles.boardHeader}>
          <Text style={styles.boardHeaderText}>FLOOR</Text>
          <Text style={styles.boardHeaderText}>STORE</Text>
          <Text style={styles.boardHeaderText} />
        </View>
        <FlatList
          data={brands}
          keyExtractor={item => item.id}
          renderItem={renderFloorItem}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          contentContainerStyle={styles.list}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A1A1A',
  },
  directoryHeader: {
    alignItems: 'center',
    paddingTop: 24,
    paddingBottom: 20,
    paddingHorizontal: 16,
  },
  mallName: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 2,
  },
  divider: {
    width: 60,
    height: 2,
    backgroundColor: '#D4AF37',
    marginVertical: 12,
  },
  directoryTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#D4AF37',
    letterSpacing: 3,
  },
  directorySubtitle: {
    fontSize: 13,
    color: '#999999',
    marginTop: 6,
  },
  boardContainer: {
    flex: 1,
    backgroundColor: '#F5F5F0',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
  },
  boardHeader: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: '#E8E8E0',
    borderBottomWidth: 1,
    borderBottomColor: '#D0D0C8',
  },
  boardHeaderText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#888888',
    letterSpacing: 2,
    flex: 1,
  },
  list: {
    paddingVertical: 8,
  },
  floorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  floorBadge: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  floorNumber: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
  },
  floorInfo: {
    flex: 1,
    marginLeft: 16,
  },
  brandName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A1A1A',
    letterSpacing: 1,
  },
  category: {
    fontSize: 13,
    color: '#888888',
    marginTop: 2,
  },
  arrowContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E8E8E0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrow: {
    fontSize: 16,
    fontWeight: '700',
    color: '#666666',
  },
  separator: {
    height: 1,
    backgroundColor: '#E0E0D8',
    marginHorizontal: 20,
  },
});

export default HomeScreen;
