import { createBrowserRouter, Navigate } from 'react-router'
import { AppLayout } from './layout/AppLayout'
import { EgressosPage } from '@/features/egressos/pages/EgressosPage'
import { EmConstrucao } from '@/shared/components/EmConstrucao'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <Navigate to="/egressos" replace /> },
      {
        path: 'egressos',
        children: [
          { index: true, element: <Navigate to="lista" replace /> },
          { path: 'lista', element: <EgressosPage /> },
          { path: 'cargas', element: <EmConstrucao titulo="Cargas de egressos" /> },
        ],
      },
      {
        path: 'perguntas',
        children: [
          { index: true, element: <Navigate to="banco" replace /> },
          { path: 'banco', element: <EmConstrucao titulo="Banco de perguntas" /> },
          { path: 'nova', element: <EmConstrucao titulo="Nova pergunta" /> },
        ],
      },
      {
        path: 'formularios',
        children: [
          { index: true, element: <Navigate to="rascunhos" replace /> },
          { path: 'rascunhos', element: <EmConstrucao titulo="Rascunhos" /> },
          { path: 'publicados', element: <EmConstrucao titulo="Formulários publicados" /> },
          { path: 'arquivados', element: <EmConstrucao titulo="Formulários arquivados" /> },
        ],
      },
      {
        path: 'disparos',
        children: [
          { index: true, element: <Navigate to="andamento" replace /> },
          { path: 'andamento', element: <EmConstrucao titulo="Disparos em andamento" /> },
          { path: 'historico', element: <EmConstrucao titulo="Histórico de disparos" /> },
          { path: 'novo', element: <EmConstrucao titulo="Novo disparo" /> },
        ],
      },
    ],
  },
])