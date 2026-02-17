import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import {Brand} from '../data/brands';

const {width} = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2;

interface BrandCardProps {
  brand: Brand;
  onPress: (brand: Brand) => void;
}

const BrandCard: React.FC<BrandCardProps> = ({brand, onPress}) => {
  return (
    <TouchableOpacity
      style={[styles.card, {backgroundColor: brand.color}]}
      onPress={() => onPress(brand)}
      activeOpacity={0.8}>
      <View style={styles.content}>
        <Text style={styles.brandName}>{brand.name}</Text>
        <View style={styles.button}>
          <Text style={styles.buttonText}>Visit Store</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    height: CARD_WIDTH * 1.2,
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  brandName: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 20,
    letterSpacing: 2,
  },
  button: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default BrandCard;
