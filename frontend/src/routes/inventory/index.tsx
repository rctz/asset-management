import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button, Input, Card, Table, Badge, Modal } from "@components";

// Mock data - replace with TanStack Query
const mockInventory = [
  {
    id: "1",
    name: 'MacBook Pro 16"',
    category: "อุปกรณ์คอมพิวเตอร์",
    status: "available",
    quantity: 5,
  },
  {
    id: "2",
    name: "iPhone 15 Pro",
    category: "มือถือ",
    status: "available",
    quantity: 10,
  },
  {
    id: "3",
    name: "iPad Air",
    category: "แท็บเล็ต",
    status: "borrowed",
    quantity: 3,
  },
  {
    id: "4",
    name: 'Dell Monitor 27"',
    category: "อุปกรณ์คอมพิวเตอร์",
    status: "available",
    quantity: 8,
  },
  {
    id: "5",
    name: "Logitech MX Master",
    category: "อุปกรณ์เสริม",
    status: "maintenance",
    quantity: 2,
  },
];

export const Route = createFileRoute("/inventory/")({
  component: InventoryPage,
});

function InventoryPage() {
  const [search, setSearch] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);

  // TODO: Replace with TanStack Query
  const inventory = mockInventory;

  const columns = [
    { key: "name", header: "ชื่อสินทรัพย์" },
    { key: "category", header: "หมวดหมู่" },
    {
      key: "status",
      header: "สถานะ",
      render: (value: string) => {
        const statusMap: Record<string, { label: string; variant: any }> = {
          available: { label: "ว่าง", variant: "success" },
          borrowed: { label: "ถูกยืม", variant: "warning" },
          maintenance: { label: "ซ่อมบำรุง", variant: "danger" },
        };
        const status = statusMap[value] || { label: value, variant: "gray" };
        return <Badge variant={status.variant}>{status.label}</Badge>;
      },
    },
    { key: "quantity", header: "จำนวน" },
    {
      key: "actions",
      header: "จัดการ",
      render: (_: any, row: any) => (
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => handleEdit(row)}
            className="text-accent-600 hover:text-accent-700 hover:bg-accent-50"
          >
            แก้ไข
          </Button>
          <Button
            size="sm"
            variant="danger"
            onClick={() => handleDelete(row.id)}
          >
            ลบ
          </Button>
        </div>
      ),
    },
  ];

  const handleEdit = (item: any) => {
    setSelectedItem(item);
    setIsEditModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("คุณต้องการลบสินทรัพย์นี้ใช่หรือไม่?")) {
      // TODO: Replace with TanStack Query mutation
      console.log("Delete item:", id);
      alert("ลบสินทรัพย์เรียบร้อย (ต้องเชื่อมต่อ API)");
    }
  };

  const filteredInventory = inventory.filter(
    (item) =>
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">คลังสินทรัพย์</h1>
          <p className="mt-2 text-gray-600">
            จัดการสินทรัพย์และอุปกรณ์ภายในบริษัท
          </p>
        </div>
        <Button
          variant="primary"
          onClick={() => setIsAddModalOpen(true)}
          className="self-start"
        >
          + เพิ่มสินทรัพย์
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">ทั้งหมด</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {inventory.length}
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
                <path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">ว่าง</p>
              <p className="text-2xl font-bold text-success-600 mt-1">
                {inventory.filter((i) => i.status === "available").length}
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
              <p className="text-sm font-medium text-gray-600">ถูกยืม</p>
              <p className="text-2xl font-bold text-warning-600 mt-1">
                {inventory.filter((i) => i.status === "borrowed").length}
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
              <p className="text-sm font-medium text-gray-600">ซ่อมบำรุง</p>
              <p className="text-2xl font-bold text-danger-600 mt-1">
                {inventory.filter((i) => i.status === "maintenance").length}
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
        <div className="mb-5">
          <Input
            placeholder="ค้นหาสินทรัพย์..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Table columns={columns} data={filteredInventory} keyField="id" />
      </Card>

      {/* Add Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="เพิ่มสินทรัพย์ใหม่"
      >
        <AddInventoryForm onClose={() => setIsAddModalOpen(false)} />
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="แก้ไขสินทรัพย์"
      >
        {selectedItem && (
          <EditInventoryForm
            item={selectedItem}
            onClose={() => setIsEditModalOpen(false)}
          />
        )}
      </Modal>
    </div>
  );
}

// Add Inventory Form Component
function AddInventoryForm({ onClose }: { onClose: () => void }) {
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    quantity: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Replace with TanStack Query mutation
    console.log("Add inventory:", formData);
    alert("เพิ่มสินทรัพย์เรียบร้อย (ต้องเชื่อมต่อ API)");
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="ชื่อสินทรัพย์"
        value={formData.name}
        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        required
      />
      <Input
        label="หมวดหมู่"
        value={formData.category}
        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
        required
      />
      <Input
        label="จำนวน"
        type="number"
        value={formData.quantity}
        onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
        required
      />
      <div className="flex justify-end gap-2 pt-4">
        <Button variant="ghost" onClick={onClose} type="button">
          ยกเลิก
        </Button>
        <Button variant="primary" type="submit">
          เพิ่มสินทรัพย์
        </Button>
      </div>
    </form>
  );
}

// Edit Inventory Form Component
function EditInventoryForm({
  item,
  onClose,
}: {
  item: any;
  onClose: () => void;
}) {
  const [formData, setFormData] = useState({
    name: item.name,
    category: item.category,
    quantity: item.quantity,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Replace with TanStack Query mutation
    console.log("Edit inventory:", { id: item.id, ...formData });
    alert("แก้ไขสินทรัพย์เรียบร้อย (ต้องเชื่อมต่อ API)");
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="ชื่อสินทรัพย์"
        value={formData.name}
        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        required
      />
      <Input
        label="หมวดหมู่"
        value={formData.category}
        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
        required
      />
      <Input
        label="จำนวน"
        type="number"
        value={formData.quantity}
        onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
        required
      />
      <div className="flex justify-end gap-2 pt-4">
        <Button variant="ghost" onClick={onClose} type="button">
          ยกเลิก
        </Button>
        <Button variant="primary" type="submit">
          บันทึกการแก้ไข
        </Button>
      </div>
    </form>
  );
}
