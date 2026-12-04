// Compile: g++ -std=c++17 sari_sari.cpp -o sari_sari
#include <iostream>
#include <iomanip>
#include <string>
#include <vector>
using namespace std;

struct Item {
    string name;
    double price;
    double cost;
    int qty;
};

double computeTotal(const vector<Item>& cart) {
    double total = 0;
    for (const Item& item : cart) total += item.price * item.qty;
    return total;
}

double computeChange(double cash, double total) { return cash - total; }

double computeProfit(const vector<Item>& items) {
    double profit = 0;
    for (const Item& i : items) profit += (i.price - i.cost) * i.qty;
    return profit;
}

bool checkPayment(double cash, double total) {
    if (cash < total) return false;
    else return true;
}

string stockStatus(int stock) {
    int level = (stock <= 0) ? 0 : (stock <= 5) ? 1 : 2;
    switch (level) {
        case 0: return "OUT OF STOCK";
        case 1: return "LOW";
        default: return "OK";
    }
}

string expiryStatus(int daysLeft) {
    if (daysLeft < 0) return "EXPIRED";
    else if (daysLeft <= 14) return "SOON";
    else return "OK";
}

double utangBalance(const vector<double>& history) {
    double balance = 0;
    for (double h : history) balance += h;
    return balance;
}

int main() {
    vector<Item> cart = { {"Rice (1 kg)", 60, 52, 2}, {"Egg", 10, 8, 6} };
    cout << fixed << setprecision(2);

    double total = computeTotal(cart);
    cout << "Store: Sari Sari Store\nTotal: P" << total << endl;

    double cash;
    cout << "Cash received: P";
    cin >> cash;

    if (checkPayment(cash, total))
        cout << "Change: P" << computeChange(cash, total) << endl;
    else
        cout << "Cash is not enough. Short by P" << total - cash << endl;

    cout << "Profit: P" << computeProfit(cart) << endl;
    cout << "Stock of 4 items: " << stockStatus(4) << endl;
    cout << "Expiry in 10 days: " << expiryStatus(10) << endl;
    cout << "Utang balance: P" << utangBalance({150, -50}) << endl;
    return 0;
}
