// src/pages/Users.jsx
import { Card, Table, Button, Space, Modal, Form, Input, Select, message } from "antd";
import { useEffect, useMemo, useState } from "react";
import { api, showError } from "../api";

export default function Users() {
  const [data, setData] = useState([]);
  const [levels, setLevels] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();

  const load = async () => {
    const res = await api.get("/api/users");
    setData(res.data || []);
  };

  const loadLevels = async () => {
    const res = await api.get("/api/levels");
    setLevels(res.data || []);
  };

  useEffect(() => {
    load();
    loadLevels();
  }, []);

  const levelOptions = useMemo(
    () => levels.map((lv) => ({ value: lv.id, label: lv.level })),
    [levels]
  );

  const onAdd = () => {
    setEditing(null);
    form.resetFields();
    setOpen(true);
  };

  const onEdit = (rec) => {
    setEditing(rec);
    form.setFieldsValue({
      name: rec.name,
      username: rec.username,
      levelId: rec.level?.id,
      // password TIDAK di-set ke form untuk keamanan UI; user isi kalau mau ganti
    });
    setOpen(true);
  };

  const onDelete = async (id) => {
    Modal.confirm({
      title: "Hapus Petugas?",
      content: "Tindakan ini tidak bisa dibatalkan.",
      okText: "Hapus",
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          await api.delete(`/api/users/${id}`);
          message.success("Berhasil dihapus");
          load();
        } catch (e) {
          message.error(showError(e));
        }
      },
    });
  };

  const onSubmit = async () => {
    try {
      const v = await form.validateFields();
      const payload = {
        name: v.name,
        username: v.username,
        password: v.password, // bisa undefined kalau edit & tidak isi
        level: v.levelId ? { id: v.levelId } : null,
      };

      if (editing) {
        // Jika user tidak mengubah password saat edit, kirim password lama
        if (!payload.password) payload.password = editing.password;
        await api.put(`/api/users/${editing.id}`, { id: editing.id, ...payload });
        message.success("Berhasil diupdate");
      } else {
        if (!payload.password) {
          message.warning("Password wajib diisi untuk user baru");
          return;
        }
        await api.post(`/api/users`, payload);
        message.success("Berhasil dibuat");
      }
      setOpen(false);
      load();
    } catch (e) {
      // validasi form atau error API
      if (e?.errorFields) return; // error dari form
      message.error(showError(e));
    }
  };

  return (
    <Card title="Petugas / User Account" extra={<Button onClick={onAdd}>Tambah</Button>}>
      <Table
        rowKey="id"
        dataSource={data}
        columns={[
          { title: "ID", dataIndex: "id", width: 80 },
          { title: "Nama", dataIndex: "name" },
          { title: "Username", dataIndex: "username" },
          {
            title: "Level",
            dataIndex: ["level", "level"],
            render: (_, rec) => rec?.level?.level || "-",
          },
          {
            title: "Aksi",
            width: 180,
            render: (_, rec) => (
              <Space>
                <Button size="small" onClick={() => onEdit(rec)}>
                  Edit
                </Button>
                <Button size="small" danger onClick={() => onDelete(rec.id)}>
                  Hapus
                </Button>
              </Space>
            ),
          },
        ]}
      />

      <Modal
        open={open}
        title={editing ? "Edit Petugas" : "Tambah Petugas"}
        onOk={onSubmit}
        onCancel={() => setOpen(false)}
        okText="Simpan"
      >
        <Form layout="vertical" form={form}>
          <Form.Item name="name" label="Nama" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="username" label="Username" rules={[{ required: true }]}>
            <Input />
          </Form.Item>

          <Form.Item
            name="password"
            label={editing ? "Password (kosongkan jika tidak ganti)" : "Password"}
            rules={editing ? [] : [{ required: true, message: "Password wajib diisi" }]}
          >
            <Input.Password />
          </Form.Item>

          <Form.Item name="levelId" label="Level" rules={[{ required: true }]}>
            <Select placeholder="Pilih Level" options={levelOptions} />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
}
