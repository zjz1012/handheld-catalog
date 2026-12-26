import { HomePicker } from "@/components/home-picker";
import { readHomeConfig } from "@/lib/home-file";

export const metadata = {
  title: "首页选题 · 掌机巷",
};

export default function PickerPage() {
  return <HomePicker initialConfig={readHomeConfig()} />;
}
