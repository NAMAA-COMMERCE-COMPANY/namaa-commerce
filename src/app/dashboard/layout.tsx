
import { requireOwner } from "@/lib/auth";
import Sidebar from "@/components/dashboard/Sidebar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireOwner();

  return (
    <div className="md:flex">
      <Sidebar />
      <div className="flex-1 p-4 md:p-8">
        {children}
      </div>
    </div>
  );
}
