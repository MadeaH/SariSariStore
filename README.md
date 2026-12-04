[README.md](https://github.com/user-attachments/files/35872989/README.md)
# Sari Sari Store

A web-based order and change calculator for a sari-sari store. It has sales, products, inventory, utang (credit), sales records, and clerk accounts.

## Files
- `index.html`, `sales.html`, `products.html`, `inventory.html`, `utang.html`, `records.html`, `clerks.html` - the pages
- `app.js` - shared JavaScript logic
- `style.css` - design
- `cpp/sari_sari.cpp` - C++ version of the core logic (loops, if/else, switch, functions)

## Run the website
Open `index.html` in a browser. Create a clerk account on first use. Data is saved in the browser (localStorage).

## Run the C++ program
```
cd cpp
g++ -std=c++17 sari_sari.cpp -o sari_sari
./sari_sari
```

## Deploy on GitHub Pages
1. Create a new repository on GitHub.
2. Upload all files (keep `index.html` in the top folder, not inside another folder).
3. Go to **Settings > Pages**.
4. Under **Branch**, choose `main` and `/ (root)`, then click **Save**.
5. Wait a minute. Your site will be at `https://YOUR-USERNAME.github.io/REPOSITORY-NAME/`.
