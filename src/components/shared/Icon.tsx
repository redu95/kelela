"use client";
// All icons come from Hugeicons (free Stroke Rounded set) and are imported HERE only.
// If `npm run dev` says an export is not found, swap the name below – nowhere else.
// Browse names: https://hugeicons.com/icons
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Home01Icon, Note01Icon, Alert02Icon, BubbleChatIcon, Doctor01Icon, News01Icon, Cancel01Icon,
  Moon02Icon, Shield01Icon, Call02Icon, Location01Icon, Tick02Icon, Key01Icon, SquareLock02Icon,
  Delete02Icon, AiChat02Icon, Building03Icon, Calendar03Icon, ViewOffIcon, Idea01Icon, UserIcon,
} from "@hugeicons/core-free-icons";
import type { ComponentProps } from "react";

export const Icons = {
  home: Home01Icon,
  report: Note01Icon,
  sos: Alert02Icon,
  chat: BubbleChatIcon,
  help: Doctor01Icon,
  feed: News01Icon,
  exit: Cancel01Icon,
  moon: Moon02Icon,
  shield: Shield01Icon,
  call: Call02Icon,
  location: Location01Icon,
  check: Tick02Icon,
  key: Key01Icon,
  lock: SquareLock02Icon,
  backspace: Delete02Icon,
  bot: AiChat02Icon,
  service: Building03Icon,
  calendar: Calendar03Icon,
  anonymous: ViewOffIcon,
  tip: Idea01Icon,
  person: UserIcon,
};

export type IconName = keyof typeof Icons;

export default function Icon({
  name, size = 20, strokeWidth = 1.8, className,
}: { name: IconName; size?: number; strokeWidth?: number; className?: string }) {
  const props: ComponentProps<typeof HugeiconsIcon> = {
    icon: Icons[name], size, strokeWidth, color: "currentColor", className,
  };
  return <HugeiconsIcon {...props} />;
}
