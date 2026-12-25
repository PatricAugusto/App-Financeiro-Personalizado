import { useRef, useState, type ReactNode } from 'react';
import { Pressable, ScrollView, View, type ScrollViewInstance } from 'react-native';
import { HEX } from '../../theme';
import { Icon } from '../Icon/Icon';
import { ACTION_WIDTH, styles } from './SwipeRow.styles';

// Deslizar para a esquerda revela o botão de excluir.
export function SwipeRow({
  children,
  actionLabel,
  onAction,
}: {
  children: ReactNode;
  actionLabel: string;
  onAction: () => void;
}) {
  const [width, setWidth] = useState(0);
  const scroll = useRef<ScrollViewInstance>(null);

  return (
    <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      <ScrollView
        bounces={false}
        disableIntervalMomentum
        horizontal
        keyboardShouldPersistTaps="handled"
        ref={scroll}
        showsHorizontalScrollIndicator={false}
        snapToOffsets={[0, ACTION_WIDTH]}
      >
        <View style={width ? { width } : undefined}>{children}</View>
        <Pressable
          accessibilityLabel={actionLabel}
          accessibilityRole="button"
          onPress={() => {
            scroll.current?.scrollTo({ x: 0 });
            onAction();
          }}
          style={styles.action}
        >
          <Icon color={HEX.void} name="trash" size={22} />
        </Pressable>
      </ScrollView>
    </View>
  );
}
