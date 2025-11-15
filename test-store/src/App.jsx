import React, { useState, useEffect } from 'react'

// Simple single-file React app (works with e.g. Vite, Create React App, or CodeSandbox)
// Features:
// - Admin can add products (image upload -> base64), price, stock
// - Products are saved to localStorage for testing (no backend required)
// - Users can filter by text, price range and in-stock only
// - Admin access is protected by a simple password (for testing only)

export default function App(){
  const [products, setProducts] = useState([])
  const [isAdmin, setIsAdmin] = useState(false)
  const [adminPwd, setAdminPwd] = useState('')

  // form state for admin product add
  const [title, setTitle] = useState('')
  const [price, setPrice] = useState('0')
  const [stock, setStock] = useState('0')
  const [imageData, setImageData] = useState(null)

  // filters
  const [q, setQ] = useState('')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [inStockOnly, setInStockOnly] = useState(false)

  // load products from localStorage
  useEffect(()=>{
    const raw = localStorage.getItem('test_products')
    if(raw) setProducts(JSON.parse(raw))
  },[])

  useEffect(()=>{
    localStorage.setItem('test_products', JSON.stringify(products))
  },[products])

  function handleImage(e){
    const f = e.target.files?.[0]
    if(!f) return
    const reader = new FileReader()
    reader.onload = () => setImageData(reader.result)
    reader.readAsDataURL(f)
  }

  function addProduct(){
    if(!title) return alert('Enter title')
    const p = {
      id: Date.now(),
      title,
      price: Number(price),
      stock: Number(stock),
      image: imageData,
      createdAt:new Date().toISOString()
    }
    setProducts([p, ...products])
    // reset
    setTitle(''); setPrice('0'); setStock('0'); setImageData(null)
    document.getElementById('imgfile') && (document.getElementById('imgfile').value = '')
  }

  function removeProduct(id){
    if(!confirm('Delete product?')) return
    setProducts(products.filter(p=>p.id!==id))
  }

  function tryLogin(){
    // SIMPLE password check for testing only
    if(adminPwd === 'admin123'){
      setIsAdmin(true)
      setAdminPwd('')
    } else alert('Wrong password (hint: admin123)')
  }

  // filter logic
  const filtered = products.filter(p=>{
    if(q && !p.title.toLowerCase().includes(q.toLowerCase())) return false
    if(minPrice && p.price < Number(minPrice)) return false
    if(maxPrice && p.price > Number(maxPrice)) return false
    if(inStockOnly && p.stock <= 0) return false
    return true
  })

  return (
    <div className="min-h-screen p-6 bg-gray-50">
      <div className="max-w-5xl mx-auto">
        <header className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-semibold">Test Store (LocalStorage)</h1>
          <div className="flex items-center gap-3">
            {isAdmin ? (
              <button className="px-3 py-1 bg-red-500 text-white rounded" onClick={()=>setIsAdmin(false)}>Logout Admin</button>
            ):(
              <div className="flex items-center gap-2">
                <input value={adminPwd} onChange={e=>setAdminPwd(e.target.value)} placeholder="admin pwd" className="px-2 py-1 border rounded" />
                <button onClick={tryLogin} className="px-3 py-1 bg-blue-600 text-white rounded">Admin Login</button>
              </div>
            )}
          </div>
        </header>

        <main className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Admin panel */}
          {isAdmin && (
            <section className="p-4 bg-white rounded shadow col-span-1 md:col-span-1">
              <h2 className="font-medium mb-3">Admin — Add product</h2>
              <div className="flex flex-col gap-2">
                <input className="p-2 border rounded" placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)} />
                <input type="number" className="p-2 border rounded" placeholder="Price" value={price} onChange={e=>setPrice(e.target.value)} />
                <input type="number" className="p-2 border rounded" placeholder="Stock" value={stock} onChange={e=>setStock(e.target.value)} />
                <input id="imgfile" type="file" accept="image/*" onChange={handleImage} />
                {imageData && <img src={imageData} alt="preview" className="h-32 object-contain border mt-2" />}
                <div className="flex gap-2 mt-2">
                  <button onClick={addProduct} className="px-3 py-1 bg-green-600 text-white rounded">Add</button>
                  <button onClick={()=>{setImageData(null); document.getElementById('imgfile').value=''}} className="px-3 py-1 bg-gray-200 rounded">Clear</button>
                </div>

                <h3 className="mt-4 font-medium">Existing products</h3>
                <div className="space-y-2 max-h-48 overflow-auto mt-2">
                  {products.map(p=> (
                    <div key={p.id} className="flex items-center gap-2 border p-2 rounded">
                      <img src={p.image} alt="t" className="h-12 w-12 object-cover" />
                      <div className="flex-1">
                        <div className="font-medium">{p.title}</div>
                        <div className="text-sm">₹{p.price} — {p.stock} in stock</div>
                      </div>
                      <button onClick={()=>removeProduct(p.id)} className="px-2 py-1 bg-red-500 text-white rounded">Delete</button>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Filters */}
          <section className="p-4 bg-white rounded shadow col-span-2 md:col-span-1 md:col-start-2">
            <h2 className="font-medium mb-3">Search & Filters</h2>
            <div className="grid grid-cols-1 gap-2">
              <input placeholder="Search title..." value={q} onChange={e=>setQ(e.target.value)} className="p-2 border rounded" />
              <div className="flex gap-2">
                <input type="number" placeholder="Min price" value={minPrice} onChange={e=>setMinPrice(e.target.value)} className="p-2 border rounded flex-1" />
                <input type="number" placeholder="Max price" value={maxPrice} onChange={e=>setMaxPrice(e.target.value)} className="p-2 border rounded flex-1" />
              </div>
              <label className="inline-flex items-center gap-2"><input type="checkbox" checked={inStockOnly} onChange={e=>setInStockOnly(e.target.checked)} /> In stock only</label>

              <div className="mt-2 text-sm text-gray-600">Showing {filtered.length} / {products.length} products</div>

            </div>
          </section>

          {/* Product grid */}
          <section className="col-span-2 md:col-span-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map(p => (
                <div key={p.id} className="bg-white rounded shadow p-3 flex flex-col">
                  <div className="h-48 flex items-center justify-center mb-2">
                    <img src={p.image} alt={p.title} className="max-h-full object-contain" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold">{p.title}</h3>
                    <p className="text-sm">Price: ₹{p.price}</p>
                    <p className="text-sm">Stock: {p.stock}</p>
                  </div>
                  <div className="mt-3">
                    <button className="w-full px-3 py-2 bg-blue-600 text-white rounded" disabled={p.stock<=0}>Buy</button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </main>

        <footer className="mt-8 text-sm text-gray-500">Tip: Admin password for testing: <strong>admin123</strong>. Data stored in browser localStorage — good for quick testing, not production.</footer>
      </div>
    </div>
  )
}
