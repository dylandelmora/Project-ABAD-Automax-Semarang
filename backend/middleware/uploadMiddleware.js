import multer from 'multer';

// Mengatur agar file disimpan di memori (sebagai Buffer)
const storage = multer.memoryStorage();

// Inisialisasi multer
const upload = multer({ storage: storage });

export default upload;