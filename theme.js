import React, {createContext, useState} from 'react';
import {useColorScheme} from 'react-native';
const LightTheme = {
  dark: false,
  colors: {
    primary: '#007bff',
    background: '#e2e1e3',
    tabBackground: '#fff',
    sectionsBackground: '#fff',
    text: '#000',
    highlight: '#8950f2',
  },
};

const DarkTheme = {
  dark: true,
  colors: {
    primary: '#ffc107',
    tabBackground: '#2e2d2d',
    sectionsBackground: '#525252',

    background: '#262526',
    text: '#fff',
    highlight: '#7b03fc',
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
