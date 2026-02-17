import fetch from 'node-fetch';
try {
    const res = await fetch('http://localhost:5001/');
    const text = await res.text();
    console.log('Backend Response:', text);
} catch (err) {
    console.error('Backend unreachable:', err.message);
}
