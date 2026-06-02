import express from 'express'
import { MongoClient } from 'mongodb'

const app = express()
app.use(express.json())

const PORT = 7100
const MONGO_URL = 'mongodb://127.0.0.1:27017'
const DB_NAME = 'casa_store'

const client = new MongoClient(MONGO_URL)
let db

async function start() {
    try {
        await client.connect()
        console.log('Connected !')
        db = client.db(DB_NAME)

        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`)
        })
    } catch (err) {
        console.error('Connection failed:', err)
    }
}

const Products = () => db.collection('produits')
const Users = () => db.collection('utilisateurs')
const Orders = () => db.collection('commandes')


// 1. UTILISATEURS ROUTES (api/users)


// GET/api/users 
app.get('/api/users', async (req, res) => {
    const data = await Users().find({}).toArray()
    res.status(200).json(data)
})

// GET/api/users/:id 
app.get('/api/users/:id', async (req, res) => {
    const id = parseInt(req.params.id)
    const user = await Users().findOne({id}) 
    if (!user) return res.status(404).json({ message: 'User not found' })
    res.status(200).json(user)
})

// POST/api/users 
app.post('/api/users', async (req, res) => {
    const data = await Users().find({}).toArray()
    const { nom, prenom, email, mot_de_passe } = req.body 
    const newUser = { id : data.length > 0 ? Math.max(...data.map(u=>u.id)) + 1 : 1, nom, prenom, email, mot_de_passe }
    await Users().insertOne(newUser)
    res.status(201).json(newUser)
})

// PUT/api/users/:id 
app.put('/api/users/:id', async (req, res) => {
    const id = parseInt(req.params.id)
    const result = await Users().findOneAndUpdate(
        { id },
        { $set: req.body },
        { returnDocument: 'after' },
    )
    res.status(200).json(result)
})

// DELETE/api/users/:id 
app.delete('/api/users/:id', async (req, res) => {
    const id = parseInt(req.params.id)
    await Users().deleteOne({ id })
    res.status(200).json({ message: 'User deleted' })
})


// 2. PRODUITS ROUTES (api/products)


// GET/api/products
app.get('/api/products', async (req, res) => {
    const data = await Products().find({}).toArray()
    res.status(200).json(data)
})

// GET/api/products/:id 
app.get('/api/products/:id', async (req, res) => {
    const id = parseInt(req.params.id)
    const product = await Products().findOne({id})
    if (!product) return res.status(404).json({ message: 'Product not found' })
    res.status(200).json(product)
})

// POST/api/products 
app.post('/api/products', async (req, res) => {
    const data = await Products().find({}).toArray()
    const { nom, prix, description, categorie } = req.body
    const newProduct = { id : data.length > 0 ? Math.max(...data.map(p=>p.id)) + 1 : 1, nom, prix: Number(prix), description, categorie }
    await Products().insertOne(newProduct)
    res.status(201).json(newProduct)
})

// PUT/api/products/:id 
app.put('/api/products/:id', async (req, res) => {
    const id = parseInt(req.params.id)
    const result = await Products().findOneAndUpdate(
        { id },
        { $set: req.body },
        { returnDocument: 'after' },
    )
    res.status(200).json(result)
})

// DELETE/api/products/:id 
app.delete('/api/products/:id', async (req, res) => {
    const id = parseInt(req.params.id)
    await Products().deleteOne({ id })
    res.status(200).json({ message: 'Product deleted' })
})


// 3. COMMANDES ROUTES (api/orders)


// GET/api/orders 
app.get('/api/orders', async (req, res) => {
    const data = await Orders().find({}).toArray()
    res.status(200).json(data)
})

// GET/api/orders/:id 
app.get('/api/orders/:id', async (req, res) => {
    const id = parseInt(req.params.id)
    const order = await Orders().findOne({ id })
    if (!order) return res.status(404).json({ message: 'Order not found' })
    res.status(200).json(order)
})

// POST/api/orders 
app.post('/api/orders', async (req, res) => {
    
    const data = await Orders().find({}).toArray()

    const { id_utilisateur, id_produit, quantite, statut } = req.body

    const newOrder = {
        id : data.length > 0 ? Math.max(...data.map(c=>c.id)) + 1 : 1,
        id_utilisateur: parseInt(id_utilisateur),
        id_produit: parseInt(id_produit),
        quantite: Number(quantite),
        statut: statut || 'En attente',
        date: new Date(),
    }

    await Orders().insertOne(newOrder)
    res.status(201).json(newOrder)
})

// PUT/api/orders/:id 
app.put('/api/orders/:id', async (req, res) => {
    const id = parseInt(req.params.id)
    const result = await Orders().findOneAndUpdate(
        {id},
        { $set: req.body },
    )
    res.status(200).json(result)
})

// DELETE/api/orders/:id 
app.delete('/api/orders/:id', async (req, res) => {
    const id = parseInt(req.params.id)
    await Orders().deleteOne({ id })
    res.status(200).json({ message: 'Order deleted' })
})

start()
