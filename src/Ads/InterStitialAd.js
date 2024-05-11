import {InterstitialAd, AdEventType} from 'react-native-google-mobile-ads';
import React, {useEffect} from 'react';
import {View} from 'react-native';

const InterstitialAdContainer = () => {
  useEffect(() => {
    let interstitialAd = null;
    function loadAd() {
      interstitialAd = InterstitialAd.createForAdRequest(
        'ca-app-pub-6778958964832979/4701368500',
      );
      interstitialAd.load();
      let adTimer = null;
      interstitialAd.addAdEventListener(AdEventType.LOADED, () => {
        // adTimer = setInterval(() => {
        console.log('loading ad');

        interstitialAd.load();
        console.log('showing ad');

        interstitialAd.show();
        // }, 2000);
      });
    }

    setTimeout(() => {
      loadAd();
      const myinteval = setInterval(() => {
        interstitialAd = null;
        loadAd();
      }, 120000);
    }, 30000);

    // const timer = setInterval(() => {
    //   // Check if ad is loaded before showing
    //   if (interstitialRef.current.isLoaded()) {
    //     interstitialRef.current.show();
    //   }
    // }, 2000);

    // Clean up on unmount

    return () => {
      if (interstitialAd) {
        interstitialAd?.removeAllListeners();
      }
    };
  }, []);
  return (
    <View style={{width: '100%'}}>
      {/* <BannerAd
        unitId="ca-app-pub-6778958964832979/7083300900"
        size={BannerAdSize.FULL_BANNER}
      /> */}
    </View>
  );
};

export default InterstitialAdContainer;
