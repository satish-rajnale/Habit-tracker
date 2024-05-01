import {StyleSheet} from 'react-native';
import { ifIphoneX } from 'react-native-iphone-x-helper';

const AppHeaderStyle = StyleSheet.create({
    safeArea: {
        backgroundColor: '#171717',
    },
    container: {
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        height: 70,
        paddingBottom: 10,
        marginTop: ifIphoneX(10, 20),
    },
    headerLogo: {
        width: 80,
        height: 60,
        resizeMode: 'contain',
    }
  
});

export default AppHeaderStyle;
