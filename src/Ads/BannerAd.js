import React from 'react';
import {View} from 'react-native';
import {BannerAdSize, BannerAd} from 'react-native-google-mobile-ads';

const BannerAdContainer = () => {
  return (
    <View style={{width: '100%'}}>
      {/* <BannerAd
        requestOptions={{
          testDevices: [], // Empty array to disable test mode
        }}
        unitId="ca-app-pub-6778958964832979/7083300900"
        size={BannerAdSize.FULL_BANNER}
        onAdLoaded={() => console.log('Ad loaded')}
        // onAdFailedToLoad={error => console.error(error)}
      /> */}
    </View>
  );
};

export default BannerAdContainer;
