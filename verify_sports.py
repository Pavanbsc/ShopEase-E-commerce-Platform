import requests
import json

# Fetch sports products
response = requests.get("http://localhost:8083/api/products?category=sports&page=0&size=50")
data = response.json()

print(f"Total Sports Products Found: {data['totalElements']}")
print(f"Products on this page: {len(data['content'])}")
print("\n" + "="*80)
print("Sports Products List:")
print("="*80)

# Group by subcategory
by_subcat = {}
for product in data['content']:
    subcat = product['subcategoryName']
    if subcat not in by_subcat:
        by_subcat[subcat] = []
    by_subcat[subcat].append(product)

# Print organized by subcategory
for subcat in sorted(by_subcat.keys()):
    products = by_subcat[subcat]
    print(f"\n{subcat}: ({len(products)} products)")
    for p in products[:10]:  # Show first 10 of each
        print(f"  - ID: {p['id']}, Name: {p['name']}, Price: ${p['price']}")
