import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Video from 'react-native-video';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {Brand} from '../data/brands';

type RootStackParamList = {
  Home: undefined;
  VirtualTour: {brand: Brand};
  IntroVideo: {brand: Brand};
  BrandWebView: {brand: Brand};
};

type Props = NativeStackScreenProps<RootStackParamList, 'IntroVideo'>;

// Short sample videos (~15 seconds each, small file size)
const SAMPLE_VIDEOS = [
  'https://www.w3schools.com/html/mov_bbb.mp4',
  'https://www.w3schools.com/html/movie.mp4',
  'https://www.w3schools.com/html/mov_bbb.mp4',
];

const IntroVideoScreen: React.FC<Props> = ({route, navigation}) => {
  const {brand} = route.params;
  const [loading, setLoading] = useState(true);

  const videoIndex = parseInt(brand.id, 10) % SAMPLE_VIDEOS.length;
  const videoUrl = SAMPLE_VIDEOS[videoIndex];

  const handleVideoEnd = () => {
    navigation.replace('BrandWebView', {brand});
  };

  const handleSkip = () => {
    navigation.replace('BrandWebView', {brand});
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.appHeader}>
        <Text style={styles.appTitle}>MyStyleGuru</Text>
      </View>

      <View style={styles.videoContainer}>
        <Video
          source={{uri: videoUrl}}
          style={styles.video}
          resizeMode="contain"
          paused={false}
          repeat={false}
          playInBackground={false}
          playWhenInactive={false}
          onReadyForDisplay={() => setLoading(false)}
          onEnd={handleVideoEnd}
          onError={() => {
            setLoading(false);
            handleSkip();
          }}
        />
        {loading && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color={brand.color} />
            <Text style={styles.loadingText}>Loading {brand.name} intro...</Text>
          </View>
        )}
      </View>

      <View style={[styles.footer, {backgroundColor: brand.color}]}>
        <Text style={styles.brandLabel}>{brand.name}</Text>
        <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
          <Text style={styles.skipText}>Skip to Store →</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  appHeader: {
    backgroundColor: '#1A1A1A',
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
  videoContainer: {
    flex: 1,
  },
  video: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#FFFFFF',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  brandLabel: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  skipButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  skipText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default IntroVideoScreen;
