// Sari Sari Store - C++ logic compiled to WebAssembly and called by app.js
// Build: see build.sh
#define EXPORT(name) extern "C" __attribute__((export_name(name)))

static const int MAX_ITEMS = 512;
static double prices[MAX_ITEMS], costs[MAX_ITEMS], qtys[MAX_ITEMS];
static int count = 0;
static double utang = 0;

// ---- cart ----
EXPORT("cart_clear") void cart_clear() { count = 0; }
EXPORT("cart_add") void cart_add(double price, double cost, double qty) {
    if (count < MAX_ITEMS) { prices[count] = price; costs[count] = cost; qtys[count] = qty; count++; }
}
// LOOP: add up every item in the cart
EXPORT("cart_total") double cart_total() {
    double total = 0;
    for (int i = 0; i < count; i++) total += prices[i] * qtys[i];
    return total;
}
// LOOP: profit = (price - cost) x quantity
EXPORT("cart_profit") double cart_profit() {
    double profit = 0;
    for (int i = 0; i < count; i++) profit += (prices[i] - costs[i]) * qtys[i];
    return profit;
}

// ---- payment ----
EXPORT("compute_change") double compute_change(double cash, double total) { return cash - total; }
// IF / ELSE: is the cash enough? (1 = yes, 0 = no)
EXPORT("check_payment") int check_payment(double cash, double total) {
    if (cash != cash) return 0;          // not a number
    if (cash < total) return 0;
    else return 1;
}

// ---- status labels: 0 = bad, 1 = warning, 2 = ok ----
EXPORT("stock_status") int stock_status(int stock) {
    int level = (stock <= 0) ? 0 : (stock <= 5) ? 1 : 2;
    switch (level) {
        case 0: return 0;   // out of stock
        case 1: return 1;   // low
        default: return 2;  // ok
    }
}
EXPORT("expiry_status") int expiry_status(int daysLeft) {
    if (daysLeft < 0) return 0;        // expired
    else if (daysLeft <= 14) return 1; // soon
    else return 2;                     // ok
}

// ---- utang: positive = charged, negative = paid ----
EXPORT("utang_clear") void utang_clear() { utang = 0; }
EXPORT("utang_add") void utang_add(double amount) { utang += amount; }
EXPORT("utang_balance") double utang_balance() { return utang; }
