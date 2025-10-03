require('dotenv').config();
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// Connect to MongoDB using your MONGO_URI from .env
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected successfully'))
  .catch(err => console.error('MongoDB connection error:', err));

// Define Plant schema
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

// Read JSON file
const filePath = path.join(__dirname, '../seed/plants.json'); // adjust path if needed
const plantsData = JSON.parse(fs.readFileSync(filePath, 'utf-8'));

// Insert into DB
Plant.insertMany(plantsData)
  .then(() => {
    console.log('Seed data inserted successfully!');
    mongoose.connection.close();
  })
  .catch(err => {
    console.error('Error inserting seed data:', err);
    mongoose.connection.close();
  });

