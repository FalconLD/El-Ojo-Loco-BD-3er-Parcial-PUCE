import mongoose from 'mongoose';

/**
 * Configuración y conexión a MongoDB
 * Compatible con MongoDB Atlas y MongoDB local
 */
export const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/sentinel-recycle';
    
    await mongoose.connect(mongoUri);
    
    console.log('✅ MongoDB conectado correctamente');
    
    mongoose.connection.on('error', (err) => {
      console.error('❌ Error de MongoDB:', err.message);
    });
    
    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️ MongoDB desconectado');
    });
    
  } catch (error) {
    console.warn('⚠️ MongoDB no disponible:', error.message);
    console.warn('   Auth y reciclaje funcionarán. Los logs no se guardarán.');
  }
};
