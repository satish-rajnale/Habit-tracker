import React from 'react';
import LottieView from 'lottie-react-native';

export default function CongratsAnimation({opacity}) {
  return (
    <>
      <LottieView
        source={require(`./congrats.json`)}
        speed={2}
        containerProps={{style: {backfaceVisibility: 'hidden'}}}
        style={{width: '100%', height: '100%', opacity: opacity ?? 1}}
        autoPlay
        loop
      />
    </>
  );
}
