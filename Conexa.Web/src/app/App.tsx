import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from 'react-router'
import { router } from './router'
import { ServicesProvider } from './services/ServicesProvider'
import { criarServicosMock } from './services/services'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
})
const services = criarServicosMock()

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ServicesProvider services={services}>
        <RouterProvider router={router} />
      </ServicesProvider>
    </QueryClientProvider>
  )
}