import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

export default function Layout() {
  return (
    <>
      <Navbar />
      <main>
        <Outlet />
      </main>
      <footer className="footer">
        <div className="container">
          <div className="footer-inner">
            <p>&copy; {new Date().getFullYear()} ServiceNexus. Islamabad &amp; Karachi.</p>
            <p className="footer-tagline">Connecting homes with trusted professionals.</p>
          </div>
        </div>
      </footer>
    </>
  );
}
