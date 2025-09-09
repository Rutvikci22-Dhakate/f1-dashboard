const mongoose = require('mongoose');

async function testConnection() {
  try {
    console.log('Testing MongoDB connection...');
    await mongoose.connect('mongodb+srv://rutvikdhakate82:RlycGjoFgVRIkfSr@cluster0.qnfja8z.mongodb.net/f1-dashboard?retryWrites=true&w=majority&appName=Cluster0');
    console.log('✅ MongoDB connected successfully');
    
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('📊 Available collections:', collections.map(c => c.name));
    
    await mongoose.connection.close();
    console.log('🔌 Connection closed');
  } catch (error) {
    console.error('❌ Connection failed:', error);
  }
}

testConnection();
