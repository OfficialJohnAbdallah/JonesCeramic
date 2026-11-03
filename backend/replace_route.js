const fs = require('fs');
let c = fs.readFileSync('C:\\\\Users\\\\123cl\\\\Desktop\\\\Jones ceramic\\\\backend\\\\server.js', 'utf8');
c = c.replace('/itemGallery', '/itemGalleries');
fs.writeFileSync('C:\\\\Users\\\\123cl\\\\Desktop\\\\Jones ceramic\\\\backend\\\\server.js', c);
console.log('Route replaced');