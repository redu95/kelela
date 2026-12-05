"use client";
// All icons come from Hugeicons (free Stroke Rounded set) and are imported HERE only.
// Every name below is checked against @hugeicons/core-free-icons v4.4.
// Browse names: https://hugeicons.com/icons
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Home01Icon, Note01Icon, Alert02Icon, BubbleChatIcon, Doctor01Icon, News01Icon, Cancel01Icon,
  Moon02Icon, Shield01Icon, Call02Icon, Location01Icon, Tick02Icon, Key01Icon, SquareLock02Icon,
  Delete02Icon, AiChat02Icon, Building03Icon, Calendar03Icon, ViewOffIcon, Idea01Icon, UserIcon,
  ArrowLeft02Icon, DashboardSquare01Icon, Logout01Icon, Add01Icon, UserGroupIcon, PoliceCarIcon,
  Hospital01Icon, JusticeScale01Icon, Home09Icon, CheckmarkCircle02Icon, Cancel02Icon, Mail01Icon,
  LockPasswordIcon, Search01Icon, UserAdd01Icon, UserBlock01Icon, Megaphone01Icon, Clock01Icon,
  Notification03Icon, CalendarAdd01Icon, Building06Icon, ShieldUserIcon, Stethoscope02Icon,
  UserCheck01Icon, SignalFull02Icon, BatteryFullIcon, ArrowUp02Icon, InformationCircleIcon, GlobeIcon, Menu01Icon, ArrowDown01Icon,
} from "@hugeicons/core-free-icons";
import type { ComponentProps } from "react";

export const Icons = {
  // survivor app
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
  backspace: ArrowLeft02Icon,
  bot: AiChat02Icon,
  service: Building03Icon,
  calendar: Calendar03Icon,
  anonymous: ViewOffIcon,
  tip: Idea01Icon,
  person: UserIcon,
  // partner portal
  dashboard: DashboardSquare01Icon,
  logout: Logout01Icon,
  add: Add01Icon,
  trash: Delete02Icon,
  users: UserGroupIcon,
  police: PoliceCarIcon,
  hospital: Hospital01Icon,
  justice: JusticeScale01Icon,
  shelter: Home09Icon,
  verified: CheckmarkCircle02Icon,
  close: Cancel02Icon,
  mail: Mail01Icon,
  password: LockPasswordIcon,
  search: Search01Icon,
  userAdd: UserAdd01Icon,
  userBlock: UserBlock01Icon,
  userCheck: UserCheck01Icon,
  megaphone: Megaphone01Icon,
  clock: Clock01Icon,
  bell: Notification03Icon,
  calendarAdd: CalendarAdd01Icon,
  org: Building06Icon,
  shieldUser: ShieldUserIcon,
  stethoscope: Stethoscope02Icon,
  signal: SignalFull02Icon,
  battery: BatteryFullIcon,
  send: ArrowUp02Icon,
  info: InformationCircleIcon,
  globe: GlobeIcon,
  menu: Menu01Icon,
  chevronDown: ArrowDown01Icon,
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
