require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB connected successfully'))
    .catch(err => console.log('MongoDB connection error:', err));

const plantSchema = new mongoose.Schema({
    name: String,
    scientificName: String,
    localNames: [String],
    category: String,
    description: String,
    medicinalUses: String,
    precautions: String,
    imageUrl: String,
    modelUrl: String
});

const Plant = mongoose.model('Plant', plantSchema);

// CRUD APIs
app.get('/plants', async (req, res) => {
    const { search, category } = req.query;
    let filter = {};
    if (search) {
        filter = {
            $or: [
                { name: new RegExp(search, 'i') },
                { scientificName: new RegExp(search, 'i') },
                { localNames: { $elemMatch: { $regex: search, $options: 'i' } } },
                { medicinalUses: new RegExp(search, 'i') }
            ]
        };
    }
    if (category) {
        filter.category = category;
    }
    const plants = await Plant.find(filter);
    res.json(plants);
});

app.get('/plants/:id', async (req, res) => {
    const plant = await Plant.findById(req.params.id);
    res.json(plant);
});

app.post('/plants', async (req, res) => {
    const plant = new Plant(req.body);
    await plant.save();
    res.json(plant);
});

app.put('/plants/:id', async (req, res) => {
    const plant = await Plant.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(plant);
});

app.delete('/plants/:id', async (req, res) => {
    await Plant.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted successfully' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));
