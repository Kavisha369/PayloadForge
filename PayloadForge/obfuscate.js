const fs = require('fs');
const xamppPath = 'C:/xampp/htdocs/PayloadForge/index.php';
const gitPath = 'C:/Users/L E N O V O/OneDrive/Documents/GitHub/PayloadForge/index.php';

let php = fs.readFileSync(xamppPath, 'utf8');

const jsStartStr = "'use strict';";
const jsStart = php.indexOf(jsStartStr);
const jsEnd = php.indexOf('</script>', jsStart);

if (jsStart === -1 || jsEnd === -1) {
    console.log("Could not find boundaries");
    process.exit(1);
}

const jsCode = fs.readFileSync('C:/xampp/htdocs/PayloadForge/temp.js', 'utf8');
const b64 = Buffer.from(jsCode).toString('base64');

const newJs = "'use strict';\n" +
              "const _b64 = '" + b64 + "';\n" +
              "const _js = atob(_b64);\n" +
              "const _fn = new Function(_js);\n" +
              "_fn();\n";

const newPhp = php.substring(0, jsStart) + newJs + php.substring(jsEnd);

fs.writeFileSync(xamppPath, newPhp, 'utf8');
fs.writeFileSync(gitPath, newPhp, 'utf8');

console.log('Obfuscated successfully! Length of Base64:', b64.length);
