import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, PanResponder } from 'react-native';
import { SIDEBAR_WIDTH } from '../components/sidebar/nav';

export function useSidebarDrawer(isOpen: boolean, isDesktop: boolean, onClose: () => void) {
  const slideAnim = useRef(new Animated.Value(isDesktop ? 0 : -SIDEBAR_WIDTH)).current;
  const overlayAnim = useRef(new Animated.Value(0)).current;
  const [isVisible, setIsVisible] = useState(isOpen);
  const isOpenRef = useRef(isOpen);
  const onCloseRef = useRef(onClose);

  isOpenRef.current = isOpen;
  onCloseRef.current = onClose;

  useEffect(() => {
    if (isDesktop) {
      setIsVisible(true);
      return;
    }

    if (isOpen) {
      setIsVisible(true);
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(overlayAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
      return;
    }

    const animation = Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: -SIDEBAR_WIDTH,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(overlayAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]);
    animation.start(({ finished }) => {
      if (finished) setIsVisible(false);
    });
    return () => animation.stop();
  }, [isOpen, isDesktop, slideAnim, overlayAnim]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onPanResponderMove: (_evt, gestureState) => {
          if (gestureState.dx < 0 && isOpenRef.current) {
            slideAnim.setValue(Math.max(-SIDEBAR_WIDTH, gestureState.dx));
          }
        },
        onPanResponderRelease: (_evt, gestureState) => {
          if (gestureState.dx < -50 || gestureState.vx < -0.5) {
            onCloseRef.current();
          } else if (isOpenRef.current) {
            Animated.spring(slideAnim, {
              toValue: 0,
              useNativeDriver: true,
            }).start();
          }
        },
      }),
    [slideAnim]
  );

  return { slideAnim, overlayAnim, isVisible, panResponder };
}
