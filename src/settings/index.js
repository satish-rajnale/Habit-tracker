import * as React from 'react';
import {
  Appbar,
  Button,
  Divider,
  Icon,
  Menu,
  Switch,
  Text,
} from 'react-native-paper';
import {View, Share, TouchableOpacity, Linking} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {ThemeContext} from '../../theme';

// import Share from 'react-native-share';

const Settings = props => {
  const {theme, setTheme} = React.useContext(ThemeContext);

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
      fontSize: 16,
      color: theme?.values?.colors.text,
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

  const [visible, setVisible] = React.useState(false);

  const openMenu = () => setVisible(true);

  const closeMenu = () => setVisible(false);
  const updateTheme = async ses => {
    setTheme(ses);
    setVisible(false);
  };
  console.log('theme', theme);
  return (
    <>
      <Appbar.Header
        style={{backgroundColor: theme?.values?.colors.tabBackground}}>
        {/* <Appbar.BackAction onPress={() => props.navigation.goBack()} /> */}
        <Appbar.Content color={theme?.values?.colors.text} title={'Settings'} />
      </Appbar.Header>
      <View
        style={{
          backgroundColor: theme.values.colors.background,
          flex: 1,
          padding: 10,
        }}>
        <View
          style={{
            backgroundColor: theme.values.colors.sectionsBackground,
            padding: 10,
            borderRadius: 10,
          }}>
          <Text style={Styles.textStyle}>About Us</Text>
          <Text style={{fontSize: 17, marginVertical: 10, color: '#c0c2c4'}}>
            Skealm is your personal companion for cultivating positive habits
            and achieving your goals. With intuitive tracking features and
            motivational tools, our app empowers you to build lasting habits
            that enhance your well-being. This app is developed combining tools
            which I use daily and want to share with you all. Will keep
            improving bit by bit. Thank you for your support!
          </Text>
        </View>

        <Divider style={{marginVertical: 10}} />
        <Button
          style={{
            backgroundColor: theme.values.colors.sectionsBackground,
            borderRadius: 10,

            marginVertical: 10,
          }}
          onPress={() => Linking.openURL("https://play.google.com/store/apps/details?id=habittracker.todolist.tickit.daily.planner")}
          >
          <Text style={Styles.textStyle}>Rate Us</Text>
        </Button>
        <Button
          style={{
            backgroundColor: theme.values.colors.sectionsBackground,
            borderRadius: 10,

            marginVertical: 10,
          }}
          onPress={shareAppLink}>
          <Text style={Styles.textStyle}>Share</Text>
        </Button>
        <View
          style={{
            marginVertical: 5,
            borderRadius: 10,
            backgroundColor: theme.values.colors.sectionsBackground,
            padding: 10,
            justifyContent: 'space-between',
          }}>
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
          <View
            style={{
              flexDirection: 'row',
              marginVertical: 5,
              justifyContent: 'space-between',
            }}>
            <Text style={Styles.textStyle}>Change theme</Text>
            <Menu
              visible={visible}
              contentStyle={{
                backgroundColor: theme.values.colors.tabBackground,
              }}
              onDismiss={closeMenu}
              anchor={
                <TouchableOpacity
                  style={{flexDirection: 'row', alignItems: 'center'}}
                  onPress={openMenu}>
                  <Text style={Styles.textStyle}>
                    {theme.name[0].toUpperCase() +
                      theme.name.slice(1, theme.name.length)}
                  </Text>
                  <Icon source="chevron-right" color={'#000'} size={30} />
                </TouchableOpacity>
              }>
              <Menu.Item
                titleStyle={{color: theme.values.colors.text}}
                onPress={() => updateTheme('dark')}
                title="Dark"
              />
              <Menu.Item    titleStyle={{color: theme.values.colors.text}} onPress={() => updateTheme('light')} title="Light" />
            </Menu>
          </View>
        </View>
      </View>
    </>
  );
};

export default Settings;
