import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';

export default function Footer() {
  const { settings } = useStore();
  return (
    <footer className="footer">
      <div className="container foot">
        <p><strong>{settings.storeName}</strong> takes orders online and delivers to your door.</p>
        {settings.contactPhone && <p>Questions? Call <a href={`tel:${settings.contactPhone.replace(/\s/g, '')}`}>{settings.contactPhone}</a></p>}
        <p className="muted small">Prices are in Nigerian naira. <Link to="/menu">See the menu</Link></p>
      </div>
    </footer>
  );
}
