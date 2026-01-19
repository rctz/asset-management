import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button, Card, Table, Badge, Input, Select } from "@components";

// Mock data - replace with TanStack Query
const mockHistory = [
  {
    id: "1",
    itemName: 'MacBook Pro 16"',
    borrower: "สมชาย ใจดี",
    borrowDate: "2025-01-15",
    returnDate: "2025-01-17",
    status: "returned",
    notes: "ใช้งานปกติ",
  },
  {
    id: "2",
    itemName: "iPhone 15 Pro",
    borrower: "มานี มีตา",
    borrowDate: "2025-01-14",
    returnDate: "2025-01-16",
    status: "returned",
    notes: "ใช้งานปกติ",
  },
  {
    id: "3",
    itemName: "iPad Air",
    borrower: "ปิติ ปิติสุข",
    borrowDate: "2025-01-10",
    returnDate: null,
    status: "overdue",
    notes: "ติดต่อไม่ได้",
  },
  {
    id: "4",
    itemName: 'Dell Monitor 27"',
    borrower: "วิภา สุขใจ",
    borrowDate: "2025-01-12",
    returnDate: "2025-01-15",
    status: "returned",
    notes: "",
  },
  {
    id: "5",
    itemName: "Logitech MX Master",
    borrower: "กนกวรรณ รักษ์ดี",
    borrowDate: "2025-01-08",
    returnDate: "2025-01-10",
    status: "returned",
    notes: "สภาพดี",
  },
];

export const Route = createFileRoute("/history/")({
  component: HistoryPage,
});

function HistoryPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");

  // TODO: Replace with TanStack Query
  const history = mockHistory;

  const columns = [
    { key: "itemName", header: "สินทรัพย์" },
    { key: "borrower", header: "ผู้ยืม" },
    { key: "borrowDate", header: "วันที่ยืม" },
    {
      key: "returnDate",
      header: "วันที่คืน",
      render: (value: string | null) => value || "-",
    },
    {
      key: "notes",
      header: "หมายเหตุ",
      render: (value: string) => value || "-",
    },
    {
      key: "status",
      header: "สถานะ",
      render: (value: string) => {
        const statusMap: Record<string, { label: string; variant: any }> = {
          borrowed: { label: "ยืมอยู่", variant: "warning" },
          returned: { label: "คืนแล้ว", variant: "success" },
          overdue: { label: "เกินกำหนด", variant: "danger" },
        };
        const status = statusMap[value] || { label: value, variant: "gray" };
        return <Badge variant={status.variant}>{status.label}</Badge>;
      },
    },
  ];

  const filteredHistory = history.filter((item) => {
    const matchesSearch =
      item.itemName.toLowerCase().includes(search.toLowerCase()) ||
      item.borrower.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || item.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Calculate stats
  const stats = {
    total: history.length,
    borrowed: history.filter((h) => h.status === "borrowed").length,
    returned: history.filter((h) => h.status === "returned").length,
    overdue: history.filter((h) => h.status === "overdue").length,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">ประวัติการยืม-คืน</h1>
        <p className="mt-2 text-gray-600">
          ดูประวัติและสถิติการยืม-คืนสินทรัพย์
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">ทั้งหมด</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {stats.total}
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-accent-100 flex items-center justify-center">
              <svg
                className="w-6 h-6 text-accent-600"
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
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">ยืมอยู่</p>
              <p className="text-2xl font-bold text-warning-600 mt-1">
                {stats.borrowed}
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-warning-100 flex items-center justify-center">
              <svg
                className="w-6 h-6 text-warning-600"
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
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">คืนแล้ว</p>
              <p className="text-2xl font-bold text-success-600 mt-1">
                {stats.returned}
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-success-100 flex items-center justify-center">
              <svg
                className="w-6 h-6 text-success-600"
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
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">เกินกำหนด</p>
              <p className="text-2xl font-bold text-danger-600 mt-1">
                {stats.overdue}
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-danger-100 flex items-center justify-center">
              <svg
                className="w-6 h-6 text-danger-600"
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
      </div>

      <Card>
        <div className="mb-5 flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <Input
              placeholder="ค้นหาสินทรัพย์หรือชื่อผู้ยืม..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select
            label="สถานะ"
            options={[
              { value: "all", label: "ทั้งหมด" },
              { value: "borrowed", label: "ยืมอยู่" },
              { value: "returned", label: "คืนแล้ว" },
              { value: "overdue", label: "เกินกำหนด" },
            ]}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full sm:w-48"
          />
        </div>
        <Table columns={columns} data={filteredHistory} keyField="id" />
      </Card>
    </div>
  );
}
