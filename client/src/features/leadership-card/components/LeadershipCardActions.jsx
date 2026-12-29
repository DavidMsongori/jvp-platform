
import {
  Download,
  Printer,
  RefreshCw,
} from "lucide-react";

const LeadershipCardActions = ({
  loading,
  onPrint,
  onDownload,
  onRefresh,
}) => {
  return (
    <div className="leadership-card-actions">
      <button
        type="button"
        className="leadership-action-btn leadership-action-primary"
        onClick={onDownload}
        disabled={loading}
      >
        <Download size={17} />
        Download PDF
      </button>

      <button
        type="button"
        className="leadership-action-btn"
        onClick={onPrint}
        disabled={loading}
      >
        <Printer size={17} />
        Print Card
      </button>

      <button
        type="button"
        className="leadership-action-btn"
        onClick={onRefresh}
        disabled={loading}
      >
        <RefreshCw
          size={17}
          className={loading ? "leadership-refresh-spinning" : ""}
        />
        Refresh
      </button>
    </div>
  );
};

export default LeadershipCardActions;
