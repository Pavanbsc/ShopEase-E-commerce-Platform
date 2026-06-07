fetch('http://localhost:8083/api/products?category=sports&page=0&size=100')
  .then(r => r.json())
  .then(d => {
    console.log('Response keys:', Object.keys(d));
    console.log('Response:', JSON.stringify(d, null, 2).substring(0, 500));
    
    const products = Array.isArray(d) ? d : (d.content || d.data || []);
    console.log('\nTotal Sports Products Found:', products.length);
    console.log('\n=== Sports Products by Subcategory ===\n');
    
    const bySubcat = {};
    products.forEach(p => {
      const subcat = p.subcategoryName || 'Unknown';
      if (!(subcat in bySubcat)) bySubcat[subcat] = [];
      bySubcat[subcat].push(p);
    });
    
    Object.keys(bySubcat).sort().forEach(subcat => {
      const prods = bySubcat[subcat];
      console.log(`${subcat}: (${prods.length} products)`);
      prods.forEach(p => {
        console.log(`  - ID: ${p.id}, Name: ${p.name}, Price: $${p.price}`);
      });
      console.log();
    });
  })
  .catch(e => console.error('Error:', e.message));
