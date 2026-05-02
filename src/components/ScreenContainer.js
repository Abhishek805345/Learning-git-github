import React from "react";
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { layout } from "../theme";

const ScreenContainer = ({ children, scroll = true, contentStyle, ...rest }) => {
  const body = scroll ? (
    <ScrollView contentContainerStyle={[layout.content, contentStyle]} {...rest}>
      {children}
    </ScrollView>
  ) : (
    <View style={[layout.content, contentStyle]} {...rest}>
      {children}
    </View>
  );

  return <SafeAreaView style={layout.screen}>{body}</SafeAreaView>;
};

export default ScreenContainer;
