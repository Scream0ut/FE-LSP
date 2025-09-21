import { useEffect, useMemo, useState } from "react";
import { api } from "../api";
import { Card, Table, Button, Drawer, Descriptions, Tag } from "antd";

function formatIDR(n) {
  if (n == null) return "-";
  return n.toLocaleString("id-ID");
}

export default function SalesList() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  // detail drawer
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState(null); // {id, salesDate, customer, details:[]}
  const [detailLoading, setDetailLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/sales");
      // Optional: hitung total dari details kalau sudah ada
      const rows = (res.data || []).map((s) => ({
        ...s,
        total: Array.isArray(s.details)
          ? s.details.reduce((sum, d) => sum + (d.amount ?? d.price * d.quantity), 0)
          : undefined,
      }));
      setData(rows);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const showDetail = async (record) => {
    setOpen(true);
    setDetail(null);
    setDetailLoading(true);
    try {
      const { data } = await api.get(`/api/sales/${record.id}`);
      // hitung total
      const total = Array.isArray(data.details)
        ? data.details.reduce((sum, d) => sum + (d.amount ?? d.price * d.quantity), 0)
        : 0;
      setDetail({ ...data, total });
    } finally {
      setDetailLoading(false);
    }
  };

  const columns = useMemo(() => ([
    { title: "ID", dataIndex: "id", width: 90 },
    { title: "Tanggal", dataIndex: "salesDate", width: 140 },
    { title: "Customer", dataIndex: "customerName", width:140},
    { title: "DO Number", dataIndex: "deliveryOrderNumber" },
    { title: "Status", dataIndex: "status", render: (s) => <Tag color={s === "NEW" ? "blue" : "green"}>{s || "-"}</Tag>, width: 110 },
    {
      title: "Total",
      dataIndex: "total",
      align: "right",
      render: (v, r) =>
        v != null ? `Rp ${formatIDR(v)}` :
        Array.isArray(r.details)
          ? `Rp ${formatIDR(r.details.reduce((sum,d)=>sum+(d.amount ?? d.price*d.quantity),0))}`
          : "-",
      width: 160,
    },
    {
      title: "Aksi",
      fixed: "right",
      width: 120,
      render: (_, record) => (
        <Button size="small" onClick={() => showDetail(record)}>Detail</Button>
      ),
    },
  ]), []);

  return (
    <>
      <Card title="Daftar Transaksi">
        <Table
          rowKey="id"
          dataSource={data}
          columns={columns}
          loading={loading}
          scroll={{ x: 900 }}
        />
      </Card>

      <Drawer
        title={`Detail Transaksi${detail ? ` #${detail.id}` : ""}`}
        width={720}
        open={open}
        onClose={() => setOpen(false)}
      >
        <Descriptions
          bordered
          size="small"
          column={2}
          style={{ marginBottom: 16 }}
          loading={detailLoading}
        >
          <Descriptions.Item label="Tanggal">{detail?.salesDate || "-"}</Descriptions.Item>
          <Descriptions.Item label="Status">{detail?.status || "-"}</Descriptions.Item>
          <Descriptions.Item label="Customer">{detail?.customer?.name || "-"}</Descriptions.Item>
          <Descriptions.Item label="DO Number">{detail?.deliveryOrderNumber || "-"}</Descriptions.Item>
          <Descriptions.Item label="Total" span={2}>
            {detail ? `Rp ${formatIDR(detail.total)}` : "-"}
          </Descriptions.Item>
        </Descriptions>

        <Table
          size="small"
          rowKey={(r, i) => i}
          dataSource={detail?.details || []}
          loading={detailLoading}
          columns={[
            { title: "Item", dataIndex: ["item","name"], render: (_, r) => r.item?.name ?? r.itemName ?? `#${r.item?.id ?? r.itemId ?? "-"}` },
            { title: "Qty", dataIndex: "quantity", align: "right", width: 100 },
            { title: "Harga", dataIndex: "price", align: "right", width: 140, render: (v) => `Rp ${formatIDR(v)}` },
            { title: "Subtotal", align: "right", width: 160, render: (_, r) => `Rp ${formatIDR((r.amount ?? r.price * r.quantity) || 0)}` },
          ]}
          pagination={false}
        />
      </Drawer>
    </>
  );
}
