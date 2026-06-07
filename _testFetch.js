(async function testFetch(){
  try {
    const res = await fetch('http://localhost:8083/api/products');
    const data = await res.json();
    console.log('Products fetched', data.length);
  } catch(e) {
    console.error('Fetch failed', e.message);
  }
})();
