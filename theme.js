import React, {createContext, useState} from 'react';
import {useColorScheme} from 'react-native';
const LightTheme = {
  dark: false,
  colors: {
    primary: '#8950f2',
    background: '#F8F9FA',
    tabBackground: '#FFFFFF',
    sectionsBackground: '#FFFFFF',
    text: '#1A1A1A',
    highlight: '#8950f2',
  },
};

const DarkTheme = {
  dark: true,
  colors: {
    primary: '#8950f2',
    tabBackground: '#1A1A1A',
    sectionsBackground: '#2D2D2D',
    background: '#121212',
    text: '#FFFFFF',
    highlight: '#8950f2',
  },
};
const ThemeContext = createContext({
  theme: {name: 'light', values: LightTheme},
  setTheme: key => {
    console.log('updating');
    return;
  },
});

const ThemeProvider = ({children}) => {
  const isDarkMode = useColorScheme() === 'dark';
  const [theme, setTheme] = useState({
    name: useColorScheme(),
    values: isDarkMode ? DarkTheme : LightTheme,
  }); // Initial theme

  const toggleTheme = key => {
    setTheme({name: key, values: key == 'light' ? LightTheme : DarkTheme});
  };

  return (
    <ThemeContext.Provider value={{theme, setTheme: toggleTheme}}>
      {children}
    </ThemeContext.Provider>
  );
};

export {ThemeContext, ThemeProvider};
