import { useSearchParams } from "react-router-dom";
import ReelsFeed from "../components/ReelsFeed";
import usePageTitle from "../hooks/usePageTitle";
import { reels } from "../data/reels";

export default function Reels() {
  usePageTitle("Reels");
  const [params] = useSearchParams();

  return <ReelsFeed items={reels} startId={params.get("start")} />;
}
