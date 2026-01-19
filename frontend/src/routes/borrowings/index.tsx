import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button, Card, Table, Badge, Modal, Input, Select } from "@components";

// Mock data - replace with TanStack Query
const mockBorrowings = [
  {
    id: "1",
    itemName: 'MacBook Pro 16"',
    borrower: "สมชาย ใจดี",
    borrowDate: "2025-01-15",
    returnDate: null,
    status: "borrowed",
  },
  {
    id: "2",
    itemName: "iPhone 15 Pro",
    borrower: "มานี มีตา",
    borrowDate: "2025-01-14",
    returnDate: "2025-01-16",
    status: "returned",
  },
  {
    id: "3",
    itemName: "iPad Air",
    borrower: "ปิติ ปิติสุข",
    borrowDate: "2025-01-10",
    returnDate: null,
    status: "overdue",
  },
];

const mockInventory = [
  { id: "1", name: 'MacBook Pro 16"', status: "available" },
  { id: "2", name: "iPhone 15 Pro", status: "available" },
  { id: "3", name: "iPad Air", status: "available" },
  { id: "4", name: 'Dell Monitor 27"', status: "available" },
];

export const Route = createFileRoute("/borrowings/")({
  component: BorrowingsPage,
});

function BorrowingsPage() {
  const [isBorrowModalOpen, setIsBorrowModalOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");

  // TODO: Replace with TanStack Query
  const borrowings = mockBorrowings;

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
    {
      key: "actions",
      header: "จัดการ",
      render: (_: any, row: any) => (
        <div className="flex items-center gap-2">
          {row.status === "borrowed" || row.status === "overdue" ? (
            <Button
              size="sm"
              variant="success"
              onClick={() => handleReturn(row.id)}
              className="hover:bg-success-700"
            >
              คืน
            </Button>
          ) : (
            <Button size="sm" variant="ghost" disabled>
              คืนแล้ว
            </Button>
          )}
        </div>
      ),
    },
  ];

  const handleReturn = (id: string) => {
    if (confirm("คุณต้องการคืนสินทรัพย์นี้ใช่หรือไม่?")) {
      // TODO: Replace with TanStack Query mutation
      console.log("Return item:", id);
      alert("คืนสินทรัพย์เรียบร้อย (ต้องเชื่อมต่อ API)");
    }
  };

  const filteredBorrowings = borrowings.filter((borrowing) => {
    if (statusFilter === "all") return true;
    return borrowing.status === statusFilter;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">การยืม-คืน</h1>
          <p className="mt-2 text-gray-600">จัดการการยืมและคืนสินทรัพย์</p>
        </div>
        <Button
          variant="primary"
          onClick={() => setIsBorrowModalOpen(true)}
          className="self-start"
        >
          + ยืมสินทรัพย์
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">ยืมอยู่</p>
              <p className="text-2xl font-bold text-warning-600 mt-1">
                {borrowings.filter((b) => b.status === "borrowed").length}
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
                {borrowings.filter((b) => b.status === "returned").length}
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
                {borrowings.filter((b) => b.status === "overdue").length}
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
        <Table columns={columns} data={filteredBorrowings} keyField="id" />
      </Card>

      {/* Borrow Modal */}
      <Modal
        isOpen={isBorrowModalOpen}
        onClose={() => setIsBorrowModalOpen(false)}
        title="ยืมสินทรัพย์"
      >
        <BorrowForm onClose={() => setIsBorrowModalOpen(false)} />
      </Modal>
    </div>
  );
}

// Borrow Form Component
function BorrowForm({ onClose }: { onClose: () => void }) {
  const [formData, setFormData] = useState({
    itemId: "",
    borrowerName: "",
    notes: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Replace with TanStack Query mutation
    console.log("Borrow item:", formData);
    alert("ยืมสินทรัพย์เรียบร้อย (ต้องเชื่อมต่อ API)");
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Select
        label="สินทรัพย์"
        options={mockInventory.map((item) => ({
          value: item.id,
          label: item.name,
        }))}
        value={formData.itemId}
        onChange={(e) => setFormData({ ...formData, itemId: e.target.value })}
        required
      />
      <Input
        label="ชื่อผู้ยืม"
        value={formData.borrowerName}
        onChange={(e) =>
          setFormData({ ...formData, borrowerName: e.target.value })
        }
        required
      />
      <Input
        label="หมายเหตุ"
        value={formData.notes}
        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
      />
      <div className="flex justify-end gap-2 pt-4">
        <Button variant="ghost" onClick={onClose} type="button">
          ยกเลิก
        </Button>
        <Button variant="primary" type="submit">
          ยืนยันการยืม
        </Button>
      </div>
    </form>
  );
}
