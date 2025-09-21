import { Table, Button, Modal, Form, Input, InputNumber, Space, message, Card } from "antd";
import { useEffect, useState } from "react";
import { api, showError } from "../api";

export default function Items() {
  const [data, setData] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();

  const load = async () => {
    const res = await api.get("/api/items");
    setData(res.data);
  };
  useEffect(() => { load(); }, []);

  const onSubmit = async () => {
    try {
      const v = await form.validateFields();
      if (editing) {
        await api.put(`/api/items/${editing.id}`, { ...editing, ...v });
      } else {
        await api.post("/api/items", v);
      }
      setOpen(false);
      load();
    } catch (e) {
      message.error(showError(e));
    }
  };

  return (
    <Card title="Items" extra={<Button onClick={() => { setEditing(null); form.resetFields(); setOpen(true); }}>Tambah</Button>}>
      <Table
        rowKey="id"
        dataSource={data}
        columns={[
          { title: "ID", dataIndex: "id" },
          { title: "Nama", dataIndex: "name" },
          { title: "UOM", dataIndex: "uom" },
          { title: "Harga Beli", dataIndex: "purchasePrice" },
          { title: "Harga Jual", dataIndex: "sellPrice" },
          {
            title: "Aksi",
            render: (_, rec) => (
              <Space>
                <Button onClick={() => { setEditing(rec); form.setFieldsValue(rec); setOpen(true); }}>Edit</Button>
                <Button danger onClick={async () => { await api.delete(`/api/items/${rec.id}`); load(); }}>Hapus</Button>
              </Space>
            ),
          },
        ]}
      />

      <Modal title={editing ? "Edit Item" : "Tambah Item"} open={open} onOk={onSubmit} onCancel={() => setOpen(false)}>
        <Form layout="vertical" form={form}>
          <Form.Item name="name" label="Nama" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="uom" label="UOM"><Input /></Form.Item>
          <Form.Item name="purchasePrice" label="Harga Beli"><InputNumber style={{ width: "100%" }} /></Form.Item>
          <Form.Item name="sellPrice" label="Harga Jual"><InputNumber style={{ width: "100%" }} /></Form.Item>
        </Form>
      </Modal>
    </Card>
  );
}
