# Google Sheets Live Sync Setup

This event app uses your **Google Sheet** as the live database for employee check-in and 4-suit assignment:

- **Google Sheet:** [2026 iH Team Building — Registration](https://docs.google.com/spreadsheets/d/1DiPh9G_kmeh3g_iGUg6V-Z5Vo8iErGIc6aIV8podoVg/edit)
- **Schema (`Registration` tab, 5 columns `A:E`):** `Employee ID`, `English Name`, `Chinese Name`, `Display Name`, `Suit` (`Spades` / `Hearts` / `Diamonds` / `Clubs`; non-empty valid suit = checked in).

## 4-Step Web App Deployment

1. Open the Google Sheet above and click **Extensions → Apps Script**.
2. Replace the contents of `Code.gs` with the code in [Code.gs](./Code.gs) and click **Save** (`Ctrl+S`).
3. Click **Deploy → New deployment** (or **Deploy → Manage deployments → Edit → New version** if updating an existing deployment):
   - **Select type:** Web app
   - **Execute as:** `Me (mrk.leorna@gmail.com)`
   - **Who has access:** `Anyone`
   - Click **Deploy** and authorize permissions if prompted.
4. Copy the generated **Web app URL** (`https://script.google.com/macros/s/.../exec`) and paste it into:
   - The **Sheet Setup** panel inside the app's **Registration & Check-In** view (saved in `localStorage`, and automatically included when you click **Copy Coordinator Link**), **or**
   - Your build environment as `VITE_SHEETS_API_URL`.

Once connected, any check-in from Host or Coordinator mode updates Column E (`Suit`) in the Google Sheet immediately, and any manual edit in the Google Sheet automatically reflects in both **Coordinator Controls** and **Stage Mode** (`?mode=stage`).
