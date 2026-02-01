import Sidebar from './components/Layout/Sidebar'
import MatrixView from './components/Matrix/MatrixView'

export default function App() {
  return (
    <div className="flex h-screen overflow-hidden bg-white">
      <Sidebar />
      <MatrixView />
    </div>
  )
}
