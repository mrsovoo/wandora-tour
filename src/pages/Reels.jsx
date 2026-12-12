import { useSearchParams } from "react-router-dom";
import ReelsFeed from "../components/ReelsFeed";
import usePageTitle from "../hooks/usePageTitle";
import useReels from "../hooks/useReels";

export default function Reels() {
  usePageTitle("Reels");
  const [params] = useSearchParams();
  const { items, source, loading } = useReels();

  return (
    <ReelsFeed
      items={items}
      startId={params.get("start")}
      source={source}
      loading={loading}
    />
  );
}
