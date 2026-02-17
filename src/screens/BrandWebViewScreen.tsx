import React, {useState, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {WebView, WebViewNavigation} from 'react-native-webview';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {Brand} from '../data/brands';
import VirtualTryOnOverlay from '../components/VirtualTryOnOverlay';

type RootStackParamList = {
  Home: undefined;
  VirtualTour: {brand: Brand};
  BrandWebView: {brand: Brand};
};

type Props = NativeStackScreenProps<RootStackParamList, 'BrandWebView'>;

// Injected JS to track SPA-style URL changes
const URL_TRACKING_JS = `
(function() {
  var lastUrl = location.href;
  var observer = new MutationObserver(function() {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'urlChange', url: lastUrl }));
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });
})();
true;
`;

const BrandWebViewScreen: React.FC<Props> = ({route, navigation}) => {
  const {brand} = route.params;
  const [loading, setLoading] = useState(true);
  const [currentUrl, setCurrentUrl] = useState(brand.url);
  const [showTryOn, setShowTryOn] = useState(false);
  const webViewRef = useRef<WebView>(null);

  const handleNavigationStateChange = (navState: WebViewNavigation) => {
    if (navState.url) {
      setCurrentUrl(navState.url);
    }
  };

  const handleMessage = (event: {nativeEvent: {data: string}}) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'urlChange' && data.url) {
        setCurrentUrl(data.url);
      }
    } catch {
      // ignore non-JSON messages
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerContainer}>
        <View style={styles.appHeader}>
          <Text style={styles.appTitle}>MyStyleGuru</Text>
        </View>
        <View style={[styles.header, {backgroundColor: brand.color}]}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.backButton}>{'← Back'}</Text>
          </TouchableOpacity>
          <Text style={styles.brandName}>{brand.name}</Text>
          <View style={styles.placeholder} />
        </View>
      </View>

      <View style={styles.webviewContainer}>
        <WebView
          ref={webViewRef}
          source={{uri: brand.url}}
          onLoadStart={() => setLoading(true)}
          onLoadEnd={() => setLoading(false)}
          onNavigationStateChange={handleNavigationStateChange}
          onMessage={handleMessage}
          injectedJavaScript={URL_TRACKING_JS}
          userAgent="Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36"
          javaScriptEnabled={true}
          domStorageEnabled={true}
          thirdPartyCookiesEnabled={true}
          style={styles.webview}
        />
        {loading && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color={brand.color} />
            <Text style={styles.loadingText}>Loading {brand.name}...</Text>
          </View>
        )}
      </View>

      {/* Floating Virtual Try On button */}
      <TouchableOpacity
        style={[styles.tryOnButton, {backgroundColor: brand.color}]}
        onPress={() => {
          console.log('[BrandWebView] Opening TryOn with URL:', currentUrl);
          setShowTryOn(true);
        }}
        activeOpacity={0.8}>
        <Text style={styles.tryOnButtonText}>Virtual Try On</Text>
      </TouchableOpacity>

      {/* Virtual Try On Modal */}
      <Modal
        visible={showTryOn}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowTryOn(false)}>
        <VirtualTryOnOverlay
          url={currentUrl}
          brandColor={brand.color}
          onClose={() => setShowTryOn(false)}
        />
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  headerContainer: {},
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
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 1,
  },
  placeholder: {
    width: 50,
  },
  webviewContainer: {
    flex: 1,
  },
  webview: {
    flex: 1,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666666',
  },
  tryOnButton: {
    position: 'absolute',
    bottom: 30,
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 28,
    elevation: 4,
    shadowColor: '#000000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  tryOnButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});

export default BrandWebViewScreen;
