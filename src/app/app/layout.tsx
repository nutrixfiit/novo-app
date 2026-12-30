import BotaoLuna from "@/components/luna/BotaoLuna";
import "@/components/luna/luna.css";

export default function LayoutDoApp({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <BotaoLuna />
    </>
  );
}
