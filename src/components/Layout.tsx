import { Outlet } from "react-router-dom";
import PageLoader from "./PageLoader";

// The terminal portfolio draws its own window, menu, and footer-free layout,
// so the old Navbar, Footer, backdrop, and CommandBar are no longer rendered here.
const Layout = () => {
  return (
    <PageLoader>
      <main>
        <Outlet />
      </main>
    </PageLoader>
  );
};

export default Layout;
