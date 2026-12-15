import type { NextClassProps } from "./next-class.types";

/** Web has no Home Screen widgets; the iOS and Android files hold the real ones. */
const NextClassWidget = {
  updateSnapshot(_props: NextClassProps) {},
  updateTimeline(_entries: { date: Date; props: NextClassProps }[]) {},
  reload() {},
};

export default NextClassWidget;
