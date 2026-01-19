import { createFileRoute } from "@tanstack/react-router";
import { MainLayout } from "@components/layout";
import { Card } from "@components";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: DashboardPage,
});

function DashboardPage() {
  // Mock stats - replace with TanStack Query
  const stats = {
    totalItems: 28,
    availableItems: 18,
    borrowedItems: 7,
    overdueItems: 3,
    activeBorrowings: 10,
  };

  const recentActivities = [
    {
      id: 1,
      action: "ยืม",
      item: 'MacBook Pro 16"',
      user: "สมชาย ใจดี",
      time: "2 ชั่วโมงที่แล้ว",
    },
    {
      id: 2,
      action: "คืน",
      item: "iPhone 15 Pro",
      user: "มานี มีตา",
      time: "3 ชั่วโมงที่แล้ว",
    },
    {
      id: 3,
      action: "ยืม",
      item: "iPad Air",
      user: "ปิติ ปิติสุข",
      time: "5 ชั่วโมงที่แล้ว",
    },
  ];

  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">แดชบอร์ด</h1>
          <p className="mt-2 text-gray-600">ภาพรวมของระบบยืม-คืนสินทรัพย์</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link to="/inventory" className="block group">
            <Card className="p-5 cursor-pointer hover:shadow-md transition-all duration-200 group-hover:scale-[1.02]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    สินทรัพย์ทั้งหมด
                  </p>
                  <p className="text-3xl font-bold text-gray-900 mt-1">
                    {stats.totalItems}
                  </p>
                </div>
                <div className="w-14 h-14 rounded-xl bg-accent-100 flex items-center justify-center group-hover:bg-accent-200 transition-colors">
                  <svg
                    className="w-7 h-7 text-accent-600"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                </div>
              </div>
            </Card>
          </Link>

          <Link to="/inventory" className="block group">
            <Card className="p-5 cursor-pointer hover:shadow-md transition-all duration-200 group-hover:scale-[1.02]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">ว่าง</p>
                  <p className="text-3xl font-bold text-success-600 mt-1">
                    {stats.availableItems}
                  </p>
                </div>
                <div className="w-14 h-14 rounded-xl bg-success-100 flex items-center justify-center group-hover:bg-success-200 transition-colors">
                  <svg
                    className="w-7 h-7 text-success-600"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              </div>
            </Card>
          </Link>

          <Link to="/borrowings" className="block group">
            <Card className="p-5 cursor-pointer hover:shadow-md transition-all duration-200 group-hover:scale-[1.02]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">กำลังยืม</p>
                  <p className="text-3xl font-bold text-warning-600 mt-1">
                    {stats.borrowedItems}
                  </p>
                </div>
                <div className="w-14 h-14 rounded-xl bg-warning-100 flex items-center justify-center group-hover:bg-warning-200 transition-colors">
                  <svg
                    className="w-7 h-7 text-warning-600"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </Card>
          </Link>

          <Link to="/history" className="block group">
            <Card className="p-5 cursor-pointer hover:shadow-md transition-all duration-200 group-hover:scale-[1.02]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">เกินกำหนด</p>
                  <p className="text-3xl font-bold text-danger-600 mt-1">
                    {stats.overdueItems}
                  </p>
                </div>
                <div className="w-14 h-14 rounded-xl bg-danger-100 flex items-center justify-center group-hover:bg-danger-200 transition-colors">
                  <svg
                    className="w-7 h-7 text-danger-600"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
              </div>
            </Card>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Quick Actions */}
          <Card title="การกระทำเร็ว">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Link
                to="/inventory"
                className="flex items-center p-4 border border-gray-200/60 rounded-xl hover:bg-accent-50 hover:border-accent-300 transition-all duration-200 group"
              >
                <div className="bg-accent-100 p-2.5 rounded-xl mr-3 group-hover:bg-accent-200 transition-colors">
                  <svg
                    className="w-5 h-5 text-accent-600"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                </div>
                <span className="font-medium text-gray-900">
                  เพิ่มสินทรัพย์
                </span>
              </Link>

              <Link
                to="/borrowings"
                className="flex items-center p-4 border border-gray-200/60 rounded-xl hover:bg-success-50 hover:border-success-300 transition-all duration-200 group"
              >
                <div className="bg-success-100 p-2.5 rounded-xl mr-3 group-hover:bg-success-200 transition-colors">
                  <svg
                    className="w-5 h-5 text-success-600"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                  </svg>
                </div>
                <span className="font-medium text-gray-900">ยืมสินทรัพย์</span>
              </Link>

              <Link
                to="/borrowings"
                className="flex items-center p-4 border border-gray-200/60 rounded-xl hover:bg-warning-50 hover:border-warning-300 transition-all duration-200 group"
              >
                <div className="bg-warning-100 p-2.5 rounded-xl mr-3 group-hover:bg-warning-200 transition-colors">
                  <svg
                    className="w-5 h-5 text-warning-600"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <span className="font-medium text-gray-900">คืนสินทรัพย์</span>
              </Link>

              <Link
                to="/history"
                className="flex items-center p-4 border border-gray-200/60 rounded-xl hover:bg-purple-50 hover:border-purple-300 transition-all duration-200 group"
              >
                <div className="bg-purple-100 p-2.5 rounded-xl mr-3 group-hover:bg-purple-200 transition-colors">
                  <svg
                    className="w-5 h-5 text-purple-600"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <span className="font-medium text-gray-900">ดูประวัติ</span>
              </Link>
            </div>
          </Card>

          {/* Recent Activity */}
          <Card title="กิจกรรมล่าสุด">
            <div className="space-y-4">
              {recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-start">
                  <div
                    className={`flex-shrink-0 w-2.5 h-2.5 mt-2 rounded-full mr-3 ${
                      activity.action === "ยืม"
                        ? "bg-warning-500"
                        : "bg-accent-500"
                    }`}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">
                      {activity.user} {activity.action} {activity.item}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {activity.time}
                    </p>
                  </div>
                </div>
              ))}
              <Link
                to="/history"
                className="block text-center text-sm text-accent-600 hover:text-accent-700 font-medium pt-2"
              >
                ดูทั้งหมด →
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
}
