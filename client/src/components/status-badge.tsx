import { clsx } from "clsx";

type Status = "draft" | "sent" | "paid" | "overdue";

export function StatusBadge({ status }: { status: string }) {
  const normalizedStatus = status.toLowerCase() as Status;
  
  const styles = {
    draft: "bg-gray-100 text-gray-700 border-gray-200",
    sent: "bg-blue-50 text-blue-700 border-blue-200",
    paid: "bg-green-50 text-green-700 border-green-200",
    overdue: "bg-red-50 text-red-700 border-red-200",
  };

  return (
    <span className={clsx(
      "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border",
      styles[normalizedStatus] || styles.draft
    )}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}
