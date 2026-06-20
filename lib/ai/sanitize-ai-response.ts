import type { AiHardwareResponse } from "@/types/ai";
import type { ChatMessage } from "@/types/chat";

const GREETING_PATTERN =
  /^(hi|hello|hey|thanks|thank you|ok|okay|yes|no|cool|nice)[!.?\s]*$/i;

const META_PATTERN =
  /\b(what is sparkboard|what can you do|how does this work|how do i use|who are you|what are you)\b/i;

const OFF_TOPIC_PATTERN =
  /\b(recipe|cook me|homework essay|write me an essay|web app|mobile app|python script|javascript app|react app|next\.?js app|write me code for a (website|app|game))\b/i;

const DEFINITION_QUESTION_PATTERN =
  /^(what is|what are|who is|explain|define|tell me about)\b/i;

const DESIGN_INTENT_PATTERN =
  /\b(design|sketch|diagram|block diagram|build|create|make|prototype|plan|help me|help me plan|help me design|show me|draft|concept|idea for|project|how would i build|what would i need to build|i want to|i want a|i'd like to|i'd like a)\b/i;

const HARDWARE_CONTEXT_PATTERN =
  /\b(sensor|led|arduino|esp32|raspberry|esp8266|circuit|pcb|motor|battery|wifi|bluetooth|iot|wearable|lamp|device|hardware|microcontroller|gpio|voltage|power supply|enclosure|3d print|solder|breadboard|actuator|relay|solar|usb|display|oled|lcd|buzzer|servo|stepper|transistor|resistor|capacitor|vibration|temperature|humidity|accelerometer|gps|nfc|rfid|reminder|monitor|tracker|gadget|watering|desk)\b/i;

function historyHasDesign(history: ChatMessage[]): boolean {
  return history.some(
    (message) => message.role === "assistant" && Boolean(message.design),
  );
}

export function shouldAllowDesignPreview(
  userMessage: string,
  history: ChatMessage[],
): boolean {
  const msg = userMessage.trim();
  const lower = msg.toLowerCase();

  if (!msg || msg.length < 3) {
    return false;
  }

  if (GREETING_PATTERN.test(msg)) {
    return false;
  }

  if (META_PATTERN.test(lower)) {
    return false;
  }

  if (OFF_TOPIC_PATTERN.test(lower)) {
    return false;
  }

  if (DESIGN_INTENT_PATTERN.test(lower)) {
    return true;
  }

  if (HARDWARE_CONTEXT_PATTERN.test(lower) && msg.length >= 25) {
    return true;
  }

  if (historyHasDesign(history)) {
    if (DEFINITION_QUESTION_PATTERN.test(lower)) {
      return false;
    }
    if (msg.length >= 10) {
      return true;
    }
  }

  return false;
}

export function sanitizeAiResponse(
  response: AiHardwareResponse,
  userMessage: string,
  history: ChatMessage[],
): AiHardwareResponse {
  if (!response.design || shouldAllowDesignPreview(userMessage, history)) {
    return response;
  }

  if (process.env.NODE_ENV === "development") {
    console.warn(
      "Stripped design preview — user message did not warrant a concept preview:",
      userMessage,
    );
  }

  return { ...response, design: undefined };
}
