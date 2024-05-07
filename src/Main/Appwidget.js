// MyComponent.js

import React from 'react';
import {View, Button} from 'react-native';
// CustomWidgetModule.js

import {NativeModules} from 'react-native';

// const { CustomWidgetModule } = NativeModules;

import {FlexWidget, TextWidget} from 'react-native-android-widget';

function MyWidget() {
  return (
    <FlexWidget style={{backgroundColor: '#fff'}}>
      <TextWidget
        text="My skealm"
        style={{
          fontSize: 32,
          fontFamily: 'Inter',
          color: '#000',
        }}
      />
    </FlexWidget>
  );
}

export default MyWidget;
