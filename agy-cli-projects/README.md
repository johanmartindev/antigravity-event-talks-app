# BigQuery Release Notes Hub

A sleek, glassmorphic Python Flask web application that aggregates, parses, and formats Google Cloud's official BigQuery release notes feed. Features built-in search, category-based filtering, and a custom draft composer to share updates on X / Twitter.

## Features

- **Automated Feed Aggregation**: Dynamically fetches and parses the BigQuery Atom feed XML, splitting dates containing multiple updates into distinct, styled cards.
- **Glassmorphic Filter Engine**: Instantly search or filter updates in real-time on the client side by category (Features, Changed, Fixed, Issues, Announcements).
- **Interactive X / Twitter Modal Composer**: 
  - Automatically cleans HTML formatting and drafts a summary of the release.
  - Features a live 280-character limit counter with a warning indicator.
  - Employs a sleek circular SVG progress meter.
  - Offers quick-insert hashtags (`#BigQuery`, `#GoogleCloud`).
  - Utilizes Web Intents for safe popups.
- **In-Memory Caching**: Speeds up load times by caching results, with a manual refresh action and spinner animation.

## Project Structure

```
├── app.py                   # Flask server, feed parsing, and API endpoints
├── templates/
│   └── index.html           # Main HTML structure & Tweet modal layout
├── static/
│   ├── css/
│   │   └── style.css        # Theme, glassmorphism, responsive styles
│   └── js/
│       └── app.js           # Client-side routing, filtering, and modal logic
├── .gitignore               # Ignored environments and IDE directories
└── README.md                # Project documentation
```

## Setup & Running Locally

### Prerequisites

- Python 3.12+
- [uv](https://github.com/astral-sh/uv) (recommended) or standard `pip`

### 1. Set Up Environment

Using `uv`:
```bash
# Create a virtual environment
uv venv

# Activate the virtual environment
source .venv/bin/activate

# Install dependencies
uv pip install flask requests beautifulsoup4
```

Using standard `pip`:
```bash
# Create a virtual environment
python3 -m venv .venv

# Activate the virtual environment
source .venv/bin/activate

# Install dependencies
pip install Flask requests beautifulsoup4
```

### 2. Run the Application

Start the Flask development server:
```bash
python3 app.py
```

Open your browser and navigate to:
```
http://127.0.0.1:5000/
```

## API Endpoint

The server exposes a JSON endpoint for feed consumption:

- **Endpoint**: `/api/release-notes`
- **Query Parameter**: `?refresh=true` (forces retrieval from the external RSS feed, bypassing backend memory cache).
