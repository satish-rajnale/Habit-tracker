import {useState} from 'react';
import {View, Text, ActivityIndicator} from 'react-native';

import ColorPicker from 'react-native-wheel-color-picker';

const CustomColorPicker = ({onColorChange}) => {
  const [state, setState] = useState({
    currentColor: '',
    swatchesOnly: '',
    swatchesLast: '',
    swatchesEnabled: '',
    disc: '',
  });
  return (
    <View style={{height: 300}}>
      <ColorPicker
        color={state.currentColor}
        swatchesOnly={state.swatchesOnly}
        onColorChange={onColorChange}
        // onColorChangeComplete={this.onColorChangeComplete}
        thumbSize={40}
        sliderSize={40}
        noSnap={false}
        row={false}
        // sliderHidden
        // swatchesLast={state.swatchesLast}
        swatches={false}
        // discrete={state.disc}
        wheelLodingIndicator={<ActivityIndicator size={40} />}
        sliderLodingIndicator={<ActivityIndicator size={20} />}
        useNativeDriver={false}
        useNativeLayout={false}
      />
    </View>
  );
};

export default CustomColorPicker;
