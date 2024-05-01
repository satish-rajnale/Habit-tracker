import React from 'react';
import {View, Image, Text, SafeAreaView, TouchableOpacity} from 'react-native';
import AppHeaderStyle from './Styles/AppHeaderStyle';
import { Divider } from 'react-native-paper';

export default class AppHeader extends React.Component {
  goToPage = async route => {
    this.props.navigation.navigate(route);
  };

  render() {
    return (
      <SafeAreaView style={AppHeaderStyle.safeArea}>
        <View style={AppHeaderStyle.container}>
          <View>
            <Image
              source={require('../../assets/habit-hive-high-resolution-logo-white-transparent.png')}
              style={AppHeaderStyle.headerLogo}
            />
          </View>
          <Text style={{color: '#fff', fontSize: 25}}> Habit Hive</Text>
        </View>
        <Divider style={{marginBottom:10}} />
      </SafeAreaView>
    );
  }
}
