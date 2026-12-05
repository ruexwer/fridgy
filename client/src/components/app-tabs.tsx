import { Ionicons } from "@expo/vector-icons";
import {
  TabList,
  Tabs,
  TabSlot,
  TabTrigger,
  type TabListProps,
  type TabTriggerSlotProps,
} from "expo-router/ui";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { ScanColors, ScanFonts, useScanTheme } from "@/constants/scan-theme";
import { MaxContentWidth } from "@/constants/theme";
import { TAB_BAR_HEIGHT, useTabBar } from "@/hooks/use-tab-bar";

export default function AppTabs() {
  return (
    <Tabs>
      <TabSlot style={{ flex: 1 }} />

      <TabList asChild>
        <CustomTabList>
          <TabTrigger name="home" href="/" asChild>
            <TabButton icon="home-outline" activeIcon="home">
              Главная
            </TabButton>
          </TabTrigger>

          <TabTrigger name="saved" href="/saved" asChild>
            <TabButton icon="heart-outline" activeIcon="heart">
              Сохранённое
            </TabButton>
          </TabTrigger>

          <TabTrigger name="profile" href="/profile" asChild>
            <TabButton icon="person-outline" activeIcon="person">
              Профиль
            </TabButton>
          </TabTrigger>
        </CustomTabList>
      </TabList>
    </Tabs>
  );
}

type IconName = React.ComponentProps<typeof Ionicons>["name"];

type ButtonProps = Omit<TabTriggerSlotProps, "ref"> & {
  children: string;
  icon: IconName;
  activeIcon: IconName;
};

function TabButton({
  children,
  isFocused,
  icon,
  activeIcon,
  ...props
}: ButtonProps) {
  const theme = useScanTheme();
  const color = isFocused ? ScanColors.accent : theme.tabIdle;
  return (
    <Pressable
      {...props}
      style={({ pressed }) => [styles.tabButton, pressed && styles.pressed]}
    >
      <Ionicons name={isFocused ? activeIcon : icon} size={22} color={color} />
      <Text style={[styles.tabLabel, { color }]}>{children}</Text>
    </Pressable>
  );
}

function CustomTabList(props: TabListProps) {
  const theme = useScanTheme();
  const { bottom } = useTabBar();
  return (
    <View {...props} style={[styles.positioner, { bottom }]}>
      <View style={[styles.tabBar, { backgroundColor: theme.surface }]}>{props.children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  positioner: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
    paddingHorizontal: 20,
  },

  tabBar: {
    width: "100%",
    maxWidth: MaxContentWidth,
    height: TAB_BAR_HEIGHT,
    borderRadius: 20,
    paddingHorizontal: 10,
    flexDirection: "row",
    alignItems: "center",
  },

  tabButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },

  tabLabel: {
    fontFamily: ScanFonts.regular,
    fontSize: 11,
    lineHeight: 16,
  },

  pressed: {
    opacity: 0.7,
  },
});
