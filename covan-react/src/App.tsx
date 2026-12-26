import Portal from "@/portal/Portal";
import { PageLoader } from "@/portal/boot-loader";

export default function App() {
  return (
    <>
      <Portal />
      <PageLoader />
    </>
  );
}
