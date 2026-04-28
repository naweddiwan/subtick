import React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { Colors } from '@/theme/colors';

type Intensity = 'small' | 'large';

const CONFIG: Record<
  Intensity,
  { count: number; spread: number; duration: number; rise: number }
> = {
  small: { count: 14, spread: 70, duration: 750, rise: 28 },
  large: { count: 32, spread: 150, duration: 1100, rise: 50 },
};

interface Props {
  trigger: number;
  intensity: Intensity;
}

type ParticleSpec = {
  id: string;
  color: string;
  size: number;
  angle: number;
  distance: number;
  rise: number;
  rotation: number;
};

export function Celebration({ trigger, intensity }: Props) {
  const config = CONFIG[intensity];
  const [bursts, setBursts] = React.useState<ParticleSpec[][]>([]);

  React.useEffect(() => {
    if (trigger <= 0) return;
    const spec: ParticleSpec[] = Array.from({ length: config.count }, (_, i) => ({
      id: `${trigger}-${i}`,
      color:
        Colors.celebration[
          Math.floor(Math.random() * Colors.celebration.length)
        ],
      size: 4 + Math.random() * 5,
      angle: Math.random() * Math.PI * 2,
      distance: (0.5 + Math.random() * 0.5) * config.spread,
      rise: config.rise * (0.4 + Math.random()),
      rotation: (Math.random() - 0.5) * 720,
    }));
    setBursts((prev) => [...prev, spec]);
    const timer = setTimeout(() => {
      setBursts((prev) => prev.slice(1));
    }, config.duration + 100);
    return () => clearTimeout(timer);
  }, [trigger, config.count, config.spread, config.rise, config.duration]);

  return (
    <View pointerEvents="none" style={styles.container}>
      {bursts.map((burst, i) => (
        <View key={i} style={StyleSheet.absoluteFillObject}>
          {burst.map((p) => (
            <Particle key={p.id} spec={p} duration={config.duration} />
          ))}
        </View>
      ))}
    </View>
  );
}

function Particle({
  spec,
  duration,
}: {
  spec: ParticleSpec;
  duration: number;
}) {
  const progress = useSharedValue(0);

  React.useEffect(() => {
    progress.value = withTiming(1, {
      duration,
      easing: Easing.out(Easing.cubic),
    });
  }, [duration, progress]);

  const style = useAnimatedStyle(() => {
    const t = progress.value;
    const dx = Math.cos(spec.angle) * spec.distance * t;
    const dy = Math.sin(spec.angle) * spec.distance * t - spec.rise * t;
    return {
      opacity: 1 - t,
      transform: [
        { translateX: dx },
        { translateY: dy },
        { rotate: `${spec.rotation * t}deg` },
        { scale: 1 - 0.4 * t },
      ],
    };
  });

  return (
    <Animated.View
      style={[
        styles.particle,
        {
          width: spec.size,
          height: spec.size * 1.6,
          backgroundColor: spec.color,
        },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  particle: {
    position: 'absolute',
    borderRadius: 2,
  },
});
