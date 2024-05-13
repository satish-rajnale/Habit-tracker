import React from 'react';
import LottieView from 'lottie-react-native';

export default function TodoAnimation({opacity}) {
  return (
    <>
      <LottieView
      speed={1.6}
        source={require(`./todo.json`)}
        style={{width: '100%', height: '100%', opacity: opacity ?? 1}}
        autoPlay
        loop
      />
    </>
  );
}
