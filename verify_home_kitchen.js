// Verify Home & Kitchen images
fetch('http://localhost:8083/api/products?category=home-kitchen&page=0&size=30')
  .then(r => r.json())
  .then(data => {
    const products = Array.isArray(data) ? data : (data.content || []);
    console.log('\n========== HOME & KITCHEN PRODUCTS WITH IMAGES ==========\n');
    console.log(`Total Home & Kitchen Products: ${products.length}\n`);
    
    products.forEach(p => {
      console.log(`SKU: ${p.sku}`);
      console.log(`Name: ${p.name}`);
      console.log(`Subcategory: ${p.subcategory}`);
      console.log(`Images: `, p.images);
      console.log('---');
    });
  })
  .catch(e => console.error('Error:', e.message));
