import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, WifiOff } from "lucide-react";
import useOnlineStatus from "../hooks/useOnlineStatus.js";
import { usePending } from "../hooks/usePending.js";
import { flushPending } from "../services/offlineStore.js";
import { EMERGENCY_NUMBER } from "../constants.js";

export default function ConnectionBanner({ userId }) {
  const online = useOnlineStatus();
  const pending = usePending(userId);
  const [synced, setSynced] = useState(false);

  useEffect(() => {
    let t;
    const onSynced = () => { setSynced(true); clearTimeout(t); t = setTimeout(() => setSynced(false), 7000); };
    window.addEventListener("erescue:synced", onSynced);
    return () => { window.removeEventListener("erescue:synced", onSynced); clearTimeout(t); };
  }, []);

  if (!online) {
    return (
      <div className="conn conn-offline" role="status">
        <WifiOff size={18} />
        <span>
          <strong>You are offline.</strong> You can still open AstraAid. An SOS you send is saved on this device and goes to administrators automatically when the connection returns
          {pending.length > 0 && ` (${pending.length} waiting)`}. For urgent help call <a href={`tel:${EMERGENCY_NUMBER}`}>{EMERGENCY_NUMBER}</a> now.
        </span>
      </div>
    );
  }
  if (pending.length > 0) {
    return (
      <div className="conn conn-sending" role="status">
        <Loader2 size={18} className="spin" />
        <span>Sending {pending.length} saved alert{pending.length > 1 ? "s" : ""}…</span>
        <button className="link-btn" onClick={() => flushPending(userId)}>Send now</button>
      </div>
    );
  }
  if (synced) {
    return <div className="conn conn-ok" role="status"><CheckCircle2 size={18} /><span>Your saved alert was sent to administrators.</span></div>;
  }
  return null;
}
