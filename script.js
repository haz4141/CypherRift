// ===========================
// TAB NAVIGATION
// ===========================
const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');

tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const targetTab = btn.getAttribute('data-tab');

        // Remove active class from all tabs and contents
        tabBtns.forEach(b => b.classList.remove('active'));
        tabContents.forEach(content => content.classList.remove('active'));

        // Add active class to clicked tab and corresponding content
        btn.classList.add('active');
        document.getElementById(targetTab).classList.add('active');
    });
});

// ===========================
// HASH GENERATION
// ===========================
const generateBtn = document.getElementById('generateBtn');
const plaintextInput = document.getElementById('plaintext');
const hashResults = document.getElementById('hashResults');

generateBtn.addEventListener('click', async () => {
    const text = plaintextInput.value.trim();

    if (!text) {
        showNotification('Please enter some text to hash', 'warning');
        return;
    }

    // Get selected algorithms
    const selectedAlgorithms = Array.from(document.querySelectorAll('.checkbox-label input[type="checkbox"]:checked'))
        .map(checkbox => checkbox.value);

    if (selectedAlgorithms.length === 0) {
        showNotification('Please select at least one algorithm', 'warning');
        return;
    }

    // Show loading state
    generateBtn.disabled = true;
    generateBtn.innerHTML = '<div class="loading"></div> Generating...';

    // Generate hashes
    const hashes = {};
    for (const algorithm of selectedAlgorithms) {
        hashes[algorithm] = await generateHash(text, algorithm);
    }

    // Display results
    displayHashResults(hashes);

    // Reset button
    generateBtn.disabled = false;
    generateBtn.innerHTML = `
        <svg class="btn-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" stroke="currentColor" stroke-width="2"/>
        </svg>
        Generate Hashes
    `;

    showNotification('Hashes generated successfully!', 'success');
});

async function generateHash(text, algorithm) {
    const encoder = new TextEncoder();
    const data = encoder.encode(text);

    if (algorithm === 'md5') {
        return md5(text);
    }

    let hashAlgo;
    switch (algorithm) {
        case 'sha1':
            hashAlgo = 'SHA-1';
            break;
        case 'sha256':
            hashAlgo = 'SHA-256';
            break;
        case 'sha384':
            hashAlgo = 'SHA-384';
            break;
        case 'sha512':
            hashAlgo = 'SHA-512';
            break;
        case 'sha224':
            // SHA-224 not supported in Web Crypto API
            return 'SHA-224 not supported in browser';
        default:
            return '';
    }

    const hashBuffer = await crypto.subtle.digest(hashAlgo, data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// Simple MD5 Implementation
function md5(string) {
    function rotateLeft(lValue, iShiftBits) {
        return (lValue << iShiftBits) | (lValue >>> (32 - iShiftBits));
    }

    function addUnsigned(lX, lY) {
        const lX8 = (lX & 0x80000000);
        const lY8 = (lY & 0x80000000);
        const lX4 = (lX & 0x40000000);
        const lY4 = (lY & 0x40000000);
        const lResult = (lX & 0x3FFFFFFF) + (lY & 0x3FFFFFFF);
        if (lX4 & lY4) {
            return (lResult ^ 0x80000000 ^ lX8 ^ lY8);
        }
        if (lX4 | lY4) {
            if (lResult & 0x40000000) {
                return (lResult ^ 0xC0000000 ^ lX8 ^ lY8);
            } else {
                return (lResult ^ 0x40000000 ^ lX8 ^ lY8);
            }
        } else {
            return (lResult ^ lX8 ^ lY8);
        }
    }

    function F(x, y, z) { return (x & y) | ((~x) & z); }
    function G(x, y, z) { return (x & z) | (y & (~z)); }
    function H(x, y, z) { return (x ^ y ^ z); }
    function I(x, y, z) { return (y ^ (x | (~z))); }

    function FF(a, b, c, d, x, s, ac) {
        a = addUnsigned(a, addUnsigned(addUnsigned(F(b, c, d), x), ac));
        return addUnsigned(rotateLeft(a, s), b);
    }

    function GG(a, b, c, d, x, s, ac) {
        a = addUnsigned(a, addUnsigned(addUnsigned(G(b, c, d), x), ac));
        return addUnsigned(rotateLeft(a, s), b);
    }

    function HH(a, b, c, d, x, s, ac) {
        a = addUnsigned(a, addUnsigned(addUnsigned(H(b, c, d), x), ac));
        return addUnsigned(rotateLeft(a, s), b);
    }

    function II(a, b, c, d, x, s, ac) {
        a = addUnsigned(a, addUnsigned(addUnsigned(I(b, c, d), x), ac));
        return addUnsigned(rotateLeft(a, s), b);
    }

    function convertToWordArray(string) {
        let lWordCount;
        const lMessageLength = string.length;
        const lNumberOfWords_temp1 = lMessageLength + 8;
        const lNumberOfWords_temp2 = (lNumberOfWords_temp1 - (lNumberOfWords_temp1 % 64)) / 64;
        const lNumberOfWords = (lNumberOfWords_temp2 + 1) * 16;
        const lWordArray = new Array(lNumberOfWords - 1);
        let lBytePosition = 0;
        let lByteCount = 0;
        while (lByteCount < lMessageLength) {
            lWordCount = (lByteCount - (lByteCount % 4)) / 4;
            lBytePosition = (lByteCount % 4) * 8;
            lWordArray[lWordCount] = (lWordArray[lWordCount] | (string.charCodeAt(lByteCount) << lBytePosition));
            lByteCount++;
        }
        lWordCount = (lByteCount - (lByteCount % 4)) / 4;
        lBytePosition = (lByteCount % 4) * 8;
        lWordArray[lWordCount] = lWordArray[lWordCount] | (0x80 << lBytePosition);
        lWordArray[lNumberOfWords - 2] = lMessageLength << 3;
        lWordArray[lNumberOfWords - 1] = lMessageLength >>> 29;
        return lWordArray;
    }

    function wordToHex(lValue) {
        let wordToHexValue = "", wordToHexValue_temp = "", lByte, lCount;
        for (lCount = 0; lCount <= 3; lCount++) {
            lByte = (lValue >>> (lCount * 8)) & 255;
            wordToHexValue_temp = "0" + lByte.toString(16);
            wordToHexValue = wordToHexValue + wordToHexValue_temp.substr(wordToHexValue_temp.length - 2, 2);
        }
        return wordToHexValue;
    }

    const x = convertToWordArray(string);
    let a = 0x67452301;
    let b = 0xEFCDAB89;
    let c = 0x98BADCFE;
    let d = 0x10325476;

    const S11 = 7, S12 = 12, S13 = 17, S14 = 22;
    const S21 = 5, S22 = 9, S23 = 14, S24 = 20;
    const S31 = 4, S32 = 11, S33 = 16, S34 = 23;
    const S41 = 6, S42 = 10, S43 = 15, S44 = 21;

    for (let k = 0; k < x.length; k += 16) {
        const AA = a, BB = b, CC = c, DD = d;

        a = FF(a, b, c, d, x[k + 0], S11, 0xD76AA478);
        d = FF(d, a, b, c, x[k + 1], S12, 0xE8C7B756);
        c = FF(c, d, a, b, x[k + 2], S13, 0x242070DB);
        b = FF(b, c, d, a, x[k + 3], S14, 0xC1BDCEEE);
        a = FF(a, b, c, d, x[k + 4], S11, 0xF57C0FAF);
        d = FF(d, a, b, c, x[k + 5], S12, 0x4787C62A);
        c = FF(c, d, a, b, x[k + 6], S13, 0xA8304613);
        b = FF(b, c, d, a, x[k + 7], S14, 0xFD469501);
        a = FF(a, b, c, d, x[k + 8], S11, 0x698098D8);
        d = FF(d, a, b, c, x[k + 9], S12, 0x8B44F7AF);
        c = FF(c, d, a, b, x[k + 10], S13, 0xFFFF5BB1);
        b = FF(b, c, d, a, x[k + 11], S14, 0x895CD7BE);
        a = FF(a, b, c, d, x[k + 12], S11, 0x6B901122);
        d = FF(d, a, b, c, x[k + 13], S12, 0xFD987193);
        c = FF(c, d, a, b, x[k + 14], S13, 0xA679438E);
        b = FF(b, c, d, a, x[k + 15], S14, 0x49B40821);

        a = GG(a, b, c, d, x[k + 1], S21, 0xF61E2562);
        d = GG(d, a, b, c, x[k + 6], S22, 0xC040B340);
        c = GG(c, d, a, b, x[k + 11], S23, 0x265E5A51);
        b = GG(b, c, d, a, x[k + 0], S24, 0xE9B6C7AA);
        a = GG(a, b, c, d, x[k + 5], S21, 0xD62F105D);
        d = GG(d, a, b, c, x[k + 10], S22, 0x2441453);
        c = GG(c, d, a, b, x[k + 15], S23, 0xD8A1E681);
        b = GG(b, c, d, a, x[k + 4], S24, 0xE7D3FBC8);
        a = GG(a, b, c, d, x[k + 9], S21, 0x21E1CDE6);
        d = GG(d, a, b, c, x[k + 14], S22, 0xC33707D6);
        c = GG(c, d, a, b, x[k + 3], S23, 0xF4D50D87);
        b = GG(b, c, d, a, x[k + 8], S24, 0x455A14ED);
        a = GG(a, b, c, d, x[k + 13], S21, 0xA9E3E905);
        d = GG(d, a, b, c, x[k + 2], S22, 0xFCEFA3F8);
        c = GG(c, d, a, b, x[k + 7], S23, 0x676F02D9);
        b = GG(b, c, d, a, x[k + 12], S24, 0x8D2A4C8A);

        a = HH(a, b, c, d, x[k + 5], S31, 0xFFFA3942);
        d = HH(d, a, b, c, x[k + 8], S32, 0x8771F681);
        c = HH(c, d, a, b, x[k + 11], S33, 0x6D9D6122);
        b = HH(b, c, d, a, x[k + 14], S34, 0xFDE5380C);
        a = HH(a, b, c, d, x[k + 1], S31, 0xA4BEEA44);
        d = HH(d, a, b, c, x[k + 4], S32, 0x4BDECFA9);
        c = HH(c, d, a, b, x[k + 7], S33, 0xF6BB4B60);
        b = HH(b, c, d, a, x[k + 10], S34, 0xBEBFBC70);
        a = HH(a, b, c, d, x[k + 13], S31, 0x289B7EC6);
        d = HH(d, a, b, c, x[k + 0], S32, 0xEAA127FA);
        c = HH(c, d, a, b, x[k + 3], S33, 0xD4EF3085);
        b = HH(b, c, d, a, x[k + 6], S34, 0x4881D05);
        a = HH(a, b, c, d, x[k + 9], S31, 0xD9D4D039);
        d = HH(d, a, b, c, x[k + 12], S32, 0xE6DB99E5);
        c = HH(c, d, a, b, x[k + 15], S33, 0x1FA27CF8);
        b = HH(b, c, d, a, x[k + 2], S34, 0xC4AC5665);

        a = II(a, b, c, d, x[k + 0], S41, 0xF4292244);
        d = II(d, a, b, c, x[k + 7], S42, 0x432AFF97);
        c = II(c, d, a, b, x[k + 14], S43, 0xAB9423A7);
        b = II(b, c, d, a, x[k + 5], S44, 0xFC93A039);
        a = II(a, b, c, d, x[k + 12], S41, 0x655B59C3);
        d = II(d, a, b, c, x[k + 3], S42, 0x8F0CCC92);
        c = II(c, d, a, b, x[k + 10], S43, 0xFFEFF47D);
        b = II(b, c, d, a, x[k + 1], S44, 0x85845DD1);
        a = II(a, b, c, d, x[k + 8], S41, 0x6FA87E4F);
        d = II(d, a, b, c, x[k + 15], S42, 0xFE2CE6E0);
        c = II(c, d, a, b, x[k + 6], S43, 0xA3014314);
        b = II(b, c, d, a, x[k + 13], S44, 0x4E0811A1);
        a = II(a, b, c, d, x[k + 4], S41, 0xF7537E82);
        d = II(d, a, b, c, x[k + 11], S42, 0xBD3AF235);
        c = II(c, d, a, b, x[k + 2], S43, 0x2AD7D2BB);
        b = II(b, c, d, a, x[k + 9], S44, 0xEB86D391);

        a = addUnsigned(a, AA);
        b = addUnsigned(b, BB);
        c = addUnsigned(c, CC);
        d = addUnsigned(d, DD);
    }

    return (wordToHex(a) + wordToHex(b) + wordToHex(c) + wordToHex(d)).toLowerCase();
}

function displayHashResults(hashes) {
    hashResults.innerHTML = '';
    hashResults.classList.add('show');

    Object.entries(hashes).forEach(([algorithm, hash]) => {
        const resultItem = document.createElement('div');
        resultItem.className = 'result-item';
        resultItem.innerHTML = `
            <div class="result-header">
                <span class="result-label">${algorithm.toUpperCase()}</span>
                <button class="copy-btn" data-hash="${hash}">Copy</button>
            </div>
            <div class="result-value">${hash}</div>
        `;
        hashResults.appendChild(resultItem);
    });

    // Add copy button listeners
    document.querySelectorAll('.copy-btn').forEach(btn => {
        btn.addEventListener('click', function () {
            copyToClipboard(this.getAttribute('data-hash'), this);
        });
    });
}

// ===========================
// HASH CRACKING
// ===========================
const crackBtn = document.getElementById('crackBtn');
const hashInput = document.getElementById('hashInput');
const crackResults = document.getElementById('crackResults');

// Expanded wordlist with 200+ common passwords
const WORDLIST = [
    // Top common passwords
    'password', '123456', '12345678', '1234', '12345', '123456789', 'qwerty', 'abc123',
    'monkey', '1234567', 'letmein', 'trustno1', 'dragon', 'baseball', 'iloveyou', 'master',
    'sunshine', 'ashley', 'bailey', 'passw0rd', 'shadow', '123123', '654321', 'superman',
    'qazwsx', 'michael', 'football', 'password1', 'password123', '000000', 'welcome',

    // Admin/System
    'admin', 'administrator', 'root', 'user', 'test', 'guest', 'info', 'admin123',
    'root123', 'test123', 'user123', 'demo', 'default', 'changeme', 'Admin', 'Password',

    // Common words
    'hello', 'world', 'secret', 'login', 'access', 'system', 'computer', 'internet',
    'pass', 'word', 'love', 'god', 'money', 'freedom', 'whatever', 'princess', 'ninja',

    // Numbers
    '0000', '1111', '2222', '3333', '4444', '5555', '6666', '7777', '8888', '9999',
    '1212', '3434', '5656', '7878', '9090', '4321', '0123', '9876', '1234567890',
    '010101', '111111', '121212', '123123', '101010', '202020', '112233', '696969',

    // Names
    'john', 'david', 'michael', 'james', 'robert', 'mary', 'jennifer', 'linda', 'sarah',
    'karen', 'nancy', 'betty', 'helen', 'sandra', 'donna', 'carol', 'charlie', 'thomas',
    'daniel', 'matthew', 'anthony', 'donald', 'mark', 'paul', 'steven', 'andrew', 'joshua',

    // Sports/Teams
    'football', 'baseball', 'basketball', 'soccer', 'hockey', 'tennis', 'golf', 'swimming',
    'yankees', 'lakers', 'cowboys', 'eagles', 'patriots', 'raiders', 'steelers',

    // Animals
    'monkey', 'dragon', 'tiger', 'bear', 'eagle', 'shark', 'wolf', 'lion', 'cat', 'dog',
    'fish', 'bird', 'horse', 'snake', 'rabbit', 'elephant', 'panda', 'koala',

    // Tech/Brands
    'windows', 'linux', 'ubuntu', 'debian', 'centos', 'fedora', 'android', 'apple',
    'google', 'facebook', 'twitter', 'instagram', 'youtube', 'amazon', 'netflix', 'microsoft',

    // Dates/Years
    '2024', '2023', '2022', '2021', '2020', '2019', '2018', '2017', '2016', '2015',
    '2014', '2013', '2012', '2011', '2010', '2000', '1999', '1998', '1997', '1996',

    // Common patterns
    'qwerty123', 'abc123', '123abc', 'password!', 'admin!', 'test!', 'welcome1', 'hello123',
    'Password1', 'Password123', 'Admin123', 'Test123', 'Welcome1', 'Qwerty123', 'Abc123',
    'P@ssw0rd', 'P@ssword', 'Passw0rd', 'p@ssw0rd', 'p@ssword', 'passw0rd!',

    // Keyboard patterns
    'asdf', 'asdfgh', 'zxcvbn', 'qwertyuiop', 'poiuytrewq', 'asdfghjkl', '1qaz2wsx',
    'zaq12wsx', 'xsw23edc', 'qwerasdf', 'zxcvasdf',

    // Simple variations
    'aaa', 'aaaa', 'aaaaa', 'aaaaaa', 'abc', 'abcd', 'abcde', 'abcdef', 'qwe', 'asd', 'zxc',

    // Colors
    'red', 'blue', 'green', 'yellow', 'black', 'white', 'orange', 'purple', 'pink', 'brown',

    // Common phrases
    'iloveyou', 'ihateyou', 'fuckyou', 'letmein', 'trustno1', 'welcome', 'hello', 'goodbye',

    // Music/Entertainment
    'music', 'rock', 'jazz', 'metal', 'pop', 'hiphop', 'country', 'classical',

    // Food
    'pizza', 'burger', 'coffee', 'chocolate', 'cookie', 'cake', 'icecream', 'cheese',

    // More variations
    'solo', 'hunter', 'ranger', 'buster', 'jordan', 'mustang', 'batman', 'superman',
    'spiderman', 'ironman', 'captain', 'master', 'killer', 'warrior', 'champion',

    // Special characters combinations
    '!@#$%^&*', '123!@#', 'abc!@#', 'password!@#', 'admin!@#',

    // Empty and minimal
    '', ' ', 'a', 'aa', 'aaa', '1', '12', '123', 'ab', 'abc'
];

crackBtn.addEventListener('click', async () => {
    const hashesText = hashInput.value.trim();

    if (!hashesText) {
        showNotification('Please enter at least one hash', 'warning');
        return;
    }

    const hashes = hashesText.split('\n').map(h => h.trim()).filter(h => h);

    if (hashes.length === 0) {
        showNotification('Please enter valid hashes', 'warning');
        return;
    }

    // Show loading state
    crackBtn.disabled = true;
    crackBtn.innerHTML = '<div class="loading"></div> Cracking...';

    // Crack hashes
    const results = [];
    for (const hash of hashes) {
        const result = await crackHash(hash);
        results.push(result);
    }

    // Display results
    displayCrackResults(results);

    // Reset button
    crackBtn.disabled = false;
    crackBtn.innerHTML = `
        <svg class="btn-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M21 21L15 15M17 10C17 13.866 13.866 17 10 17C6.13401 17 3 13.866 3 10C3 6.13401 6.13401 3 10 3C13.866 3 17 6.13401 17 10Z" stroke="currentColor" stroke-width="2"/>
        </svg>
        Crack Hashes
    `;

    const successCount = results.filter(r => r.found).length;
    showNotification(`Cracked ${successCount} out of ${results.length} hashes`,
        successCount > 0 ? 'success' : 'warning');
});

async function crackHash(hash) {
    const normalizedHash = hash.toLowerCase().trim();

    // Detect hash type with detailed info
    let hashInfo = identifyHash(normalizedHash);

    if (hashInfo.type === 'unknown') {
        return {
            hash,
            found: false,
            password: null,
            algorithm: 'unknown',
            info: `Unknown hash type (${normalizedHash.length} characters)`
        };
    }

    // Try wordlist - check each word
    for (let i = 0; i < WORDLIST.length; i++) {
        const word = WORDLIST[i];
        for (let j = 0; j < hashInfo.algorithms.length; j++) {
            const algorithm = hashInfo.algorithms[j];
            try {
                let generatedHash;
                // MD5 is synchronous, others are async
                if (algorithm === 'md5') {
                    generatedHash = md5(word);
                } else {
                    generatedHash = await generateHash(word, algorithm);
                }

                if (generatedHash && generatedHash.toLowerCase() === normalizedHash) {
                    return { hash, found: true, password: word, algorithm };
                }
            } catch (e) {
                console.error('Error cracking:', e);
            }
        }
    }


    return {
        hash,
        found: false,
        password: null,
        algorithm: hashInfo.algorithms[0] || 'unknown',
        info: hashInfo.name
    };
}

// Hash identifier function
function identifyHash(hash) {
    const len = hash.length;
    const hexPattern = /^[a-f0-9]+$/i;

    if (!hexPattern.test(hash)) {
        return { type: 'unknown', name: 'Unknown', algorithms: [] };
    }

    switch (len) {
        case 32:
            return {
                type: 'md5',
                name: 'MD5 (128-bit)',
                algorithms: ['md5'],
                description: 'Message-Digest Algorithm 5'
            };
        case 40:
            return {
                type: 'sha1',
                name: 'SHA-1 (160-bit)',
                algorithms: ['sha1'],
                description: 'Secure Hash Algorithm 1'
            };
        case 56:
            return {
                type: 'sha224',
                name: 'SHA-224 (224-bit)',
                algorithms: ['sha224'],
                description: 'Secure Hash Algorithm 224'
            };
        case 64:
            return {
                type: 'sha256',
                name: 'SHA-256 (256-bit)',
                algorithms: ['sha256'],
                description: 'Secure Hash Algorithm 256'
            };
        case 96:
            return {
                type: 'sha384',
                name: 'SHA-384 (384-bit)',
                algorithms: ['sha384'],
                description: 'Secure Hash Algorithm 384'
            };
        case 128:
            return {
                type: 'sha512',
                name: 'SHA-512 (512-bit)',
                algorithms: ['sha512'],
                description: 'Secure Hash Algorithm 512'
            };
        default:
            return {
                type: 'unknown',
                name: 'Unknown Hash Type',
                algorithms: [],
                description: 'Hash length not recognized'
            };
    }
}

function displayCrackResults(results) {
    crackResults.innerHTML = '';
    crackResults.classList.add('show');

    results.forEach(result => {
        const resultItem = document.createElement('div');
        resultItem.className = `crack-result-item ${result.found ? 'success' : 'failed'}`;

        if (result.found) {
            resultItem.innerHTML = `
                <div class="crack-hash">Hash: ${result.hash}</div>
                <div class="hash-type-badge">${result.info || result.algorithm.toUpperCase()}</div>
                <div class="crack-password">🔓 Password: <strong>${result.password}</strong></div>
                <div class="crack-status success">✓ Cracked Successfully</div>
            `;
        } else {
            resultItem.innerHTML = `
                <div class="crack-hash">Hash: ${result.hash}</div>
                <div class="hash-type-badge">${result.info || result.algorithm.toUpperCase()}</div>
                <div class="crack-failed">❌ Not found in wordlist</div>
                <div class="crack-status failed">✗ Failed - Try a larger wordlist</div>
            `;
        }

        crackResults.appendChild(resultItem);
    });
}

// ===========================
// UTILITY FUNCTIONS
// ===========================
function copyToClipboard(text, button) {
    navigator.clipboard.writeText(text).then(() => {
        const originalText = button.textContent;
        button.textContent = '✓ Copied!';
        button.classList.add('copied');

        setTimeout(() => {
            button.textContent = originalText;
            button.classList.remove('copied');
        }, 2000);
    }).catch(err => {
        showNotification('Failed to copy', 'warning');
    });
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: ${type === 'success' ? 'rgba(67, 233, 123, 0.2)' :
            type === 'warning' ? 'rgba(250, 112, 154, 0.2)' :
                'rgba(79, 172, 254, 0.2)'};
        border: 1px solid ${type === 'success' ? '#43e97b' :
            type === 'warning' ? '#fa709a' :
                '#4facfe'};
        border-radius: 12px;
        color: white;
        font-weight: 600;
        backdrop-filter: blur(10px);
        z-index: 1000;
        animation: slideIn 0.3s ease;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
    `;
    notification.textContent = message;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Navigation
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (href.startsWith('#')) {
            e.preventDefault();
            const targetId = href.substring(1);

            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            if (targetId === 'generator' || targetId === 'cracker') {
                const targetBtn = document.querySelector(`[data-tab="${targetId}"]`);
                if (targetBtn) targetBtn.click();
            }
        }
    });
});

// Animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(400px); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(400px); opacity: 0; }
    }
`;
document.head.appendChild(style);

console.log('%c🔐 HashCrack by HazTech Digital 2026', 'color: #667eea; font-size: 20px; font-weight: bold;');
console.log('%cReady to generate and crack hashes!', 'color: #4facfe; font-size: 14px;');
