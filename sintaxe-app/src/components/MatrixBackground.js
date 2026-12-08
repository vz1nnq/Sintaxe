import React, { useEffect, useState } from 'react';
import { Animated, Dimensions, StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../theme';

const GLYPHS = ['0', '1', '<', '>', '/', '{', '}', ';', '=>', 'const', 'function'];
const COLUMN_COUNT = 9;
const COLUMN_HEIGHT = 340;

function createColumn(index) {
  return Array.from({ length: 18 }, (_, glyphIndex) =>
    GLYPHS[(index * 7 + glyphIndex * 3) % GLYPHS.length]
  ).join('\n');
}

export default function MatrixBackground() {
  const { width, height } = Dimensions.get('window');
  const [columns] = useState(() =>
    Array.from({ length: COLUMN_COUNT }, () => new Animated.Value(0))
  );

  useEffect(() => {
    const animations = columns.map((position, index) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(index * 520),
          Animated.timing(position, {
            toValue: 1,
            duration: 10500 + index * 650,
            isInteraction: false,
            useNativeDriver: true,
          }),
        ])
      )
    );

    animations.forEach((animation) => animation.start());
    return () => animations.forEach((animation) => animation.stop());
  }, [columns]);

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {columns.map((position, index) => {
        const translateY = position.interpolate({
          inputRange: [0, 1],
          outputRange: [-COLUMN_HEIGHT, height + COLUMN_HEIGHT],
        });

        return (
          <Animated.View
            key={index}
            style={[
              styles.column,
              {
                left: (width / COLUMN_COUNT) * index + 4,
                opacity: 0.055 + (index % 3) * 0.018,
                transform: [{ translateY }],
              },
            ]}
          >
            <Text style={styles.glyphs}>{createColumn(index)}</Text>
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  column: {
    position: 'absolute',
    top: 0,
  },
  glyphs: {
    color: COLORS.primary,
    fontFamily: 'monospace',
    fontSize: 11,
    lineHeight: 19,
  },
});
