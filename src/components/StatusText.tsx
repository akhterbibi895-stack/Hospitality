import React from "react";
import { useClinic } from "../context/ClinicContext";

interface StatusTextProps {
  status: string;
}

export const StatusText: React.FC<StatusTextProps> = ({ status }) => {
  const { t } = useClinic();
  const label = t.statuses[status] || status;

  let color = "var(--text-muted)";
  if (status === "Completed" || status === "Approved" || status === "Paid" || status === "Accepted") {
    color = "var(--success)";
  } else if (status === "Pending" || status === "Waiting" || status === "Confirmed") {
    color = "var(--warning)";
  } else if (status === "Serving") {
    color = "var(--primary)";
  } else if (status === "Cancelled" || status === "Rejected" || status === "Overdue") {
    color = "var(--danger)";
  } else if (status === "Waived") {
    color = "var(--text-muted)";
  }

  return (
    <span className="inline-flex items-center font-medium text-xs whitespace-nowrap" style={{ color }}>
      {label}
    </span>
  );
};
