require('dotenv').config();
const fs = require('fs');
const path = require('path');

// Create a test text file for testing
const testFilePath = path.join(__dirname, '../uploads/test-document.txt');
if (!fs.existsSync(testFilePath)) {
    fs.writeFileSync(testFilePath, 'This is a test document for RAG pipeline testing. It contains multiple sentences to test chunking. The quick brown fox jumps over the lazy dog. This is another sentence for testing purposes.');
}

const http = require('http');

const testUpload = () => {
    return new Promise((resolve, reject) => {
        const boundary = '----FormBoundary' + Date.now();
        const fileStream = fs.createReadStream(testFilePath);
        
        let fileData = '';
        fileStream.on('data', chunk => fileData += chunk);
        fileStream.on('end', () => {
        const body = [
                `--${boundary}`,
                `Content-Disposition: form-data; name="file"; filename="test-document.txt"`,
                `Content-Type: text/plain`,
                '',
                fileData,
                `--${boundary}--`,
                ''
            ].join('\r\n');
            
            const options = {
                hostname: 'localhost',
                port: 3000,
                path: '/documents/upload',
                method: 'POST',
                headers: {
                    'Content-Type': `multipart/form-data; boundary=${boundary}`,
                    'Content-Length': Buffer.byteLength(body)
                }
            };
            
            const req = http.request(options, (res) => {
                let data = '';
                res.on('data', chunk => data += chunk);
                res.on('end', () => {
                    console.log('\n📤 Upload Test Results:');
                    console.log(`   Status: ${res.statusCode}`);
                    console.log(`   Response: ${data}`);
                    
                    if (res.statusCode === 200) {
                        resolve(JSON.parse(data));
                    } else {
                        reject(new Error(`Upload failed with status ${res.statusCode}`));
                    }
                });
            });
            
            req.on('error', (error) => {
                reject(error);
            });
            
            req.write(body);
            req.end();
        });
    });
};

const runTest = async () => {
    try {
        console.log('🧪 Testing POST /documents/upload endpoint...\n');
        
        const result = await testUpload();
        
        console.log('\n✅ Upload test passed!');
        console.log(`   Document ID: ${result.data.documentId}`);
        console.log(`   Total Chunks: ${result.data.totalChunks}`);
        console.log(`   Status: ${result.data.status}`);
        
        process.exit(0);
    } catch (error) {
        console.error('\n❌ Upload test failed:', error.message);
        process.exit(1);
    }
};

runTest();