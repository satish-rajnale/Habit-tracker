import {Animated, ScrollView, StyleSheet, Text, View} from 'react-native';
import React, {useContext, useState} from 'react';
import TrackCHart from './chart';
import BannerAdContainer from '../Ads/BannerAd';
import {ThemeContext} from '../../theme';
import StatsAnimation from '../Animations/StatsAnimation';
import { useFocusEffect } from '@react-navigation/native';

const Reports = props => {
  const {theme} = useContext(ThemeContext);
  const [showAnimation, setShowAnimation] = React.useState(false);
  const fadeAnimation = useState(new Animated.Value(1))[0];

  useFocusEffect(
    React.useCallback(() => {
      setShowAnimation(true);
      fadeAnimation.setValue(1);
      Animated.timing(fadeAnimation, {
        toValue: 0.2,
        duration: 1000, // Adjust the duration as needed
        useNativeDriver: true,
      }).start(() => {
        setShowAnimation(false);
      });
    }, [props]),
  );

  return (
    <View style={{flex: 1, backgroundColor: theme.values.colors.background}}>
      <ScrollView>
        <TrackCHart />
      </ScrollView>
      <View style={{position: 'absolute', bottom: 0}}>
        <BannerAdContainer />
      </View>
      {showAnimation && (
        <Animated.View style={{opacity: fadeAnimation}}>
          <StatsAnimation />
        </Animated.View>
      )}
    </View>
  );
};

export default Reports;

const styles = StyleSheet.create({});
