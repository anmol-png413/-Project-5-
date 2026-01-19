import { ArtworkTable } from './components/ArtworkTable';

function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto py-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Art Institute of Chicago Artworks</h1>
        <ArtworkTable />
      </div>
    </div>
  );
}

export default App;
