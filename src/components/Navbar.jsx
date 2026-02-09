import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import Icon from '@mdi/react';
import { mdiLogout } from '@mdi/js';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <h1 className="text-2xl font-bold text-primary-600">AulaPronta</h1>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="text-sm">
              <p className="font-semibold text-gray-900">{user?.nome}</p>
              <p className="text-gray-500 capitalize">{user?.tipo}</p>
            </div>
            <button
              onClick={handleLogout}
              className="btn-secondary flex items-center gap-2"
            >
              <Icon path={mdiLogout} size={0.8} />
              Sair
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
