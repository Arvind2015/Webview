import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity, StatusBar} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {Brand} from '../data/brands';
import ImageCarousel from '../components/ImageCarousel';

type RootStackParamList = {
  Home: undefined;
  VirtualTour: {brand: Brand};
  BrandWebView: {brand: Brand};
};

type Props = NativeStackScreenProps<RootStackParamList, 'VirtualTour'>;

const VirtualTourScreen: React.FC<Props> = ({route, navigation}) => {
  const {brand} = route.params;

  const handleShopNow = () => {
    navigation.navigate('IntroVideo', {brand});
  };

  return (
    <SafeAreaView style={[styles.container, {backgroundColor: brand.color}]}>
      <View style={styles.appHeader}>
        <Text style={styles.appTitle}>MyStyleGuru</Text>
      </View>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>{'← Back'}</Text>
        </TouchableOpacity>
        <Text style={styles.brandName}>{brand.name}</Text>
        <View style={styles.placeholder} />
      </View>

      <View style={styles.carouselContainer}>
        <ImageCarousel images={brand.images} />
      </View>

      <View style={styles.footer}>
        <Text style={styles.tourText}>Swipe to explore the store</Text>
        <TouchableOpacity style={styles.shopButton} onPress={handleShopNow}>
          <Text style={styles.shopButtonText}>Shop Now</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  appHeader: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    alignItems: 'center',
  },
  appTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  brandName: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 1,
  },
  placeholder: {
    width: 50,
  },
  carouselContainer: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
    marginHorizontal: 16,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 16,
  },
  tourText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
    marginBottom: 16,
  },
  shopButton: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 48,
    paddingVertical: 16,
    borderRadius: 30,
  },
  shopButtonText: {
    color: '#1A1A1A',
    fontSize: 18,
    fontWeight: '700',
  },
});

export default VirtualTourScreen;
