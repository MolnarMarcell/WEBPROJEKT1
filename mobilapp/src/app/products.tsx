import { StyleSheet, Text, View, useColorScheme } from 'react-native';

export default function ProductsScreen() {
  const scheme = useColorScheme();

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: scheme === 'dark' ? '#000' : '#fff' },
      ]}>
      <Text style={[styles.title, { color: scheme === 'dark' ? '#fff' : '#000' }]}>
        Products Screen
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
  },
});