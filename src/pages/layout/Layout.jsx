import { useState } from "react";
import Sidebar from "../../components/sidebar/Sidebar";
import Appbar from "../../components/appbar/Appbar";
import "../layout/Layout.scss";

const Layout = ({ children }) => {
  const [open, setOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="layout_color">
      <Sidebar
        open={open}
        mobileSidebarOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        onToggleSidebar={() => setOpen((p) => !p)}
      />

      <div className="layout_body">
        <Appbar
          open={open}
          setOpen={setOpen}
          isMobileSidebarOpen={mobileSidebarOpen}
          setMobileSidebarOpen={setMobileSidebarOpen}
        />

        <main className="layout_content">{children}</main>
      </div>
    </div>
  );
};

export default Layout;
