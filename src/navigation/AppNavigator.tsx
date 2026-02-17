import React from 'react';
import {enableScreens} from 'react-native-screens';
import {NavigationContainer} from '@react-navigation/native';

enableScreens();
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {Brand} from '../data/brands';
import HomeScreen from '../screens/HomeScreen';
import VirtualTourScreen from '../screens/VirtualTourScreen';
import BrandWebViewScreen from '../screens/BrandWebViewScreen';
import IntroVideoScreen from '../screens/IntroVideoScreen';

export type RootStackParamList = {
  Home: undefined;
  VirtualTour: {brand: Brand};
  IntroVideo: {brand: Brand};
  BrandWebView: {brand: Brand};
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const AppNavigator: React.FC = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{headerShown: false}}>
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="VirtualTour" component={VirtualTourScreen} />
        <Stack.Screen name="IntroVideo" component={IntroVideoScreen} />
        <Stack.Screen name="BrandWebView" component={BrandWebViewScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
