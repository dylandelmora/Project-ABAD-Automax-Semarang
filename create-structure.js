const fs = require("fs");
const path = require("path");

const structure = [
  "src/app/(customer)/dashboard",
  "src/app/(customer)/reservasi",
  "src/app/(customer)/kendaraan",
  "src/app/(customer)/profil",
  "src/app/(admin)/dashboard",
  "src/app/(admin)/servis",
  "src/app/(admin)/sparepart",
  "src/app/(admin)/reminder",
  "src/app/(owner)/dashboard",
  "src/app/(owner)/laporan",
  "src/app/api/auth",
  "src/app/api/reservasi",
  "src/app/api/kendaraan",
  "src/app/api/servis",
  "src/app/api/sparepart",
  "src/app/api/laporan",
  "src/app/api/reminder",
  "src/components/layout",
  "src/components/ui",
  "src/components/forms",
  "src/lib",
  "src/hooks",
  "src/context",
  "src/styles",
  "public/images"
];

structure.forEach((dir) => {
  const fullPath = path.join(__dirname, dir);
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
    console.log("✅ Created:", dir);
  }
});

console.log("\n✨ Folder structure created successfully!");
