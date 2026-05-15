import { useEffect, useMemo, useState } from 'react'
import './App.css'

const fallbackImages = {
  'fiddle leaf fig': 'https://images.unsplash.com/photo-1523511849662-0a4eac6306e2?auto=format&fit=crop&w=900&q=80',
  'snake plant': 'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=900&q=80',
  'monster deliciosa': 'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=900&q=80',
  'rubber plant': 'https://images.unsplash.com/photo-1551906993-5ae64bc6f7f6?auto=format&fit=crop&w=900&q=80',
  'pothos': 'https://images.unsplash.com/photo-1519337265831-281ec6cc8514?auto=format&fit=crop&w=900&q=80',
  'calathea': 'https://images.unsplash.com/photo-1524594934984-5f1f6b3213f2?auto=format&fit=crop&w=900&q=80',
  default: 'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=900&q=80',
}

function getPlantImage(plant) {
  if (plant.image) return plant.image
  const key = plant.name?.toLowerCase().trim() ?? ''
  return fallbackImages[key] ?? fallbackImages.default
}

function App() {
  const [plants, setPlants] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000'

  useEffect(() => {
    async function loadPlants() {
      setLoading(true)
      setError(null)

      try {
        const response = await fetch(`${apiBaseUrl}/plants`)
        if (!response.ok) {
          throw new Error(`Server returned ${response.status}`)
        }

        const payload = await response.json()
        const plantData = Array.isArray(payload)
          ? payload
          : Array.isArray(payload.plants)
          ? payload.plants
          : []

        const normalized = plantData.map((plant, index) => ({
          id: plant.id ?? index,
          name: plant.name ?? 'Unnamed plant',
          price: plant.price ?? 0,
          description:
            plant.description ?? 'A beautiful plant to brighten your home.',
          image: plant.image ?? getPlantImage(plant),
          outOfStock: false,
        }))

        setPlants(normalized)
      } catch (fetchError) {
        console.error(fetchError)
        setError(
          'Unable to load plants right now. Please check that the backend is running and try again.',
        )
      } finally {
        setLoading(false)
      }
    }

    loadPlants()
  }, [apiBaseUrl])

  const visiblePlants = useMemo(() => {
    if (!query) return plants
    const lowerQuery = query.toLowerCase()
    return plants.filter((plant) =>
      plant.name.toLowerCase().includes(lowerQuery),
    )
  }, [plants, query])

  const toggleStock = (id) => {
    setPlants((currentPlants) =>
      currentPlants.map((plant) =>
        plant.id === id
          ? { ...plant, outOfStock: !plant.outOfStock }
          : plant,
      ),
    )
  }

  const handleSearchSubmit = (event) => {
    event.preventDefault()
    setQuery(searchTerm.trim())
  }

  const handleClearSearch = () => {
    setSearchTerm('')
    setQuery('')
  }

  return (
    <div className="app-shell">
      <header className="hero-banner">
        <div className="hero-content">
          <p className="eyebrow">Plant shop</p>
          <h1>Fresh indoor plants. Fast delivery.</h1>
          <p className="subtitle">
            Browse the collection, search by name, and mark any plant as temporarily
            out of stock while you shop.
          </p>
        </div>

        <form className="search-form" onSubmit={handleSearchSubmit}>
          <label htmlFor="search">Search plants</label>
          <div className="search-row">
            <input
              id="search"
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search by plant name"
              aria-label="Search plants"
            />
            <button type="submit">Search</button>
          </div>
        </form>
      </header>

      <main className="plant-listing">
        {loading ? (
          <div className="status-message">Loading plants...</div>
        ) : error ? (
          <div className="status-message status-error">{error}</div>
        ) : (
          <>
            <div className="plant-stats">
              <p>
                Showing <strong>{visiblePlants.length}</strong> of{' '}
                <strong>{plants.length}</strong> plants
                {query ? ` for “${query}”` : ''}
              </p>
              {query && (
                <button className="clear-search" type="button" onClick={handleClearSearch}>
                  Show all plants
                </button>
              )}
            </div>

            {visiblePlants.length === 0 ? (
              <div className="status-message">No plants match your search.</div>
            ) : (
              <ul className="plant-grid">
                {visiblePlants.map((plant) => (
                  <li
                    key={plant.id}
                    className={`plant-card ${plant.outOfStock ? 'out-of-stock' : ''}`}
                  >
                    <img
                      className="plant-image"
                      src={plant.image}
                      alt={plant.name}
                      loading="lazy"
                    />
                    <div className="plant-body">
                      <div className="plant-meta">
                        <h2>{plant.name}</h2>
                        <span className="price">${plant.price.toFixed(2)}</span>
                      </div>
                      <p className="description">{plant.description}</p>
                      <div className="plant-actions">
                        <span className="stock-badge">
                          {plant.outOfStock ? 'Out of stock' : 'In stock'}
                        </span>
                        <button
                          type="button"
                          className="stock-toggle"
                          onClick={() => toggleStock(plant.id)}
                        >
                          {plant.outOfStock ? 'Mark available' : 'Mark out of stock'}
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </main>
    </div>
  )
}

export default App
