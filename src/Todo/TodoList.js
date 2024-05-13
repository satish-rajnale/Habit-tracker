import {Animated, Dimensions, ScrollView, StyleSheet, View} from 'react-native';
import {
  Text,
  Divider,
  SegmentedButtons,
  Appbar,
  Menu,
} from 'react-native-paper';
import {useContext, useEffect, useState} from 'react';
import TodoItem from './TodoItem';
import TodoForm from './TodoForm';
import uuid from 'react-native-uuid';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {ThemeContext} from '../../theme';
import React from 'react';
import {useFocusEffect} from '@react-navigation/native';
import TodoAnimation from '../Animations/TodoAnimation';
const initialTodos = [];
const deviceHeight = Dimensions.get('window').height;
const deviceWidth = Dimensions.get('window').width;
const FILTER_MAP = {
  All: () => true,
  Active: todo => !todo.completed,
  Completed: todo => todo.completed,
};

const TodoList = props => {
  const {theme} = useContext(ThemeContext);
  const [showAnimation, setShowAnimation] = React.useState(false);
  const [animationDone, setAnimationDOne] = React.useState(false);
  const fadeAnimation = useState(new Animated.Value(1))[0];

  useFocusEffect(
    React.useCallback(() => {
      if (!animationDone) {
        setShowAnimation(true);
        fadeAnimation.setValue(1);
        Animated.timing(fadeAnimation, {
          toValue: 0.2,
          duration: 2000, // Adjust the duration as needed
          useNativeDriver: true,
        }).start(({finished}) => {
          if (finished) {
            setAnimationDOne(true);
            setShowAnimation(false);
          }
        });
      }
    }, [props, animationDone]),
  );
  const [todos, setTodos] = useState(initialTodos);
  const [filter, setFilter] = useState('Active');
  const [activeSort, setActiveSort] = useState('completion');

  const removeTodo = id => {
    setTodos(prevTodos => {
      return prevTodos.filter(t => t.id !== id);
    });
  };

  useEffect(() => {
    async function loadTodos() {
      let sort_method = 'completion';
      let settings = await AsyncStorage.getItem('settings');
      if (settings) {
        settings = JSON.parse(settings);
        if (settings['sort_method']) {
          sort_method = settings['sort_method'];
          setActiveSort(settings['sort_method']);
        }
      }
      let storedTodos = await AsyncStorage.getItem('todos');
      if (storedTodos) {
        storedTodos = JSON.parse(storedTodos);

        if (sort_method == 'completion') {
          const completedTodos = storedTodos.filter(i => i.completed == true);
          const uncompletedTodos =
            storedTodos.filter(i => i.completed != true) ?? [];
          storedTodos = uncompletedTodos.concat(completedTodos);
        } else {
          const completedTodos = storedTodos.sort(
            (a, b) => b.created_at - a.created_at,
          );

          storedTodos = completedTodos;
        }

        setTodos(storedTodos);
      }
    }
    loadTodos();
  }, []);

  const addTodo = async text => {
    const newList = [
      ...todos,
      {
        text: text,
        id: uuid.v4(),
        created_at: new Date(),
        completed: false,
      },
    ];
    setTodos(newList);
    await AsyncStorage.setItem('todos', JSON.stringify(newList));
  };

  const toggleTodo = async id => {
    const updatetodos = todos.map(todo => {
      if (todo.id === id) {
        return {...todo, completed: !todo.completed};
      } else {
        return todo;
      }
    });
    setTodos(updatetodos);
    await AsyncStorage.setItem('todos', JSON.stringify(updatetodos));
  };

  const taskList = todos
    .filter(FILTER_MAP[filter])
    .map(todo => (
      <TodoItem
        todo={todo}
        key={todo.id}
        remove={removeTodo}
        toggle={toggleTodo}
      />
    ));
  const buttonStyles = {
    checkedColor: theme.values.colors.highlight,
    uncheckedColor: theme.values.colors.text,
  };
  const [visible, setVisible] = React.useState(false);
  const openMenu = () => setVisible(true);
  const closeMenu = () => setVisible(false);

  const sortItems = sortmethod => {
    if (sortmethod == 'completion') {
      const completedTodos = todos.filter(i => i.completed == true);
      const uncompletedTodos = todos.filter(i => i.completed != true) ?? [];
      const newlist = uncompletedTodos.concat(completedTodos);

      setTodos(newlist);
    } else {
      const completedTodos = todos.sort(
        (a, b) => new Date(b.created_at) - new Date(a.created_at),
      );
      console.log(completedTodos);
      setTodos(completedTodos);
    }
  };

  const changeSort = async sortmethod => {
    let settings = await AsyncStorage.getItem('settings');
    if (settings) {
      settings = JSON.parse(settings);
      settings['sort_method'] = sortmethod;
      await AsyncStorage.setItem('settings', JSON.stringify(settings));
      setActiveSort(sortmethod);
      sortItems(sortmethod);
    }
    closeMenu();
  };

  const removeCompleted = async () => {
    const filteredTodos = todos.filter(i => !i.completed);
    await AsyncStorage.setItem('todos', JSON.stringify(filteredTodos));
    setTodos(filteredTodos);
    closeMenu();
  };
  return (
    <View style={{backgroundColor: theme.values.colors.background, flex: 1}}>
      <Appbar.Header style={styles.heading}>
        <Appbar.Content
          titleStyle={{fontSize: 17, color: '#fff'}}
          title={"what's on the docket for today?"}
          color={theme.values.colors.text}
        />

        <Menu
          visible={visible}
          contentStyle={{
            backgroundColor: theme.values.colors.tabBackground,
            color: theme.values.colors.text,
          }}
          style={{
            backgroundColor: theme.values.colors.tabBackground,
            color: theme.values.colors.text,
          }}
          onDismiss={closeMenu}
          anchor={
            <Appbar.Action
              color={'#fff'}
              icon="dots-vertical"
              onPress={openMenu}
            />
          }>
          <Menu.Item
            titleStyle={{color: theme.values.colors.text}}
            onPress={() => {
              changeSort('date');
            }}
            title="Sort by latest"
          />
          <Menu.Item
            titleStyle={{color: theme.values.colors.text}}
            onPress={() => {
              changeSort('completion');
            }}
            title="Sort by incomplete"
          />
          <Menu.Item
            titleStyle={{color: theme.values.colors.text}}
            onPress={removeCompleted}
            title="Remove completed"
          />
        </Menu>
      </Appbar.Header>
      <TodoForm addTodo={addTodo} theme={theme} />

      {todos.length !== 0 ? (
        <ScrollView style={{marginTop: 10}}>{taskList}</ScrollView>
      ) : (
        <ScrollView style={{paddingTop: 150}}>
          <Text
            variant="titleLarge"
            style={{textAlign: 'center', color: theme.values.colors.text}}>
            your list is empty
          </Text>
        </ScrollView>
      )}
      {showAnimation && (
        <Animated.View
          style={{
            opacity: fadeAnimation,
            marginTop: -deviceHeight / 1.8,
          }}>
          <TodoAnimation />
        </Animated.View>
      )}
      <Divider horizontalInset={true} />

      <View style={styles.bottomBtns}>
        <SegmentedButtons
          value={filter}
          onValueChange={setFilter}
          textColor="red"
          theme={{
            colors: {
              secondaryContainer: '#dfc2fc',
            },
          }}
          buttons={[
            {
              value: 'All',
              label: 'All',

              ...buttonStyles,
            },
            {
              value: 'Active',
              label: 'Active',
              ...buttonStyles,
            },
            {
              value: 'Completed',
              label: 'Completed',
              ...buttonStyles,
            },
          ]}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  heading: {
    alignItems: 'center',
    fontSize: 16,
    height: 55,
    backgroundColor: '#7b03fc',
  },
  bottomBtns: {
    justifyContent: 'center',
    paddingTop: 20,
    paddingBottom: 10,
    paddingHorizontal: 15,
  },
});

export default TodoList;
