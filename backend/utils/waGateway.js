import qrcode from 'qrcode-terminal';
import pkg from 'whatsapp-web.js';
const { Client, LocalAuth } = pkg;

// Setup Client WA
const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        args: ['--no-sandbox']
    }
});

// 1. Munculkan QR Code
client.on('qr', (qr) => {
    console.log('\n================================================');
    console.log('SCAN QR CODE INI PAKE WA DI HP KAMU:');
    console.log('================================================');
    qrcode.generate(qr, { small: true });
});

// 2. Beritahu kalau sukses
client.on('ready', () => {
    console.log('✅ WhatsApp Gateway Siap!');
});

// 3. Fungsi Kirim Pesan
export const sendWhatsAppMessage = async (noHp, text) => {
    try {
        // Format nomor 08xx jadi 628xx@c.us
        let formattedNumber = noHp.replace(/\D/g, '');
        if (formattedNumber.startsWith('0')) {
            formattedNumber = '62' + formattedNumber.slice(1);
        }
        const chatId = formattedNumber + '@c.us';

        await client.sendMessage(chatId, text);
        console.log(`[WA SENT] Ke: ${noHp}`);
        return true;
    } catch (error) {
        console.error(`[WA FAIL] Ke: ${noHp} | Error: ${error.message}`);
        return false;
    }
};

export const startWhatsApp = () => {
    console.log('🔄 Menghubungkan ke WhatsApp...');
    client.initialize();
};