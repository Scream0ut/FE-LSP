// src/Layout/AppLayout.jsx
import { Layout, Menu } from "antd";
import { Link, useLocation, Outlet, useNavigate } from "react-router-dom";
import { hasAnyLevel, getLevel } from "../util";
import { LogoutOutlined, ShoppingCartOutlined, UserOutlined, TagsOutlined, AppstoreOutlined } from "@ant-design/icons";

const { Header, Sider, Content } = Layout;

export default function AppLayout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const level = getLevel();

  const canSales   = hasAnyLevel("KASIR","MANAGER"); // tampil untuk kasir & manager
  const onlyManager = hasAnyLevel("MANAGER");        // khusus manager

  const items = [
    canSales   && { key: "/sales/create", icon: <ShoppingCartOutlined />, label: <Link to="/sales/create">Sales</Link> },
    canSales   && { key: "/sales/list", icon: <ShoppingCartOutlined />, label: <Link to="/sales/list">Sales List</Link> },
    onlyManager && { key: "/customers", icon: <UserOutlined />, label: <Link to="/customers">Customers</Link> },
    onlyManager && { key: "/items", icon: <TagsOutlined />, label: <Link to="/items">Items</Link> },
    onlyManager && { key: "/users", icon: <AppstoreOutlined />, label: <Link to="/users">Users</Link> },
    { key: "logout", icon: <LogoutOutlined />, label: "Logout", onClick: () => {
        localStorage.removeItem("logged_in");
        localStorage.removeItem("level");
        localStorage.removeItem("user");
        navigate("/login");
      }
    },
  ].filter(Boolean);

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider breakpoint="lg" collapsedWidth="0">
        <div style={{ color:"#fff", padding:16, fontWeight:700 }}>Koperasi POS</div>
        <Menu theme="dark" mode="inline" selectedKeys={[pathname]} items={items} />
      </Sider>
      <Layout>
        <Header style={{ background:"#fff", paddingInline:24, display:"flex", alignItems:"center" }}>
          <div style={{ fontWeight:600, flex:1 }}>Aplikasi Pengadaan Barang</div>
          <div style={{ opacity:.8 }}>Level: {level || '-'}</div>
        </Header>
        <Content style={{ margin:24, padding:24, background:"#fff", borderRadius:12 }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
