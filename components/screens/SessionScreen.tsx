import { useUser } from "@clerk/clerk-expo";
import { useConversation } from "@elevenlabs/react-native";
import { Button, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function SessionScreen() {
  const { user } = useUser();

  const conversation = useConversation({
    onConnect: () => {
      console.log("Connected to conversation");
    },
    onDisconnect: () => {
      console.log("Disconnected from conversation");
    },
    onError: (error) => {
      console.log("Error in conversation:", error);
    },
    onMessage: (message) => {
      console.log("New message in conversation:", message);
    },
    onModeChange: (mode) => {
      console.log("Conversation mode changed to:", mode);
    },
    onStatusChange: (prop) => {
      console.log("Conversation status changed to:", prop.status);
    },
    onCanSendFeedbackChange: (prop) => {
      console.log("Can send feedback changed to:", prop.canSendFeedback);
    },
    onUnhandledClientToolCall: (parms) => {
      console.log("Unhandled client tool call:", parms);
    },
  });

  const startConversation = async () => {
    try {
      await conversation.startSession({
        agentId: process.env.EXPO_PUBLIC_AGENT_ID,
        dynamicVariables: {
          user_name: user?.username ?? "Guest",
          session_title: "test",
          session_description: "test description",
        },
      });
    } catch (e) {
      console.log(e);
    }
  };

  const endConversation = async () => {
    try {
      await conversation.endSession();
    } catch (e) {
      console.log(e);
    }
  };

  return (
    <SafeAreaView
      style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
    >
      <Text>Session Screen</Text>
      <Button
        title="Start Conversation"
        onPress={startConversation}
      />
      <Button
        title="End Conversation"
        onPress={endConversation}
        color="red"
      />
    </SafeAreaView>
  );
}
