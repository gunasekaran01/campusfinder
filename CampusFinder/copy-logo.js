
const fs = require('fs')
const path = require('path')
fs.copyFileSync(
  path.join(__dirname, 'src', 'assets', 'logo.png'),
  path.join(__dirname, 'public', 'logo.png')
)
console.log('✓ logo.png copied to public/')
