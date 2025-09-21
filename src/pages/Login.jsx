import { Card, Form, Input, Button, message } from "antd";
import { api, showError } from "../api";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [form] = Form.useForm();
  const navigate = useNavigate();

  const onFinish = async (values) => {
    try {
      const { data } = await api.post("/api/users/login", null, {
        params: { username: values.username, password: values.password },
      });

      // simpan sesi + level yang dikirim backend: ADMIN/MANAGER/KASIR
      localStorage.setItem("logged_in", "1");
      if (data.level) localStorage.setItem("level", data.level);
      localStorage.setItem("user", JSON.stringify(data));

      message.success(`Login berhasil sebagai ${data.level || "-"}`);

      // Arahkan: KASIR -> Sales, selain itu -> Customers
      const target = data.level === "KASIR" ? "/sales/create" : "/customers";
      navigate(target, { replace: true });   // <--- ini kuncinya
    } catch (e) {
      message.error(e?.response?.data?.message || showError(e));
    }
  };

  return (
    <div style={{ minHeight:"100vh", display:"grid", placeItems:"center", background:"#f5f7fa" }}>
      <Card title="Login" style={{ width: 420, maxWidth: "90vw" }}>
        <Form layout="vertical" form={form} onFinish={onFinish}>
          <Form.Item name="username" label="Username" rules={[{ required:true }]}><Input /></Form.Item>
          <Form.Item name="password" label="Password" rules={[{ required:true }]}><Input.Password /></Form.Item>
          <Button type="primary" htmlType="submit" block>Masuk</Button>
        </Form>
      </Card>
    </div>
  );
}
