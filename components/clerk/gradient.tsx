import {
  Blur,
  Canvas,
  RadialGradient,
  Rect,
  vec,
} from "@shopify/react-native-skia";
import React, { useEffect } from "react";
import { Dimensions, StyleSheet, View } from "react-native";
import {
  useDerivedValue,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from "react-native-reanimated";

const { width, height } = Dimensions.get("screen");

const visualConfig = {
  blur: 9,
  center: {
    x: width / 2,
    y: height / 2,
  },
} as const;

const animationConfig = {
  durations: {
    MOUNT: 2000,
    SPEAKING_TRANSITION: 600,
    QUIET_TRANSITION: 400,
    PULSE: 1000,
  },
  spring: {
    damping: 10,
    stiffness: 50,
  },
};

const radiusConfig = {
  minScale: 0.6,
  maxScale: 1.4,
  speakingScale: 1.0,
  queitScale: 0.6,
  baseRadius: {
    default: width,
    speaking: width / 4,
  },
};

type GradientPosition = "top" | "center" | "bottom";

interface GradientProps {
  position: GradientPosition;
  isSpeaking: boolean;
}

const getTargetY = (position: GradientPosition) => {
  switch (position) {
    case "top":
      return 0;
    case "center":
      return visualConfig.center.y;
    case "bottom":
      return height;
    default:
      return visualConfig.center.y;
  }
};

const calculateRadiusBounds = (baseRadius: number) => {
  "worklet";
  return {
    min: baseRadius * radiusConfig.minScale,
    max: baseRadius * radiusConfig.maxScale,
  };
};

const calculateTargetRadius = (baseRadius: number, isSpeaking: boolean) => {
  "worklet";
  const { min, max } = calculateRadiusBounds(baseRadius);
  const scale = isSpeaking
    ? radiusConfig.speakingScale
    : radiusConfig.queitScale;

  return min + (max - min) * scale;
};

const Gradient = ({ position, isSpeaking }: GradientProps) => {
  const animatedY = useSharedValue(0);
  const radiusScale = useSharedValue(1);
  const baseRadiusValue = useSharedValue(radiusConfig.baseRadius.default);
  const mountRadius = useSharedValue(0);

  const center = useDerivedValue(() => {
    return vec(visualConfig.center.x, animatedY.value);
  });

  const animatedRadius = useDerivedValue(() => {
    const { min, max } = calculateRadiusBounds(baseRadiusValue.value);
    const calculatedRadius = min + (max - min) * radiusScale.value;
    return mountRadius.value < calculatedRadius
      ? mountRadius.value
      : calculatedRadius;
  });

  useEffect(() => {
    animatedY.value = getTargetY(position);
  }, []);

  useEffect(() => {
    const targetY = getTargetY(position);
    animatedY.value = withSpring(targetY, animationConfig.spring);
  }, [position, animatedY]);

  useEffect(() => {
    const targetRadius = calculateTargetRadius(
      radiusConfig.baseRadius.default,
      isSpeaking
    );
    mountRadius.value = withTiming(targetRadius, {
      duration: animationConfig.durations.MOUNT,
    });
  }, []);

  useEffect(() => {
    const duration = animationConfig.durations.SPEAKING_TRANSITION;

    if (isSpeaking) {
      baseRadiusValue.value = withTiming(radiusConfig.baseRadius.speaking, {
        duration,
      });
      animatedY.value = withTiming(getTargetY("center"));
    } else {
      baseRadiusValue.value = withTiming(radiusConfig.baseRadius.default);
      animatedY.value = withTiming(getTargetY(position), { duration });
    }
  }, [isSpeaking, baseRadiusValue, animatedY, position]);

  useEffect(() => {
    if (isSpeaking) {
      radiusScale.value = withRepeat(
        withTiming(radiusConfig.speakingScale, {
          duration: animationConfig.durations.PULSE,
        }),
        -1,
        true
      );
    } else {
      radiusScale.value = withTiming(radiusConfig.queitScale, {
        duration: animationConfig.durations.QUIET_TRANSITION,
      });
    }
  }, [isSpeaking, radiusScale]);

  return (
    <View style={StyleSheet.absoluteFill}>
      <Canvas style={{ flex: 1 }}>
        <Rect
          x={0}
          y={0}
          width={width}
          height={height}
        >
          <RadialGradient
            c={center}
            r={animatedRadius}
            colors={[
              Colors.mediumBlue,
              Colors.lightBlue,
              Colors.teal,
              Colors.iceBlue,
              Colors.white,
            ]}
          />
          <Blur
            blur={visualConfig.blur}
            mode="clamp"
          />
        </Rect>
      </Canvas>
    </View>
  );
};

const Colors = {
  white: "#FFFFFf",
  teal: "#5AC8FA",
  mediumBlue: "#007AFF",
  lightBlue: "#4DA6FF",
  iceBlue: "#E6F3FF",
};

export default Gradient;
