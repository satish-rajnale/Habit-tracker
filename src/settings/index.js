import * as React from 'react';
import {Appbar, Button, Divider, Switch, Text} from 'react-native-paper';
import {View, Share} from 'react-native';
import MainScreenStyle from '../Main/Style/MainScreenStyle';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useTheme} from 'react-native-paper';

// import Share from 'react-native-share';

const Settings = props => {
  const theme = useTheme();

  const [settings, setSettings] = React.useState({
    vibrate: true,
  });

  const onToggleSwitch = async key => {
    const updatedSettings = {...settings, [key]: !settings[key]};
    setSettings(updatedSettings);
    console.log('updating settings', updatedSettings);
    await AsyncStorage.setItem('settings', JSON.stringify(updatedSettings));
  };
  React.useEffect(() => {
    async function loadSettings() {
      let savedSettings = await AsyncStorage.getItem('settings');
      if (savedSettings) {
        savedSettings = JSON.parse(savedSettings);
        setSettings(savedSettings);
      }
    }
    loadSettings();
  }, []);

  const Styles = {
    textStyle: {
      fontSize: 19,
      color: theme.colors.text,
    },
  };

  const shareAppLink = async () => {
    try {
      const url = 'https://yourappstorelink.com';
      const message = 'Check out this awesome app!';
      await Share.share({
        message: `${message}\n${url}`,
      });
    } catch (error) {
      console.error('Error sharing:', error.message);
    }
  };
  return (
    <>
      <Appbar.Header style={{backgroundColor: theme.colors.tabBackground}}>
        {/* <Appbar.BackAction onPress={() => props.navigation.goBack()} /> */}
        <Appbar.Content color={theme.colors.text} title={'Settings'} />
      </Appbar.Header>
      <View
        style={{
          backgroundColor: "#171717",
          flex: 1,
          padding: 10,
        }}>
        <Text style={Styles.textStyle}>About Us</Text>
        <Text style={{fontSize: 17, marginVertical: 10, color: '#c0c2c4'}}>
          Habit Hive is your personal companion for cultivating positive habits
          and achieving your goals. With intuitive tracking features and
          motivational tools, our app empowers you to build lasting habits that
          enhance your well-being. Join our supportive community and embark on a
          journey of self-improvement today!
        </Text>
        <Divider />
        <Button
          style={{
            backgroundColor: '#525252',
            borderRadius: 3,
            marginVertical: 10,
            width: 100,
          }}>
          <Text style={Styles.textStyle}>Rate Us</Text>
        </Button>
        <Button
          style={{
            backgroundColor: '#525252',
            borderRadius: 3,
            marginVertical: 10,
            width: 100,
          }}
          onPress={shareAppLink}>
          <Text style={Styles.textStyle}>Share</Text>
        </Button>
        <View
          style={{
            flexDirection: 'row',
            marginVertical: 5,
            justifyContent: 'space-between',
          }}>
          <Text style={Styles.textStyle}>Vibrate on Touch</Text>
          <Switch
            value={settings.vibrate}
            onValueChange={() => onToggleSwitch('vibrate')}
          />
        </View>
      </View>
    </>
  );
};

export default Settings;
