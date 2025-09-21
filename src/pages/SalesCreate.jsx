import { Card, Form, DatePicker, Select, Input, Button, InputNumber, Table, Space, message } from "antd";
import { useEffect, useState } from "react";
import { api, showError } from "../api";
import dayjs from "dayjs";

export default function SalesCreate() {
  const [form] = Form.useForm();
  const [customers, setCustomers] = useState([]);
  const [items, setItems] = useState([]);
  const [lines, setLines] = useState([]);

  useEffect(() => {
    (async () => {
      setCustomers((await api.get("/api/customers")).data);
      setItems((await api.get("/api/items")).data);
    })();
  }, []);

  const addLine = (line) => {
    setLines([...lines, line]);
  };

  const removeLine = (idx) => {
    const copy = [...lines];
    copy.splice(idx, 1);
    setLines(copy);
  };

  const onFinish = async (values) => {
    try {
      const payload = {
        salesDate: values.salesDate.format("YYYY-MM-DD"),
        customerId: values.customerId,
        deliveryOrderNumber: values.deliveryOrderNumber,
        status: "NEW",
        lines: lines.map((l) => ({
          itemId: l.itemId,
          quantity: l.quantity,
          price: l.price,
        })),
      };
      await api.post("/api/sales", payload);
      message.success("Transaksi berhasil dibuat");
      form.resetFields();
      setLines([]);
    } catch (e) {
      message.error(showError(e));
    }
  };

  return (
    <Card title="Buat Sales Transaction">
      <Form layout="vertical" form={form} onFinish={onFinish}>
        <Form.Item name="salesDate" label="Tanggal" initialValue={dayjs()} rules={[{ required: true }]}>
          <DatePicker style={{ width: "100%" }} />
        </Form.Item>
        <Form.Item name="customerId" label="Customer" rules={[{ required: true }]}>
          <Select options={customers.map((c) => ({ value: c.id, label: c.name }))} />
        </Form.Item>
        <Form.Item name="deliveryOrderNumber" label="DO Number">
          <Input />
        </Form.Item>

        <Card size="small" title="Tambah Item">
          <Form.List name="newLine">
            {(fields, { add, remove }) => (
              <>
                {fields.map((field) => (
                  <Space key={field.key} align="baseline">
                    <Form.Item {...field} name={[field.name, "itemId"]} rules={[{ required: true }]}>
                      <Select placeholder="Pilih Item" style={{ width: 180 }} options={items.map((i) => ({ value: i.id, label: i.name }))} />
                    </Form.Item>
                    <Form.Item {...field} name={[field.name, "quantity"]} rules={[{ required: true }]}>
                      <InputNumber placeholder="Qty" />
                    </Form.Item>
                    <Form.Item {...field} name={[field.name, "price"]} rules={[{ required: true }]}>
                      <InputNumber placeholder="Harga" />
                    </Form.Item>
                    <Button onClick={() => {
                      const val = form.getFieldValue("newLine")[field.name];
                      if (val?.itemId && val?.quantity && val?.price) {
                        addLine(val);
                        form.setFieldValue("newLine", []);
                      }
                    }}>Tambah</Button>
                    <Button onClick={() => remove(field.name)}>Hapus</Button>
                  </Space>
                ))}
                <Button type="dashed" onClick={() => add()} block>
                  + Tambah Baris
                </Button>
              </>
            )}
          </Form.List>
        </Card>

        <Table
          rowKey={(r, i) => i}
          dataSource={lines}
          columns={[
            { title: "Item", dataIndex: "itemId", render: (id) => items.find((i) => i.id === id)?.name },
            { title: "Qty", dataIndex: "quantity" },
            { title: "Harga", dataIndex: "price" },
            { title: "Subtotal", render: (_, r) => r.quantity * r.price },
            { title: "Aksi", render: (_, __, idx) => <Button danger onClick={() => removeLine(idx)}>Hapus</Button> },
          ]}
          pagination={false}
          style={{ marginTop: 16 }}
        />

        <Button type="primary" htmlType="submit" style={{ marginTop: 16 }}>Simpan Transaksi</Button>
      </Form>
    </Card>
  );
}
