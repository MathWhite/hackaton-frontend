import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Icon from '@mdi/react';
import { mdiHumanMaleBoard, mdiSchool, mdiCheck } from '@mdi/js';

export default function Home() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center px-4">
      <div className="max-w-4xl w-full text-center">
        <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
          AulaPronta
        </h1>
        <p className="text-xl md:text-2xl text-white mb-4">
          Plataforma de Gestão de Atividades Pedagógicas
        </p>
        <p className="text-lg text-primary-100 mb-12 max-w-2xl mx-auto">
          Criada para facilitar o trabalho de professores e o aprendizado de alunos
          da rede pública de ensino.
        </p>

        <div className="bg-white rounded-lg shadow-xl p-8 mb-8">
          <div className="grid md:grid-cols-2 gap-8">
            <div className="text-left">
              <h3 className="text-2xl font-bold text-primary-600 mb-4 flex items-center gap-2">
                <Icon path={mdiHumanMaleBoard} size={1.2} />
                Para Professores
              </h3>
              <ul className="space-y-2 text-gray-700">
                <li className="flex items-start gap-2">
                  <Icon path={mdiCheck} size={0.8} className="text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Criar e organizar atividades</span>
                </li>
                <li className="flex items-start gap-2">
                  <Icon path={mdiCheck} size={0.8} className="text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Compartilhar materiais com outros professores</span>
                </li>
                <li className="flex items-start gap-2">
                  <Icon path={mdiCheck} size={0.8} className="text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Reaproveitar atividades existentes</span>
                </li>
                <li className="flex items-start gap-2">
                  <Icon path={mdiCheck} size={0.8} className="text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Gerenciar status e filtrar conteúdos</span>
                </li>
              </ul>
            </div>

            <div className="text-left">
              <h3 className="text-2xl font-bold text-primary-600 mb-4 flex items-center gap-2">
                <Icon path={mdiSchool} size={1.2} />
                Para Alunos
              </h3>
              <ul className="space-y-2 text-gray-700">
                <li className="flex items-start gap-2">
                  <Icon path={mdiCheck} size={0.8} className="text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Acessar atividades disponibilizadas</span>
                </li>
                <li className="flex items-start gap-2">
                  <Icon path={mdiCheck} size={0.8} className="text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Buscar por disciplina e série</span>
                </li>
                <li className="flex items-start gap-2">
                  <Icon path={mdiCheck} size={0.8} className="text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Visualizar instruções detalhadas</span>
                </li>
                <li className="flex items-start gap-2">
                  <Icon path={mdiCheck} size={0.8} className="text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Acompanhar materiais pedagógicos</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          {!isAuthenticated ? (
            <>
              <Link
                to="/login"
                className="bg-white text-primary-600 hover:bg-gray-100 font-semibold py-3 px-8 rounded-lg text-lg transition-colors shadow-lg"
              >
                Fazer Login
              </Link>
              <Link
                to="/registro"
                className="bg-primary-800 text-white hover:bg-primary-900 font-semibold py-3 px-8 rounded-lg text-lg transition-colors shadow-lg"
              >
                Criar Conta
              </Link>
            </>
          ) : (
            <Link
              to="/dashboard"
              className="bg-white text-primary-600 hover:bg-gray-100 font-semibold py-3 px-8 rounded-lg text-lg transition-colors shadow-lg"
            >
              Ir para Dashboard
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
