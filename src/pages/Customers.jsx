import { Table, Button, Modal, Form, Input, Space, message, Card } from "antd";
import { useEffect, useState } from "react";
import { api, showError } from "../api";

export default function Customers() {
  const [data, setData] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();

  const load = async () => {
    const res = await api.get("/api/customers");
    setData(res.data);
  };
  useEffect(() => { load(); }, []);

  const onSubmit = async () => {
    try {
      const v = await form.validateFields();
      if (editing) {
        await api.put(`/api/customers/${editing.id}`, { ...editing, ...v });
      } else {
        await api.post("/api/customers", v);
      }
      setOpen(false);
      load();
    } catch (e) {
      message.error(showError(e));
    }
  };

  return (
    <Card title="Customers" extra={<Button onClick={() => { setEditing(null); form.resetFields(); setOpen(true); }}>Tambah</Button>}>
      <Table
        rowKey="id"
        dataSource={data}
        columns={[
          { title: "ID", dataIndex: "id" },
          { title: "Nama", dataIndex: "name" },
          { title: "Telp", dataIndex: "telp" },
          { title: "Email", dataIndex: "email" },
          {
            title: "Aksi",
            render: (_, rec) => (
              <Space>
                <Button onClick={() => { setEditing(rec); form.setFieldsValue(rec); setOpen(true); }}>Edit</Button>
                <Button danger onClick={async () => { await api.delete(`/api/customers/${rec.id}`); load(); }}>Hapus</Button>
              </Space>
            ),
          },
        ]}
      />

      <Modal title={editing ? "Edit Customer" : "Tambah Customer"} open={open} onOk={onSubmit} onCancel={() => setOpen(false)}>
        <Form layout="vertical" form={form}>
          <Form.Item name="name" label="Nama" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="alamat" label="Alamat"><Input /></Form.Item>
          <Form.Item name="telp" label="Telp"><Input /></Form.Item>
          <Form.Item name="fax" label="Fax"><Input /></Form.Item>
          <Form.Item name="email" label="Email"><Input /></Form.Item>
        </Form>
      </Modal>
    </Card>
  );
}
