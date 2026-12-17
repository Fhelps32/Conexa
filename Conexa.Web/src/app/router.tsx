import { createBrowserRouter, Navigate } from 'react-router'
import { AppLayout } from './layout/AppLayout'
import { ListaEgressosPage } from '@/features/egressos/pages/ListaEgressosPage'
import { CriarEtiquetaPage } from '@/features/etiquetas/pages/CriarEtiquetaPage'
import { ListaEtiquetasPage } from '@/features/etiquetas/pages/ListaEtiquetasPage'
import { CriarPerguntaPage } from '@/features/perguntas/pages/CriarPerguntaPage'
import { CriarFormularioPage } from '@/features/formularios/pages/CriarFormularioPage'
import { ListaFormulariosPage } from '@/features/formularios/pages/ListaFormulariosPage'
import { ListaPerguntasPage } from '@/features/perguntas/pages/ListaPerguntasPage'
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
          { path: 'lista', element: <ListaEgressosPage /> },
        ],
      },
      {
        path: 'perguntas',
        children: [
          { index: true, element: <Navigate to="lista" replace /> },
          { path: 'lista', element: <ListaPerguntasPage /> },
          { path: 'criar', element: <CriarPerguntaPage /> },
        ],
      },
      {
        path: 'formularios',
        children: [
          { index: true, element: <Navigate to="lista" replace /> },
          { path: 'lista', element: <ListaFormulariosPage /> },
          { path: 'criar', element: <CriarFormularioPage /> },
        ],
      },
      {
        path: 'disparos',
        children: [
          { index: true, element: <Navigate to="lista" replace /> },
          { path: 'lista', element: <EmConstrucao titulo="Lista de disparos" /> },
          { path: 'criar', element: <EmConstrucao titulo="Criar disparo" /> },
        ],
      },
      {
        path: 'etiquetas',
        children: [
          { index: true, element: <Navigate to="lista" replace /> },
          { path: 'lista', element: <ListaEtiquetasPage /> },
          { path: 'criar', element: <CriarEtiquetaPage /> },
        ],
      },
    ],
  },
])
