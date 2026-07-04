import React, { useRef } from 'react';
import { Animated, ImageProps } from 'react-native';

/**
 * Drop-in Image replacement that fades in once the bitmap has loaded,
 * so thumbnails appear smoothly instead of popping in.
 */
export function FadeInImage({ style, ...rest }: ImageProps) {
  const opacity = useRef(new Animated.Value(0)).current;

  const handleLoad = () => {
    Animated.timing(opacity, {
      toValue: 1,
      duration: 220,
      useNativeDriver: true,
    }).start();
  };

  return <Animated.Image {...rest} style={[style, { opacity }]} onLoad={handleLoad} />;
}
